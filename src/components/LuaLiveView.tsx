import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Camera,
  Eye,
  Heart,
  Maximize2,
  Minimize2,
  Pin,
  Radio,
  Scan,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  SwitchCamera,
  VideoOff,
  Wifi,
  X,
} from 'lucide-react';
import { PROP_ASSETS } from '../data';
import {
  CueBlock,
  LiveChatMessage,
  LiveScriptCue,
  LIVE_SCRIPT_CUES,
  PushNotificationData,
  filterCuesByBlock,
} from '../utils/liveScriptCues';

interface FloatingHeart {
  id: number;
  offsetX: number;
  color: string;
}

interface LuaLiveViewProps {
  viewerCount: string;
  networkStatus: string;
  chatMessages: LiveChatMessage[];
  pinnedComment: LiveChatMessage | null;
  activeNotification: PushNotificationData | null;
  timerCountdown: number | null;
  onDismissNotification: () => void;
  onNotificationClick?: (notification: PushNotificationData) => void;
  onApplyCue: (cue: LiveScriptCue) => void;
  onAppendCustomChat: (handle: string, text: string) => void;
  onResetChat: () => void;
  onEndLive: () => void;
  onTriggerSpecial: () => void;
  onTriggerPenalty: () => void;
  onTriggerCall: () => void;
  onSwitchRole: () => void;
  onExitProp: () => void;
  isPenaltyActive: boolean;
  onDismissPenalty: () => void;
  userKey?: string;
}

const TONE_HANDLE_COLOR: Record<LiveChatMessage['tone'], string> = {
  fan: 'text-amber-300',
  observer: 'text-red-400',
  ally: 'text-emerald-300',
  rival: 'text-pink-400',
  hater: 'text-orange-400',
  media: 'text-yellow-300',
  mod: 'text-sky-300',
  police: 'text-cyan-300',
  lua: 'text-white',
};

const TONE_BADGE_STYLE: Record<LiveChatMessage['tone'], string> = {
  fan: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
  observer: 'bg-red-600/30 text-red-200 border-red-400/50',
  ally: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
  rival: 'bg-pink-500/20 text-pink-200 border-pink-400/30',
  hater: 'bg-orange-500/25 text-orange-200 border-orange-400/40',
  media: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/30',
  mod: 'bg-sky-500/25 text-sky-200 border-sky-400/40',
  police: 'bg-cyan-500/25 text-cyan-200 border-cyan-400/50',
  lua: 'bg-white/20 text-white border-white/30',
};

