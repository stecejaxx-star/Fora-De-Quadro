import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Download,
  Film,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { SCENES } from '../data';
import {
  CameraLogEntry,
  TakeRating,
  computeCameraLogStats,
  exportCameraLogsToCsv,
  filterCameraLogs,
} from '../utils/productionExtrasLogic';
import { useToast } from './ToastProvider';

const SD_STORAGE_KEY = 'fdq-logger-sd-v1';
const LENS_STORAGE_KEY = 'fdq-logger-lens-v1';

const RATINGS: Array<{ id: TakeRating; label: string; style: string; activeStyle: string }> = [
  {
    id: 'BOM',
    label: 'Bom (Oficial)',
    style: 'border-emerald-500/30 text-emerald-300 bg-black/50',
    activeStyle: 'border-emerald-400 bg-emerald-900/60 text-white',
  },
  {
    id: 'RESERVA',
    label: 'Reserva',
    style: 'border-cinema-gold/30 text-cinema-gold bg-black/50',
    activeStyle: 'border-cinema-gold bg-cinema-gold text-accent-fg',
  },
  {
    id: 'PICKUP',
    label: 'Pickup / Refazer',
    style: 'border-amber-500/35 text-amber-300 bg-black/50',
    activeStyle: 'border-amber-400 bg-amber-900/60 text-white',
  },
  {
    id: 'DESCARTAR',
    label: 'Descartar',
    style: 'border-red-500/30 text-red-300 bg-black/50',
    activeStyle: 'border-red-400 bg-red-900/60 text-white',
  },
];

