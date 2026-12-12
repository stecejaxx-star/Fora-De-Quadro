import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import App from './App';
import { RapidoExpress } from './RapidoExpress';
import { AuthScreen } from './AuthScreen';
import { CommunityScreen } from './CommunityScreen';
import { CastStudyScreen } from './CastStudyScreen';
import { AdminScreen } from './AdminScreen';
import { TechnicalSheetScreen } from './TechnicalSheetScreen';
import { AiAssistantScreen } from './AiAssistantScreen';
import { CertificateValidatorScreen } from './CertificateValidatorScreen';
import { ToastProvider } from './components/ToastProvider';
import { SoundtrackPlayer } from './components/SoundtrackPlayer';
import { Music } from 'lucide-react';
import { auth, db } from './firebase';
import { PROJECT_DETAILS } from './data';
import { getRoleAccess } from './utils/productionLogic';
import { useGlobalTheme } from './hooks/useGlobalTheme';
import {
  ThemeAccentId,
  ThemeLogoId,
  ThemeWallpaperId,
  applyStoredTheme,
  setGlobalThemeConfig,
} from './utils/themeManager';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, updateDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';

function GlobalWallpaperBackdrop() {
  const { wallpaperConfig } = useGlobalTheme();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      <div className="absolute inset-0 wallpaper-color-layer" />
      {wallpaperConfig.imageUrl && (
        <>
          <img
            src={wallpaperConfig.imageUrl}
            alt=""
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/85" />
        </>
      )}
    </div>
  );
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  declare props: { children: React.ReactNode };
  declare state: { hasError: boolean; errorMessage: string };

  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Unhandled application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#06070a] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="text-xl font-bold uppercase tracking-widest text-cinema-gold">
            Algo deu errado na interface
          </h1>
          <p className="text-sm text-white/60 max-w-md">{this.state.errorMessage || 'Erro inesperado ao renderizar.'}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] px-6 py-2.5 bg-cinema-gold text-accent-fg font-bold uppercase tracking-widest text-xs rounded-lg"
          >
            Recarregar Aplicativo
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function MainSelector({ userRole }: { userRole: string }) {
  const navigate = useNavigate();
  const { logoUrl, logoConfig } = useGlobalTheme();
  const [showCreditsApp, setShowCreditsApp] = useState(false);
  const [showAiApp, setShowAiApp] = useState(false);
  const [showSoundtrack, setShowSoundtrack] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'app_settings', 'global'),
      (docSnap) => {
        if (docSnap.exists()) {
          setShowCreditsApp(docSnap.data().showCreditsApp === true);
          setShowAiApp(docSnap.data().showAiApp === true);
        }
      },
      (err) => console.error('Settings listener error:', err)
    );
    return () => unsub();
  }, []);

  const access = getRoleAccess(userRole);
  const isFan = true;
  const canSeeCredits = access.isAdmin || showCreditsApp;
  const canSeeAi = access.isAdmin || showAiApp;

  const roleBadgeLabel =
    userRole === 'protagonist'
      ? 'PROTAGONISTA (LUA)'
      : userRole === 'marcelo'
      ? 'MARCELO (ANTAGONISTA)'
      : userRole === 'director'
      ? 'DIRETOR / PRODUÇÃO'
      : userRole === 'cast'
      ? 'ELENCO'
      : userRole === 'admin'
      ? 'ADMIN'
      : 'FÃ / PÚBLICO';

  return (
    <div className="min-h-screen bg-transparent text-white flex flex-col items-center justify-center p-6 font-sans relative z-10">
      <div className="max-w-lg w-full space-y-7 bg-[#06070a]/80 backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <header className="text-center space-y-3">
          <div className="flex justify-center">
            <img
              src={logoUrl}
              alt="SENTIDO SET Produtora Audiovisual"
              className={`h-20 w-auto object-contain rounded-xl border p-1.5 shadow-md ${
                logoConfig.previewSurface === 'light'
                  ? 'bg-[#F4F4F6] border-black/15'
                  : 'bg-[#141417]/90 border-white/10'
              }`}
            />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-white/55">Novela Vertical</p>
            <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-[0.18em] text-cinema-gold font-title">
              {PROJECT_DETAILS.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-white/65 tracking-widest uppercase">
            <span>{PROJECT_DETAILS.author}</span>
            <span aria-hidden="true">·</span>
            <span>{PROJECT_DETAILS.company}</span>
            <span aria-hidden="true">·</span>
            <span className="text-cinema-gold font-semibold">{roleBadgeLabel}</span>
          </div>
          <div className="pt-1 flex justify-center">
            <button
              type="button"
              onClick={() => setShowSoundtrack((prev) => !prev)}
              aria-expanded={showSoundtrack}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-cinema-gold/10 border border-cinema-gold/40 hover:bg-cinema-gold/20 text-cinema-gold text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
            >
              <Music className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showSoundtrack ? 'Ocultar Trilha Sonora' : 'Trilha Sonora & Músicas'}</span>
            </button>
          </div>
          {showSoundtrack && (
            <div className="pt-2 text-left">
              <SoundtrackPlayer compact userRole={userRole} onClose={() => setShowSoundtrack(false)} />
            </div>
          )}
        </header>

        <nav aria-label="Módulos de Produção" className="grid gap-3">
          {access.isDirectorOrAdmin && (
            <>
              <button
                type="button"
                onClick={() => navigate('/set')}
                className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-cinema-gold hover:bg-white/5 transition-all flex flex-col items-center gap-1.5 group text-center"
              >
                <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-cinema-gold">
                  App Set
                </span>
                <span className="text-xs text-white/55 tracking-wider">
                  Manual, Controle, Roteiro 20 Eps, Platô, Galeria &amp; Docs
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/insert')}
                className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-cinema-gold hover:bg-white/5 transition-all flex flex-col items-center gap-1.5 group text-center"
              >
                <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-cinema-gold">
                  Módulo Insert
                </span>
                <span className="text-xs text-white/55 tracking-wider">
                  Monitor de Moderação &amp; Polícia Cibernética (Sinal Verde)
                </span>
              </button>
            </>
          )}

          {access.canAccessLuaPhone && (
            <button
              type="button"
              onClick={() => navigate('/celular')}
              className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-cinema-gold hover:bg-cinema-gold/10 transition-all flex flex-col items-center gap-1.5 group text-center"
            >
              <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-cinema-gold">
                Celular da Lua
              </span>
              <span className="text-xs text-white/55 tracking-wider">
                LUME Live com Câmera Real &amp; Deixas @Observador_00
              </span>
            </button>
          )}

          {access.canAccessMarceloPhone && (
            <button
              type="button"
              onClick={() => navigate('/celular-marcelo')}
              className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-red-500 hover:bg-red-950/25 transition-all flex flex-col items-center gap-1.5 group text-center"
            >
              <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-red-400">
                Celular do Marcelo
              </span>
              <span className="text-xs text-white/55 tracking-wider">
                Prop Antagonista · Notificação Oculta Ep 11 &amp; Modo Mesa
              </span>
            </button>
          )}

          {access.canAccessCastStudy && (
            <button
              type="button"
              onClick={() => navigate('/elenco')}
              className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-emerald-500 hover:bg-emerald-950/20 transition-all flex flex-col items-center gap-1.5 group text-center"
            >
              <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-emerald-400">
                App Estudo
              </span>
              <span className="text-xs text-white/55 tracking-wider">
                19 Personagens, Roteiro Completo, Platô, Galeria &amp; Docs
              </span>
            </button>
          )}

          {isFan && (
            <>
              <button
                type="button"
                onClick={() => navigate('/comunidade')}
                className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-purple-500 hover:bg-purple-950/20 transition-all flex flex-col items-center gap-1.5 group text-center"
              >
                <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-purple-400">
                  Comunidade
                </span>
                <span className="text-xs text-white/55 tracking-wider">
                  Bastidores, Quadro de Pistas &amp; Mural de Avaliação
                </span>
              </button>
              <button
                id="main-validar-btn"
                type="button"
                onClick={() => navigate('/validar')}
                className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-cinema-gold hover:bg-cinema-gold/10 transition-all flex flex-col items-center gap-1.5 group text-center"
              >
                <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-cinema-gold">
                  Validar Certificados
                </span>
                <span className="text-xs text-white/55 tracking-wider">
                  Autenticação Pública de Certificado Artístico
                </span>
              </button>
            </>
          )}

          {canSeeCredits && (
            <button
              type="button"
              onClick={() => navigate('/ficha-tecnica')}
              className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-cinema-gold hover:bg-cinema-gold/10 transition-all flex flex-col items-center gap-1.5 group text-center"
            >
              <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-cinema-gold">
                Ficha Técnica {!showCreditsApp && access.isAdmin ? '(Oculto)' : ''}
              </span>
              <span className="text-xs text-white/55 tracking-wider">
                Direção, Equipe &amp; Currículos {PROJECT_DETAILS.company}
              </span>
            </button>
          )}

          {canSeeAi && (
            <button
              type="button"
              onClick={() => navigate('/ai')}
              className="w-full min-h-[64px] bg-[#0c0e14] border border-white/15 p-5 rounded-xl hover:border-sky-500 hover:bg-sky-950/20 transition-all flex flex-col items-center gap-1.5 group text-center"
            >
              <span className="text-lg font-bold uppercase tracking-widest text-white group-hover:text-sky-400">
                Assistente IA {!showAiApp && access.isAdmin ? '(Oculto)' : ''}
              </span>
              <span className="text-xs text-white/55 tracking-wider">
                Consultoria Interativa do Roteiro &amp; Produção
              </span>
            </button>
          )}

          {access.isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="w-full min-h-[64px] bg-[#16080b] border border-cinema-gold/50 p-5 rounded-xl hover:bg-cinema-gold/15 hover:border-cinema-gold transition-all flex flex-col items-center gap-1.5 group text-center"
            >
              <span className="text-lg font-bold uppercase tracking-widest text-cinema-gold">Painel Admin</span>
              <span className="text-xs text-white/60 tracking-wider">
                Acessos, Tema &amp; Logotipo, Presença de Props &amp; Certificados
              </span>
            </button>
          )}
        </nav>

        <div className="flex items-center justify-center pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => auth.signOut()}
            className="min-h-[44px] px-4 py-2 text-xs text-red-400/85 hover:text-red-300 uppercase tracking-widest transition-colors"
          >
            Sair ({auth.currentUser?.email})
          </button>
        </div>
      </div>
    </div>
  );
}