export function LuaLiveView({
  viewerCount,
  networkStatus,
  chatMessages,
  pinnedComment,
  activeNotification,
  timerCountdown,
  onDismissNotification,
  onNotificationClick,
  onApplyCue,
  onAppendCustomChat,
  onResetChat,
  onEndLive,
  onTriggerSpecial,
  onTriggerPenalty,
  onTriggerCall,
  onSwitchRole,
  onExitProp,
  isPenaltyActive,
  onDismissPenalty,
  userKey = 'device',
}: LuaLiveViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const prefStorageKey = `fdq-camera-pref-${userKey}`;
  const framingStorageKey = 'fdq-camera-framing';

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraState, setCameraState] = useState<'loading' | 'active' | 'fallback'>('loading');
  const [useSimulatedCamera, setUseSimulatedCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [videoFraming, setVideoFraming] = useState<'contain' | 'cover'>(() => {
    try {
      const saved = localStorage.getItem(framingStorageKey);
      return saved === 'cover' ? 'cover' : 'contain';
    } catch {
      return 'contain';
    }
  });
  const [zoomRange, setZoomRange] = useState<{ min: number; max: number; step: number } | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const [composerText, setComposerText] = useState('');
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [secretClicks, setSecretClicks] = useState(0);
  const [showDirectorDrawer, setShowDirectorDrawer] = useState(false);
  const [drawerBlockFilter, setDrawerBlockFilter] = useState<CueBlock | 'ALL'>('ALL');
  const [customHandle, setCustomHandle] = useState('@Observador_00');
  const [customMsg, setCustomMsg] = useState('');

  const isRequestingCameraRef = useRef(false);

  const saveCameraPreference = (pref: 'real' | 'studio') => {
    try {
      localStorage.setItem(prefStorageKey, pref);
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleVideoFraming = () => {
    setVideoFraming((prev) => {
      const next = prev === 'contain' ? 'cover' : 'contain';
      try {
        localStorage.setItem(framingStorageKey, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setZoomRange(null);
  };

  const acquireCameraStream = async (preferredFacing: 'user' | 'environment'): Promise<MediaStream> => {
    const candidates: MediaStreamConstraints[] = [
      {
        video: {
          facingMode: preferredFacing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      },
      { video: { facingMode: preferredFacing }, audio: false },
      { video: true, audio: false },
    ];

    let lastErr: unknown = null;
    for (const constraints of candidates) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err: any) {
        lastErr = err;
        // If user explicitly denied permission or policy blocked iframe camera, retrying looser constraints won't bypass it
        if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') {
          break;
        }
      }
    }
    throw lastErr || new Error('Câmera indisponível');
  };

  const applyMinimumWideZoom = async (stream: MediaStream) => {
    const track = stream.getVideoTracks()[0];
    if (!track) return;
    try {
      const caps = (track.getCapabilities?.() ?? {}) as {
        zoom?: { min?: number; max?: number; step?: number };
      };
      if (caps.zoom && typeof caps.zoom.min === 'number' && typeof caps.zoom.max === 'number') {
        const minZoom = caps.zoom.min;
        setZoomRange({
          min: minZoom,
          max: caps.zoom.max,
          step: caps.zoom.step || 0.1,
        });
        setZoomLevel(minZoom);
        await track.applyConstraints({
          advanced: [{ zoom: minZoom } as any],
        });
      } else {
        setZoomRange(null);
      }
    } catch {
      // Hardware zoom constraint not supported by this browser/track
    }
  };

  const handleZoomChange = async (nextZoom: number) => {
    setZoomLevel(nextZoom);
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      await track.applyConstraints({
        advanced: [{ zoom: nextZoom } as any],
      });
    } catch {
      // Ignore unsupported runtime zoom adjustments
    }
  };

  const requestCameraAccess = async (preferredFacing: 'user' | 'environment', fromUserGesture = false) => {
    if (isRequestingCameraRef.current && !fromUserGesture) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Navegador sem suporte a captura de câmera. Ative a foto de estúdio abaixo.');
      setCameraState('fallback');
      return;
    }

    isRequestingCameraRef.current = true;
    setUseSimulatedCamera(false);
    setCameraError(null);
    setCameraState('loading');
    stopStream();

    try {
      // Request getUserMedia synchronously before any async permission check so browsers preserve user gesture token
      const stream = await acquireCameraStream(preferredFacing);
      streamRef.current = stream;
      await applyMinimumWideZoom(stream);
      saveCameraPreference('real');
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        try {
          await videoRef.current.play();
        } catch {
          // Some browsers start automatically via autoPlay attribute once metadata arrives
        }
      }
      setCameraState('active');
    } catch (err: any) {
      const inIframe = window.self !== window.top;
      let msg = 'Não foi possível ativar a câmera deste aparelho agora.';
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError' || err?.name === 'SecurityError') {
        msg = inIframe
          ? 'O preview incorporado bloqueou o acesso à câmera. Libere a permissão no navegador ou abra o app diretamente para gravar com a lente real.'
          : 'Permissão bloqueada pelo navegador. Libere a câmera no cadeado da barra de endereço apenas uma vez.';
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        msg = 'Nenhuma câmera física encontrada neste dispositivo.';
      } else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') {
        msg = 'A câmera está em uso por outro aplicativo. Feche outros apps e tente novamente.';
      }
      setCameraError(msg);
      setCameraState('fallback');
    } finally {
      isRequestingCameraRef.current = false;
    }
  };

  const activateSimulatedCamera = (persistChoice = true) => {
    stopStream();
    if (persistChoice) {
      saveCameraPreference('studio');
    }
    setCameraError(null);
    setUseSimulatedCamera(true);
    setCameraState('fallback');
  };

  // Honor saved per-user/device preference & browser permission state so consent is only needed once
  useEffect(() => {
    let active = true;
    let permStatus: PermissionStatus | null = null;

    const initCamera = async () => {
      let savedPref: string | null = null;
      try {
        savedPref = localStorage.getItem(prefStorageKey);
      } catch {
        savedPref = null;
      }

      if (savedPref === 'studio') {
        if (active) activateSimulatedCamera(false);
        return;
      }

      if (navigator.permissions?.query) {
        try {
          permStatus = await navigator.permissions.query({ name: 'camera' as PermissionName });
          if (!active) return;

          permStatus.onchange = () => {
            if (!active) return;
            if (permStatus?.state === 'granted' && localStorage.getItem(prefStorageKey) !== 'studio') {
              void requestCameraAccess(facingMode, false);
            }
          };

          if (permStatus.state === 'granted' || savedPref === 'real') {
            void requestCameraAccess('user', false);
            return;
          }

          if (permStatus.state === 'denied') {
            const inIframe = window.self !== window.top;
            setCameraError(
              inIframe
                ? 'O preview incorporado restringiu a câmera. Abra fora do preview ou use a Foto de Estúdio salva neste aparelho.'
                : 'A permissão da câmera está bloqueada neste navegador. Libere uma única vez no cadeado da URL ou salve o modo Estúdio.'
            );
            setCameraState('fallback');
            return;
          }

          // First-time prompt: ask cleanly once via user tap or remember choice
          setCameraState('fallback');
          return;
        } catch {
          // Permissions API without 'camera' descriptor support (e.g. Safari/iOS)
        }
      }

      if (savedPref === 'real') {
        void requestCameraAccess('user', false);
      } else {
        setCameraState('fallback');
      }
    };

    void initCamera();
    return () => {
      active = false;
      if (permStatus) permStatus.onchange = null;
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefStorageKey]);

  // Keep chat scrolled to newest comment
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Secret triple-tap corner OR Shift+D keyboard shortcut to open Director Cue Drawer
  useEffect(() => {
    if (secretClicks >= 3) {
      setShowDirectorDrawer(true);
      setSecretClicks(0);
    }
    const t = setTimeout(() => setSecretClicks(0), 1100);
    return () => clearTimeout(t);
  }, [secretClicks]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toLowerCase() === 'd') {
        setShowDirectorDrawer((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const spawnHeartBurst = (count = 3) => {
    const palette = ['#ef4444', '#f43f5e', '#fb7185', '#d4af37'];
    const created: FloatingHeart[] = Array.from({ length: count }, (_, idx) => ({
      id: Date.now() + Math.random() + idx,
      offsetX: Math.round((Math.random() - 0.5) * 44),
      color: palette[Math.floor(Math.random() * palette.length)],
    }));
    setHearts((prev) => [...prev.slice(-18), ...created]);
    setTimeout(() => {
      const ids = new Set(created.map((c) => c.id));
      setHearts((prev) => prev.filter((h) => !ids.has(h.id)));
    }, 1600);
  };

  const handleSendLuaComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = composerText.trim();
    if (!trimmed) return;
    onAppendCustomChat('@luamendes', trimmed);
    setComposerText('');
  };

  const filteredCues = filterCuesByBlock(drawerBlockFilter);

  return (
    <div className="w-full h-[100dvh] bg-[#04060c] flex items-center justify-center overflow-hidden">
      {/* Vertical 9:16 Live Stream Viewport (fullscreen on mobile, studio phone frame on desktop) */}
      <div className="relative w-full h-full md:h-[min(95dvh,880px)] md:w-[min(100%,calc(min(95dvh,880px)*9/16))] md:rounded-[34px] md:border-[6px] md:border-white/15 md:shadow-2xl bg-black overflow-hidden flex flex-col select-none">
        {/* Background Layer: Real Camera or Opt-In Studio Portrait */}
        <div className="absolute inset-0 z-0 bg-[#05070d]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full ${
              videoFraming === 'contain' ? 'object-contain bg-black' : 'object-cover'
            } transition-opacity duration-300 ${
              cameraState === 'active' ? 'opacity-100' : 'opacity-0'
            } ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />
          {useSimulatedCamera && cameraState !== 'active' && (
            <img
              src={PROP_ASSETS.luaPortrait}
              alt="Simulação de estúdio da transmissão de Lua Mendes"
              className="w-full h-full object-cover opacity-90"
            />
          )}
          {/* Top and bottom cinematic contrast scrims so chat/HUD always stay legible */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/85 pointer-events-none" />
        </div>

        {/* Camera Loading / Viewfinder Prompt (shown only when real camera is off and simulation isn't opted-in) */}
        {cameraState !== 'active' && !useSimulatedCamera && (
          <div className="absolute inset-x-4 top-20 z-30 flex justify-center pointer-events-auto">
            <div className="w-full max-w-xs rounded-2xl bg-black/85 backdrop-blur-md border border-white/15 p-4 text-center space-y-3 shadow-2xl">
              <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mx-auto">
                <Camera className="w-5 h-5 text-cinema-gold" aria-hidden="true" />
              </div>
              {cameraState === 'loading' ? (
                <div className="space-y-2">
                  <p className="text-xs text-white/85 uppercase tracking-widest">
                    Ativando lente sem zoom...
                  </p>
                  <button
                    type="button"
                    onClick={() => activateSimulatedCamera(true)}
                    className="min-h-[40px] w-full rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-[11px] uppercase tracking-wider"
                  >
                    Usar Foto de Estúdio
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-white">
                      Permissão Única da Câmera
                    </p>
                    <p className="text-[11px] text-white/75 leading-relaxed">
                      {cameraError ||
                        'Autorize a câmera apenas uma vez neste aparelho para abrir frontal ou traseira sem recorte automático.'}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void requestCameraAccess(facingMode, true);
                      }}
                      className="min-h-[44px] w-full rounded-xl bg-cinema-gold text-accent-fg font-bold text-xs uppercase tracking-wider"
                    >
                      Ativar Câmera Real
                    </button>
                    <button
                      type="button"
                      onClick={() => activateSimulatedCamera(true)}
                      className="min-h-[44px] w-full rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs uppercase tracking-wider"
                    >
                      Usar Foto de Estúdio (Salvar neste aparelho)
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Hidden Triple-Tap Center-Top Zone (Invisible during filming close-ups, never blocks right action buttons) */}
        <button
          type="button"
          onClick={() => setSecretClicks((c) => c + 1)}
          aria-label="Abrir painel de deixas da direção (3 toques)"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-12 z-20 bg-transparent border-0"
        />

        {/* Timer countdown chip when remote cue has 3s/30s delay */}
        {timerCountdown !== null && (
          <div className="absolute top-16 left-4 z-30 bg-black/80 border border-red-500/60 px-3 py-1 rounded-full">
            <span className="text-[11px] font-mono tabular-nums text-red-300 uppercase tracking-widest">
              Deixa: {timerCountdown}s
            </span>
          </div>
        )}

        {/* Wi-Fi Repeater Critical Banner (Ep 05) */}
        <AnimatePresence>
          {isPenaltyActive && (
            <motion.button
              type="button"
              initial={{ y: -120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -120, opacity: 0 }}
              onClick={onDismissPenalty}
              className="absolute top-0 inset-x-0 z-40 bg-red-700/95 backdrop-blur-md text-white px-4 pt-5 pb-4 text-left shadow-2xl border-b border-red-400/50"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5 text-red-100" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wider">
                    Alerta Técnico: Repetidor Portátil Detectado
                  </p>
                  <p className="text-[11px] text-red-100/90 mt-1 leading-snug">
                    Sinal clonado próximo ao corredor com acesso à câmera e rede local. Toque para fechar.
                  </p>
                </div>
              </div>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Slide-down Push Notification (Direct / SMS / WhatsApp / Interfone / Delegacia) */}
        <AnimatePresence>
          {activeNotification && !isPenaltyActive && (
            <motion.div
              initial={{ y: -110, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -110, opacity: 0 }}
              transition={{ type: 'spring', damping: 24, stiffness: 260 }}
              className="absolute top-3 inset-x-3 z-40"
            >
              <div
                className={`rounded-2xl p-3.5 backdrop-blur-xl shadow-2xl border ${
                  activeNotification.urgent
                    ? 'bg-[#1a0b12]/92 border-red-500/60'
                    : 'bg-[#0f172a]/92 border-white/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onNotificationClick?.(activeNotification)}
                    className="flex-1 flex items-start gap-3 text-left min-w-0"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        activeNotification.urgent ? 'bg-red-600' : 'bg-sky-600'
                      }`}
                    >
                      <Bell className="w-4 h-4 text-white" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/70 truncate">
                          {activeNotification.app}
                        </span>
                        <span className="text-[10px] text-white/50 shrink-0">Agora</span>
                      </div>
                      <p className="text-xs font-bold text-white truncate mt-0.5">
                        {activeNotification.sender}
                      </p>
                      <p className="text-xs text-white/85 mt-0.5 leading-snug line-clamp-3">
                        {activeNotification.text}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={onDismissNotification}
                    aria-label="Fechar notificação"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-white/55 hover:text-white hover:bg-white/10 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top LUME Live HUD Bar */}
        <header className="relative z-30 pt-4 px-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 bg-black/45 backdrop-blur-md border border-white/15 rounded-full pl-1.5 pr-3 py-1">
            <img
              src={PROP_ASSETS.luaPortrait}
              alt="@luamendes"
              className="w-8 h-8 rounded-full object-cover border border-white/40 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-white truncate">@luamendes</span>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-rose-600 text-white px-1.5 py-0.5 rounded">
                  AO VIVO
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-white/75">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold">
                  <Eye className="w-3 h-3 text-white/70" aria-hidden="true" />
                  {viewerCount}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 truncate text-white/65">
                  <Wifi className="w-3 h-3" aria-hidden="true" />
                  {networkStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleVideoFraming}
              aria-label={
                videoFraming === 'contain'
                  ? 'Alternar para tela cheia com recorte'
                  : 'Alternar para câmera 1x sem corte'
              }
              title={videoFraming === 'contain' ? 'Enquadramento: 1x Sem Corte' : 'Enquadramento: Tela Cheia'}
              className="min-h-[44px] min-w-[44px] rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white hover:bg-black/75 flex items-center justify-center transition-colors"
            >
              {videoFraming === 'contain' ? (
                <Scan className="w-4 h-4 text-cinema-gold" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                const nextFacing = facingMode === 'user' ? 'environment' : 'user';
                setFacingMode(nextFacing);
                if (!useSimulatedCamera) {
                  void requestCameraAccess(nextFacing, true);
                }
              }}
              aria-label="Alternar câmera frontal e traseira"
              title="Inverter Câmera"
              className="min-h-[44px] min-w-[44px] rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white hover:bg-black/75 flex items-center justify-center transition-colors"
            >
              <SwitchCamera className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowDirectorDrawer(true)}
              aria-label="Abrir painel de deixas da live"
              title="Deixas e Comentários (Shift+D)"
              className="min-h-[44px] min-w-[44px] rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white/85 hover:text-white hover:bg-black/75 flex items-center justify-center transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onEndLive}
              aria-label="Voltar para tela inicial do celular"
              title="Tela Inicial do Celular"
              className="min-h-[44px] min-w-[44px] rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white/85 hover:text-white hover:bg-black/75 flex items-center justify-center transition-colors"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onExitProp}
              aria-label="Sair para a Central"
              title="Sair para a Central"
              className="min-h-[44px] min-w-[44px] rounded-full bg-red-950/75 backdrop-blur-md border border-red-400/35 text-red-200 hover:bg-red-800 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Center Spacer + Floating Hearts Animation Layer */}
        <div className="relative flex-1 z-10 pointer-events-none">
          <div className="absolute bottom-2 right-5 w-16 h-64 overflow-visible">
            <AnimatePresence>
              {hearts.map((h) => (
                <motion.div
                  key={h.id}
                  initial={{ y: 0, x: h.offsetX, opacity: 1, scale: 0.7 }}
                  animate={{ y: -210, x: h.offsetX + (h.offsetX % 16) - 8, opacity: 0, scale: 1.25 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.45, ease: 'easeOut' }}
                  className="absolute bottom-0 right-2"
                >
                  <Heart
                    className="w-6 h-6 drop-shadow"
                    style={{ color: h.color, fill: h.color }}
                    aria-hidden="true"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Live Social Overlay: Pinned Comment + Chat + Composer */}
        <div className="relative z-20 px-3.5 pb-4 pt-2 space-y-2.5">
          {/* Pinned Comment Slot */}
          {pinnedComment && (
            <div
              className={`rounded-xl p-2.5 backdrop-blur-md border shadow-lg ${
                pinnedComment.tone === 'observer'
                  ? 'bg-red-950/75 border-red-500/50'
                  : pinnedComment.tone === 'police'
                  ? 'bg-cyan-950/80 border-cyan-400/50'
                  : 'bg-black/70 border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Pin className="w-3 h-3 text-white/80 shrink-0" aria-hidden="true" />
                  <span
                    className={`text-[11px] font-bold truncate ${
                      TONE_HANDLE_COLOR[pinnedComment.tone]
                    }`}
                  >
                    {pinnedComment.handle}
                  </span>
                </div>
                <span
                  className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border font-bold shrink-0 ${
                    TONE_BADGE_STYLE[pinnedComment.tone]
                  }`}
                >
                  {pinnedComment.badge || 'Fixado'}
                </span>
              </div>
              <p className="text-xs text-white leading-snug">{pinnedComment.text}</p>
            </div>
          )}

          {/* Scrolling Chat Feed */}
          <div
            aria-label="Chat da transmissão ao vivo"
            className="max-h-44 overflow-y-auto space-y-1.5 pr-12 no-scrollbar"
          >
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className="bg-black/45 backdrop-blur-sm rounded-xl px-2.5 py-1.5 border border-white/10 text-xs leading-snug"
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`font-bold ${TONE_HANDLE_COLOR[msg.tone]}`}>{msg.handle}</span>
                  {msg.badge && (
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded border ${
                        TONE_BADGE_STYLE[msg.tone]
                      }`}
                    >
                      {msg.badge}
                    </span>
                  )}
                </div>
                <p className="text-white/95 mt-0.5">{msg.text}</p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Comment Composer + Heart Action */}
          <form onSubmit={handleSendLuaComment} className="flex items-center gap-2 pt-1">
            <label htmlFor="lua-live-comment" className="sr-only">
              Enviar comentário na live
            </label>
            <input
              id="lua-live-comment"
              type="text"
              value={composerText}
              onChange={(e) => setComposerText(e.target.value)}
              placeholder="Comentar como @luamendes..."
              className="flex-1 min-h-[44px] bg-black/60 backdrop-blur-md border border-white/25 rounded-full px-4 text-xs text-white placeholder:text-white/55 focus:outline-none focus:border-cinema-gold"
            />
            {composerText.trim() && (
              <button
                type="submit"
                aria-label="Enviar comentário"
                className="min-h-[44px] min-w-[44px] rounded-full bg-cinema-gold text-accent-fg flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => spawnHeartBurst(4)}
              aria-label="Enviar coração na live"
              className="min-h-[44px] min-w-[44px] rounded-full bg-rose-600/85 hover:bg-rose-500 border border-rose-400/50 text-white flex items-center justify-center shrink-0 active:scale-90 transition-transform"
            >
              <Heart className="w-5 h-5 fill-white" />
            </button>
          </form>
        </div>

        {/* Director / Operator Cue Drawer (Activated via icon, Shift+D, or triple-tap top-right) */}
        <AnimatePresence>
          {showDirectorDrawer && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col p-4 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-cinema-gold">
                    Central da Live · LUME / Set
                  </h2>
                  <p className="text-[11px] text-white/60 mt-0.5">
                    Ative deixas de toda a série, câmera real ou mensagens manuais.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDirectorDrawer(false)}
                  aria-label="Fechar central da live"
                  className="min-h-[44px] min-w-[44px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Camera + Quick Effects Row */}
              <div className="space-y-2 py-3 border-b border-white/10">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (useSimulatedCamera) {
                        setShowDirectorDrawer(false);
                        void requestCameraAccess(facingMode, true);
                      } else {
                        activateSimulatedCamera(true);
                      }
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5"
                  >
                    {useSimulatedCamera ? (
                      <>
                        <Camera className="w-3.5 h-3.5 text-cinema-gold" aria-hidden="true" />
                        <span>Ativar Câmera Real</span>
                      </>
                    ) : (
                      <>
                        <VideoOff className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                        <span>Foto Estúdio ({cameraState})</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleVideoFraming}
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5"
                  >
                    <Scan className="w-3.5 h-3.5 text-cinema-gold" aria-hidden="true" />
                    <span>{videoFraming === 'contain' ? '1x Sem Corte' : 'Tela Cheia'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerSpecial();
                      setShowDirectorDrawer(false);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-red-950/70 border border-red-500/40 text-[11px] font-bold text-red-200"
                  >
                    SMS Link Armário (Ep 05)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerCall();
                      setShowDirectorDrawer(false);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-[11px] font-bold text-emerald-200"
                  >
                    Ligação Eco (Ep 03)
                  </button>
                </div>

                {zoomRange && (
                  <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 flex items-center gap-3">
                    <label htmlFor="lua-camera-zoom" className="text-[10px] font-bold uppercase tracking-wider text-white/75 shrink-0">
                      Zoom ({zoomLevel.toFixed(1)}x)
                    </label>
                    <input
                      id="lua-camera-zoom"
                      type="range"
                      min={zoomRange.min}
                      max={zoomRange.max}
                      step={zoomRange.step}
                      value={zoomLevel}
                      onChange={(e) => {
                        void handleZoomChange(Number(e.target.value));
                      }}
                      className="flex-1 accent-cinema-gold"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onResetChat();
                    setShowDirectorDrawer(false);
                  }}
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-white/80"
                >
                  Limpar Chat &amp; Avisos
                </button>
              </div>

              {/* Quick Manual Character Comment */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!customMsg.trim()) return;
                  onAppendCustomChat(customHandle, customMsg.trim());
                  setCustomMsg('');
                  setShowDirectorDrawer(false);
                }}
                className="py-3 border-b border-white/10 space-y-2"
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/60 block">
                  Injetar Comentário Imediato no Chat
                </span>
                <div className="flex gap-2">
                  <select
                    aria-label="Personagem do comentário"
                    value={customHandle}
                    onChange={(e) => setCustomHandle(e.target.value)}
                    className="min-h-[40px] bg-black border border-white/20 rounded-lg px-2 text-xs text-white"
                  >
                    <option value="@Observador_00">@Observador_00</option>
                    <option value="@Luanáticos_Oficial">@Luanáticos_Oficial</option>
                    <option value="@clara.oficial">Clara</option>
                    <option value="@bianca.vibe">Bianca</option>
                    <option value="@critica_real">Hater</option>
                    <option value="@LeoVasconcelosTV">Léo</option>
                    <option value="@mod_oficial">Moderador</option>
                    <option value="Polícia_Ciber">Polícia</option>
                  </select>
                  <input
                    type="text"
                    aria-label="Texto do comentário instantâneo"
                    value={customMsg}
                    onChange={(e) => setCustomMsg(e.target.value)}
                    placeholder="Fala no chat ao vivo..."
                    className="flex-1 min-w-0 min-h-[40px] bg-black border border-white/20 rounded-lg px-2.5 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] px-3 bg-cinema-gold text-accent-fg rounded-lg text-xs font-bold uppercase"
                  >
                    Enviar
                  </button>
                </div>
              </form>

              {/* Block Filter Pills */}
              <div className="flex items-center gap-1.5 py-2.5 overflow-x-auto no-scrollbar shrink-0">
                {(
                  [
                    { id: 'ALL', label: 'Todos (22)' },
                    { id: 'BLOCO_1', label: 'Bloco 1 (01-05)' },
                    { id: 'BLOCO_2', label: 'Bloco 2 (06-10)' },
                    { id: 'BLOCO_3', label: 'Bloco 3 (11-15)' },
                    { id: 'BLOCO_4', label: 'Bloco 4 (16-20)' },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setDrawerBlockFilter(b.id)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      drawerBlockFilter === b.id
                        ? 'bg-cinema-gold text-accent-fg'
                        : 'bg-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>

              {/* Cue List */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {filteredCues
                  .filter((c) => c.target !== 'INSERT')
                  .map((cue) => (
                    <button
                      key={cue.id}
                      type="button"
                      onClick={() => {
                        onApplyCue(cue);
                        setShowDirectorDrawer(false);
                      }}
                      className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-cinema-gold">
                          {cue.episode}
                        </span>
                        {cue.viewerCount && (
                          <span className="text-[10px] font-mono tabular-nums text-white/60">
                            {cue.viewerCount} viewers
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white mt-0.5">{cue.title}</p>
                      <p className="text-[11px] text-white/60 mt-0.5 leading-snug">{cue.subtitle}</p>
                    </button>
                  ))}
              </div>

              {/* Footer Mode Switch */}
              <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTriggerPenalty();
                    setShowDirectorDrawer(false);
                  }}
                  className="min-h-[42px] bg-red-900/40 text-red-200 rounded-lg text-[11px] font-bold uppercase"
                >
                  Alerta Wi-Fi (Ep 05)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDirectorDrawer(false);
                    onSwitchRole();
                  }}
                  className="min-h-[42px] bg-slate-800 text-slate-200 rounded-lg text-[11px] font-bold uppercase flex items-center justify-center gap-1.5"
                >
                  <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Trocar Módulo</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
