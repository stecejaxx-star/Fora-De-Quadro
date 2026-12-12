import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Clock,
  Eye,
  Lock,
  Monitor,
  ShieldCheck,
  Siren,
  Smartphone,
  Wifi,
  X,
} from 'lucide-react';
import { InsertViewMode } from '../utils/liveScriptCues';

interface InsertPropViewProps {
  insertMode: InsertViewMode;
  onChangeInsertMode: (mode: InsertViewMode) => void;
  sinalVerdeSent: boolean;
  onTriggerSinalVerde: () => void;
  onResetSinalVerde: () => void;
  marceloPopupActive: boolean;
  marceloPopupText: string;
  onTriggerMarceloPopup: () => void;
  onDismissMarceloPopup: () => void;
  targetPhoto: string;
  targetInputRef: React.RefObject<HTMLInputElement | null>;
  onTargetPhotoChange: (file: File) => void;
  onExit: () => void;
}

const MODERATION_LOG_LINES = [
  {
    ep: 'EP 01',
    sender: 'Moderador -> Lua',
    text: 'Perfil sem foto (@Observador_00) silenciado após comentar sobre a caneca.',
  },
  {
    ep: 'EP 05',
    sender: '@Luanáticos_Oficial',
    text: 'Conta @Observador00 criada usando servidor local na Zona Sul.',
  },
  {
    ep: 'EP 13',
    sender: 'Moderador -> Dossiê',
    text: 'Cortes fora de contexto do Hater registrados com timestamp.',
  },
  {
    ep: 'EP 17',
    sender: 'Delegacia Cibernética',
    text: 'Prova do repetidor portátil confirmada · Flagrante alinhado.',
  },
  {
    ep: 'EP 20',
    sender: 'Hall Conectado',
    text: 'Áudio da live espelhado em tempo real para equipe tática e Rafael.',
  },
];

