import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Monitor,
  Smartphone,
  Radio,
  Bell,
  MessageCircle,
  Camera,
  Music,
  Settings,
  Image as ImageIcon,
  Map,
  Phone,
  Mail,
  CloudSun,
  Clock,
  Calculator,
  Book,
  Heart,
  Wallet,
  Youtube,
  Twitter,
  MessageSquare,
  Wifi,
  Lock,
  Eye,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { PROP_ASSETS, PROJECT_DETAILS } from './data';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { compressImageFile } from './utils/imageCompression';
import { useToast } from './components/ToastProvider';
import {
  DEFAULT_INITIAL_CHAT,
  InsertViewMode,
  LIVE_SCRIPT_CUES,
  LiveChatMessage,
  LiveScriptCue,
  PropLuaMode,
  PushNotificationData,
  appendLiveChatMessages,
} from './utils/liveScriptCues';
import { shouldProcessRemotePropSnapshot } from './utils/productionLogic';
import { LuaLiveView } from './components/LuaLiveView';
import { InsertPropView } from './components/InsertPropView';

interface PropSimulatorProps {
  onExit: () => void;
  forceRole?: 'LUA' | 'INSERT' | 'MARCELO' | 'LUCAS' | 'CARMEM';
}

type PropRole = 'CHOICE' | 'LUA' | 'INSERT';

function normalizeInitialRole(forceRole?: PropSimulatorProps['forceRole']): PropRole {
  if (forceRole === 'INSERT' || forceRole === 'CARMEM' || forceRole === 'MARCELO') return 'INSERT';
  if (forceRole === 'LUA' || forceRole === 'LUCAS') return 'LUA';
  return 'LUA';
}

function resolveChatToneFromHandle(handle: string): LiveChatMessage['tone'] {
  const lower = handle.toLowerCase();
  if (lower.includes('observador') || lower.includes('eletrônica')) return 'observer';
  if (lower.includes('luanáticos') || lower.includes('luanaticos')) return 'fan';
  if (lower.includes('clara')) return 'ally';
  if (lower.includes('bianca')) return 'rival';
  if (lower.includes('hater') || lower.includes('critica')) return 'hater';
  if (lower.includes('leo')) return 'media';
  if (lower.includes('polícia') || lower.includes('delegacia')) return 'police';
  if (lower.includes('mod')) return 'mod';
  if (lower.includes('lua')) return 'lua';
  return 'fan';
}