function AccessDenied() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-transparent text-white flex flex-col items-center justify-center p-6 text-center space-y-4 relative z-10">
      <div className="bg-[#06070a]/90 border border-white/15 rounded-2xl p-8 max-w-md space-y-4">
        <h2 className="text-lg font-bold uppercase tracking-widest text-red-400">Acesso Restrito</h2>
        <p className="text-sm text-white/65">Seu nível de acesso atual não permite abrir este módulo.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="min-h-[44px] px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-widest rounded-lg"
        >
          Voltar à Central
        </button>
      </div>
    </div>
  );
}

function AppRoutes({ role }: { role: string }) {
  const navigate = useNavigate();
  const access = getRoleAccess(role);

  return (
    <Routes>
      <Route path="/" element={<MainSelector userRole={role} />} />
      <Route path="/set" element={access.isDirectorOrAdmin ? <App userRole={role} /> : <AccessDenied />} />
      <Route
        path="/celular"
        element={
          access.canAccessLuaPhone ? (
            <RapidoExpress forceRole="LUA" onExit={() => navigate('/')} />
          ) : (
            <AccessDenied />
          )
        }
      />
      <Route
        path="/celular-marcelo"
        element={
          access.canAccessMarceloPhone ? (
            <RapidoExpress forceRole="MARCELO" onExit={() => navigate('/')} />
          ) : (
            <AccessDenied />
          )
        }
      />
      <Route
        path="/insert"
        element={
          access.isDirectorOrAdmin ? (
            <RapidoExpress forceRole="INSERT" onExit={() => navigate('/')} />
          ) : (
            <AccessDenied />
          )
        }
      />
      <Route
        path="/carmem"
        element={
          access.isDirectorOrAdmin ? (
            <RapidoExpress forceRole="INSERT" onExit={() => navigate('/')} />
          ) : (
            <AccessDenied />
          )
        }
      />
      <Route
        path="/elenco"
        element={access.canAccessCastStudy ? <CastStudyScreen userRole={role} /> : <AccessDenied />}
      />
      <Route path="/comunidade" element={<CommunityScreen userRole={role} />} />
      <Route path="/ai" element={<AiAssistantScreen userRole={role} />} />
      <Route path="/ficha-tecnica" element={<TechnicalSheetScreen userRole={role} />} />
      <Route path="/admin" element={access.isAdmin ? <AdminScreen userRole={role} /> : <AccessDenied />} />
    </Routes>
  );
}