export function InsertPropView({
  insertMode,
  onChangeInsertMode,
  sinalVerdeSent,
  onTriggerSinalVerde,
  onResetSinalVerde,
  marceloPopupActive,
  marceloPopupText,
  onTriggerMarceloPopup,
  onDismissMarceloPopup,
  targetPhoto,
  targetInputRef,
  onTargetPhotoChange,
  onExit,
}: InsertPropViewProps) {
  const [clicks, setClicks] = useState(0);
  const [showControlPanel, setShowControlPanel] = useState(false);
  const [cleanTakeMode, setCleanTakeMode] = useState(false);
  const [delayedTakeTimer, setDelayedTakeTimer] = useState<number | null>(null);
  const [nowTime, setNowTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = setInterval(() => {
      setNowTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (clicks >= 3) {
      setShowControlPanel(true);
      setCleanTakeMode(false);
      setClicks(0);
    }
    const t = setTimeout(() => setClicks(0), 1000);
    return () => clearTimeout(t);
  }, [clicks]);

  useEffect(() => {
    if (delayedTakeTimer === null) return;
    if (delayedTakeTimer > 0) {
      const id = setTimeout(() => setDelayedTakeTimer((prev) => (prev !== null ? prev - 1 : null)), 1000);
      return () => clearTimeout(id);
    }
    setDelayedTakeTimer(null);
    onTriggerMarceloPopup();
  }, [delayedTakeTimer, onTriggerMarceloPopup]);

  const startMarceloTableTake = () => {
    onDismissMarceloPopup();
    setCleanTakeMode(true);
    setDelayedTakeTimer(3);
  };

  if (insertMode === 'MARCELO_PHONE') {
    return (
      <div className="relative w-full h-[100dvh] bg-[#040507] flex items-center justify-center overflow-hidden">
        <div className="relative w-full h-full md:h-[min(94dvh,860px)] md:w-[min(100%,calc(min(94dvh,860px)*9/16))] md:rounded-[34px] md:border-[6px] md:border-white/15 bg-gradient-to-b from-[#070a12] via-[#05060a] to-black text-white flex flex-col justify-between overflow-hidden shadow-2xl">
          {/* Secret triple-tap center-top zone to exit Clean Take Mode */}
          <button
            type="button"
            onClick={() => {
              setCleanTakeMode(false);
              setClicks((c) => c + 1);
            }}
            aria-label="Sair do modo câmera limpa ou abrir menu (3 toques)"
            className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-12 z-20 bg-transparent border-0"
          />

          {/* Top Bar (hidden when cleanTakeMode is on so phone close-up is 100% diegetic) */}
          {!cleanTakeMode ? (
            <header className="relative z-30 pt-4 px-4 flex items-center justify-between gap-2 bg-black/50 backdrop-blur-md pb-3 border-b border-white/10">
              <button
                type="button"
                onClick={onExit}
                className="min-h-[40px] px-3 rounded-lg border border-white/15 text-xs uppercase tracking-widest text-white/75 hover:text-white"
              >
                Central
              </button>
              <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => onChangeInsertMode('MODERATION')}
                  className="min-h-[34px] px-2.5 rounded text-[10px] font-bold uppercase tracking-wider text-white/70 hover:text-white"
                >
                  Moderação
                </button>
                <button
                  type="button"
                  onClick={() => onChangeInsertMode('MARCELO_PHONE')}
                  className="min-h-[34px] px-2.5 rounded text-[10px] font-bold uppercase tracking-wider bg-cinema-gold text-accent-fg"
                >
                  Celular Marcelo
                </button>
              </div>
            </header>
          ) : (
            <div className="pt-5 px-6 flex items-center justify-between text-xs text-white/60">
              <span className="font-mono tabular-nums">5G</span>
              <div className="flex items-center gap-2">
                <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-mono tabular-nums">82%</span>
              </div>
            </div>
          )}

          {/* Lockscreen Clock & Status */}
          <div className="flex-1 flex flex-col items-center px-5 pt-10 pb-6 relative">
            <Lock className="w-5 h-5 text-white/45 mb-3" aria-hidden="true" />
            <div className="text-6xl font-light tracking-tight tabular-nums text-white/95">
              {nowTime}
            </div>
            <p className="text-xs uppercase tracking-[0.25em] text-white/45 mt-2">
              Sexta-feira · Sem alertas pendentes
            </p>

            {/* Minimalist @Observador_00 Pop-up Notification (Ep 11 Insert) */}
            <AnimatePresence>
              {marceloPopupActive && (
                <motion.div
                  initial={{ y: -24, opacity: 0, scale: 0.96 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -20, opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', damping: 22, stiffness: 240 }}
                  className="w-full mt-10 bg-[#0d111a]/95 border border-white/20 rounded-2xl p-4 shadow-2xl backdrop-blur-xl"
                >
                  <div className="flex items-start gap-3">
                    {/* Minimalist eye icon identical to @Observador_00 system alert */}
                    <div className="w-10 h-10 rounded-xl bg-black border border-red-500/60 flex items-center justify-center shrink-0">
                      <Eye className="w-5 h-5 text-red-400" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-red-300 truncate">
                          SISTEMA · ALERTA OCULTO
                        </span>
                        <span className="text-[10px] text-white/50 shrink-0">Agora</span>
                      </div>
                      <p className="text-sm font-mono text-white leading-relaxed mt-1.5">
                        {marceloPopupText}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onDismissMarceloPopup}
                      aria-label="Fechar notificação de Marcelo"
                      className="min-h-[40px] min-w-[40px] rounded-full bg-white/10 hover:bg-white/20 text-white/75 hover:text-white flex items-center justify-center shrink-0 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!marceloPopupActive && !cleanTakeMode && (
              <div className="mt-10 w-full rounded-2xl border border-dashed border-white/15 bg-white/5 p-4 text-center space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-cinema-gold">
                  Insert Ep 11 · Cena da Pizza
                </p>
                <p className="text-xs text-white/65 leading-relaxed">
                  Deixe o celular sobre a mesa. Acione pelo <strong>App Set -&gt; Controle</strong> ou use
                  <strong> Take 3s Limpo</strong> abaixo para a tela acender automaticamente durante o close.
                </p>
              </div>
            )}
          </div>

          {/* Operator Controls (Hidden during Clean Take) */}
          {!cleanTakeMode ? (
            <div className="relative z-30 p-4 bg-black/75 border-t border-white/10 space-y-2">
              {delayedTakeTimer !== null && (
                <p className="text-center text-xs font-mono tabular-nums text-cinema-gold uppercase tracking-widest">
                  Disparando pop-up em {delayedTakeTimer}s...
                </p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={marceloPopupActive ? onDismissMarceloPopup : onTriggerMarceloPopup}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider"
                >
                  {marceloPopupActive ? 'Apagar Pop-up' : 'Disparar Pop-up Agora'}
                </button>
                <button
                  type="button"
                  onClick={startMarceloTableTake}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl bg-cinema-gold hover:opacity-95 text-accent-fg font-bold text-xs uppercase tracking-wider"
                >
                  Take 3s Limpo (Mesa)
                </button>
              </div>
            </div>
          ) : (
            <div className="relative z-30 pb-5 px-4 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCleanTakeMode(false);
                  setDelayedTakeTimer(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-full bg-black/75 border border-white/20 text-white/80 hover:text-white text-[11px] font-bold uppercase tracking-widest transition-colors"
              >
                Sair do Modo Mesa
              </button>
              <div className="w-28 h-1 rounded-full bg-white/30" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // MODERATION / POLICE INSERT VIEW (Eps 01, 05, 13, 17, 20)
  return (
    <div className="relative w-full h-[100dvh] bg-[#0b111e] text-slate-100 flex flex-col font-sans overflow-hidden">
      <button
        type="button"
        onClick={() => setClicks((c) => c + 1)}
        aria-label="Abrir controles ocultos de cena"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-12 z-20 bg-transparent border-0 cursor-pointer"
      />

      <header className="w-full pt-4 pb-3 px-4 sm:px-6 flex flex-wrap justify-between items-center gap-3 z-30 border-b border-white/10 bg-black/35">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[42px] text-xs text-white/75 hover:text-white uppercase tracking-widest border border-white/15 px-3.5 py-2 rounded-lg transition-colors"
          >
            Retornar
          </button>
          <span className="text-xs tracking-widest uppercase text-slate-400 font-mono hidden sm:inline">
            MOD_LIVE_EP20
          </span>
        </div>

        <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => onChangeInsertMode('MODERATION')}
            className="min-h-[36px] px-3 rounded text-[11px] font-bold uppercase tracking-wider bg-sky-500 text-black flex items-center gap-1.5"
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Moderação / Polícia</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeInsertMode('MARCELO_PHONE')}
            className="min-h-[36px] px-3 rounded text-[11px] font-bold uppercase tracking-wider text-white/75 hover:text-white flex items-center gap-1.5"
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Celular Marcelo (Ep 11)</span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showControlPanel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6"
          >
            <div className="bg-slate-900 border border-slate-700 w-full max-w-sm p-6 text-center rounded-2xl space-y-4">
              <h2 className="text-white font-bold uppercase tracking-widest text-sm">
                Menu do Diretor (Insert)
              </h2>
              <button
                type="button"
                onClick={() => {
                  onResetSinalVerde();
                  setShowControlPanel(false);
                }}
                className="w-full min-h-[44px] py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold uppercase tracking-widest text-xs"
              >
                Resetar Sinal Verde
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeInsertMode('MARCELO_PHONE');
                  setShowControlPanel(false);
                }}
                className="w-full min-h-[44px] py-3 bg-cinema-gold text-accent-fg rounded-lg font-bold uppercase tracking-widest text-xs"
              >
                Alternar para Celular do Marcelo (Ep 11)
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full min-h-[44px] py-3 bg-red-950/70 hover:bg-red-900 text-red-200 rounded-lg font-bold uppercase tracking-widest text-xs"
              >
                Retornar à Central
              </button>
              <button
                type="button"
                onClick={() => setShowControlPanel(false)}
                className="w-full min-h-[44px] py-3 text-white/60 hover:text-white rounded-lg font-bold uppercase tracking-widest text-xs"
              >
                Fechar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Suspeito + Sinal Verde */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <h1 className="font-bold text-xl sm:text-2xl tracking-widest text-white uppercase">
              Painel <span className="text-sky-400 font-light">Moderação</span>
            </h1>
            <p className="text-xs tracking-[0.18em] text-slate-400 uppercase mt-1">
              Delegacia de Crimes Cibernéticos · Hall Conectado
            </p>
          </div>

          <div className="w-full bg-slate-900/75 border border-slate-700/70 rounded-2xl p-6 flex flex-col items-center gap-4">
            <div className="relative w-40 h-40 bg-[#112240] rounded-full border-2 border-slate-600 overflow-hidden shadow-2xl">
              <img
                src={targetPhoto}
                referrerPolicy="no-referrer"
                alt="Suspeito Marcelo"
                className="object-cover w-full h-full grayscale contrast-125"
              />
              <button
                type="button"
                onClick={() => targetInputRef.current?.click()}
                aria-label="Alterar imagem do suspeito"
                className="absolute bottom-2 inset-x-6 min-h-[36px] bg-black/75 text-white text-[10px] uppercase tracking-widest rounded-lg border border-white/20"
              >
                Trocar Foto
              </button>
              <input
                ref={targetInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onTargetPhotoChange(file);
                }}
              />
            </div>

            <div className="text-center space-y-1">
              <p className="text-xl sm:text-2xl font-bold text-white tracking-wider uppercase">
                Marcelo (@Observador_00)
              </p>
              <p className="text-xs text-slate-400 font-mono tabular-nums tracking-widest">
                REPETIDOR-MAC · 84:C7:EA:09 · NO APARTAMENTO
              </p>
            </div>
          </div>

          <div className="w-full bg-[#1a0b10] border border-red-800/50 p-5 rounded-2xl flex flex-col items-center text-center gap-2">
            <Siren className="text-red-400 w-7 h-7" aria-hidden="true" />
            <span className="text-red-300 font-bold tracking-widest text-sm uppercase">
              Operação de Flagrante — Ep 20
            </span>
            <span className="text-xs text-red-200/75 font-mono">
              {sinalVerdeSent
                ? 'Áudio espelhado · Equipe tática entrando no apartamento.'
                : 'Aguardando surto ao vivo para liberar o arrombamento.'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onTriggerSinalVerde}
              disabled={sinalVerdeSent}
              className={`flex-1 min-h-[56px] py-4 px-5 rounded-xl font-bold text-sm uppercase tracking-widest transition-all ${
                sinalVerdeSent
                  ? 'bg-emerald-700 text-white cursor-default'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg active:scale-[0.98]'
              }`}
            >
              {sinalVerdeSent
                ? 'SINAL VERDE: ENTRAR AGORA!'
                : 'ACIONAR SINAL VERDE (POLÍCIA)'}
            </button>
            {sinalVerdeSent && (
              <button
                type="button"
                onClick={onResetSinalVerde}
                className="min-h-[56px] px-4 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 text-xs font-bold uppercase tracking-widest text-white/80"
              >
                Resetar
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Live Moderation Feed (Notebook Insert Eps 01, 05, 13, 20) */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-700/60 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-white">
                Log Privado da Moderação (Inserts Notebook)
              </h2>
            </div>
            <span className="text-[10px] font-mono text-sky-300 uppercase">Espelhado</span>
          </div>

          <div className="space-y-2.5">
            {MODERATION_LOG_LINES.map((entry) => (
              <div
                key={entry.ep}
                className="bg-black/45 border border-white/10 rounded-xl p-3.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sky-300 uppercase tracking-wider">
                    {entry.sender}
                  </span>
                  <span className="text-[10px] font-mono text-white/50">{entry.ep}</span>
                </div>
                <p className="text-white/85 leading-relaxed">{entry.text}</p>
              </div>
            ))}
          </div>

          <div className="bg-black/50 border border-sky-500/30 rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Bell className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
              <span className="text-xs text-slate-300 truncate">
                Pronto para gravação em notebook (Moderação) ou tablet (Hall Polícia).
              </span>
            </div>
            <Clock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