export function CameraLoggerPanel({
  currentSceneNumber,
  currentEpisode,
  currentTake,
  userRole,
}: {
  currentSceneNumber: string;
  currentEpisode: string;
  currentTake: number;
  userRole: string | null;
}) {
  const { showToast, confirmAction } = useToast();
  const isAdmin = userRole === 'admin' || userRole === 'director';

  const [logs, setLogs] = useState<CameraLogEntry[]>([]);
  const [rating, setRating] = useState<TakeRating>('BOM');
  const [sdCard, setSdCard] = useState<string>(() => localStorage.getItem(SD_STORAGE_KEY) || 'SD_A01');
  const [lens, setLens] = useState<string>(() => localStorage.getItem(LENS_STORAGE_KEY) || 'Vertical 35mm');
  const [audioTrack, setAudioTrack] = useState<string>('Boom + Lapela 1');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [ratingFilter, setRatingFilter] = useState<TakeRating | 'ALL'>('ALL');
  const [episodeFilter, setEpisodeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'camera_logs'),
      orderBy('createdAtMs', 'desc'),
      limit(250)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const loaded: CameraLogEntry[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            sceneNumber: String(data.sceneNumber || ''),
            episode: String(data.episode || ''),
            takeNumber: Number(data.takeNumber || 1),
            rating: (data.rating as TakeRating) || 'BOM',
            sdCard: String(data.sdCard || 'SD_A01'),
            lens: String(data.lens || ''),
            audioTrack: String(data.audioTrack || ''),
            notes: String(data.notes || ''),
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || ''),
            createdAtMs: Number(data.createdAtMs || Date.now()),
          };
        });
        setLogs(loaded);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'camera_logs')
    );
    return () => unsub();
  }, []);

  const stats = useMemo(() => computeCameraLogStats(logs), [logs]);
  const filteredLogs = useMemo(
    () =>
      filterCameraLogs(logs, {
        rating: ratingFilter,
        episode: episodeFilter,
        query: searchQuery,
      }),
    [logs, ratingFilter, episodeFilter, searchQuery]
  );

  const episodeOptions = useMemo(
    () => Array.from(new Set(SCENES.map((s) => s.episode))),
    []
  );

  const handleSaveTakeLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      showToast('Faça login com conta da equipe para registrar takes.', 'error');
      return;
    }

    const cleanSd = (sdCard.trim() || 'SD_A01').slice(0, 40);
    const cleanLens = lens.trim().slice(0, 40);
    const cleanAudio = audioTrack.trim().slice(0, 80);
    const cleanNotes = notes.trim().slice(0, 600);
    const cleanScene = (currentSceneNumber || '01.1').slice(0, 20);
    const cleanEp = (currentEpisode || 'EP 01').slice(0, 20);
    const safeTake = Math.max(1, Math.min(999, Math.floor(currentTake || 1)));

    const operatorName = (
      auth.currentUser.displayName ||
      auth.currentUser.email?.split('@')[0] ||
      'Continuísta'
    ).slice(0, 100);

    try {
      localStorage.setItem(SD_STORAGE_KEY, cleanSd);
      localStorage.setItem(LENS_STORAGE_KEY, cleanLens);
    } catch {
      // ignore storage quota
    }

    setIsSubmitting(true);
    const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(doc(db, 'camera_logs', logId), {
        sceneNumber: cleanScene,
        episode: cleanEp,
        takeNumber: safeTake,
        rating,
        sdCard: cleanSd,
        lens: cleanLens,
        audioTrack: cleanAudio,
        notes: cleanNotes,
        authorId: auth.currentUser.uid,
        authorName: operatorName,
        createdAtMs: Date.now(),
        createdAt: serverTimestamp(),
      });
      setNotes('');
      showToast(
        `${cleanEp} · Cena ${cleanScene} · Take ${String(safeTake).padStart(2, '0')} (${rating}) salvo no boletim.`,
        'success'
      );
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `camera_logs/${logId}`);
      showToast('Erro ao gravar boletim: ' + (err?.message || 'permissão'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLog = async (log: CameraLogEntry) => {
    const ok = await confirmAction({
      title: 'Excluir Registro de Take',
      message: `Remover ${log.episode} · Cena ${log.sceneNumber} · Take ${String(log.takeNumber).padStart(2, '0')} do boletim?`,
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!ok) return;

    try {
      await deleteDoc(doc(db, 'camera_logs', log.id));
      showToast('Registro removido do boletim.', 'info');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, `camera_logs/${log.id}`);
      showToast('Erro ao remover: ' + (err?.message || 'permissão'), 'error');
    }
  };

  const handleExportCsv = () => {
    const targetLogs = filteredLogs.length > 0 ? filteredLogs : logs;
    if (targetLogs.length === 0) {
      showToast('Nenhum take registrado para exportar ainda.', 'info');
      return;
    }
    const csvContent = '\uFEFF' + exportCameraLogsToCsv(targetLogs);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `boletim-camera-foradequadro-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`CSV exportado (${targetLogs.length} takes) para montagem/pós.`, 'success');
  };

  const ratingLabelClass = (r: TakeRating) => {
    if (r === 'BOM') return 'text-emerald-300 bg-emerald-950/50 border-emerald-500/40';
    if (r === 'RESERVA') return 'text-cinema-gold bg-cinema-gold/10 border-cinema-gold/40';
    if (r === 'PICKUP') return 'text-amber-300 bg-amber-950/50 border-amber-500/40';
    return 'text-red-300 bg-red-950/50 border-red-500/40';
  };

  return (
    <section className="bg-[#0b0b0e] border border-white/15 rounded-2xl p-5 sm:p-6 space-y-5 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold uppercase tracking-widest text-cinema-gold flex items-center gap-2">
            <Film className="w-4 h-4" aria-hidden="true" />
            <span>Diário de Bordo &amp; Boletim de Câmera (Logger)</span>
          </h3>
          <p className="text-xs text-white/60 mt-1">
            Sincronizado com a Claquete ({currentEpisode} · Cena {currentSceneNumber} · Take {String(currentTake).padStart(2, '0')}). Exporte CSV para edição.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[42px] px-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 transition-colors"
        >
          <Download className="w-4 h-4 text-cinema-gold" aria-hidden="true" />
          <span>Exportar CSV ({filteredLogs.length})</span>
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center font-mono tabular-nums">
        <div className="bg-black/50 border border-white/10 rounded-xl p-3">
          <span className="text-[10px] uppercase text-white/50 block">Takes Logados</span>
          <strong className="text-lg text-white">{stats.total}</strong>
        </div>
        <div className="bg-emerald-950/20 border border-emerald-500/25 rounded-xl p-3">
          <span className="text-[10px] uppercase text-emerald-300/80 block">Bons</span>
          <strong className="text-lg text-emerald-300">{stats.bom}</strong>
        </div>
        <div className="bg-black/50 border border-cinema-gold/25 rounded-xl p-3">
          <span className="text-[10px] uppercase text-cinema-gold/80 block">Reservas</span>
          <strong className="text-lg text-cinema-gold">{stats.reserva}</strong>
        </div>
        <div className="bg-amber-950/20 border border-amber-500/25 rounded-xl p-3">
          <span className="text-[10px] uppercase text-amber-300/80 block">Pickups</span>
          <strong className="text-lg text-amber-300">{stats.pickup}</strong>
        </div>
        <div className="bg-red-950/20 border border-red-500/25 rounded-xl p-3 col-span-2 sm:col-span-1">
          <span className="text-[10px] uppercase text-red-300/80 block">Descartar</span>
          <strong className="text-lg text-red-300">{stats.descartar}</strong>
        </div>
      </div>

      {/* Log Entry Form */}
      <form onSubmit={handleSaveTakeLog} className="bg-black/60 border border-white/10 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RATINGS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRating(r.id)}
              className={`min-h-[42px] px-3 rounded-lg border text-xs font-bold uppercase tracking-wider transition-colors ${
                rating === r.id ? r.activeStyle : r.style
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="logger-sd" className="text-[11px] uppercase tracking-wider text-white/60 block mb-1">
              Cartão SD / Roll
            </label>
            <input
              id="logger-sd"
              type="text"
              maxLength={40}
              value={sdCard}
              onChange={(e) => setSdCard(e.target.value)}
              placeholder="Ex: SD_A01"
              className="w-full min-h-[42px] bg-[#0c0c10] border border-white/15 rounded-lg px-3 text-xs text-white font-mono outline-none focus:border-cinema-gold"
            />
          </div>
          <div>
            <label htmlFor="logger-lens" className="text-[11px] uppercase tracking-wider text-white/60 block mb-1">
              Lente / Enquadramento
            </label>
            <input
              id="logger-lens"
              type="text"
              maxLength={40}
              value={lens}
              onChange={(e) => setLens(e.target.value)}
              placeholder="Ex: 35mm · Plano Médio"
              className="w-full min-h-[42px] bg-[#0c0c10] border border-white/15 rounded-lg px-3 text-xs text-white outline-none focus:border-cinema-gold"
            />
          </div>
          <div>
            <label htmlFor="logger-audio" className="text-[11px] uppercase tracking-wider text-white/60 block mb-1">
              Áudio / Microfones
            </label>
            <input
              id="logger-audio"
              type="text"
              maxLength={80}
              value={audioTrack}
              onChange={(e) => setAudioTrack(e.target.value)}
              placeholder="Ex: Boom + Lapela Lua"
              className="w-full min-h-[42px] bg-[#0c0c10] border border-white/15 rounded-lg px-3 text-xs text-white outline-none focus:border-cinema-gold"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            aria-label="Notas de continuidade e montagem"
            maxLength={600}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anotações de foco, racord, caneca lascada, repetidor no casaco..."
            className="flex-1 min-h-[44px] bg-[#0c0c10] border border-white/15 rounded-lg px-3.5 text-xs sm:text-sm text-white placeholder:text-white/40 outline-none focus:border-cinema-gold"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[44px] px-5 bg-cinema-gold hover:opacity-90 disabled:opacity-50 text-accent-fg font-bold uppercase tracking-wider text-xs rounded-lg flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Registrando...' : `Registrar Take ${String(currentTake).padStart(2, '0')}`}</span>
          </button>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <div className="sm:col-span-5 relative">
          <Search
            className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Filtrar boletim por cena, cartão ou nota"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar por cartão, cena, nota..."
            className="w-full min-h-[40px] bg-black border border-white/15 rounded-lg pl-9 pr-3 text-xs text-white outline-none focus:border-cinema-gold"
          />
        </div>
        <select
          aria-label="Filtrar por classificação"
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value as TakeRating | 'ALL')}
          className="sm:col-span-3 min-h-[40px] bg-black border border-white/15 rounded-lg px-3 text-xs text-white outline-none focus:border-cinema-gold"
        >
          <option value="ALL">Todas Classificações</option>
          <option value="BOM">Somente BOM</option>
          <option value="RESERVA">Somente RESERVA</option>
          <option value="PICKUP">Somente PICKUP</option>
          <option value="DESCARTAR">Somente DESCARTAR</option>
        </select>
        <select
          aria-label="Filtrar por episódio"
          value={episodeFilter}
          onChange={(e) => setEpisodeFilter(e.target.value)}
          className="sm:col-span-4 min-h-[40px] bg-black border border-white/15 rounded-lg px-3 text-xs text-white outline-none focus:border-cinema-gold"
        >
          <option value="ALL">Todos os Episódios</option>
          {episodeOptions.map((ep) => (
            <option key={ep} value={ep}>
              {ep}
            </option>
          ))}
        </select>
      </div>

      {/* Logged Takes List */}
      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-white/10 rounded-xl text-xs text-white/50 space-y-1">
            <Camera className="w-6 h-6 mx-auto text-white/30" aria-hidden="true" />
            <p>Nenhum take registrado neste filtro ainda.</p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const canDelete = isAdmin || (auth.currentUser && log.authorId === auth.currentUser.uid);
            return (
              <div
                key={log.id}
                className="bg-black/55 border border-white/10 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-white tabular-nums">
                      {log.episode} · Cena {log.sceneNumber} · T{String(log.takeNumber).padStart(2, '0')}
                    </span>
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${ratingLabelClass(log.rating)}`}>
                      {log.rating}
                    </span>
                    <span className="text-white/50 font-mono text-[11px]">
                      {log.sdCard} · {log.lens || '—'} · {log.audioTrack || '—'}
                    </span>
                  </div>
                  {log.notes && (
                    <p className="text-xs text-white/80 leading-relaxed">{log.notes}</p>
                  )}
                  <p className="text-[11px] text-white/45 font-mono tabular-nums">
                    {log.authorName} · {new Date(log.createdAtMs).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteLog(log)}
                    aria-label={`Excluir registro Cena ${log.sceneNumber} Take ${log.takeNumber}`}
                    className="min-h-[40px] min-w-[40px] self-end sm:self-center flex items-center justify-center rounded-lg text-white/45 hover:text-red-400 hover:bg-white/5 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