function ForaDeQuadroPropImpl({ onExit, forceRole = 'LUA' }: PropSimulatorProps) {
  const { showToast } = useToast();
  const [role, setRole] = useState<PropRole>(() => normalizeInitialRole(forceRole));
  const [mode, setMode] = useState<PropLuaMode>('PHONE_HOME');
  const [actionResult, setActionResult] = useState<'ACCEPTED' | 'REJECTED' | null>(null);
  const [clicks, setClicks] = useState(0);
  const [timer, setTimer] = useState<number | null>(null);
  const [timerAction, setTimerAction] = useState<
    'SPECIAL' | 'PENALTY' | 'SPLASH_END' | 'CALL' | null
  >(null);

  // Live LUME state for Celular da Lua
  const [viewerCount, setViewerCount] = useState('12.4K');
  const [networkStatus, setNetworkStatus] = useState('Wi-Fi Estável');
  const [chatMessages, setChatMessages] = useState<LiveChatMessage[]>(DEFAULT_INITIAL_CHAT);
  const [pinnedComment, setPinnedComment] = useState<LiveChatMessage | null>(null);
  const [activeNotification, setActiveNotification] = useState<PushNotificationData | null>(null);
  const [pendingCue, setPendingCue] = useState<LiveScriptCue | null>(null);

  // Dual Insert state (Moderation Ep 20 + Marcelo Ep 11 Phone)
  const [insertMode, setInsertMode] = useState<InsertViewMode>(() =>
    forceRole === 'MARCELO' ? 'MARCELO_PHONE' : 'MODERATION'
  );
  const [sinalVerdeSent, setSinalVerdeSent] = useState(false);
  const [marceloPopupActive, setMarceloPopupActive] = useState(false);
  const [marceloPopupText, setMarceloPopupText] = useState(
    '@OBSERVADOR_00: "O CAFÉ COM ELA ESTÁ AGRADÁVEL? NÃO ESQUECE DE APAGAR OS LOGS DO ROTEADOR DO CORREDOR."'
  );

  const [showControlPanel, setShowControlPanel] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [targetPhoto, setTargetPhoto] = useState(
    () => localStorage.getItem('fdqMarceloPhoto') || PROP_ASSETS.marceloPortrait
  );
  const targetInputRef = useRef<HTMLInputElement>(null);
  const lastProcessedNonceRef = useRef<number | null>(null);
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  const playSound = useCallback((type: 'notify' | 'alarm' = 'notify') => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'notify') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(840, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1240, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.45);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(420, ctx.currentTime);
        osc.frequency.setValueAtTime(640, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch {
      // Audio playback blocked before user gesture
    }
  }, []);

  const triggerVibration = useCallback((pattern: number[] = [200, 100, 200]) => {
    if (navigator.vibrate) navigator.vibrate(pattern);
  }, []);

  const applyLiveCueImmediate = useCallback(
    (cue: Partial<LiveScriptCue> & { sinalVerde?: boolean | null; marceloPopup?: string | null }) => {
      if (cue.viewerCount) setViewerCount(cue.viewerCount);
      if (cue.networkStatus) setNetworkStatus(cue.networkStatus);
      if (cue.pinMessage !== undefined) setPinnedComment(cue.pinMessage ?? null);
      if (cue.chatMessages && cue.chatMessages.length > 0) {
        setChatMessages((prev) => appendLiveChatMessages(prev, cue.chatMessages!));
      }
      if (cue.notification) {
        setActiveNotification(cue.notification);
        playSound('notify');
        triggerVibration([140, 60, 140]);
      }
      if (cue.insertMode) {
        setInsertMode(cue.insertMode);
      }
      if (cue.marceloPopup) {
        setMarceloPopupText(cue.marceloPopup);
        setMarceloPopupActive(true);
        playSound('notify');
        triggerVibration([200, 100, 200]);
      }
      if (cue.sinalVerde) {
        setSinalVerdeSent(true);
        playSound('alarm');
        triggerVibration([250, 100, 250]);
      }
    },
    [playSound, triggerVibration]
  );

  // Sync remote commands from Firestore scene_state/prop_phone
  useEffect(() => {
    let isInitialSnapshot = true;
    const unsub = onSnapshot(
      doc(db, 'scene_state', 'prop_phone'),
      (docSnap) => {
        if (!docSnap.exists()) {
          isInitialSnapshot = false;
          return;
        }
        const data = docSnap.data();

        // Always ignore initial snapshot on mount (even if cueNonce is absent) so phones stay on home/clean idle
        const check = shouldProcessRemotePropSnapshot(
          isInitialSnapshot,
          lastProcessedNonceRef.current,
          data.cueNonce
        );
        isInitialSnapshot = false;
        lastProcessedNonceRef.current = check.nextNonce;
        if (!check.shouldProcess) {
          return;
        }

        if (data.command === 'INSERT_SIGNAL' || data.command === 'CARMEM_SEND_ROUTE') {
          if (role === 'INSERT') {
            if (data.insertMode) setInsertMode(data.insertMode);
            setSinalVerdeSent(true);
            playSound('notify');
            triggerVibration([200, 100, 200]);
          }
          if (role === 'LUA') {
            applyLiveCueImmediate({
              viewerCount: data.viewerCount,
              networkStatus: data.networkStatus,
              pinMessage: data.pinMessage,
              chatMessages: data.chatMessages,
              notification: data.notification,
            });
          }
          return;
        }

        if (data.command === 'INSERT_RESET') {
          if (role === 'INSERT') {
            setSinalVerdeSent(false);
            setMarceloPopupActive(false);
          }
          return;
        }

        if (role === 'INSERT') {
          if (data.insertMode) setInsertMode(data.insertMode);
          if (data.marceloPopup) {
            setMarceloPopupText(data.marceloPopup);
            setMarceloPopupActive(true);
            playSound('notify');
            triggerVibration([200, 100, 200]);
          }
        }

        if (role === 'LUA') {
          const delay = typeof data.timer === 'number' ? data.timer : 0;
          if (
            data.command === 'SPECIAL' ||
            data.command === 'PENALTY' ||
            data.command === 'CALL' ||
            data.command === 'COLOMBIANO_CALL'
          ) {
            const mappedAction = data.command === 'COLOMBIANO_CALL' ? 'CALL' : data.command;
            if (delay > 0) {
              setPendingCue({
                id: data.cueId || 'remote',
                episode: data.episode || 'AO VIVO',
                block: 'BLOCO_1',
                title: '',
                subtitle: '',
                target: 'LUA',
                viewerCount: data.viewerCount,
                networkStatus: data.networkStatus,
                pinMessage: data.pinMessage,
                chatMessages: data.chatMessages,
                notification: data.notification,
              });
              setTimerAction(mappedAction);
              setTimer(delay);
            } else {
              applyLiveCueImmediate({
                viewerCount: data.viewerCount,
                networkStatus: data.networkStatus,
                pinMessage: data.pinMessage,
                chatMessages: data.chatMessages,
                notification: data.notification,
              });
              setMode(mappedAction);
              playSound('alarm');
            }
            triggerVibration([100, 50, 100]);
          } else if (data.command === 'NORMAL') {
            setMode('NORMAL');
            setTimer(null);
            setTimerAction(null);
            applyLiveCueImmediate({
              viewerCount: data.viewerCount,
              networkStatus: data.networkStatus,
              pinMessage: data.pinMessage,
              chatMessages: data.chatMessages,
              notification: data.notification,
            });
          }
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, 'scene_state/prop_phone')
    );
    return () => unsub();
  }, [role, playSound, triggerVibration, applyLiveCueImmediate]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (role !== 'CHOICE') {
      const presenceKey = forceRole === 'MARCELO' ? 'MARCELO' : role;
      const updatePresence = async () => {
        try {
          await setDoc(
            doc(db, 'scene_state', 'presence'),
            { [presenceKey]: Date.now() },
            { merge: true }
          );
        } catch {
          // Presence heartbeat is best-effort
        }
      };
      updatePresence();
      interval = setInterval(updatePresence, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [role, forceRole]);

  useEffect(() => {
    let wakeLock: any = null;
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch {
        // Ignore wakeLock permission refusals
      }
    };
    if (role !== 'CHOICE') {
      requestWakeLock();
    }
    return () => {
      if (wakeLock) wakeLock.release().catch(() => {});
    };
  }, [role]);

  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (clicks >= 3) {
      setShowControlPanel(true);
      setClicks(0);
    }
    const t = setTimeout(() => setClicks(0), 1000);
    return () => clearTimeout(t);
  }, [clicks]);

  useEffect(() => {
    if (timer !== null && timer > 0) {
      const id = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(id);
    } else if (timer === 0 && timerAction) {
      if (timerAction === 'SPLASH_END') {
        setMode('NORMAL');
      } else {
        setMode(timerAction);
      }
      if (pendingCue) {
        applyLiveCueImmediate(pendingCue);
        setPendingCue(null);
      }
      setTimerAction(null);
      setTimer(null);
      playSound('alarm');
      triggerVibration([120, 60, 120]);
    }
  }, [timer, timerAction, pendingCue, applyLiveCueImmediate, playSound, triggerVibration]);

  const handleTargetPhotoChange = async (file: File) => {
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 480,
        maxHeight: 480,
        initialQuality: 0.82,
        maxBase64Bytes: 400_000,
      });
      setTargetPhoto(compressed);
      localStorage.setItem('fdqMarceloPhoto', compressed);
      showToast('Foto do suspeito atualizada neste dispositivo.', 'success');
    } catch (err: any) {
      showToast('Erro ao atualizar imagem: ' + err.message, 'error');
    }
  };

  const handleApplyCueLocally = (cue: LiveScriptCue) => {
    applyLiveCueImmediate(cue);
    if (cue.luaMode) {
      setMode(cue.luaMode);
    } else {
      setMode('NORMAL');
    }
  };

  const handleAppendCustomChat = (handle: string, text: string) => {
    const tone = resolveChatToneFromHandle(handle);
    setChatMessages((prev) =>
      appendLiveChatMessages(prev, [
        {
          id: 'manual',
          handle,
          text,
          tone,
        },
      ])
    );
  };

  const handleResetChat = () => {
    setChatMessages(DEFAULT_INITIAL_CHAT);
    setPinnedComment(null);
    setActiveNotification(null);
    setViewerCount('12.4K');
    setNetworkStatus('Wi-Fi Estável');
  };

  if (role === 'CHOICE') {
    return (
      <div className="w-full h-[100dvh] bg-[#050505] text-white flex flex-col p-6 items-center justify-center space-y-6 relative">
        <button
          type="button"
          onClick={onExit}
          aria-label="Fechar simulador"
          className="absolute top-4 right-4 z-50 min-h-[44px] min-w-[44px] flex items-center justify-center bg-red-950/60 text-red-400 rounded-full hover:bg-red-900 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center mb-2 text-center">
          <div className="w-16 h-16 rounded-2xl bg-cinema-gold/10 border border-cinema-gold/30 flex items-center justify-center mb-4">
            <Radio className="w-8 h-8 text-cinema-gold" aria-hidden="true" />
          </div>
          <h1 className="font-title text-2xl uppercase tracking-widest text-cinema-gold">
            Definir Tela de Cena
          </h1>
          <p className="text-xs text-white/55 uppercase tracking-widest mt-1">
            {PROJECT_DETAILS.title}
          </p>
        </div>

        <div className="w-full max-w-md space-y-4">
          <button
            type="button"
            onClick={() => {
              setRole('LUA');
              setMode('PHONE_HOME');
            }}
            className="w-full min-h-[88px] bg-[#0a1324] border border-blue-500/30 p-6 rounded-2xl flex flex-col items-center gap-3 hover:bg-[#112240] transition active:scale-[0.98]"
          >
            <Smartphone className="w-8 h-8 text-blue-400" aria-hidden="true" />
            <div className="text-center">
              <span className="block font-bold text-lg text-white">Celular da Lua</span>
              <span className="text-xs text-blue-300/80 uppercase tracking-widest">
                LUME Live com Câmera Real &amp; @Observador_00
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole('INSERT')}
            className="w-full min-h-[88px] bg-[#141720] border border-slate-600/50 p-6 rounded-2xl flex flex-col items-center gap-3 hover:bg-slate-800 transition active:scale-[0.98]"
          >
            <Monitor className="w-8 h-8 text-slate-300" aria-hidden="true" />
            <div className="text-center">
              <span className="block font-bold text-lg text-white">Módulo Insert</span>
              <span className="text-xs text-slate-400 uppercase tracking-widest">
                Moderação Ep 20 &amp; Celular do Marcelo Ep 11
              </span>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-4 py-2 text-white/55 uppercase tracking-widest text-xs hover:text-white transition-colors"
        >
          Voltar à Central
        </button>
      </div>
    );
  }

  // INSERT VIEW: Dual Mode (Moderação Ep 20 + Celular do Marcelo Ep 11)
  if (role === 'INSERT') {
    return (
      <InsertPropView
        insertMode={insertMode}
        onChangeInsertMode={setInsertMode}
        sinalVerdeSent={sinalVerdeSent}
        onTriggerSinalVerde={() => {
          setSinalVerdeSent(true);
          playSound('notify');
          triggerVibration([200, 100, 200]);
        }}
        onResetSinalVerde={() => setSinalVerdeSent(false)}
        marceloPopupActive={marceloPopupActive}
        marceloPopupText={marceloPopupText}
        onTriggerMarceloPopup={() => {
          setMarceloPopupActive(true);
          playSound('notify');
          triggerVibration([200, 100, 200]);
        }}
        onDismissMarceloPopup={() => setMarceloPopupActive(false)}
        targetPhoto={targetPhoto}
        targetInputRef={targetInputRef}
        onTargetPhotoChange={handleTargetPhotoChange}
        onExit={onExit}
      />
    );
  }

  // LUA VIEW: Smartphone Prop
  if (role === 'LUA') {
    if (mode === 'PHONE_HOME') {
      const dummyApps = [
        { name: 'WhatsApp', bg: 'bg-[#25D366]', Icon: MessageCircle, iconColor: 'text-white' },
        {
          name: 'Instagram',
          bg: 'bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]',
          Icon: Camera,
          iconColor: 'text-white',
        },
        { name: 'Música', bg: 'bg-[#1DB954]', Icon: Music, iconColor: 'text-white' },
        { name: 'Fotos', bg: 'bg-white', Icon: ImageIcon, iconColor: 'text-blue-500' },
        { name: 'Câmera', bg: 'bg-slate-200', Icon: Camera, iconColor: 'text-slate-800', launchesLive: true },
        { name: 'Mapas', bg: 'bg-blue-500', Icon: Map, iconColor: 'text-white' },
        { name: 'Ajustes', bg: 'bg-slate-800', Icon: Settings, iconColor: 'text-white' },
        { name: 'Telefone', bg: 'bg-[#34A853]', Icon: Phone, iconColor: 'text-white', triggersCall: true },
        { name: 'E-mail', bg: 'bg-[#EA4335]', Icon: Mail, iconColor: 'text-white' },
        { name: 'Clima', bg: 'bg-sky-400', Icon: CloudSun, iconColor: 'text-white' },
        { name: 'Relógio', bg: 'bg-black', Icon: Clock, iconColor: 'text-white' },
        { name: 'YouTube', bg: 'bg-[#FF0000]', Icon: Youtube, iconColor: 'text-white' },
        { name: 'Redes', bg: 'bg-[#1DA1F2]', Icon: Twitter, iconColor: 'text-white' },
        { name: 'Mensagens', bg: 'bg-[#0088CC]', Icon: MessageSquare, iconColor: 'text-white', opensDrawer: true },
        { name: 'Notas', bg: 'bg-amber-500', Icon: Book, iconColor: 'text-white' },
        { name: 'Saúde', bg: 'bg-[#FF2D55]', Icon: Heart, iconColor: 'text-white' },
        { name: 'Carteira', bg: 'bg-black border border-white/20', Icon: Wallet, iconColor: 'text-white' },
        { name: 'Calc', bg: 'bg-purple-600', Icon: Calculator, iconColor: 'text-white' },
        { name: 'Agenda', bg: 'bg-white', Icon: Clock, iconColor: 'text-red-500' },
      ];

      const notificationCues = LIVE_SCRIPT_CUES.filter((c) => c.notification && c.target !== 'INSERT');

      return (
        <div className="w-full h-[100dvh] bg-[#04060c] flex items-center justify-center overflow-hidden">
          <div className="relative w-full h-full md:h-[min(95dvh,880px)] md:w-[min(100%,calc(min(95dvh,880px)*9/16))] md:rounded-[34px] md:border-[6px] md:border-white/15 bg-[#070b14] flex flex-col justify-between overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setClicks((c) => c + 1)}
              aria-label="Abrir menu oculto de direção"
              className="absolute top-0 right-0 w-24 h-24 z-50 bg-transparent border-0"
            />

            <div className="absolute inset-0 pointer-events-none">
              <img
                src={PROP_ASSETS.phoneWallpaper}
                alt=""
                className="w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/80" />
            </div>

            <button
              type="button"
              onClick={() => setIsNotificationsOpen(true)}
              aria-label="Abrir central de notificações da série"
              className="w-full pt-4 pb-3 px-6 flex justify-between items-center text-white text-sm z-30 font-bold bg-gradient-to-b from-black/70 to-transparent"
            >
              <span className="tabular-nums">{time}</span>
              <span className="text-[10px] uppercase tracking-widest text-white/70">
                Notificações ({notificationCues.length})
              </span>
              <div className="flex gap-2 items-center text-xs">
                <Wifi className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums">34%</span>
              </div>
            </button>

            <AnimatePresence>
              {isNotificationsOpen && (
                <motion.div
                  initial={{ y: '-100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '-100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="absolute inset-0 bg-black/85 backdrop-blur-xl z-40 flex flex-col pt-10 px-4 pb-6 overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-3 px-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-cinema-gold">
                      Gaveta de Notificações (Eps 01–20)
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsNotificationsOpen(false)}
                      aria-label="Fechar gaveta de notificações"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-white/10 text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                    {notificationCues.map((cue) => (
                      <button
                        key={cue.id}
                        type="button"
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          handleApplyCueLocally(cue);
                        }}
                        className="bg-slate-900/95 border border-slate-700 rounded-2xl p-4 shadow-xl text-left w-full hover:bg-slate-800 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              cue.notification?.urgent ? 'bg-red-600' : 'bg-sky-600'
                            }`}
                          >
                            <Bell className="w-5 h-5 text-white" aria-hidden="true" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-white font-bold text-xs truncate">
                                {cue.notification?.app} · {cue.notification?.sender}
                              </h4>
                              <span className="text-cinema-gold text-[10px] font-bold shrink-0">
                                {cue.episode}
                              </span>
                            </div>
                            <p className="text-white/80 text-xs mt-1 leading-relaxed">
                              &ldquo;{cue.notification?.text}&rdquo;
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex-1 px-4 sm:px-6 pt-5 pb-12 z-10 overflow-y-auto">
              <div className="grid grid-cols-4 gap-x-3 gap-y-5 max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    setMode('SPLASH');
                    setTimerAction('SPLASH_END');
                    setTimer(2);
                  }}
                  className="flex flex-col items-center gap-2 group"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-rose-600 via-pink-600 to-amber-500 border-2 border-white/60 rounded-2xl flex flex-col items-center justify-center shadow-lg group-active:scale-95 transition-transform">
                    <Radio className="w-6 h-6 text-white mb-0.5" aria-hidden="true" />
                    <span className="text-[9px] font-black tracking-widest text-white uppercase">
                      LUME
                    </span>
                  </div>
                  <span className="text-xs text-white font-bold text-center leading-tight">
                    LUME Live
                  </span>
                </button>

                {dummyApps.map((app) => {
                  const isInteractive = app.launchesLive || app.opensDrawer || app.triggersCall;
                  const onAppTap = () => {
                    if (app.launchesLive) {
                      setMode('NORMAL');
                    } else if (app.opensDrawer) {
                      setIsNotificationsOpen(true);
                    } else if (app.triggersCall) {
                      setMode('CALL');
                    }
                  };
                  return isInteractive ? (
                    <button
                      key={app.name}
                      type="button"
                      onClick={onAppTap}
                      className="flex flex-col items-center gap-2 group"
                    >
                      <div
                        className={`w-16 h-16 ${app.bg} rounded-2xl flex items-center justify-center shadow-lg group-active:scale-95 transition-transform`}
                      >
                        <app.Icon className={`w-7 h-7 ${app.iconColor}`} aria-hidden="true" />
                      </div>
                      <span className="text-xs text-white font-medium text-center leading-tight truncate max-w-full">
                        {app.name}
                      </span>
                    </button>
                  ) : (
                    <div key={app.name} className="flex flex-col items-center gap-2 opacity-90">
                      <div
                        className={`w-16 h-16 ${app.bg} rounded-2xl flex items-center justify-center shadow-lg`}
                      >
                        <app.Icon className={`w-7 h-7 ${app.iconColor}`} aria-hidden="true" />
                      </div>
                      <span className="text-xs text-white font-medium text-center leading-tight truncate max-w-full">
                        {app.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative z-20 px-4 pb-4 pt-2 bg-gradient-to-t from-black/95 via-black/75 to-transparent flex items-center justify-between gap-2 border-t border-white/10">
              <button
                type="button"
                onClick={onExit}
                className="min-h-[44px] px-4 rounded-xl bg-black/70 hover:bg-white/15 border border-white/20 text-xs font-bold uppercase tracking-wider text-white/85 hover:text-white transition-colors"
              >
                Sair para Central
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('SPLASH');
                  setTimerAction('SPLASH_END');
                  setTimer(2);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-cinema-gold hover:opacity-95 text-accent-fg text-xs font-bold uppercase tracking-wider transition-opacity"
              >
                Abrir LUME Live
              </button>
            </div>

            <AnimatePresence>
              {showControlPanel && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/90 z-50 flex items-center justify-center p-6 font-sans"
                >
                  <div className="w-full max-w-sm space-y-3 text-center bg-[#0e0e0e] border border-white/15 p-6 rounded-2xl">
                    <p className="text-white/60 text-xs uppercase tracking-widest">Menu Oculto de Set</p>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('NORMAL');
                        setShowControlPanel(false);
                      }}
                      className="w-full min-h-[44px] py-3 bg-rose-600 text-white font-bold uppercase tracking-widest text-xs rounded-lg"
                    >
                      Abrir LUME Live (Câmera)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNotificationsOpen(true);
                        setShowControlPanel(false);
                      }}
                      className="w-full min-h-[44px] py-3 bg-blue-700 text-white font-bold uppercase tracking-widest text-xs rounded-lg"
                    >
                      Notificações dos Episódios
                    </button>
                    <button
                      type="button"
                      onClick={onExit}
                      className="w-full min-h-[44px] py-3 bg-red-950/70 text-red-300 font-bold uppercase tracking-widest text-xs rounded-lg"
                    >
                      Retornar à Central
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowControlPanel(false)}
                      className="w-full min-h-[44px] py-3 bg-slate-800 text-white font-bold uppercase tracking-widest text-xs rounded-lg"
                    >
                      Cancelar
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      );
    }

    if (mode === 'SPLASH') {
      return (
        <div className="w-full h-[100dvh] bg-[#04060c] flex items-center justify-center overflow-hidden">
          <div className="relative w-full h-full md:h-[min(95dvh,880px)] md:w-[min(100%,calc(min(95dvh,880px)*9/16))] md:rounded-[34px] md:border-[6px] md:border-white/15 bg-[#070b14] flex flex-col items-center justify-center overflow-hidden p-6 shadow-2xl">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col items-center text-center space-y-4"
            >
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-rose-600/20 to-amber-500/20 border border-rose-400/50 flex items-center justify-center">
                <Radio className="w-12 h-12 text-rose-400" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-title font-bold uppercase tracking-[0.25em] text-white">
                LUME LIVE
              </h1>
              <p className="text-xs text-white/60 uppercase tracking-widest">
                Abrindo câmera e transmissão de @luamendes...
              </p>
            </motion.div>
          </div>
        </div>
      );
    }

    if (mode === 'SPECIAL') {
      return (
        <div className="w-full h-[100dvh] bg-[#04060c] flex items-center justify-center overflow-hidden">
          <div className="relative w-full h-full md:h-[min(95dvh,880px)] md:w-[min(100%,calc(min(95dvh,880px)*9/16))] md:rounded-[34px] md:border-[6px] md:border-white/15 bg-[#050505] text-white font-mono flex flex-col items-center justify-center p-6 overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setClicks((c) => c + 1)}
              aria-label="Menu de direção"
              className="absolute top-0 right-0 w-24 h-24 z-50 bg-transparent border-0"
            />

            <div className="flex flex-col items-center w-full max-w-md space-y-6 z-10 text-center">
              <div className="w-24 h-24 border border-red-500/60 rounded-full flex items-center justify-center bg-red-950/30">
                <Eye className="w-12 h-12 text-red-400" strokeWidth={1.5} aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <span className="text-xs text-red-400 uppercase tracking-[0.25em] block">
                  Notificação Privada · @Observador_00
                </span>
                <h2 className="text-2xl font-bold text-white tracking-wider uppercase leading-snug">
                  Invasão Detectada
                </h2>
              </div>

              <div className="bg-black border border-red-900/50 p-6 rounded-xl w-full space-y-3">
                <p className="text-sm text-red-200 leading-relaxed">
                  &ldquo;Você fica ainda mais bonita quando não sabe que está sendo gravada. Quer me
                  achar? Clica aí.&rdquo;
                </p>
                <p className="text-xs text-red-400/75 uppercase tracking-widest">
                  Feed: Câmera Traseira do Quarto (Armário)
                </p>
              </div>

              <div className="w-full space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActionResult('ACCEPTED');
                    setMode('SPECIAL_RESULT');
                  }}
                  className="w-full min-h-[52px] bg-red-700 hover:bg-red-600 text-white font-bold py-4 rounded-lg uppercase tracking-widest text-xs transition-colors"
                >
                  Abrir Vídeo do Quarto
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActionResult('REJECTED');
                    setMode('SPECIAL_RESULT');
                  }}
                  className="w-full min-h-[52px] bg-transparent border border-red-700 text-red-300 hover:bg-red-950/40 font-bold py-4 rounded-lg uppercase tracking-widest text-xs transition-colors"
                >
                  Bloquear Conexão
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (mode === 'SPECIAL_RESULT') {
      return (
        <div className="w-full h-[100dvh] bg-[#04060c] flex items-center justify-center overflow-hidden">
          <div className="relative w-full h-full md:h-[min(95dvh,880px)] md:w-[min(100%,calc(min(95dvh,880px)*9/16))] md:rounded-[34px] md:border-[6px] md:border-white/15 bg-[#050505] text-white font-mono flex flex-col items-center justify-center p-6 overflow-hidden shadow-2xl">
            <div className="flex flex-col items-center w-full max-w-md space-y-8 text-center">
              {actionResult === 'ACCEPTED' ? (
                <>
                  <div className="w-24 h-24 border border-red-500/60 rounded-full flex items-center justify-center bg-red-950/30">
                    <Eye className="w-12 h-12 text-red-400" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-red-400 tracking-widest uppercase">
                      Câmera Espelhada Ao Vivo
                    </h2>
                    <p className="text-xs text-white/70 uppercase tracking-widest leading-relaxed">
                      @Observador_00: &ldquo;Estou assistindo ao seu reflexo... bem aqui no seu
                      corredor.&rdquo;
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-24 h-24 border border-slate-600 rounded-full flex items-center justify-center bg-slate-900">
                    <Lock className="w-10 h-10 text-slate-300" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-slate-200 tracking-widest uppercase">
                      Bloqueio Furado
                    </h2>
                    <p className="text-xs text-red-400 uppercase tracking-widest leading-relaxed">
                      @Observador_00: &ldquo;Não adianta bloquear. Cuidado com o fio solto perto do
                      tapete.&rdquo;
                    </p>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => setMode('NORMAL')}
                className="min-h-[48px] px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-widest rounded-lg transition-colors"
              >
                Voltar à LUME Live
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (mode === 'CALL') {
      return (
        <div className="w-full h-[100dvh] bg-[#04060c] flex items-center justify-center overflow-hidden">
          <div className="relative w-full h-full md:h-[min(95dvh,880px)] md:w-[min(100%,calc(min(95dvh,880px)*9/16))] md:rounded-[34px] md:border-[6px] md:border-white/15 bg-[#050505] text-white font-sans flex flex-col items-center justify-between py-20 px-8 overflow-hidden shadow-2xl">
            <div className="flex flex-col items-center text-center space-y-3 mt-8">
              <span className="text-xs uppercase tracking-widest text-red-400 font-bold">
                Chamada de Voz · Episódio 03
              </span>
              <h2 className="text-3xl font-light text-white tracking-widest uppercase">
                Número <span className="font-bold text-red-500 block mt-1">Desconhecido</span>
              </h2>
              <p className="text-sm text-white/60 tracking-widest">
                Eco de áudio captado no ambiente...
              </p>
            </div>

            <div className="w-full max-w-xs flex justify-between items-center gap-6 mb-10">
              <button
                type="button"
                onClick={() => setMode('NORMAL')}
                aria-label="Encerrar chamada"
                className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center shadow-lg transition-transform active:scale-95"
              >
                <Phone className="w-8 h-8 text-white transform rotate-[135deg]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionResult('ACCEPTED');
                  setMode('SPECIAL_RESULT');
                }}
                aria-label="Atender chamada desconhecida"
                className="w-20 h-20 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center shadow-lg transition-transform active:scale-95"
              >
                <Phone className="w-8 h-8 text-white" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      );
    }

    // NORMAL or PENALTY mode renders real-camera LUME Live social screen
    return (
      <LuaLiveView
        viewerCount={viewerCount}
        networkStatus={networkStatus}
        chatMessages={chatMessages}
        pinnedComment={pinnedComment}
        activeNotification={activeNotification}
        timerCountdown={timer}
        onDismissNotification={() => setActiveNotification(null)}
        onNotificationClick={(notif) => {
          if (notif.episode === 'EP 05' && notif.app.startsWith('SMS')) {
            setMode('SPECIAL');
          }
          setActiveNotification(null);
        }}
        onApplyCue={handleApplyCueLocally}
        onAppendCustomChat={handleAppendCustomChat}
        onResetChat={handleResetChat}
        onEndLive={() => setMode('PHONE_HOME')}
        onTriggerSpecial={() => setMode('SPECIAL')}
        onTriggerPenalty={() => setMode('PENALTY')}
        onTriggerCall={() => setMode('CALL')}
        onSwitchRole={() => setRole('CHOICE')}
        onExitProp={onExit}
        isPenaltyActive={mode === 'PENALTY'}
        onDismissPenalty={() => setMode('NORMAL')}
        userKey={auth.currentUser?.uid || 'device'}
      />
    );
  }

  return null;
}

export function RapidoExpress(props: PropSimulatorProps) {
  return (
    <div className="min-h-screen font-sans flex flex-col bg-[#04060c] w-full">
      <ForaDeQuadroPropImpl {...props} />
    </div>
  );
}

export const ForaDeQuadroProp = RapidoExpress;
