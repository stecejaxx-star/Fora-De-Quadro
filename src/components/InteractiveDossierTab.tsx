import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Lock, ShieldCheck, Unlock, Volume2 } from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  DOSSIER_CLUES,
  DOSSIER_SUSPECTS,
  DossierSuspect,
  filterCluesByUnlockedEpisode,
  tallySuspectVotes,
} from '../utils/productionExtrasLogic';
import { playSetSfxCue } from '../utils/setAudioCues';
import { useToast } from './ToastProvider';

const EPISODE_MILESTONES = [
  { ep: 5, label: 'Bloco 1 (Até Ep 05)' },
  { ep: 8, label: 'Cerco (Até Ep 08)' },
  { ep: 11, label: 'Infiltrado (Até Ep 11)' },
  { ep: 16, label: 'Virada (Até Ep 16)' },
  { ep: 20, label: 'Final (Ep 20)' },
];

export function InteractiveDossierTab({ isAdmin }: { isAdmin: boolean }) {
  const { showToast } = useToast();
  const [votes, setVotes] = useState<Array<{ id: string; suspectId: string }>>([]);
  const [unlockedUpToEpisode, setUnlockedUpToEpisode] = useState<number>(5);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    const unsubConfig = onSnapshot(
      doc(db, 'app_settings', 'dossier_state'),
      (snap) => {
        if (!snap.exists()) return;
        const val = Number(snap.data()?.unlockedUpToEpisode);
        if (Number.isFinite(val) && val >= 1 && val <= 20) {
          setUnlockedUpToEpisode(val);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'app_settings/dossier_state')
    );

    if (!auth.currentUser) {
      return () => unsubConfig();
    }

    const votesQuery = query(collection(db, 'dossier_votes'), limit(500));
    const unsubVotes = onSnapshot(
      votesQuery,
      (snap) => {
        setVotes(
          snap.docs.map((d) => ({
            id: d.id,
            suspectId: String(d.data()?.suspectId || ''),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'dossier_votes')
    );

    return () => {
      unsubConfig();
      unsubVotes();
    };
  }, []);

  const myVoteId = useMemo(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return null;
    return votes.find((v) => v.id === uid)?.suspectId || null;
  }, [votes]);

  const poll = useMemo(() => tallySuspectVotes(votes, DOSSIER_SUSPECTS), [votes]);
  const clues = useMemo(
    () => filterCluesByUnlockedEpisode(DOSSIER_CLUES, unlockedUpToEpisode),
    [unlockedUpToEpisode]
  );

  const handleVote = async (suspect: DossierSuspect) => {
    if (!auth.currentUser) {
      showToast('Faça login para registrar seu voto de suspeito.', 'info');
      return;
    }
    setIsVoting(true);
    try {
      await setDoc(doc(db, 'dossier_votes', auth.currentUser.uid), {
        suspectId: suspect.id,
        suspectName: suspect.name,
        updatedAt: serverTimestamp(),
      });
      showToast(`Voto registrado em ${suspect.name}. Você pode alterar a qualquer momento.`, 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `dossier_votes/${auth.currentUser.uid}`);
      showToast('Erro ao registrar voto: ' + (err?.message || 'permissão'), 'error');
    } finally {
      setIsVoting(false);
    }
  };

  const handleUpdateMilestone = async (ep: number) => {
    if (!isAdmin) return;
    setUnlockedUpToEpisode(ep);
    try {
      await setDoc(
        doc(db, 'app_settings', 'dossier_state'),
        {
          unlockedUpToEpisode: ep,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      showToast(`Pistas do Dossiê liberadas até o Episódio ${String(ep).padStart(2, '0')}.`, 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'app_settings/dossier_state');
      showToast('Erro ao atualizar etapa do dossiê: ' + (err?.message || 'permissão'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Episode Unlock Bar */}
      {isAdmin && (
        <section className="bg-black/65 border border-cinema-gold/35 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-cinema-gold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Controle de Pistas sem Spoiler (Direção)</span>
            </h3>
            <span className="text-xs font-mono tabular-nums text-white/75">
              Liberado até Ep {String(unlockedUpToEpisode).padStart(2, '0')}
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {EPISODE_MILESTONES.map((m) => (
              <button
                key={m.ep}
                type="button"
                onClick={() => void handleUpdateMilestone(m.ep)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0 transition-colors ${
                  unlockedUpToEpisode === m.ep
                    ? 'bg-cinema-gold text-accent-fg'
                    : 'bg-white/5 text-white/70 border border-white/10 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Suspect Investigation Poll */}
      <section className="bg-black/55 border border-purple-500/30 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-purple-400 block">
              Enquete Interativa · Fora De Quadro
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-white uppercase tracking-wide mt-1 font-title flex items-center gap-2">
              <Eye className="w-5 h-5 text-red-500 shrink-0" aria-hidden="true" />
              <span>Quem você acha que é @Observador_00?</span>
            </h3>
            <p className="text-xs text-white/60 mt-1">
              Analise os álibis da série e registre sua teoria. Você pode mudar de voto conforme novos episódios forem ao ar.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-center font-mono tabular-nums">
            <span className="text-[10px] uppercase text-white/50 block">Total de Votos</span>
            <strong className="text-base text-purple-300">{poll.totalVotes}</strong>
          </div>
        </div>

        <div className="space-y-3">
          {poll.results.map((suspect) => {
            const isSelected = myVoteId === suspect.id;
            return (
              <button
                key={suspect.id}
                type="button"
                disabled={isVoting}
                onClick={() => void handleVote(suspect)}
                className={`w-full text-left rounded-xl border p-4 transition-all relative overflow-hidden ${
                  isSelected
                    ? 'border-purple-400 bg-purple-950/35'
                    : 'border-white/10 bg-black/50 hover:border-white/25'
                }`}
              >
                <div
                  className="absolute inset-y-0 left-0 bg-purple-600/15 pointer-events-none transition-all duration-500"
                  style={{ width: `${suspect.percentage}%` }}
                />
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm font-bold text-white">{suspect.name}</strong>
                      {isSelected && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                          · Seu voto
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/65 mt-0.5">{suspect.roleHint}</p>
                  </div>

                  <div className="text-right font-mono tabular-nums shrink-0">
                    <strong className="text-sm text-purple-300 block">{suspect.percentage}%</strong>
                    <span className="text-[11px] text-white/50">
                      {suspect.votes} {suspect.votes === 1 ? 'voto' : 'votos'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Progressive Unlocked Evidence Files */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white flex items-center gap-2">
            <Unlock className="w-4 h-4 text-cinema-gold" aria-hidden="true" />
            <span>
              Arquivos da Investigação ({clues.unlocked.length}/{DOSSIER_CLUES.length} liberados)
            </span>
          </h3>
          <span className="text-xs font-mono text-white/55 tabular-nums">
            Até Episódio {String(unlockedUpToEpisode).padStart(2, '0')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {clues.unlocked.map((clue) => (
            <article
              key={clue.id}
              className="bg-black/60 border border-white/12 rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-widest">
                  <span className="text-cinema-gold font-bold">{clue.code}</span>
                  <span className="text-white/50">EP {String(clue.unlockEpisode).padStart(2, '0')}</span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-white">{clue.title}</h4>
                <p className="text-xs text-white/80 leading-relaxed">{clue.summary}</p>
                <p className="text-[11px] text-white/60 leading-relaxed border-t border-white/10 pt-2">
                  {clue.evidenceDetail}
                </p>
              </div>

              {clue.sfxCueId && (
                <button
                  type="button"
                  onClick={() => playSetSfxCue(clue.sfxCueId!)}
                  className="min-h-[40px] px-3.5 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-xs font-bold uppercase tracking-wider text-cinema-gold flex items-center justify-center gap-2 transition-colors"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Ouvir Áudio da Pista</span>
                </button>
              )}
            </article>
          ))}

          {clues.locked.map((clue) => (
            <article
              key={clue.id}
              className="bg-black/35 border border-dashed border-white/12 rounded-2xl p-5 flex flex-col justify-center items-center text-center gap-2 min-h-[160px]"
            >
              <Lock className="w-5 h-5 text-white/35" aria-hidden="true" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-white/45">
                {clue.code} · Bloqueado
              </span>
              <p className="text-xs text-white/55">
                Evidência protegida contra spoilers. Liberação automática no Episódio{' '}
                {String(clue.unlockEpisode).padStart(2, '0')}.
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
