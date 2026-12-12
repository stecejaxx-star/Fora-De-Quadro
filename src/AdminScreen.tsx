import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, onSnapshot, doc, updateDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { compressImageFile } from './utils/imageCompression';
import { sanitizeCertificateCode, isPresenceOnline } from './utils/productionLogic';
import { useToast } from './components/ToastProvider';
import { ThemeConfiguratorPanel } from './components/ThemeConfiguratorPanel';
import {
  ThemeAccentId,
  ThemeLogoId,
  ThemeWallpaperId,
  getStoredTheme,
  normalizeThemeAccent,
  normalizeThemeLogo,
  normalizeWallpaper,
  setGlobalThemeConfig,
} from './utils/themeManager';
import {
  Award, Lock, Unlock, Trash2, Plus, Upload, Check, AlertTriangle, Pencil, X, Save
} from 'lucide-react';

export function AdminScreen({ userRole }: { userRole: string }) {
  const navigate = useNavigate();
  const { showToast, confirmAction } = useToast();
  const [usersList, setUsersList] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'USERS' | 'SETTINGS' | 'THEME' | 'CERTIFICATES'>('USERS');

  // Settings Form State
  const [instagram, setInstagram] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [news, setNews] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [showCreditsApp, setShowCreditsApp] = useState(false);
  const [showAiApp, setShowAiApp] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Global Theme State (ADM Only)
  const [themeAccent, setThemeAccent] = useState<ThemeAccentId>(() => getStoredTheme().accent);
  const [themeLogo, setThemeLogo] = useState<ThemeLogoId>(() => getStoredTheme().logo);
  const [themeWallpaper, setThemeWallpaper] = useState<ThemeWallpaperId>(() => getStoredTheme().wallpaper);
  const [isSavingTheme, setIsSavingTheme] = useState(false);

  // Presence State
  const [presence, setPresence] = useState<any>({});

  // Certificate Management State (Create + Edit)
  const [certs, setCerts] = useState<any[]>([]);
  const [newCode, setNewCode] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newPhoto, setNewPhoto] = useState('');
  const [isAddingCert, setIsAddingCert] = useState(false);
  const [certError, setCertError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);

  const [editingCert, setEditingCert] = useState<{
    id: string;
    code: string;
    artistName: string;
    role: string;
    photoBase64: string;
  } | null>(null);
  const [editCertError, setEditCertError] = useState('');
  const [isSavingEditCert, setIsSavingEditCert] = useState(false);

  useEffect(() => {
    if (userRole !== 'admin') return;
    const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      const items: any[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() }));
      setUsersList(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'users'));
    return () => unsub();
  }, [userRole]);

  useEffect(() => {
    if (userRole !== 'admin') return;
    const unsub = onSnapshot(doc(db, 'app_settings', 'global'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setInstagram(data.instagram || '');
        setTiktok(data.tiktok || '');
        setNews(data.news || '');
        setAiPrompt(data.aiPrompt || '');
        setShowCreditsApp(data.showCreditsApp || false);
        setShowAiApp(data.showAiApp || false);
        if (data.themeAccent) setThemeAccent(normalizeThemeAccent(data.themeAccent));
        if (data.themeLogo) setThemeLogo(normalizeThemeLogo(data.themeLogo));
        if (data.themeWallpaper) setThemeWallpaper(normalizeWallpaper(data.themeWallpaper));
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'app_settings/global'));
    return () => unsub();
  }, [userRole]);

  useEffect(() => {
    if (userRole !== 'admin') return;
    const unsub = onSnapshot(doc(db, 'scene_state', 'presence'), (docSnap) => {
      if (docSnap.exists()) {
        setPresence(docSnap.data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'scene_state/presence'));
    return () => unsub();
  }, [userRole]);

  useEffect(() => {
    if (userRole !== 'admin') return;
    const unsub = onSnapshot(collection(db, 'certificates'), (snapshot) => {
      const items: any[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() }));
      setCerts(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'certificates'));
    return () => unsub();
  }, [userRole]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0], 'new');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, target: 'new' | 'edit') => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0], target);
    }
  };

  const handleFile = async (file: File, target: 'new' | 'edit') => {
    if (!file.type.startsWith('image/')) {
      const msg = 'Envie apenas arquivos de imagem (PNG, JPG ou WebP).';
      if (target === 'new') setCertError(msg);
      else setEditCertError(msg);
      return;
    }

    setIsCompressingPhoto(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 1400,
        maxHeight: 1400,
        initialQuality: 0.9,
        minQuality: 0.55,
        maxBase64Bytes: 680_000,
      });

      if (target === 'new') {
        setNewPhoto(compressed);
        setCertError('');
      } else {
        setEditingCert(prev => (prev ? { ...prev, photoBase64: compressed } : prev));
        setEditCertError('');
      }
      showToast('Imagem otimizada para certificado (alta nitidez).', 'success');
    } catch (err: any) {
      const msg = err.message || 'Erro ao processar imagem.';
      if (target === 'new') setCertError(msg);
      else setEditCertError(msg);
    } finally {
      setIsCompressingPhoto(false);
    }
  };

  const handleAddCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCertError('');

    const sanitizedCode = sanitizeCertificateCode(newCode);
    if (!sanitizedCode) {
      setCertError('O código deve conter apenas letras, números, traços (-) ou sublinhados (_).');
      return;
    }

    if (!newArtist.trim() || !newRole.trim()) {
      setCertError('Preencha o nome do artista e sua função.');
      return;
    }

    if (!newPhoto) {
      setCertError('Faça o upload da imagem do certificado.');
      return;
    }

    try {
      await setDoc(doc(db, 'certificates', sanitizedCode), {
        code: sanitizedCode,
        artistName: newArtist.trim(),
        role: newRole.trim(),
        photoBase64: newPhoto,
        blocked: false,
        createdAt: new Date().toLocaleDateString('pt-BR')
      });

      setNewCode('');
      setNewArtist('');
      setNewRole('');
      setNewPhoto('');
      setIsAddingCert(false);
      showToast('Certificado adicionado com sucesso!', 'success');
    } catch (err: any) {
      setCertError('Erro ao salvar certificado: ' + err.message);
    }
  };

  const openEditCertificate = (certItem: any) => {
    setEditCertError('');
    setEditingCert({
      id: certItem.id,
      code: certItem.code,
      artistName: certItem.artistName || '',
      role: certItem.role || '',
      photoBase64: certItem.photoBase64 || '',
    });
  };

  const handleSaveEditCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert) return;
    setEditCertError('');

    if (!editingCert.artistName.trim() || !editingCert.role.trim()) {
      setEditCertError('Nome do artista e função são obrigatórios.');
      return;
    }
    if (!editingCert.photoBase64) {
      setEditCertError('A imagem do certificado é obrigatória.');
      return;
    }

    setIsSavingEditCert(true);
    try {
      await updateDoc(doc(db, 'certificates', editingCert.id), {
        artistName: editingCert.artistName.trim(),
        role: editingCert.role.trim(),
        photoBase64: editingCert.photoBase64,
        updatedAt: new Date().toLocaleDateString('pt-BR'),
      });
      setEditingCert(null);
      showToast(`Certificado ${editingCert.code} atualizado!`, 'success');
    } catch (err: any) {
      setEditCertError('Erro ao atualizar certificado: ' + err.message);
    } finally {
      setIsSavingEditCert(false);
    }
  };

  const handleToggleBlock = async (certId: string, currentBlockedState: boolean) => {
    try {
      await updateDoc(doc(db, 'certificates', certId), {
        blocked: !currentBlockedState
      });
      showToast(currentBlockedState ? 'Certificado desbloqueado.' : 'Certificado bloqueado.', 'info');
    } catch (err: any) {
      showToast('Erro ao alterar status: ' + err.message, 'error');
    }
  };

  const handleDeleteCert = async (certId: string) => {
    const confirmed = await confirmAction({
      title: 'Excluir Certificado',
      message: `Deseja mesmo excluir permanentemente o certificado ${certId}?`,
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, 'certificates', certId));
      showToast('Certificado removido.', 'info');
    } catch (err: any) {
      showToast('Erro ao remover certificado: ' + err.message, 'error');
    }
  };

  const handleChangeRole = async (userId: string, newRoleValue: string) => {
    if (userRole !== 'admin') return;
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRoleValue });
      showToast('Permissão atualizada.', 'success');
    } catch (e: any) {
      showToast('Erro ao alterar permissão: ' + e.message, 'error');
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      await setDoc(
        doc(db, 'app_settings', 'global'),
        {
          instagram,
          tiktok,
          news,
          aiPrompt,
          showCreditsApp,
          showAiApp,
          themeAccent,
          themeLogo,
          themeWallpaper,
        },
        { merge: true }
      );
      showToast('Configurações globais salvas!', 'success');
    } catch (e: any) {
      showToast('Erro ao salvar: ' + e.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveGlobalTheme = async () => {
    setIsSavingTheme(true);
    try {
      setGlobalThemeConfig({
        accent: themeAccent,
        logo: themeLogo,
        wallpaper: themeWallpaper,
      });
      await setDoc(
        doc(db, 'app_settings', 'global'),
        {
          themeAccent,
          themeLogo,
          themeWallpaper,
        },
        { merge: true }
      );
      showToast('Tema, logotipo inicial e fundo aplicados para todo o app!', 'success');
    } catch (e: any) {
      showToast('Erro ao salvar tema global: ' + e.message, 'error');
    } finally {
      setIsSavingTheme(false);
    }
  };

  if (userRole !== 'admin') {
    return <div className="p-6 text-white uppercase text-xs">Acesso Negado</div>;
  }

  const luaOnline = isPresenceOnline(presence.LUA ?? presence.LUCAS);
  const marceloOnline = isPresenceOnline(presence.MARCELO);
  const insertOnline = isPresenceOnline(presence.INSERT ?? presence.CARMEM);

  return (
    <div className="min-h-screen bg-transparent text-white font-sans p-4 md:p-6 pb-20">
      <div className="max-w-4xl mx-auto space-y-6 pt-6 md:pt-10">
        <div className="flex justify-between items-center bg-black/75 p-5 md:p-6 border border-cinema-gold/40 rounded-2xl">
          <div>
            <h1 className="text-xl md:text-2xl font-bold uppercase tracking-widest text-cinema-gold font-title">
              Painel Admin · Fora De Quadro
            </h1>
            <p className="text-white/50 text-xs tracking-widest uppercase">Gerenciamento Geral · SENTIDO SET</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="min-h-[44px] px-4 py-2 bg-white/10 hover:bg-white/20 uppercase tracking-widest text-xs font-bold rounded-xl transition-colors"
          >
            Voltar
          </button>
        </div>

        {/* Presence Status */}
        <div className="bg-[#0b1322]/90 border border-blue-900/50 p-5 rounded-2xl flex flex-wrap gap-5 items-center">
          <div className="text-xs uppercase tracking-widest text-blue-400 font-bold">Status de Cena (Props):</div>
          <div className="flex gap-2.5 items-center">
            <div className={`w-3 h-3 rounded-full ${luaOnline ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500/80'}`} />
            <span className="text-xs md:text-sm font-mono text-white/85">LUA (Celular em Cena)</span>
          </div>
          <div className="flex gap-2.5 items-center">
            <div className={`w-3 h-3 rounded-full ${marceloOnline ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500/80'}`} />
            <span className="text-xs md:text-sm font-mono text-white/85">MARCELO (Antagonista Ep 11)</span>
          </div>
          <div className="flex gap-2.5 items-center">
            <div className={`w-3 h-3 rounded-full ${insertOnline ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500/80'}`} />
            <span className="text-xs md:text-sm font-mono text-white/85">INSERT (Moderação / Polícia)</span>
          </div>
        </div>

        <div className="flex gap-2 md:gap-4 border-b border-white/10 pb-2 overflow-x-auto no-scrollbar touch-pan-x">
          <button
            type="button"
            onClick={() => setActiveTab('USERS')}
            className={`min-h-[44px] px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors whitespace-nowrap ${
              activeTab === 'USERS' ? 'text-red-500 border-b-2 border-red-500' : 'text-white/55 hover:text-white'
            }`}
          >
            Usuários
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('SETTINGS')}
            className={`min-h-[44px] px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors whitespace-nowrap ${
              activeTab === 'SETTINGS' ? 'text-red-500 border-b-2 border-red-500' : 'text-white/55 hover:text-white'
            }`}
          >
            Avisos / Redes / IA
          </button>
          <button
            id="admin-theme-tab-btn"
            type="button"
            onClick={() => setActiveTab('THEME')}
            className={`min-h-[44px] px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors whitespace-nowrap ${
              activeTab === 'THEME' ? 'text-cinema-gold border-b-2 border-cinema-gold' : 'text-white/55 hover:text-white'
            }`}
          >
            Tema &amp; Visual
          </button>
          <button
            id="admin-certificados-tab-btn"
            type="button"
            onClick={() => setActiveTab('CERTIFICATES')}
            className={`min-h-[44px] px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors whitespace-nowrap ${
              activeTab === 'CERTIFICATES' ? 'text-red-500 border-b-2 border-red-500' : 'text-white/55 hover:text-white'
            }`}
          >
            Certificados
          </button>
        </div>

        {activeTab === 'USERS' && (
          <div className="bg-black/50 border border-white/10 rounded-2xl overflow-x-auto w-full touch-pan-x">
            <table className="w-full text-left text-sm whitespace-nowrap min-w-max">
              <thead className="bg-black border-b border-white/10 text-xs uppercase tracking-widest text-white/55">
                <tr>
                  <th className="p-4">E-mail do Usuário</th>
                  <th className="p-4">Código (UID)</th>
                  <th className="p-4">Nível de Acesso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 text-white font-mono">{u.email}</td>
                    <td className="p-4 text-white/35 text-[10px] font-mono">{u.id}</td>
                    <td className="p-4">
                      <select
                        aria-label={`Permissão de ${u.email}`}
                        value={u.role || 'fan'}
                        onChange={(e) => handleChangeRole(u.id, e.target.value)}
                        className="min-h-[40px] bg-black border border-white/20 text-white px-3 py-1.5 text-xs uppercase tracking-widest outline-none focus:border-red-500 rounded-lg"
                      >
                        <option value="fan">Fã / Público</option>
                        <option value="cast">Elenco (Estudo)</option>
                        <option value="protagonist">Lua (Protagonista)</option>
                        <option value="marcelo">Marcelo (Antagonista)</option>
                        <option value="director">Diretor / Produção</option>
                        <option value="admin">Administrador Total</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {usersList.length === 0 && (
                  <tr>
                    <td colSpan={3} className="p-8 text-center text-white/35 text-xs uppercase tracking-widest">
                      Carregando usuários...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'SETTINGS' && (
          <div className="bg-black/50 border border-white/10 rounded-2xl p-6 space-y-6">
            <h2 className="uppercase tracking-widest text-sm text-red-500 font-bold">Configurações Globais · Fora De Quadro</h2>

            <div>
              <label htmlFor="admin-ig" className="block text-xs uppercase tracking-widest text-white/55 mb-2">
                Link do Instagram da Produtora (SENTIDO SET)
              </label>
              <input
                id="admin-ig"
                value={instagram}
                onChange={e => setInstagram(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full min-h-[44px] bg-black border border-white/20 rounded-xl text-white px-3.5 py-2.5 focus:outline-none focus:border-red-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label htmlFor="admin-tt" className="block text-xs uppercase tracking-widest text-white/55 mb-2">
                Link do TikTok / Novela Vertical
              </label>
              <input
                id="admin-tt"
                value={tiktok}
                onChange={e => setTiktok(e.target.value)}
                placeholder="https://tiktok.com/@..."
                className="w-full min-h-[44px] bg-black border border-white/20 rounded-xl text-white px-3.5 py-2.5 focus:outline-none focus:border-red-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label htmlFor="admin-news" className="block text-xs uppercase tracking-widest text-white/55 mb-2">
                Quadro de Avisos Global (Comunidade / Call Sheet)
              </label>
              <textarea
                id="admin-news"
                value={news}
                onChange={e => setNews(e.target.value)}
                placeholder="Avisos de rodagem na chácara, horários ou comunicados para equipe e fãs..."
                className="w-full h-28 bg-black border border-white/20 rounded-xl text-white p-3.5 focus:outline-none focus:border-red-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label htmlFor="admin-ai" className="block text-xs uppercase tracking-widest text-white/55 mb-2">
                Base de Conhecimento da IA (Fora De Quadro)
              </label>
              <textarea
                id="admin-ai"
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
                placeholder="Personalize instruções extras sobre os 20 episódios, os 19 personagens ou orientações de bastidores..."
                className="w-full h-40 bg-black border border-white/20 rounded-xl text-white p-3.5 focus:outline-none focus:border-red-500 transition-colors text-sm"
              />
              <p className="text-[10px] text-white/40 mt-2 uppercase tracking-widest">
                Se vazio, o Assistente IA utiliza automaticamente o manual oficial completo de Fora De Quadro.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-black/50 p-4 border border-white/10 rounded-xl">
              <input
                type="checkbox"
                id="showCreditsApp"
                checked={showCreditsApp}
                onChange={e => setShowCreditsApp(e.target.checked)}
                className="w-5 h-5 accent-red-500"
              />
              <div>
                <label htmlFor="showCreditsApp" className="block text-sm font-bold uppercase tracking-widest text-white cursor-pointer mb-0.5">
                  Liberar App &quot;Ficha Técnica&quot;
                </label>
                <p className="text-[10px] text-white/45 uppercase tracking-widest">Visível na Central para todo o elenco e público.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-black/50 p-4 border border-white/10 rounded-xl">
              <input
                type="checkbox"
                id="showAiApp"
                checked={showAiApp}
                onChange={e => setShowAiApp(e.target.checked)}
                className="w-5 h-5 accent-red-500"
              />
              <div>
                <label htmlFor="showAiApp" className="block text-sm font-bold uppercase tracking-widest text-white cursor-pointer mb-0.5">
                  Liberar App &quot;Assistente IA · Fora De Quadro&quot;
                </label>
                <p className="text-[10px] text-white/45 uppercase tracking-widest">Ative para liberar o Assistente IA na Central de Aplicativos.</p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={saveSettings}
                disabled={isSaving}
                className="min-h-[44px] px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-widest text-xs transition-colors rounded-xl disabled:opacity-50"
              >
                {isSaving ? 'Salvando...' : 'Salvar Configurações'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'THEME' && (
          <ThemeConfiguratorPanel
            themeAccent={themeAccent}
            themeLogo={themeLogo}
            themeWallpaper={themeWallpaper}
            onChangeAccent={(accent) => {
              setThemeAccent(accent);
              setGlobalThemeConfig({ accent });
            }}
            onChangeLogo={(logo) => {
              setThemeLogo(logo);
              setGlobalThemeConfig({ logo });
            }}
            onChangeWallpaper={(wallpaper) => {
              setThemeWallpaper(wallpaper);
              setGlobalThemeConfig({ wallpaper });
            }}
            onSaveGlobalTheme={handleSaveGlobalTheme}
            isSaving={isSavingTheme}
          />
        )}

        {activeTab === 'CERTIFICATES' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 bg-black/45 border border-white/10 p-4 rounded-2xl">
              <div>
                <h3 className="uppercase tracking-widest text-xs text-white/50 font-mono">Total de Registros</h3>
                <p className="text-xl font-bold font-mono text-cinema-gold tabular-nums">{certs.length} Certificados</p>
              </div>
              <button
                id="toggle-add-cert-form-btn"
                type="button"
                onClick={() => setIsAddingCert(!isAddingCert)}
                className="min-h-[44px] bg-cinema-gold text-accent-fg hover:opacity-90 px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-opacity flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> {isAddingCert ? 'Ocultar Formulário' : 'Novo Certificado'}
              </button>
            </div>

            {/* Edit Certificate Modal/Panel */}
            {editingCert && (
              <form
                onSubmit={handleSaveEditCertificate}
                className="bg-[#0d0d0d] border-2 border-cinema-gold p-6 rounded-2xl space-y-4 shadow-2xl"
              >
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-cinema-gold uppercase tracking-widest">Editando Registro</span>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-white">
                      Certificado {editingCert.code}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingCert(null)}
                    aria-label="Fechar edição"
                    className="p-2 text-white/50 hover:text-white rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {editCertError && (
                  <div className="p-3 bg-red-900/30 border border-red-500/30 text-red-400 text-xs flex items-center gap-2 rounded-lg">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{editCertError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="edit-cert-artist" className="block text-[10px] uppercase tracking-widest text-white/55 mb-1.5">
                      Nome Completo do Artista
                    </label>
                    <input
                      id="edit-cert-artist"
                      type="text"
                      value={editingCert.artistName}
                      onChange={e => setEditingCert({ ...editingCert, artistName: e.target.value })}
                      className="w-full min-h-[44px] bg-black border border-white/20 text-white px-3 py-2 rounded-xl focus:outline-none focus:border-cinema-gold text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-cert-role" className="block text-[10px] uppercase tracking-widest text-white/55 mb-1.5">
                      Função / Personagem
                    </label>
                    <input
                      id="edit-cert-role"
                      type="text"
                      value={editingCert.role}
                      onChange={e => setEditingCert({ ...editingCert, role: e.target.value })}
                      className="w-full min-h-[44px] bg-black border border-white/20 text-white px-3 py-2 rounded-xl focus:outline-none focus:border-cinema-gold text-xs"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/55 mb-2">
                    Substituir Arte do Certificado (Opcional)
                  </label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-black/50 border border-white/15 rounded-xl p-4">
                    {editingCert.photoBase64 && (
                      <img
                        src={editingCert.photoBase64}
                        alt="Preview atual"
                        className="h-24 w-32 object-contain rounded border border-white/15 bg-black p-1 shrink-0"
                      />
                    )}
                    <label className="flex-1 min-h-[44px] w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>{isCompressingPhoto ? 'Comprimindo...' : 'Selecionar Nova Imagem'}</span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={(e) => handleFileChange(e, 'edit')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCert(null)}
                    className="min-h-[44px] px-4 py-2 bg-white/5 hover:bg-white/15 text-white font-bold uppercase tracking-widest text-[10px] rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingEditCert || isCompressingPhoto}
                    className="min-h-[44px] px-5 py-2 bg-cinema-gold hover:opacity-90 text-accent-fg font-extrabold uppercase tracking-widest text-[10px] rounded-xl flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingEditCert ? 'Salvando...' : 'Salvar Alterações'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Add Certificate Form */}
            {isAddingCert && (
              <form onSubmit={handleAddCertificate} className="bg-black/85 border-2 border-cinema-gold/30 p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-cinema-gold">Cadastrar Novo Certificado</h4>
                  <button type="button" onClick={() => setIsAddingCert(false)} className="text-xs text-white/50 hover:text-white uppercase font-mono">
                    Fechar
                  </button>
                </div>

                {certError && (
                  <div className="p-3 bg-red-900/30 border border-red-500/30 text-red-400 text-xs flex items-center gap-2 rounded-lg">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{certError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="new-cert-code" className="block text-[10px] uppercase tracking-widest text-white/55 mb-1.5">
                      Código Único
                    </label>
                    <input
                      id="new-cert-code"
                      type="text"
                      value={newCode}
                      onChange={e => setNewCode(e.target.value)}
                      placeholder="EX: FDQ-2026"
                      className="w-full min-h-[44px] bg-black border border-white/20 text-white px-3 py-2 rounded-xl focus:outline-none focus:border-cinema-gold text-xs font-mono uppercase"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="new-cert-artist" className="block text-[10px] uppercase tracking-widest text-white/55 mb-1.5">
                      Nome Completo do Artista
                    </label>
                    <input
                      id="new-cert-artist"
                      type="text"
                      value={newArtist}
                      onChange={e => setNewArtist(e.target.value)}
                      placeholder="EX: Nome do Ator/Atriz"
                      className="w-full min-h-[44px] bg-black border border-white/20 text-white px-3 py-2 rounded-xl focus:outline-none focus:border-cinema-gold text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="new-cert-role" className="block text-[10px] uppercase tracking-widest text-white/55 mb-1.5">
                      Função / Personagem
                    </label>
                    <input
                      id="new-cert-role"
                      type="text"
                      value={newRole}
                      onChange={e => setNewRole(e.target.value)}
                      placeholder="EX: Lua Mendes (Protagonista)"
                      className="w-full min-h-[44px] bg-black border border-white/20 text-white px-3 py-2 rounded-xl focus:outline-none focus:border-cinema-gold text-xs"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/55 mb-2">
                    Imagem do Certificado (PNG / JPG / WebP — Compressão Inteligente)
                  </label>
                  <label
                    htmlFor="cert-file-picker"
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center transition-all flex flex-col items-center justify-center space-y-2 cursor-pointer ${
                      dragActive ? 'border-cinema-gold bg-cinema-gold/10' : 'border-white/20 hover:border-white/40 bg-black/40'
                    }`}
                  >
                    <input
                      id="cert-file-picker"
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={(e) => handleFileChange(e, 'new')}
                      className="hidden"
                    />

                    {newPhoto ? (
                      <div className="space-y-2">
                        <img src={newPhoto} alt="Preview" className="max-h-28 mx-auto rounded border border-white/10 p-1" />
                        <p className="text-[10px] text-green-400 uppercase tracking-widest font-bold">
                          Imagem pronta (~{Math.round(newPhoto.length / 1024)}KB)
                        </p>
                        <p className="text-[9px] text-white/40 uppercase tracking-widest">Clique ou arraste outro arquivo para substituir</p>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-white/35" />
                        <p className="text-[11px] text-white/65 uppercase tracking-widest font-semibold">
                          {isCompressingPhoto ? 'Otimizando imagem em alta nitidez...' : 'Arraste e solte o arquivo do certificado aqui'}
                        </p>
                        <p className="text-[9px] text-white/40 uppercase tracking-widest">
                          ou clique para selecionar (otimizado automaticamente até 680KB)
                        </p>
                      </>
                    )}
                  </label>
                </div>

                <div className="pt-2 border-t border-white/10 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingCert(false)}
                    className="min-h-[44px] px-4 py-2 bg-white/5 hover:bg-white/15 text-white font-bold uppercase tracking-widest text-[10px] rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isCompressingPhoto}
                    className="min-h-[44px] px-6 py-2 bg-cinema-gold hover:opacity-90 text-accent-fg font-extrabold uppercase tracking-widest text-[10px] rounded-xl disabled:opacity-50"
                  >
                    Salvar Registro
                  </button>
                </div>
              </form>
            )}

            {/* List of Certificates */}
            <div className="bg-black/50 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
              <div className="bg-black/80 px-6 py-4 border-b border-white/10">
                <h4 className="text-xs uppercase tracking-[0.2em] font-extrabold text-white">Certificados Cadastrados</h4>
              </div>
              <div className="divide-y divide-white/10">
                {certs.map((c) => (
                  <div key={c.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-16 h-12 rounded-lg border border-white/15 bg-zinc-950 flex items-center justify-center overflow-hidden shrink-0">
                        {c.photoBase64 ? (
                          <img src={c.photoBase64} alt="Thumbnail" className="w-full h-full object-contain" />
                        ) : (
                          <Award className="w-4 h-4 text-white/25" />
                        )}
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold uppercase tracking-widest font-mono text-cinema-gold bg-cinema-gold/10 px-2 py-0.5 border border-cinema-gold/25 rounded">
                            {c.code}
                          </span>
                          {c.blocked ? (
                            <span className="text-[9px] bg-red-950/50 border border-red-500/30 text-red-400 px-1.5 py-0.5 font-bold uppercase tracking-widest rounded flex items-center gap-1">
                              <Lock className="w-2.5 h-2.5" /> Bloqueado
                            </span>
                          ) : (
                            <span className="text-[9px] bg-green-950/50 border border-green-500/30 text-green-400 px-1.5 py-0.5 font-bold uppercase tracking-widest rounded flex items-center gap-1">
                              <Check className="w-2.5 h-2.5" /> Ativo
                            </span>
                          )}
                        </div>
                        <h5 className="text-sm font-extrabold uppercase text-white tracking-wide truncate">{c.artistName}</h5>
                        <p className="text-[10px] text-white/50 uppercase tracking-widest font-mono font-bold truncate tabular-nums">
                          {c.role} · Emissão: {c.createdAt || '---'}
                          {c.updatedAt ? ` · Edição: ${c.updatedAt}` : ''}
                        </p>
                      </div>
                    </div>

                    {/* Quick Admin Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditCertificate(c)}
                        className="min-h-[40px] px-3 py-1.5 bg-cinema-gold/10 hover:bg-cinema-gold/25 text-cinema-gold border border-cinema-gold/30 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleBlock(c.id, c.blocked)}
                        className={`min-h-[40px] px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                          c.blocked
                            ? 'bg-green-900/15 hover:bg-green-900/25 text-green-400 border-green-500/30'
                            : 'bg-red-900/15 hover:bg-red-900/25 text-red-400 border-red-500/30'
                        }`}
                      >
                        {c.blocked ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" /> Desbloquear
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Bloquear
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCert(c.id)}
                        className="min-h-[40px] px-3 py-1.5 bg-white/5 hover:bg-red-500/15 text-white/55 hover:text-red-400 border border-white/10 hover:border-red-500/30 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Excluir
                      </button>
                    </div>
                  </div>
                ))}

                {certs.length === 0 && (
                  <div className="p-12 text-center text-white/30 text-xs uppercase tracking-[0.2em] font-mono">
                    Nenhum certificado cadastrado. Clique em &quot;Novo Certificado&quot; para iniciar.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
