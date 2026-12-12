import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { CAST as MOCK_CAST } from './data';
import { mergeAndSortCast } from './utils/productionLogic';
import { useToast } from './components/ToastProvider';
import { MessageSquare, Users, PenTool, Trash2, Camera, Info, Save, X, Film, Sparkles, Music } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import { PlatoTab } from './components/PlatoTab';
import { FullScriptReaderTab } from './components/FullScriptReaderTab';
import { BackstageGalleryTab } from './components/BackstageGalleryTab';
import { DocumentsTab } from './components/DocumentsTab';
import { SoundtrackPlayer } from './components/SoundtrackPlayer';

export function CastStudyScreen({ userRole }: { userRole: string }) {
  const navigate = useNavigate();
  const { showToast, confirmAction } = useToast();
  const [cast, setCast] = useState<any[]>(() => mergeAndSortCast(MOCK_CAST, []));
  const isAdmin = userRole === 'admin' || userRole === 'director';
  const [showSoundtrack, setShowSoundtrack] = useState(false);

  const [selectedActorId, setSelectedActorId] = useState<string | null>(MOCK_CAST[0]?.id || null);

  // Actor editing/adding states
  const [editingNotes, setEditingNotes] = useState(false);
  const [draftNotes, setDraftNotes] = useState('');
  const [isEditingActor, setIsEditingActor] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', actor: '', role: '', description: '' });

  // Chat states
  const [messages, setMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'cast_members'), (snapshot) => {
      const items: any[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() }));
      const realMerged = mergeAndSortCast(MOCK_CAST, items);
      setCast(realMerged);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'cast_members'));

    const chatQ = query(collection(db, 'cast_chat'), orderBy('timestamp', 'asc'));
    const unsubChat = onSnapshot(chatQ, (snapshot) => {
      const msgs: any[] = [];
      snapshot.forEach(d => msgs.push({ id: d.id, ...d.data() }));
      setMessages(msgs);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'cast_chat'));

    return () => {
      unsub();
      unsubChat();
    };
  }, []);

  const selectedActor = cast.find(
    (c) => c.id?.toString() === selectedActorId?.toString()
  ) || null;

  useEffect(() => {
    if (selectedActor && !editingNotes) {
      setDraftNotes(selectedActor.adminNotes || '');
    }
  }, [selectedActorId, selectedActor?.adminNotes, editingNotes]);

  const handleSaveNotes = async () => {
    if (!selectedActor || !isAdmin) return;
    try {
      const idStr = selectedActor.id.toString();
      const toSave: any = { ...selectedActor };
      delete toSave.id;
      if (!idStr.includes('custom_') && idStr.length < 8) {
        await setDoc(doc(db, 'cast_members', idStr), {
          name: toSave.name || '',
          actor: toSave.actor || '',
          role: toSave.role || '',
          description: toSave.description || '',
          adminNotes: draftNotes,
          authorId: auth.currentUser?.uid,
          createdAt: serverTimestamp()
        }, { merge: true });
      } else {
        await setDoc(doc(db, 'cast_members', idStr), {
          adminNotes: draftNotes
        }, { merge: true });
      }
      setEditingNotes(false);
      showToast('Orientações salvas.', 'success');
    } catch (e: any) {
      showToast('Erro ao salvar notas: ' + e.message, 'error');
    }
  };

  const handleDeleteNotes = async () => {
    if (!selectedActor || !isAdmin) return;
    const confirmed = await confirmAction({
      title: 'Apagar Notas da Direção',
      message: `Remover todas as anotações de estudo para ${selectedActor.name || selectedActor.role}?`,
      confirmLabel: 'Apagar Notas',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      const idStr = selectedActor.id.toString();
      if (!idStr.includes('custom_') && idStr.length < 8) {
        await setDoc(doc(db, 'cast_members', idStr), {
          adminNotes: '',
          authorId: auth.currentUser?.uid,
          createdAt: serverTimestamp()
        }, { merge: true });
      } else {
        await setDoc(doc(db, 'cast_members', idStr), {
          adminNotes: ''
        }, { merge: true });
      }
      setDraftNotes('');
      setEditingNotes(false);
      showToast('Notas removidas.', 'info');
    } catch (e: any) {
      showToast('Erro ao apagar notas: ' + e.message, 'error');
    }
  };

  const handleSelectActor = (actor: any) => {
    setSelectedActorId(actor.id?.toString() || null);
    setDraftNotes(actor.adminNotes || '');
    setEditingNotes(false);
    setIsEditingActor(false);
  };

  const handleDeleteActor = async (id: string | number) => {
    if (!isAdmin) return;
    const confirmed = await confirmAction({
      title: 'Remover Personagem',
      message: 'Deseja remover este personagem da lista de estudo do elenco?',
      confirmLabel: 'Remover',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      const idStr = id.toString();
      if (idStr.length < 8 && !idStr.includes('custom_')) {
        const existingActor = cast.find(c => c.id.toString() === idStr);
        if (existingActor) {
          await setDoc(doc(db, 'cast_members', idStr), {
            name: existingActor.name || '',
            actor: existingActor.actor || '',
            role: existingActor.role || '',
            deleted: true,
            authorId: auth.currentUser?.uid,
            createdAt: serverTimestamp()
          }, { merge: true });
        }
      } else {
        await deleteDoc(doc(db, 'cast_members', idStr));
      }
      setSelectedActorId(null);
      showToast('Personagem removido.', 'info');
    } catch (e: any) {
      showToast('Erro ao excluir personagem: ' + e.message, 'error');
    }
  };

  const handleSaveEditActor = async () => {
    if (!selectedActor || !isAdmin) return;
    try {
      const idStr = selectedActor.id.toString();
      const payload: any = {
        name: editForm.name,
        actor: editForm.actor,
        role: editForm.role,
        description: editForm.description,
      };
      if (!idStr.includes('custom_') && idStr.length < 8) {
        await setDoc(doc(db, 'cast_members', idStr), {
          ...payload,
          authorId: auth.currentUser?.uid,
          createdAt: serverTimestamp()
        }, { merge: true });
      } else {
        await setDoc(doc(db, 'cast_members', idStr), payload, { merge: true });
      }
      setIsEditingActor(false);
      showToast('Ficha do personagem atualizada.', 'success');
    } catch (e: any) {
      showToast('Erro ao editar: ' + e.message, 'error');
    }
  };

  const deleteChatMessage = async (msgId: string, authorId: string) => {
    if (!isAdmin && auth.currentUser?.uid !== authorId) return;
    const confirmed = await confirmAction({
      title: 'Apagar Mensagem',
      message: 'Deseja remover esta mensagem do chat interno da equipe?',
      confirmLabel: 'Apagar',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, 'cast_chat', msgId));
      showToast('Mensagem apagada.', 'info');
    } catch (err: any) {
      showToast('Erro ao apagar mensagem: ' + err.message, 'error');
    }
  };

  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !auth.currentUser) return;
    const displayName = auth.currentUser.email?.split('@')[0] || 'Equipe';
    try {
      await setDoc(doc(db, 'cast_chat', Date.now().toString()), {
        text: chatInput.trim(),
        authorId: auth.currentUser.uid,
        authorName: displayName,
        userRole: userRole || 'cast',
        timestamp: serverTimestamp()
      });
      setChatInput('');
    } catch (err: any) {
      showToast('Erro ao enviar mensagem: ' + err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#020202] text-white font-sans flex flex-col md:flex-row h-[100dvh] overflow-hidden">
      {/* LEFT SIDEBAR / TOP BAR ON MOBILE */}
      <aside className="w-full md:w-80 bg-black md:border-r border-white/10 flex flex-col shrink-0 z-20 shadow-md md:h-full">
        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/80 backdrop-blur-md">
          <div>
            <h1 className="text-lg font-bold uppercase tracking-widest text-green-400 font-title">Estudo de Elenco</h1>
            <p className="text-white/45 text-[10px] tracking-widest uppercase mt-0.5 tabular-nums">
              Fora De Quadro · {cast.length} Personagens
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="md:hidden min-h-[44px] text-[10px] uppercase tracking-widest text-white/70 hover:text-white border border-white/20 px-3.5 py-2 rounded-lg"
          >
            Sair
          </button>
        </div>

        {/* Horizontal scroll on mobile, Vertical on md */}
        <div className="flex md:block flex-row md:flex-col overflow-x-auto md:overflow-y-auto no-scrollbar p-2.5 md:p-0 border-b border-white/10 md:border-b-0 items-center md:items-stretch bg-black touch-pan-x gap-2 md:gap-0">
          {cast.map(c => {
            const isSelected = selectedActor?.id?.toString() === c.id?.toString();
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectActor(c)}
                className={`w-44 md:w-full text-left p-3 md:p-4 uppercase tracking-wider text-xs border md:border-0 md:border-b border-white/10 md:border-white/5 transition-colors shrink-0 rounded-xl md:rounded-none min-h-[68px] flex flex-col justify-center ${
                  isSelected
                    ? 'bg-green-950/50 font-bold text-green-400 border-green-500/40'
                    : 'bg-white/[0.04] hover:bg-white/10 text-white/75 md:bg-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="truncate font-semibold">{c.name || c.role}</span>
                  {c.level && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-white/60 shrink-0 tabular-nums">
                      N{c.level}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-white/45 truncate mt-1 w-full font-normal normal-case tracking-normal">
                  {c.actor || c.role}
                </div>
              </button>
            );
          })}
          {cast.length === 0 && <p className="p-4 text-xs text-white/40 uppercase">Nenhum personagem disponível.</p>}
        </div>

        <div className="hidden md:block p-4 border-t border-white/10 mt-auto">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full min-h-[44px] py-2.5 bg-white/10 hover:bg-white/20 uppercase tracking-widest text-[11px] font-bold rounded-lg transition-colors text-white/80"
          >
            Voltar à Central
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN AREA */}
      <div className="flex-1 overflow-hidden flex flex-col bg-[#050805]">
        <Tabs.Root defaultValue="material" className="h-full flex flex-col">
          <Tabs.List className="flex border-b border-green-900/30 shrink-0 overflow-x-auto no-scrollbar bg-black/30 touch-pan-x">
            <Tabs.Trigger
              value="material"
              className="min-h-[48px] px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-white/55 data-[state=active]:text-green-400 data-[state=active]:border-b-2 border-green-400 hover:text-white transition-all whitespace-nowrap"
            >
              Material de Estudo
            </Tabs.Trigger>
            <Tabs.Trigger
              value="script"
              className="min-h-[48px] px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-white/55 data-[state=active]:text-green-400 data-[state=active]:border-b-2 border-green-400 hover:text-white transition-all whitespace-nowrap"
            >
              Roteiro (20 Eps)
            </Tabs.Trigger>
            <Tabs.Trigger
              value="plato"
              className="min-h-[48px] px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-white/55 data-[state=active]:text-green-400 data-[state=active]:border-b-2 border-green-400 hover:text-white transition-all whitespace-nowrap"
            >
              Platô
            </Tabs.Trigger>
            <Tabs.Trigger
              value="gallery"
              className="min-h-[48px] px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-white/55 data-[state=active]:text-green-400 data-[state=active]:border-b-2 border-green-400 hover:text-white transition-all whitespace-nowrap"
            >
              Galeria
            </Tabs.Trigger>
            <Tabs.Trigger
              value="documents"
              className="min-h-[48px] px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-white/55 data-[state=active]:text-green-400 data-[state=active]:border-b-2 border-green-400 hover:text-white transition-all whitespace-nowrap"
            >
              Documentos
            </Tabs.Trigger>
            <Tabs.Trigger
              value="chat"
              className="min-h-[48px] px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-white/55 data-[state=active]:text-green-400 data-[state=active]:border-b-2 border-green-400 hover:text-white transition-all whitespace-nowrap"
            >
              Chat
            </Tabs.Trigger>
            <div className="ml-auto flex items-center px-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowSoundtrack((prev) => !prev)}
                aria-expanded={showSoundtrack}
                className={`min-h-[38px] px-3.5 rounded-lg text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  showSoundtrack
                    ? 'bg-cinema-gold text-accent-fg'
                    : 'bg-white/10 hover:bg-white/15 text-cinema-gold border border-cinema-gold/35'
                }`}
              >
                <Music className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Trilha</span>
              </button>
            </div>
          </Tabs.List>

          {showSoundtrack && (
            <div className="p-4 border-b border-white/10 bg-black/50 shrink-0 max-h-[55vh] overflow-y-auto">
              <div className="max-w-4xl mx-auto">
                <SoundtrackPlayer
                  compact
                  userRole={userRole}
                  onClose={() => setShowSoundtrack(false)}
                />
              </div>
            </div>
          )}

          <Tabs.Content value="material" className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 focus:outline-none data-[state=inactive]:hidden">
            {selectedActor ? (
              <div className="max-w-2xl mx-auto space-y-6 pb-12">
                <div className="flex flex-col sm:flex-row gap-4 md:gap-6 items-start relative">
                  {/* FOTO */}
                  <div className="shrink-0 flex flex-col gap-2">
                    {selectedActor.photoBase64 ? (
                      <img
                        src={selectedActor.photoBase64}
                        alt={selectedActor.name || selectedActor.role}
                        className="w-24 h-24 md:w-28 md:h-28 rounded-xl border border-white/20 object-cover"
                      />
                    ) : (
                      <div className="w-24 h-24 md:w-28 md:h-28 rounded-xl border border-white/20 bg-black flex flex-col gap-1.5 items-center justify-center text-[10px] text-white/35 uppercase tracking-widest">
                        <Camera className="w-5 h-5 opacity-50" />
                        <span>Sem Foto</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 w-full">
                    {isEditingActor ? (
                      <div className="space-y-3 mb-4 bg-black/50 p-4 rounded-xl border border-white/15">
                        <div>
                          <label htmlFor="edit-actor-name" className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Personagem</label>
                          <input
                            id="edit-actor-name"
                            type="text"
                            value={editForm.name}
                            onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                            className="w-full min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-sm text-white"
                            placeholder="Nome do Personagem"
                          />
                        </div>
                        <div>
                          <label htmlFor="edit-actor-role" className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Papel / Núcleo</label>
                          <input
                            id="edit-actor-role"
                            type="text"
                            value={editForm.role}
                            onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                            className="w-full min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-sm text-white"
                            placeholder="Papel / Nível"
                          />
                        </div>
                        <div>
                          <label htmlFor="edit-actor-real" className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Ator / Atriz</label>
                          <input
                            id="edit-actor-real"
                            type="text"
                            value={editForm.actor}
                            onChange={e => setEditForm({ ...editForm, actor: e.target.value })}
                            className="w-full min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-sm text-white"
                            placeholder="Ator escalado"
                          />
                        </div>
                        <div>
                          <label htmlFor="edit-actor-desc" className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Perfil Dramático</label>
                          <textarea
                            id="edit-actor-desc"
                            value={editForm.description}
                            onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                            className="w-full bg-black border border-white/20 p-3 rounded-lg text-sm text-white h-24"
                            placeholder="Descrição"
                          />
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={handleSaveEditActor}
                            className="min-h-[44px] bg-green-600 hover:bg-green-500 px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg flex items-center gap-1.5"
                          >
                            <Save className="w-3.5 h-3.5" /> Salvar
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingActor(false)}
                            className="min-h-[44px] bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg flex items-center gap-1.5"
                          >
                            <X className="w-3.5 h-3.5" /> Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-wider text-white leading-tight font-title">
                          {selectedActor.name || selectedActor.role}
                        </h2>
                        <p className="text-green-400 uppercase tracking-widest text-xs mt-1 font-semibold">
                          {selectedActor.role}
                        </p>
                        <p className="text-white/55 text-xs mt-1">Ator/Atriz: {selectedActor.actor || 'A definir'}</p>
                        <p className="text-white/75 text-sm mt-3 leading-relaxed">{selectedActor.description}</p>

                        {isAdmin && (
                          <div className="mt-4 flex flex-wrap gap-3 text-[11px] uppercase tracking-widest">
                            <button
                              type="button"
                              onClick={() => {
                                setEditForm({
                                  name: selectedActor.name || '',
                                  actor: selectedActor.actor || '',
                                  role: selectedActor.role || '',
                                  description: selectedActor.description || '',
                                });
                                setIsEditingActor(true);
                              }}
                              className="min-h-[40px] px-3 py-1.5 bg-white/5 hover:bg-white/15 border border-white/15 rounded-lg text-white/75 hover:text-white flex items-center gap-1.5 transition-colors"
                            >
                              <PenTool className="w-3.5 h-3.5" /> Editar Info
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteActor(selectedActor.id)}
                              className="min-h-[40px] px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 rounded-lg text-red-400 flex items-center gap-1.5 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Apagar
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* METADADOS DE DECOPAGEM DO PERSONAGEM */}
                {(selectedActor.appearances || selectedActor.totalLines || selectedActor.wardrobe) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedActor.appearances && (
                      <div className="bg-black/50 border border-white/10 rounded-xl p-4">
                        <span className="text-[10px] uppercase tracking-widest text-green-400 font-bold flex items-center gap-1.5 mb-1">
                          <Film className="w-3.5 h-3.5" /> Aparições nos Episódios
                        </span>
                        <p className="text-xs text-white/80 leading-relaxed tabular-nums">{selectedActor.appearances}</p>
                      </div>
                    )}
                    {(selectedActor.totalLines || selectedActor.avgLines) && (
                      <div className="bg-black/50 border border-white/10 rounded-xl p-4">
                        <span className="text-[10px] uppercase tracking-widest text-green-400 font-bold flex items-center gap-1.5 mb-1">
                          <Sparkles className="w-3.5 h-3.5" /> Pirâmide de Falas
                        </span>
                        <p className="text-xs text-white/80 leading-relaxed tabular-nums">
                          {selectedActor.totalLines} {selectedActor.avgLines ? `(${selectedActor.avgLines})` : ''}
                        </p>
                      </div>
                    )}
                    {selectedActor.wardrobe && (
                      <div className="bg-black/50 border border-white/10 rounded-xl p-4 sm:col-span-2">
                        <span className="text-[10px] uppercase tracking-widest text-cinema-gold font-bold block mb-1">
                          Guia de Figurino & Visagismo
                        </span>
                        <p className="text-xs text-white/75 leading-relaxed">{selectedActor.wardrobe}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* NOTAS DA DIREÇÃO */}
                <div className="bg-black/45 border border-green-900/40 rounded-xl p-4 md:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="uppercase tracking-widest text-xs md:text-sm text-green-400 font-bold flex items-center gap-2">
                      <Info className="w-4 h-4" /> Orientações da Direção
                    </h3>
                    {isAdmin && !editingNotes && (
                      <button
                        type="button"
                        onClick={() => setEditingNotes(true)}
                        className="min-h-[38px] text-white/70 hover:text-white text-[10px] font-bold uppercase tracking-widest border border-white/20 px-3 py-1.5 rounded-lg"
                      >
                        Editar Notas
                      </button>
                    )}
                  </div>

                  {editingNotes && isAdmin ? (
                    <div className="space-y-4">
                      <textarea
                        value={draftNotes}
                        onChange={e => setDraftNotes(e.target.value)}
                        className="w-full h-48 md:h-64 bg-black border border-white/15 rounded-xl p-4 text-sm text-white/85 focus:border-green-500 outline-none"
                        placeholder="Adicione observações do roteirista, intenções dramáticas e marcações..."
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleSaveNotes}
                          className="min-h-[44px] px-5 py-2 bg-green-600 hover:bg-green-500 text-white uppercase tracking-widest text-[11px] font-bold rounded-lg"
                        >
                          Salvar Notas
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteNotes}
                          className="min-h-[44px] px-5 py-2 bg-red-900/50 hover:bg-red-600 text-white uppercase tracking-widest text-[11px] font-bold rounded-lg"
                        >
                          Apagar Notas
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingNotes(false)}
                          className="min-h-[44px] px-5 py-2 bg-white/10 hover:bg-white/20 text-white uppercase tracking-widest text-[11px] rounded-lg"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap text-white/80 text-xs md:text-sm leading-relaxed p-4 bg-black/80 border border-green-500/30 rounded-xl">
                      {selectedActor.adminNotes ? (
                        selectedActor.adminNotes
                      ) : (
                        <span className="text-white/40 italic">
                          Sem anotações adicionais da direção. Consulte o Manual Integrado e a Pirâmide de Falas acima.
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-white/40 text-center gap-4 px-6 pb-20">
                <Users className="w-12 h-12 opacity-50" />
                <div>
                  <h2 className="uppercase tracking-widest text-sm font-bold text-white/60 mb-1">Nenhum Selecionado</h2>
                  <p className="text-xs text-white/45 max-w-[240px]">
                    Toque em um dos 19 personagens ao lado para ler suas diretrizes de estudo.
                  </p>
                </div>
              </div>
            )}
          </Tabs.Content>

          <Tabs.Content value="script" className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 focus:outline-none data-[state=inactive]:hidden">
            <div className="max-w-4xl mx-auto">
              <FullScriptReaderTab
                defaultHighlightCharacter={selectedActor?.name}
                accentClass="text-green-400"
              />
            </div>
          </Tabs.Content>

          <Tabs.Content value="plato" className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 focus:outline-none data-[state=inactive]:hidden">
            <div className="max-w-5xl mx-auto">
              <PlatoTab accentClass="text-green-400" />
            </div>
          </Tabs.Content>

          <Tabs.Content value="gallery" className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 focus:outline-none data-[state=inactive]:hidden">
            <div className="max-w-6xl mx-auto">
              <BackstageGalleryTab userRole={userRole} accentClass="text-green-400" />
            </div>
          </Tabs.Content>

          <Tabs.Content value="documents" className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 focus:outline-none data-[state=inactive]:hidden">
            <div className="max-w-6xl mx-auto">
              <DocumentsTab userRole={userRole} accentClass="text-green-400" />
            </div>
          </Tabs.Content>

          <Tabs.Content value="chat" className="flex-1 flex flex-col border-none focus:outline-none data-[state=inactive]:hidden bg-black/20">
            <div className="flex-1 overflow-y-auto p-4 pb-32 space-y-4">
              {messages.map(msg => {
                const isMe = auth.currentUser && (msg.userId === auth.currentUser.uid || msg.authorId === auth.currentUser.uid);
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-white/45 uppercase tracking-widest mb-1 flex items-center gap-2">
                      {msg.authorName || msg.userName || 'Equipe'}
                      {(msg.userRole === 'director' || msg.userRole === 'admin') && (
                        <span className="text-green-400 font-bold bg-green-950/60 px-1.5 py-0.5 rounded">DIR</span>
                      )}
                    </span>
                    <div
                      className={`px-4 py-2.5 rounded-2xl max-w-[85%] text-sm leading-relaxed ${
                        isMe ? 'bg-green-900/65 text-white rounded-br-none' : 'bg-white/10 text-white/90 rounded-bl-none'
                      } relative`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <span className="whitespace-pre-wrap break-words">{msg.text}</span>
                        {(isAdmin || isMe) && (
                          <button
                            type="button"
                            onClick={() => deleteChatMessage(msg.id, msg.authorId || msg.userId)}
                            aria-label="Apagar mensagem"
                            className="shrink-0 p-1.5 text-white/50 hover:text-red-400 transition-colors cursor-pointer -mr-1.5 -mt-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {messages.length === 0 && (
                <p className="text-center text-white/35 text-xs uppercase tracking-widest pt-10">
                  Início do Chat Interno de Fora De Quadro.
                </p>
              )}
            </div>

            <form onSubmit={sendChatMessage} className="p-4 bg-black/70 border-t border-white/10 shrink-0 flex gap-2 items-center">
              <label htmlFor="cast-chat-input" className="sr-only">Mensagem para elenco e equipe</label>
              <input
                id="cast-chat-input"
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Mensagem para elenco e equipe..."
                className="flex-1 min-h-[44px] bg-white/5 border border-white/15 px-4 py-2.5 rounded-full text-sm text-white focus:outline-none focus:border-green-500/50 transition-colors"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                aria-label="Enviar mensagem"
                className="w-12 h-12 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white rounded-full flex items-center justify-center shrink-0 transition-colors"
              >
                <MessageSquare className="w-5 h-5" fill="currentColor" />
              </button>
            </form>
          </Tabs.Content>
        </Tabs.Root>
      </div>
    </div>
  );
}