export function RootApp() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string>('fan');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applyStoredTheme();
    const unsubGlobalTheme = onSnapshot(
      doc(db, 'app_settings', 'global'),
      (docSnap) => {
        if (!docSnap.exists()) return;
        const data = docSnap.data();
        const updates: {
          accent?: ThemeAccentId;
          logo?: ThemeLogoId;
          wallpaper?: ThemeWallpaperId;
        } = {};
        if (typeof data.themeAccent === 'string') {
          updates.accent = data.themeAccent as ThemeAccentId;
        }
        if (typeof data.themeLogo === 'string') {
          updates.logo = data.themeLogo as ThemeLogoId;
        }
        if (typeof data.themeWallpaper === 'string') {
          updates.wallpaper = data.themeWallpaper as ThemeWallpaperId;
        }
        if (Object.keys(updates).length > 0) {
          setGlobalThemeConfig(updates);
        }
      },
      (err) => console.error('Global theme listener error:', err)
    );
    return () => unsubGlobalTheme();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        try {
          const docSnap = await getDoc(doc(db, 'users', u.uid));
          if (u.email === 'stecejaxx@gmail.com') {
            if (!docSnap.exists() || docSnap.data().role !== 'admin') {
              await setDoc(
                doc(db, 'users', u.uid),
                {
                  email: u.email,
                  role: 'admin',
                  createdAt: docSnap.exists() ? docSnap.data().createdAt || serverTimestamp() : serverTimestamp(),
                },
                { merge: true }
              );
            }
            setRole('admin');
          } else if (docSnap.exists() && docSnap.data().role) {
            setRole(docSnap.data().role);
          } else {
            if (!docSnap.exists()) {
              await setDoc(doc(db, 'users', u.uid), {
                email: u.email,
                role: 'fan',
                createdAt: serverTimestamp(),
              }).catch((e) => console.error('Falha ao criar perfil:', e));
            }
            setRole('fan');
          }
        } catch (e) {
          console.error('Erro ao resolver perfil de usuário:', e);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <AppErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <GlobalWallpaperBackdrop />
          <div className="relative z-10 min-h-screen">
            <Routes>
              <Route
                path="/validar"
                element={<CertificateValidatorScreen userRole={user ? role : 'public'} />}
              />
              <Route
                path="/*"
                element={
                  loading ? (
                    <div className="min-h-screen bg-transparent flex items-center justify-center text-white/60 text-xs uppercase tracking-widest">
                      Aguardando Autorização...
                    </div>
                  ) : !user ? (
                    <AuthScreen onLogin={() => {}} />
                  ) : (
                    <AppRoutes role={role} />
                  )
                }
              />
            </Routes>
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AppErrorBoundary>
  );
}
