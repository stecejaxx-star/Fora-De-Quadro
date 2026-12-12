import React, { useState, useRef, useEffect } from 'react';
import {
  Clapperboard,
  FileText,
  Users,
  Play,
  Clock,
  Camera,
  Smartphone,
  BookOpen,
  Megaphone,
  ShieldAlert,
  UserPlus,
  Settings2,
  Trash2,
  Edit,
  Pin,
  CheckCircle2,
  Radio,
  Send,
  Monitor,
  MessageSquare,
  Music,
  CheckSquare,
  UtensilsCrossed,
  Images,
  FolderKanban,
} from 'lucide-react';
import {
  PROJECT_DETAILS,
  CREW_PROFILES,
  CAST,
  SCENES,
  BIBLE,
  MANIFESTO,
  MANUAL,
  MEAL_SCHEDULE,
  MASTER_SCHEDULE_DAYS,
  CALL_SHEET_MATRIX,
  CONTINUITY_COSTUME_GUIDE,
  CHACARA_LOCATIONS,
  MALA_DE_ARTE_KITS,
  CONTINUITY_SCENE_ROWS,
  PICKUPS_CHECKLIST_SECTIONS,
} from './data';
import { useGlobalTheme } from './hooks/useGlobalTheme';
import { SoundtrackPlayer } from './components/SoundtrackPlayer';
import {
  ChecklistMap,
  toggleChecklistKey,
  computeChecklistStats,
  buildManualSectionItemKey,
} from './utils/productionChecklist';
import { useNavigate } from 'react-router-dom';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import {
  mergeAndSortCast,
  clampSceneIndex,
  advanceTake,
  formatTake,
  toggleSceneRecorded,
  calculateRecordingProgress,
  formatPlanoDoDia,
  parsePlanoDoDia,
} from './utils/productionLogic';
import {
  CueBlock,
  LiveScriptCue,
  buildPropCuePayload,
  filterCuesByBlock,
  findCueById,
} from './utils/liveScriptCues';
import { compressImageFile } from './utils/imageCompression';
import { useToast } from './components/ToastProvider';
import { PlatoTab } from './components/PlatoTab';
import { FullScriptReaderTab } from './components/FullScriptReaderTab';
import { BackstageGalleryTab } from './components/BackstageGalleryTab';
import { DocumentsTab } from './components/DocumentsTab';
import { CameraLoggerPanel } from './components/CameraLoggerPanel';
import { SetDiariaTimer } from './components/SetDiariaTimer';
import { CallSheetGenerator } from './components/CallSheetGenerator';

type TabType =
  | 'MANUAL'
  | 'REMOTE'
  | 'CLAPPERBOARD'
  | 'SCRIPT'
  | 'PLATO'
  | 'GALLERY'
  | 'DOCUMENTS'
  | 'CAST'
  | 'BIBLE'
  | 'MANIFESTO';
type ManualSubTabType = 'OVERVIEW' | 'CALLSHEET' | 'SCENE_BY_SCENE' | 'CONTINUITY' | 'PICKUPS' | 'PYRAMID';

export default function App({ userRole = 'director' }: { userRole?: string }) {
  const navigate = useNavigate();
  const { showToast, confirmAction, promptInput } = useToast();
  const { logoUrl, logoConfig } = useGlobalTheme();
  const [activeTab, setActiveTab] = useState<TabType>('MANUAL');
  const [scriptViewMode, setScriptViewMode] = useState<'READER' | 'DECUPAGEM'>('READER');
  const [showHeaderSoundtrack, setShowHeaderSoundtrack] = useState(false);
  const [manualSubTab, setManualSubTab] = useState<ManualSubTabType>('OVERVIEW');
  const [continuityDayFilter, setContinuityDayFilter] = useState<'ALL' | 'sexta' | 'sabado' | 'domingo_segunda'>('ALL');
  const [manualSceneEpFilter, setManualSceneEpFilter] = useState<string>('ALL');
  const [checklistState, setChecklistState] = useState<ChecklistMap>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('fdq-manual-checklist') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const [episodeFilter, setEpisodeFilter] = useState<string>('ALL');
  const [remoteBlockFilter, setRemoteBlockFilter] = useState<CueBlock | 'ALL'>('ALL');
  const [remoteDelaySeconds, setRemoteDelaySeconds] = useState<number>(3);
  const [customChatHandle, setCustomChatHandle] = useState<string>('@Observador_00');
  const [customChatText, setCustomChatText] = useState<string>('');
  const [customNotifText, setCustomNotifText] = useState<string>('');

  const [mergedCast, setMergedCast] = useState<any[]>(CAST);
  const [actorPhotos, setActorPhotos] = useState<Record<string, string>>({});
  const [generalStatus, setGeneralStatus] = useState<{
    camera: string;
    cast: string;
    planoDoDia: any[] | null;
  }>({ camera: 'Pronta (9:16)', cast: 'Aguardando Set', planoDoDia: null });

  const [recordedScenes, setRecordedScenes] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('fdq-recorded-scenes') || '[]');
    } catch {
      return [];
    }
  });
  const [clapperSceneIndex, setClapperSceneIndex] = useState<number>(() => {
    const raw = parseInt(localStorage.getItem('fdq-clapper-scene') || '0', 10);
    return clampSceneIndex(raw, SCENES.length);
  });
  const [clapperTake, setClapperTake] = useState<number>(() => {
    const raw = parseInt(localStorage.getItem('fdq-clapper-take') || '1', 10);
    return Number.isFinite(raw) && raw >= 1 ? raw : 1;
  });

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'cast_members'),
      (snapshot) => {
        const items: any[] = [];
        const photos: Record<string, string> = {};
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({ id: docSnap.id, ...data });
          if (data.photoBase64) {
            photos[docSnap.id] = data.photoBase64;
          }
        });

        const merged = mergeAndSortCast(CAST, items);
        setMergedCast(merged);
        setActorPhotos(photos);
      },
      (error) => handleFirestoreError(error, OperationType.GET, 'cast_members')
    );

    const unsubStatus = onSnapshot(
      doc(db, 'scene_state', 'general'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setGeneralStatus({
            camera: data.camera || 'Pronta (9:16)',
            cast: data.cast || 'Aguardando Set',
            planoDoDia: data.planoDoDia || null,
          });
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, 'scene_state/general')
    );

    const unsubProgress = onSnapshot(
      doc(db, 'scene_state', 'production_progress'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.recordedScenes)) {
            setRecordedScenes(data.recordedScenes);
            localStorage.setItem('fdq-recorded-scenes', JSON.stringify(data.recordedScenes));
          }
          if (typeof data.clapperSceneIndex === 'number') {
            const clamped = clampSceneIndex(data.clapperSceneIndex, SCENES.length);
            setClapperSceneIndex(clamped);
            localStorage.setItem('fdq-clapper-scene', clamped.toString());
          }
          if (typeof data.clapperTake === 'number' && data.clapperTake >= 1) {
            setClapperTake(data.clapperTake);
            localStorage.setItem('fdq-clapper-take', data.clapperTake.toString());
          }
          if (data.checklistState && typeof data.checklistState === 'object') {
            setChecklistState(data.checklistState);
            localStorage.setItem('fdq-manual-checklist', JSON.stringify(data.checklistState));
          }
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, 'scene_state/production_progress')
    );

    return () => {
      unsub();
      unsubStatus();
      unsubProgress();
    };
  }, []);

  const handleEditStatus = async (type: 'camera' | 'cast') => {
    const cur = generalStatus[type];
    const novo = await promptInput({
      title: type === 'camera' ? 'Status de Câmera' : 'Status de Elenco',
      label: type === 'camera' ? 'Atualizar status da Câmera A' : 'Atualizar convocação em Set',
      defaultValue: cur,
      confirmLabel: 'Atualizar',
    });
    if (novo && novo !== cur) {
      try {
        await setDoc(doc(db, 'scene_state', 'general'), { [type]: novo }, { merge: true });
        showToast('Status atualizado no painel.', 'success');
      } catch (err: any) {
        handleFirestoreError(err, OperationType.WRITE, 'scene_state/general');
        showToast('Erro ao atualizar status: ' + err.message, 'error');
      }
    }
  };

  const [isEditingPlanoDoDia, setIsEditingPlanoDoDia] = useState(false);
  const [planoDoDiaDraft, setPlanoDoDiaDraft] = useState('');

  const handleEditPlanoDoDia = () => {
    const currentList =
      generalStatus.planoDoDia ||
      SCENES.slice(0, 4).map((s) => ({ number: s.number, time: s.time, location: s.location }));
    setPlanoDoDiaDraft(formatPlanoDoDia(currentList));
    setIsEditingPlanoDoDia(true);
  };

  const savePlanoDoDia = async () => {
    try {
      const parsed = parsePlanoDoDia(planoDoDiaDraft);
      await setDoc(doc(db, 'scene_state', 'general'), { planoDoDia: parsed }, { merge: true });
      setIsEditingPlanoDoDia(false);
      showToast('Plano do Dia salvo.', 'success');
    } catch (e: any) {
      handleFirestoreError(e, OperationType.WRITE, 'scene_state/general');
      showToast('Erro ao salvar Plano do Dia: ' + e.message, 'error');
    }
  };

  const [isAddingActor, setIsAddingActor] = useState(false);
  const [newActor, setNewActor] = useState({ name: '', role: '', actor: '', description: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingId, setUploadingId] = useState<string | number | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || uploadingId === null) return;

    try {
      const b64 = await compressImageFile(file, {
        maxWidth: 256,
        maxHeight: 256,
        initialQuality: 0.72,
        maxBase64Bytes: 500_000,
      });

      const upIdStr = uploadingId.toString();
      const existingActor = mergedCast.find((c) => c.id === uploadingId || c.id === upIdStr);

      setActorPhotos((prev) => ({ ...prev, [upIdStr]: b64 }));

      const toSave: any = { photoBase64: b64 };
      if (!existingActor?.createdAt) {
        toSave.createdAt = serverTimestamp();
        toSave.authorId = auth.currentUser?.uid;
      }

      await setDoc(doc(db, 'cast_members', upIdStr), toSave, { merge: true });
      showToast('Foto atualizada com sucesso.', 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'cast_members');
      showToast('Erro ao subir foto: ' + (err?.message || 'arquivo inválido'), 'error');
    } finally {
      setUploadingId(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerPhotoUpload = (id: string | number) => {
    setUploadingId(id);
    fileInputRef.current?.click();
  };

  const saveNewActor = async () => {
    if (!newActor.role.trim() || !newActor.actor.trim() || !auth.currentUser) {
      showToast('Preencha o papel e o nome real do integrante.', 'error');
      return;
    }
    const newId = `custom_${Date.now()}`;
    try {
      const dataToSave: any = {
        authorId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        name: newActor.name.trim() || newActor.role.trim(),
        role: newActor.role.trim(),
        actor: newActor.actor.trim(),
        description: newActor.description.trim(),
      };

      await setDoc(doc(db, 'cast_members', newId), dataToSave);
      setIsAddingActor(false);
      setNewActor({ name: '', role: '', actor: '', description: '' });
      showToast('Membro adicionado ao elenco.', 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, `cast_members/${newId}`);
      showToast('Erro ao adicionar: ' + err.message, 'error');
    }
  };

  const [isEditingActor, setIsEditingActor] = useState<string | number | null>(null);
  const [editActorForm, setEditActorForm] = useState({ name: '', role: '', actor: '', description: '' });

  const startEditActor = (person: any) => {
    setIsEditingActor(person.id);
    setEditActorForm({
      name: person.name || '',
      role: person.role || '',
      actor: person.actor || '',
      description: person.description || '',
    });
  };

  const saveEditActor = async (id: string | number) => {
    try {
      const updateData: any = {};
      if (editActorForm.name.trim()) updateData.name = editActorForm.name.trim();
      if (editActorForm.role.trim()) updateData.role = editActorForm.role.trim();
      if (editActorForm.actor.trim()) updateData.actor = editActorForm.actor.trim();
      if (editActorForm.description.trim()) updateData.description = editActorForm.description.trim();

      if (id.toString().length < 8 && !id.toString().includes('custom_')) {
        await setDoc(doc(db, 'cast_members', id.toString()), updateData, { merge: true });
      } else {
        await updateDoc(doc(db, 'cast_members', id.toString()), updateData);
      }
      setIsEditingActor(null);
      showToast('Ficha de elenco atualizada.', 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, `cast_members/${id}`);
      showToast('Erro ao editar: ' + err.message, 'error');
    }
  };

  const handleTogglePinActor = async (person: any) => {
    try {
      if (person.id.toString().length < 8 && !person.id.toString().includes('custom_')) {
        await setDoc(doc(db, 'cast_members', person.id.toString()), { pinned: !person.pinned }, { merge: true });
      } else {
        await updateDoc(doc(db, 'cast_members', person.id.toString()), { pinned: !person.pinned });
      }
      showToast(!person.pinned ? 'Membro fixado no topo.' : 'Fixação removida.', 'info');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, `cast_members/${person.id}`);
      showToast('Erro ao fixar: ' + err.message, 'error');
    }
  };

  const handleDeleteActor = async (person: any) => {
    const confirmed = await confirmAction({
      title: 'Remover Personagem',
      message: `Deseja remover "${person.role || person.name}" da lista ativa de elenco?`,
      confirmLabel: 'Remover',
      destructive: true,
    });
    if (!confirmed) return;

    const id = person.id;
    try {
      if (id.toString().length < 8 && !id.toString().includes('custom_')) {
        await setDoc(doc(db, 'cast_members', id.toString()), { deleted: true }, { merge: true });
      } else {
        await deleteDoc(doc(db, 'cast_members', id.toString()));
      }
      showToast('Integrante removido.', 'info');
    } catch (e: any) {
      handleFirestoreError(e, OperationType.DELETE, `cast_members/${id}`);
      showToast('Erro ao excluir personagem: ' + e.message, 'error');
    }
  };

  const toggleRecordedScene = async (sceneNumber: string) => {
    const next = toggleSceneRecorded(recordedScenes, sceneNumber);
    setRecordedScenes(next);
    localStorage.setItem('fdq-recorded-scenes', JSON.stringify(next));
    try {
      await setDoc(
        doc(db, 'scene_state', 'production_progress'),
        { recordedScenes: next, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'scene_state/production_progress');
    }
  };

  const handleToggleChecklist = async (key: string) => {
    const next = toggleChecklistKey(checklistState, key);
    setChecklistState(next);
    localStorage.setItem('fdq-manual-checklist', JSON.stringify(next));
    try {
      await setDoc(
        doc(db, 'scene_state', 'production_progress'),
        { checklistState: next, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'scene_state/production_progress');
    }
  };

  const updateClapper = async (sceneIdx: number, take: number) => {
    const clamped = clampSceneIndex(sceneIdx, SCENES.length);
    const safeTake = Number.isFinite(take) && take >= 1 ? Math.floor(take) : 1;
    setClapperSceneIndex(clamped);
    setClapperTake(safeTake);
    localStorage.setItem('fdq-clapper-scene', clamped.toString());
    localStorage.setItem('fdq-clapper-take', safeTake.toString());
    try {
      await setDoc(
        doc(db, 'scene_state', 'production_progress'),
        { clapperSceneIndex: clamped, clapperTake: safeTake, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'scene_state/production_progress');
    }
  };

  const baterClaquete = () => updateClapper(clapperSceneIndex, advanceTake(clapperTake));

  const sendPropCommand = async (
    command: 'SPECIAL' | 'CALL' | 'PENALTY' | 'NORMAL' | 'INSERT_SIGNAL' | 'INSERT_RESET',
    timer: number,
    feedback: string
  ) => {
    try {
      await setDoc(doc(db, 'scene_state', 'prop_phone'), {
        command,
        cueNonce: Date.now(),
        timer,
        timestamp: serverTimestamp(),
      });
      showToast(feedback, 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'scene_state/prop_phone');
      showToast('Erro ao acionar prop: ' + err.message, 'error');
    }
  };

  const triggerScriptCue = async (cue: LiveScriptCue, delay = remoteDelaySeconds) => {
    try {
      const payload = buildPropCuePayload(cue, {
        delaySeconds: cue.target === 'INSERT' ? 0 : delay,
      });
      await setDoc(doc(db, 'scene_state', 'prop_phone'), {
        ...payload,
        timestamp: serverTimestamp(),
      });
      showToast(
        `${cue.episode}: "${cue.title}" enviado ao vivo${delay > 0 && cue.target !== 'INSERT' ? ` (${delay}s)` : ''}.`,
        'success'
      );
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'scene_state/prop_phone');
      showToast('Erro ao disparar deixa: ' + err.message, 'error');
    }
  };

  const triggerCustomRemoteChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customChatText.trim();
    const notifTrimmed = customNotifText.trim();
    if (!trimmed && !notifTrimmed) return;
    try {
      await setDoc(doc(db, 'scene_state', 'prop_phone'), {
        command: 'NORMAL',
        cueId: 'custom-remote',
        cueNonce: Date.now(),
        target: 'LUA',
        timer: 0,
        chatMessages: trimmed
          ? [
              {
                id: 'remote-custom',
                handle: customChatHandle,
                text: trimmed,
                tone: customChatHandle.toLowerCase().includes('observador') ? 'observer' : 'fan',
              },
            ]
          : [],
        notification: notifTrimmed
          ? {
              app: 'LUME Direct',
              sender: customChatHandle,
              text: notifTrimmed,
              episode: 'AO VIVO',
              urgent: customChatHandle.toLowerCase().includes('observador'),
            }
          : null,
        timestamp: serverTimestamp(),
      });
      setCustomChatText('');
      setCustomNotifText('');
      showToast('Mensagem personalizada enviada para o Celular da Lua.', 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'scene_state/prop_phone');
      showToast('Erro ao enviar mensagem: ' + err.message, 'error');
    }
  };

  const episodes = Array.from(new Set(SCENES.map((s) => s.episode)));
  const filteredScenes =
    episodeFilter === 'ALL' ? SCENES : SCENES.filter((s) => s.episode === episodeFilter);
  const progress = calculateRecordingProgress(
    recordedScenes,
    SCENES.map((s) => s.number)
  );

  const tabs = [
    { id: 'MANUAL', icon: FileText, label: 'Manual' },
    { id: 'REMOTE', icon: Settings2, label: 'Controle' },
    { id: 'CLAPPERBOARD', icon: Clapperboard, label: 'Claquete' },
    { id: 'SCRIPT', icon: BookOpen, label: 'Roteiro' },
    { id: 'PLATO', icon: UtensilsCrossed, label: 'Platô' },
    { id: 'GALLERY', icon: Images, label: 'Galeria' },
    { id: 'DOCUMENTS', icon: FolderKanban, label: 'Docs' },
    { id: 'CAST', icon: Users, label: 'Elenco' },
    { id: 'BIBLE', icon: BookOpen, label: 'Bíblia' },
    { id: 'MANIFESTO', icon: Megaphone, label: 'Manifesto' },
  ] as const;

  return (
    <div className="min-h-[100dvh] w-full bg-transparent font-sans flex flex-col text-white pb-24">
      <header className="sticky top-0 w-full shrink-0 flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#08090e]/95 backdrop-blur-md z-40">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={logoUrl}
            alt="SENTIDO SET"
            className={`h-9 sm:h-10 w-auto object-contain rounded-lg border p-0.5 shrink-0 ${
              logoConfig.previewSurface === 'light'
                ? 'bg-[#F4F4F6] border-black/15'
                : 'bg-[#141417]/90 border-white/10'
            }`}
          />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-black uppercase text-white tracking-widest leading-none truncate">
              FORA DE <span className="text-cinema-gold">QUADRO</span>
            </h1>
            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-white/50 mt-1 font-semibold truncate">
              App Set · {PROJECT_DETAILS.author} · {PROJECT_DETAILS.company}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowHeaderSoundtrack((prev) => !prev)}
            aria-expanded={showHeaderSoundtrack}
            className={`min-h-[44px] px-3 py-2 border uppercase tracking-widest text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
              showHeaderSoundtrack
                ? 'border-cinema-gold bg-cinema-gold/15 text-cinema-gold'
                : 'border-white/15 hover:bg-white/10 text-white/75 hover:text-white'
            }`}
          >
            <Music className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Trilha</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="min-h-[44px] px-3.5 sm:px-4 py-2 border border-white/15 hover:bg-white/10 text-white/75 hover:text-white uppercase tracking-widest text-xs font-bold rounded-lg transition-colors"
          >
            Central
          </button>
        </div>
      </header>

      {showHeaderSoundtrack && (
        <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 pt-4">
          <SoundtrackPlayer compact userRole={userRole} onClose={() => setShowHeaderSoundtrack(false)} />
        </div>
      )}

      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 md:p-8 space-y-6">
        <SetDiariaTimer compact />
        {activeTab === 'REMOTE' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold uppercase tracking-widest text-blue-400 mb-1">
                  Controle Remoto VFX &amp; Deixas da Série
                </h2>
                <p className="text-xs text-white/55 uppercase tracking-widest">
                  Dispare chats, notificações, chamadas, Insert do Marcelo (Ep 11) e Sinal Verde (Ep 20).
                </p>
              </div>
              <div className="flex items-center gap-2 bg-[#0b0b0b] border border-white/15 rounded-xl px-3 py-2 shrink-0">
                <span className="text-[11px] uppercase tracking-wider text-white/60">
                  Atraso Cena:
                </span>
                {[0, 3, 5].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setRemoteDelaySeconds(sec)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                      remoteDelaySeconds === sec
                        ? 'bg-cinema-gold text-accent-fg'
                        : 'bg-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    {sec === 0 ? 'Imediato' : `${sec}s`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
              {/* Left 7 cols: Full Script Cues + Custom Message */}
              <div className="lg:col-span-7 bg-[#0b0b0b] border border-blue-500/30 p-5 sm:p-6 rounded-xl space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-500/20 pb-3">
                  <h3 className="text-sm font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                    <Smartphone className="w-4 h-4" aria-hidden="true" />
                    <span>Deixas do Roteiro · LUME Live (Eps 01–20)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      sendPropCommand(
                        'NORMAL',
                        0,
                        'Celular da Lua restaurado para LUME Live normal.'
                      )
                    }
                    className="min-h-[36px] px-3 bg-white/10 hover:bg-white/20 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white"
                  >
                    Restaurar Live Normal
                  </button>
                </div>

                {/* Block Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {(
                    [
                      { id: 'ALL', label: 'Todos os Eps' },
                      { id: 'BLOCO_1', label: 'Bloco 1 (01-05)' },
                      { id: 'BLOCO_2', label: 'Bloco 2 (06-10)' },
                      { id: 'BLOCO_3', label: 'Bloco 3 (11-15)' },
                      { id: 'BLOCO_4', label: 'Bloco 4 (16-20)' },
                    ] as const
                  ).map((blk) => (
                    <button
                      key={blk.id}
                      type="button"
                      onClick={() => setRemoteBlockFilter(blk.id)}
                      className={`min-h-[38px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider shrink-0 transition-colors ${
                        remoteBlockFilter === blk.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-white/5 text-white/65 hover:text-white border border-white/10'
                      }`}
                    >
                      {blk.label}
                    </button>
                  ))}
                </div>

                {/* Script Cue Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {filterCuesByBlock(remoteBlockFilter).map((cue) => (
                    <button
                      key={cue.id}
                      type="button"
                      onClick={() => triggerScriptCue(cue)}
                      className={`text-left p-3.5 rounded-xl border transition-all active:scale-[0.98] ${
                        cue.sinalVerde
                          ? 'bg-emerald-950/40 border-emerald-500/50 hover:bg-emerald-900/50'
                          : cue.target === 'INSERT'
                          ? 'bg-amber-950/35 border-amber-500/40 hover:bg-amber-900/40'
                          : 'bg-white/5 border-white/10 hover:border-blue-400/60 hover:bg-blue-950/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-cinema-gold">
                          {cue.episode} · {cue.target === 'INSERT' ? 'INSERT' : cue.target === 'BOTH' ? 'AMBOS' : 'LUA'}
                        </span>
                        {cue.viewerCount && (
                          <span className="text-[10px] font-mono tabular-nums text-white/60">
                            {cue.viewerCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white leading-snug">{cue.title}</p>
                      <p className="text-[11px] text-white/60 mt-1 leading-snug line-clamp-2">
                        {cue.subtitle}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Custom Instant Chat & Push Composer */}
                <form
                  onSubmit={triggerCustomRemoteChat}
                  className="bg-black/50 border border-white/10 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cinema-gold">
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    <span>Injetar Comentário / Alerta Livre na Hora</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      aria-label="Remetente da mensagem"
                      value={customChatHandle}
                      onChange={(e) => setCustomChatHandle(e.target.value)}
                      className="min-h-[44px] bg-black border border-white/20 rounded-lg px-3 text-xs text-white"
                    >
                      <option value="@Observador_00">@Observador_00</option>
                      <option value="@Luanáticos_Oficial">@Luanáticos_Oficial</option>
                      <option value="@clara.oficial">Clara (Influenciadora)</option>
                      <option value="@bianca.vibe">Bianca (Rival)</option>
                      <option value="@critica_real">Hater</option>
                      <option value="@LeoVasconcelosTV">Léo Vasconcelos</option>
                      <option value="@mod_oficial">Moderador</option>
                      <option value="Caio (Empresário)">Caio (WhatsApp)</option>
                      <option value="Delegacia_Ciber">Delegacia Cibernética</option>
                    </select>
                    <input
                      type="text"
                      aria-label="Comentário ao vivo para chat"
                      value={customChatText}
                      onChange={(e) => setCustomChatText(e.target.value)}
                      placeholder="Comentário no chat da live..."
                      className="sm:col-span-2 min-h-[44px] bg-black border border-white/20 rounded-lg px-3 text-xs text-white"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      aria-label="Banner de notificação opcional"
                      value={customNotifText}
                      onChange={(e) => setCustomNotifText(e.target.value)}
                      placeholder="Notificação push opcional no topo da tela..."
                      className="flex-1 min-h-[44px] bg-black border border-white/20 rounded-lg px-3 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-5 bg-cinema-gold hover:opacity-90 text-accent-fg font-bold text-xs uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Disparar</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Right 5 cols: Dual Módulo Insert (Marcelo Ep 11 + Moderação Ep 20) + Quick Shortcuts */}
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-[#0b0b0b] border border-red-500/30 p-6 rounded-xl space-y-4">
                  <h3 className="text-sm font-bold text-red-400 uppercase tracking-widest border-b border-red-500/20 pb-3 flex items-center gap-2">
                    <Monitor className="w-4 h-4" aria-hidden="true" />
                    <span>Módulo Insert (Moderação &amp; Marcelo)</span>
                  </h3>
                  <p className="text-xs text-white/65 leading-relaxed">
                    Use o mesmo módulo <strong>/insert</strong> tanto para a tela do celular de Marcelo
                    sobre a mesa no Ep 11 quanto para o notebook da Moderação / Polícia no Ep 20.
                  </p>

                  <div className="grid grid-cols-1 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const marceloCue = findCueById('ep11_marcelo_celular');
                        if (marceloCue) triggerScriptCue(marceloCue, 0);
                      }}
                      className="min-h-[48px] bg-amber-950/50 hover:bg-amber-900/70 border border-amber-500/50 px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-amber-100 transition-colors"
                    >
                      Ep 11 · Pop-up Celular do Marcelo (Mesa)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        sendPropCommand(
                          'INSERT_SIGNAL',
                          0,
                          'SINAL VERDE acionado no Módulo Insert.'
                        )
                      }
                      className="min-h-[52px] bg-emerald-700 hover:bg-emerald-600 border border-emerald-400/50 px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-white transition-colors"
                    >
                      Ep 20 · Acionar SINAL VERDE (Polícia)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        sendPropCommand(
                          'INSERT_RESET',
                          0,
                          'Módulo Insert resetado para espera.'
                        )
                      }
                      className="min-h-[44px] bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-white transition-colors"
                    >
                      Resetar Painel Insert
                    </button>
                  </div>
                </div>

                <div className="bg-[#0b0b0b] border border-white/15 p-6 rounded-xl space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-cinema-gold flex items-center gap-2">
                    <Radio className="w-4 h-4" aria-hidden="true" />
                    <span>Atalhos Diretos (Tela Cheia no Celular)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      sendPropCommand(
                        'SPECIAL',
                        remoteDelaySeconds,
                        `SMS Câmera Armário agendado (${remoteDelaySeconds}s).`
                      )
                    }
                    className="w-full min-h-[44px] bg-blue-950/60 hover:bg-blue-900/80 border border-blue-500/50 px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-blue-200 transition-colors"
                  >
                    Ep 05 · SMS Link Câmera Armário
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      sendPropCommand(
                        'CALL',
                        remoteDelaySeconds,
                        `Chamada Número Desconhecido (Eco) agendada (${remoteDelaySeconds}s).`
                      )
                    }
                    className="w-full min-h-[44px] bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/50 px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-emerald-200 transition-colors"
                  >
                    Ep 03 · Chamada Número Desconhecido (Eco)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      sendPropCommand(
                        'PENALTY',
                        remoteDelaySeconds,
                        `Alerta de repetidor Wi-Fi agendado (${remoteDelaySeconds}s).`
                      )
                    }
                    className="w-full min-h-[44px] bg-red-950/60 hover:bg-red-900/80 border border-red-500/50 px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-red-200 transition-colors"
                  >
                    Ep 05 · Alerta Repetidor Wi-Fi Detectado
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'SCRIPT' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 bg-[#0b0b0d] border border-white/10 p-1.5 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setScriptViewMode('READER')}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  scriptViewMode === 'READER'
                    ? 'bg-cinema-gold text-accent-fg'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Leitura Completa (20 Eps)
              </button>
              <button
                type="button"
                onClick={() => setScriptViewMode('DECUPAGEM')}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  scriptViewMode === 'DECUPAGEM'
                    ? 'bg-cinema-gold text-accent-fg'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Decupagem (47 Cenas)
              </button>
            </div>

            {scriptViewMode === 'READER' ? (
              <FullScriptReaderTab />
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold uppercase tracking-widest text-white">
                      Roteiro Decupado (20 Episódios)
                    </h2>
                    <p className="text-xs text-white/55 mt-1">
                      Sexta 18h a Segunda 18h · 9 Sets na Chácara
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-xs font-mono tabular-nums bg-white/10 px-3 py-2 rounded-lg text-white/80 border border-white/15">
                      Progresso: {progress.completed}/{progress.total} ({progress.percent}%)
                    </div>
                  </div>
                </div>

                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cinema-gold transition-all duration-300"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto touch-pan-x pb-2 no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setEpisodeFilter('ALL')}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest shrink-0 transition-colors ${
                      episodeFilter === 'ALL'
                        ? 'bg-cinema-gold text-accent-fg'
                        : 'bg-white/5 text-white/65 hover:text-white border border-white/10'
                    }`}
                  >
                    Todos ({SCENES.length})
                  </button>
                  {episodes.map((ep) => (
                    <button
                      key={ep}
                      type="button"
                      onClick={() => setEpisodeFilter(ep)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest shrink-0 transition-colors ${
                        episodeFilter === ep
                          ? 'bg-cinema-gold text-accent-fg'
                          : 'bg-white/5 text-white/65 hover:text-white border border-white/10'
                      }`}
                    >
                      {ep}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {filteredScenes.map((scene) => {
                    const isRec = recordedScenes.includes(scene.number);
                    return (
                      <div
                        key={scene.number}
                        className={`bg-[#0d0d0d] border border-white/10 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 justify-between md:items-center transition-colors ${
                          isRec ? 'opacity-50' : 'hover:border-cinema-gold/60'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 shrink-0 bg-white/5 border border-white/10 flex flex-col items-center justify-center rounded-lg">
                            <span className="text-sm font-bold text-cinema-gold tabular-nums">
                              {scene.number}
                            </span>
                            <span className="text-[10px] text-white/50 uppercase">{scene.episode}</span>
                          </div>
                          <div>
                            <h3 className="text-sm font-bold uppercase text-white tracking-wider">
                              {scene.location}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-cinema-gold/90 uppercase tracking-wider mt-1">
                              <span>{scene.type}</span>
                              <span aria-hidden="true">·</span>
                              <span>{scene.time}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-white/65">{scene.setDay}</span>
                            </div>
                            <p className="text-xs sm:text-sm text-white/70 mt-2 max-w-2xl leading-relaxed">
                              {scene.description}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleRecordedScene(scene.number)}
                          className={`min-h-[44px] shrink-0 px-4 py-2 rounded-lg text-xs uppercase tracking-widest font-bold border transition-colors flex items-center justify-center gap-2 ${
                            isRec
                              ? 'border-emerald-500 text-emerald-400 bg-emerald-950/30'
                              : 'bg-white/10 hover:bg-cinema-gold hover:text-accent-fg text-white border-transparent'
                          }`}
                        >
                          {isRec && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                          <span>{isRec ? 'Gravado' : 'Marcar OK'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'PLATO' && (
          <div className="max-w-5xl mx-auto pb-8">
            <PlatoTab />
          </div>
        )}

        {activeTab === 'GALLERY' && (
          <div className="max-w-6xl mx-auto pb-8">
            <BackstageGalleryTab userRole={userRole} />
          </div>
        )}

        {activeTab === 'DOCUMENTS' && (
          <div className="max-w-6xl mx-auto pb-8">
            <DocumentsTab userRole={userRole} />
          </div>
        )}

        {activeTab === 'CAST' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="text-2xl font-bold uppercase tracking-widest text-white">
                  Elenco / Personagens ({mergedCast.length})
                </h2>
                <p className="text-xs text-white/55 mt-1">
                  Lua Mendes e Marcelo em destaque · Pirâmide de 5 Níveis
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingActor(!isAddingActor)}
                className="min-h-[44px] bg-cinema-gold text-accent-fg px-4 py-2 font-bold uppercase tracking-widest text-xs rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Adicionar Membro</span>
              </button>
            </div>

            <input
              type="file"
              accept="image/*"
              aria-label="Selecionar foto de integrante do elenco"
              className="hidden"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
            />

            {isAddingActor && (
              <div className="bg-[#0b0b0b] border border-cinema-gold/30 rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-bold uppercase text-cinema-gold border-b border-cinema-gold/20 pb-2">
                  Novo Cadastro de Elenco
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="new-actor-role" className="block text-xs text-white/60 uppercase mb-1.5">
                      Papel / Personagem
                    </label>
                    <input
                      id="new-actor-role"
                      type="text"
                      placeholder="Ex: Lua Mendes, Delegado..."
                      className="w-full min-h-[44px] bg-black border border-white/15 rounded-lg p-3 text-white text-sm focus:border-cinema-gold outline-none"
                      value={newActor.role}
                      onChange={(e) => setNewActor({ ...newActor, role: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="new-actor-name" className="block text-xs text-white/60 uppercase mb-1.5">
                      Ator / Atriz / Equipe
                    </label>
                    <input
                      id="new-actor-name"
                      type="text"
                      placeholder="Nome Real"
                      className="w-full min-h-[44px] bg-black border border-white/15 rounded-lg p-3 text-white text-sm focus:border-cinema-gold outline-none"
                      value={newActor.actor}
                      onChange={(e) => setNewActor({ ...newActor, actor: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="new-actor-desc" className="block text-xs text-white/60 uppercase mb-1.5">
                      Descrição e Função Dramática
                    </label>
                    <textarea
                      id="new-actor-desc"
                      placeholder="Resumo do arco ou detalhes de cena"
                      className="w-full bg-black border border-white/15 rounded-lg p-3 text-white text-sm focus:border-cinema-gold outline-none h-20"
                      value={newActor.description}
                      onChange={(e) => setNewActor({ ...newActor, description: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={saveNewActor}
                    className="min-h-[44px] bg-cinema-gold hover:opacity-90 text-accent-fg font-bold uppercase tracking-widest text-xs px-6 py-2.5 rounded-lg transition-opacity"
                  >
                    Salvar no Banco
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingActor(false)}
                    className="min-h-[44px] bg-white/10 hover:bg-white/20 text-white font-bold uppercase tracking-widest text-xs px-5 py-2.5 rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              {mergedCast.map((person, idx) => {
                const isEditing = isEditingActor === person.id;
                const photoSrc = actorPhotos[person.id] || person.photoBase64;
                return (
                  <div
                    key={`actor-${person.id || idx}`}
                    className="bg-[#101010] border border-white/10 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 hover:border-white/25 transition-colors"
                  >
                    <div className="flex flex-row items-start gap-4 flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => triggerPhotoUpload(person.id)}
                        aria-label={`Atualizar foto de ${person.name || person.role}`}
                        className="w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-full bg-black border border-white/20 flex items-center justify-center overflow-hidden hover:border-cinema-gold transition-colors"
                      >
                        {photoSrc ? (
                          <img
                            src={photoSrc}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            alt={person.name || person.role}
                          />
                        ) : (
                          <Users className="w-7 h-7 text-white/30" aria-hidden="true" />
                        )}
                      </button>
                      <div className="flex-1 text-left min-w-0">
                        {isEditing ? (
                          <div className="space-y-2 w-full">
                            <input
                              type="text"
                              aria-label="Papel"
                              className="w-full min-h-[40px] bg-black border border-white/15 rounded-lg p-2.5 text-white text-xs outline-none focus:border-cinema-gold"
                              value={editActorForm.role}
                              onChange={(e) => setEditActorForm({ ...editActorForm, role: e.target.value })}
                              placeholder="Papel"
                            />
                            <input
                              type="text"
                              aria-label="Intérprete"
                              className="w-full min-h-[40px] bg-black border border-white/15 rounded-lg p-2.5 text-white text-xs outline-none focus:border-cinema-gold"
                              value={editActorForm.actor}
                              onChange={(e) => setEditActorForm({ ...editActorForm, actor: e.target.value })}
                              placeholder="Nome Real / Núcleo"
                            />
                            <textarea
                              aria-label="Descrição"
                              className="w-full bg-black border border-white/15 rounded-lg p-2.5 text-white text-xs outline-none focus:border-cinema-gold h-20"
                              value={editActorForm.description}
                              onChange={(e) =>
                                setEditActorForm({ ...editActorForm, description: e.target.value })
                              }
                              placeholder="Descrição"
                            />
                          </div>
                        ) : (
                          <div>
                            <h3 className="text-sm md:text-base font-bold text-white uppercase tracking-wider leading-tight">
                              {person.role}
                            </h3>
                            <p className="text-xs text-cinema-gold uppercase tracking-wider mt-1">
                              {person.actor || person.name}
                            </p>
                            {person.appearances && (
                              <p className="text-[11px] text-white/50 mt-1">
                                {person.appearances} · {person.totalLines}
                              </p>
                            )}
                            <p className="text-xs text-white/70 mt-2 leading-relaxed">
                              {person.description}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex md:flex-col items-center justify-end gap-2 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-4 shrink-0">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setIsEditingActor(null)}
                            className="min-h-[40px] text-xs uppercase tracking-widest text-white/60 hover:text-white px-3 py-1.5 rounded-lg"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEditActor(person.id)}
                            className="min-h-[40px] text-xs font-bold uppercase tracking-widest text-emerald-400 hover:bg-emerald-500/10 px-3 py-1.5 rounded-lg"
                          >
                            Salvar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleTogglePinActor(person)}
                            aria-label={`Fixar ${person.name || person.role}`}
                            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors ${
                              person.pinned
                                ? 'text-cinema-gold bg-cinema-gold/10'
                                : 'text-white/50 hover:text-cinema-gold hover:bg-white/5'
                            }`}
                          >
                            <Pin className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditActor(person)}
                            aria-label={`Editar ${person.name || person.role}`}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-white/50 hover:text-cinema-gold hover:bg-white/5 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteActor(person)}
                            aria-label={`Excluir ${person.name || person.role}`}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-white/50 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'CLAPPERBOARD' && (
          <div className="max-w-2xl mx-auto space-y-6 pt-4 sm:pt-8">
            <div className="bg-black border-[6px] border-white/90 rounded-t-xl rounded-b-lg relative overflow-hidden aspect-[4/3] flex flex-col shadow-2xl">
              <div className="h-12 w-full bg-white flex relative shrink-0">
                <div
                  className="absolute inset-0 flex"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(-45deg, transparent, transparent 20px, black 20px, black 40px)',
                  }}
                />
              </div>
              <div className="flex-1 bg-black p-5 sm:p-6 flex flex-col justify-between">
                <div className="text-center border-b border-white/20 pb-3 sm:pb-4">
                  <span className="text-white text-xl sm:text-2xl font-title tracking-widest uppercase block">
                    {PROJECT_DETAILS.title}
                  </span>
                  <span className="text-white/55 text-[10px] sm:text-xs uppercase tracking-widest mt-1 block">
                    {PROJECT_DETAILS.company} · {SCENES[clapperSceneIndex]?.episode || 'EP 01'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center text-white/90 font-mono tabular-nums py-3">
                  <div className="border-r border-white/10">
                    <span className="block text-xs uppercase tracking-wider mb-1 text-white/50">Roll</span>
                    <span className="text-3xl sm:text-4xl text-cinema-gold font-bold">A01</span>
                  </div>
                  <div className="border-r border-white/10">
                    <span className="block text-xs uppercase tracking-wider mb-1 text-white/50">Scene</span>
                    <span className="text-3xl sm:text-4xl font-bold">
                      {SCENES[clapperSceneIndex]?.number || SCENES[0]?.number}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider mb-1 text-white/50">Take</span>
                    <span className="text-3xl sm:text-4xl font-bold">{formatTake(clapperTake)}</span>
                  </div>
                </div>
                <div className="border-t border-white/20 pt-3 flex justify-between text-xs uppercase tracking-widest text-white/55">
                  <span>Dir: {PROJECT_DETAILS.director}</span>
                  <span className="tabular-nums">{new Date().toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center bg-white/5 border border-white/10 p-4 rounded-xl gap-4">
              <div className="flex-1">
                <label
                  htmlFor="clapper-scene-select"
                  className="text-xs uppercase tracking-widest text-white/60 block mb-1.5"
                >
                  Cena Atual
                </label>
                <select
                  id="clapper-scene-select"
                  value={clapperSceneIndex}
                  onChange={(e) => updateClapper(Number(e.target.value), 1)}
                  className="w-full min-h-[44px] bg-black border border-white/20 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-cinema-gold"
                >
                  {SCENES.map((s, i) => (
                    <option key={s.number} value={i}>
                      {s.episode} · Cena {s.number} — {s.location}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:w-32">
                <span className="text-xs uppercase tracking-widest text-white/60 block mb-1.5 sm:text-center">
                  Reset Take
                </span>
                <button
                  type="button"
                  onClick={() => updateClapper(clapperSceneIndex, 1)}
                  className="w-full min-h-[44px] bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg py-2 px-3 text-xs font-bold text-white uppercase tracking-widest transition-colors"
                >
                  Voltar a 01
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={baterClaquete}
              className="w-full min-h-[60px] bg-cinema-gold hover:opacity-90 text-accent-fg font-bold uppercase tracking-widest py-5 rounded-xl transition-all text-base sm:text-lg flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              <Play className="w-6 h-6" fill="currentColor" aria-hidden="true" />
              <span>Bater Claquete (Avançar Take)</span>
            </button>

            <CameraLoggerPanel
              currentSceneNumber={SCENES[clapperSceneIndex]?.number || SCENES[0]?.number || '01.1'}
              currentEpisode={SCENES[clapperSceneIndex]?.episode || 'EP 01'}
              currentTake={clapperTake}
              userRole={userRole}
            />
          </div>
        )}

        {(activeTab === 'BIBLE' || activeTab === 'MANIFESTO' || activeTab === 'MANUAL') && (
          <div className="max-w-4xl mx-auto space-y-8 pb-8">
            {activeTab === 'MANUAL' && (
              <div className="space-y-6">
                <div className="bg-[#0e0e0e] border border-white/10 p-6 rounded-xl relative shadow-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-cinema-gold" aria-hidden="true" />
                      <h2 className="text-sm font-bold uppercase tracking-widest text-white">
                        Plano do Dia
                      </h2>
                    </div>
                    {!isEditingPlanoDoDia && (
                      <button
                        type="button"
                        onClick={handleEditPlanoDoDia}
                        aria-label="Editar Plano do Dia"
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center text-white/60 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {isEditingPlanoDoDia ? (
                    <div className="space-y-4">
                      <label htmlFor="plano-dia-draft" className="block text-xs text-white/60 uppercase tracking-wider">
                        Edite uma cena por linha: Cena X | Turno | Local
                      </label>
                      <textarea
                        id="plano-dia-draft"
                        value={planoDoDiaDraft}
                        onChange={(e) => setPlanoDoDiaDraft(e.target.value)}
                        className="w-full bg-black border border-cinema-gold/30 rounded-lg p-4 text-sm text-white/90 h-44 focus:border-cinema-gold outline-none font-mono"
                      />
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={savePlanoDoDia}
                          className="min-h-[44px] px-6 py-2 bg-cinema-gold hover:opacity-90 text-accent-fg uppercase tracking-widest text-xs font-bold rounded-lg"
                        >
                          Salvar
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingPlanoDoDia(false)}
                          className="min-h-[44px] px-6 py-2 bg-white/10 hover:bg-white/20 text-white uppercase tracking-widest text-xs font-bold rounded-lg"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(
                        generalStatus.planoDoDia ||
                        SCENES.slice(0, 4).map((s) => ({
                          number: s.number,
                          time: s.time,
                          location: s.location,
                        }))
                      ).map((scene, i) => (
                        <div
                          key={i}
                          className={`p-4 rounded-xl border transition-colors ${
                            i === 0
                              ? 'bg-cinema-gold/10 border-cinema-gold/40'
                              : 'bg-black/40 border-white/10 opacity-75'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                            <div>
                              <h3 className="font-bold text-white uppercase text-sm tabular-nums">
                                Cena {scene.number} · {scene.time.toUpperCase()}
                              </h3>
                              <p className="text-xs text-white/60 uppercase mt-1">{scene.location}</p>
                            </div>
                            <span
                              className={`text-xs uppercase font-bold ${
                                i === 0 ? 'text-cinema-gold' : 'text-white/55'
                              }`}
                            >
                              {i === 0 ? 'Em Andamento' : scene.time}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => handleEditStatus('camera')}
                    className="min-h-[110px] bg-[#0e0e0e] border border-white/10 hover:border-cinema-gold/50 transition-colors p-5 rounded-xl flex flex-col justify-center gap-2 items-center text-center"
                  >
                    <Camera className="w-5 h-5 text-cinema-gold" aria-hidden="true" />
                    <span className="text-xs uppercase tracking-widest text-white/55">Câmera A (Vertical)</span>
                    <span className="text-sm font-bold text-white uppercase">{generalStatus.camera}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEditStatus('cast')}
                    className="min-h-[110px] bg-[#0e0e0e] border border-white/10 hover:border-cinema-gold/50 transition-colors p-5 rounded-xl flex flex-col justify-center gap-2 items-center text-center"
                  >
                    <Users className="w-5 h-5 text-cinema-gold" aria-hidden="true" />
                    <span className="text-xs uppercase tracking-widest text-white/55">Elenco em Set</span>
                    <span className="text-sm font-bold text-white uppercase">{generalStatus.cast}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 border-t border-white/10 pt-8">
              <ShieldAlert className="w-5 h-5 text-cinema-gold shrink-0" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold uppercase tracking-[0.15em] text-white">
                {activeTab === 'BIBLE'
                  ? BIBLE.title
                  : activeTab === 'MANIFESTO'
                  ? MANIFESTO.title
                  : MANUAL.title}
              </h2>
            </div>

            {activeTab === 'MANUAL' && MANUAL.vision && (
              <div className="bg-cinema-gold/10 border border-cinema-gold/30 p-5 rounded-xl">
                <p className="text-cinema-gold text-sm tracking-wide leading-relaxed">{MANUAL.vision}</p>
              </div>
            )}

            {activeTab === 'MANUAL' && (() => {
              const allPickupsKeys = PICKUPS_CHECKLIST_SECTIONS.flatMap((sec) => sec.items.map((it) => it.id));
              const allContinuityKeys = CONTINUITY_SCENE_ROWS.map((r) => r.id);
              const allManualSectionKeys = MANUAL.sections
                .filter((s: any) => s.type === 'checklist' && Array.isArray(s.items))
                .flatMap((s: any, idx: number) => s.items.map((_: any, j: number) => buildManualSectionItemKey(s.id || String(idx), j)));
              const overallStats = computeChecklistStats(checklistState, [
                ...allContinuityKeys,
                ...allPickupsKeys,
                ...allManualSectionKeys,
              ]);
              const pickupsStats = computeChecklistStats(checklistState, allPickupsKeys);
              const continuityStats = computeChecklistStats(checklistState, allContinuityKeys);
              const filteredContinuityRows =
                continuityDayFilter === 'ALL'
                  ? CONTINUITY_SCENE_ROWS
                  : CONTINUITY_SCENE_ROWS.filter((r) => r.dayGroup === continuityDayFilter);
              const manualFilteredScenes =
                manualSceneEpFilter === 'ALL' ? SCENES : SCENES.filter((s) => s.episode === manualSceneEpFilter);

              const subTabs: Array<{ id: ManualSubTabType; label: string }> = [
                { id: 'OVERVIEW', label: 'Visão & 72h' },
                { id: 'CALLSHEET', label: 'Ordem do Dia (PDF / Zap)' },
                { id: 'SCENE_BY_SCENE', label: 'Decupagem Cena a Cena' },
                { id: 'CONTINUITY', label: 'Continuidade & Arte' },
                { id: 'PICKUPS', label: 'Inserts & Pickups (31)' },
                { id: 'PYRAMID', label: 'Pirâmide & Call Sheet' },
              ];

              const renderControlledSection = (s: any, i: number) => (
                <section key={s.id || i} className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl">
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold mb-3">
                    {s.title}
                  </h3>
                  {s.content && <p className="whitespace-pre-wrap text-white/80 leading-relaxed text-sm">{s.content}</p>}
                  {s.intro && !s.content && (
                    <p className="whitespace-pre-wrap text-white/80 mb-4 leading-relaxed text-sm">{s.intro}</p>
                  )}
                  {s.type === 'table' && s.headers && (
                    <div className="overflow-x-auto touch-pan-x mt-4">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/15 text-white">
                            {s.headers.map((h: any, j: number) => (
                              <th key={j} className="p-3 text-xs uppercase tracking-wider font-bold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {s.rows?.map((row: any[], j: number) => (
                            <tr key={j} className="border-b border-white/10">
                              {row.map((cell: any, k: number) => (
                                <td key={k} className="p-3 text-white/75 text-xs tabular-nums">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {s.type === 'list' && s.items && (
                    <ul className="mt-4 space-y-3">
                      {s.items.map((item: any, j: number) => (
                        <li key={j} className="bg-black/50 p-4 rounded-lg border border-white/10">
                          <strong className="block text-white mb-1 uppercase tracking-wider text-xs">
                            {item.title || item}
                          </strong>
                          {item.content && <span className="text-white/70 text-xs sm:text-sm">{item.content}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.type === 'checklist' && s.items && (
                    <div className="mt-4 space-y-2.5">
                      {s.items.map((item: string, j: number) => {
                        const key = buildManualSectionItemKey(s.id || String(i), j);
                        const checked = Boolean(checklistState[key]);
                        return (
                          <label
                            key={key}
                            className={`flex flex-row items-center gap-3.5 min-h-[44px] p-3 rounded-lg border transition-colors cursor-pointer ${
                              checked
                                ? 'bg-emerald-950/25 border-emerald-500/40'
                                : 'bg-black/40 border-white/10 hover:bg-white/5'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => void handleToggleChecklist(key)}
                              className="w-4 h-4 rounded border-white/25 bg-black accent-cinema-gold shrink-0"
                            />
                            <span className={`text-xs sm:text-sm ${checked ? 'text-white/60 line-through' : 'text-white/85'}`}>
                              {item}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  {s.note && (
                    <div className="mt-5 p-4 rounded-lg bg-blue-950/30 border border-blue-500/30 text-blue-200/90 text-xs sm:text-sm">
                      {s.note}
                    </div>
                  )}
                </section>
              );

              return (
                <div className="space-y-6">
                  {/* Overall Progress Bar + Sub-Tab Navigation */}
                  <div className="bg-[#0e0e0e] border border-white/10 rounded-xl p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-cinema-gold" aria-hidden="true" />
                        <span>Checklist Integrado de Set &amp; Pós</span>
                      </span>
                      <span className="text-xs font-mono tabular-nums text-cinema-gold font-bold">
                        {overallStats.completed}/{overallStats.total} itens ({overallStats.percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-cinema-gold transition-all duration-300"
                        style={{ width: `${overallStats.percentage}%` }}
                      />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto touch-pan-x pb-1 no-scrollbar">
                      {subTabs.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setManualSubTab(sub.id)}
                          className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0 transition-colors ${
                            manualSubTab === sub.id
                              ? 'bg-cinema-gold text-accent-fg'
                              : 'bg-black/50 text-white/65 hover:text-white border border-white/10'
                          }`}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {manualSubTab === 'CALLSHEET' && <CallSheetGenerator />}

                  {manualSubTab === 'OVERVIEW' && (
                    <div className="space-y-6">
                      <CallSheetGenerator />
                      {/* Meal Schedule Table */}
                      <section className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-4">
                        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                          Grade Fixa de Alimentação (Chácara 72h)
                        </h3>
                        <div className="overflow-x-auto touch-pan-x">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-white/15 text-white">
                                <th className="p-3 text-xs uppercase tracking-wider font-bold">Refeição</th>
                                <th className="p-3 text-xs uppercase tracking-wider font-bold">Horário</th>
                                <th className="p-3 text-xs uppercase tracking-wider font-bold">Dias</th>
                                <th className="p-3 text-xs uppercase tracking-wider font-bold">Observação</th>
                              </tr>
                            </thead>
                            <tbody>
                              {MEAL_SCHEDULE.map((meal) => (
                                <tr key={meal.refeicao} className="border-b border-white/10">
                                  <td className="p-3 text-xs font-bold text-white">{meal.refeicao}</td>
                                  <td className="p-3 text-xs text-cinema-gold font-mono tabular-nums">{meal.horario}</td>
                                  <td className="p-3 text-xs text-white/75">{meal.dias}</td>
                                  <td className="p-3 text-xs text-white/65">{meal.observacao}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>

                      {/* 4-Day Master Schedule (Sets 1–9) */}
                      <div className="space-y-4">
                        {MASTER_SCHEDULE_DAYS.map((day) => (
                          <section key={day.id} className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                              <div>
                                <h3 className="text-sm font-bold uppercase tracking-widest text-cinema-gold">
                                  {day.title}
                                </h3>
                                <p className="text-xs text-white/65 mt-0.5">{day.subtitle}</p>
                              </div>
                              <span className="text-xs font-mono tabular-nums px-2.5 py-1 rounded bg-white/5 border border-white/10 text-white/80">
                                {day.hours}
                              </span>
                            </div>
                            <div className="space-y-2.5">
                              {day.blocks.map((blk, bIdx) => (
                                <div
                                  key={bIdx}
                                  className={`p-3.5 rounded-xl border ${
                                    blk.isMealOrRest
                                      ? 'bg-black/35 border-white/10 opacity-80'
                                      : 'bg-black/60 border-white/15'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-mono font-bold text-cinema-gold tabular-nums">
                                      {blk.horario}
                                    </span>
                                    <span className="text-xs font-bold text-white uppercase tracking-wide">
                                      {blk.setLocal}
                                    </span>
                                  </div>
                                  <p className="text-xs text-white/80 mt-1.5 leading-relaxed">{blk.cenasOuAtividade}</p>
                                  <p className="text-[11px] text-white/55 mt-1">
                                    <strong>Elenco/Equipe:</strong> {blk.elencoNecessario}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </section>
                        ))}
                      </div>

                      {MANUAL.sections[2] && renderControlledSection(MANUAL.sections[2], 2)}
                      {MANUAL.sections[4] && renderControlledSection(MANUAL.sections[4], 4)}
                    </div>
                  )}

                  {manualSubTab === 'SCENE_BY_SCENE' && (
                    <section className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-widest text-cinema-gold">
                            Decupagem Completa · 47 Cenas por Set &amp; Diária
                          </h3>
                          <p className="text-xs text-white/60 mt-1">
                            Marque cada cena conforme a claquete oficial ({progress.completed}/{progress.total} gravadas).
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 overflow-x-auto touch-pan-x pb-1 no-scrollbar">
                        <button
                          type="button"
                          onClick={() => setManualSceneEpFilter('ALL')}
                          className={`min-h-[38px] px-3 rounded-lg text-xs font-bold uppercase shrink-0 ${
                            manualSceneEpFilter === 'ALL'
                              ? 'bg-cinema-gold text-accent-fg'
                              : 'bg-white/5 text-white/65 border border-white/10'
                          }`}
                        >
                          Todos ({SCENES.length})
                        </button>
                        {episodes.map((ep) => (
                          <button
                            key={ep}
                            type="button"
                            onClick={() => setManualSceneEpFilter(ep)}
                            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold uppercase shrink-0 ${
                              manualSceneEpFilter === ep
                                ? 'bg-cinema-gold text-accent-fg'
                                : 'bg-white/5 text-white/65 border border-white/10'
                            }`}
                          >
                            {ep}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        {manualFilteredScenes.map((scene) => {
                          const isRec = recordedScenes.includes(scene.number);
                          return (
                            <div
                              key={scene.number}
                              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                isRec ? 'bg-emerald-950/20 border-emerald-500/30 opacity-75' : 'bg-black/50 border-white/10'
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="font-mono font-bold text-cinema-gold tabular-nums">
                                    Cena {scene.number}
                                  </span>
                                  <span className="text-white/45">·</span>
                                  <span className="font-bold text-white">{scene.episode}</span>
                                  <span className="text-white/45">·</span>
                                  <span className="text-cinema-gold/90">{scene.setDay}</span>
                                </div>
                                <p className="text-xs font-bold text-white/90 uppercase">{scene.location} ({scene.type} · {scene.time})</p>
                                <p className="text-xs text-white/70 leading-relaxed">{scene.description}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleRecordedScene(scene.number)}
                                className={`min-h-[42px] px-4 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0 border flex items-center justify-center gap-1.5 ${
                                  isRec
                                    ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300'
                                    : 'bg-white/10 border-white/10 text-white hover:bg-cinema-gold hover:text-accent-fg'
                                }`}
                              >
                                {isRec && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                                <span>{isRec ? 'Gravada' : 'Marcar OK'}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {manualSubTab === 'CONTINUITY' && (
                    <div className="space-y-6">
                      {/* Figurino & Visagismo Guide */}
                      <section className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-4">
                        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                          Guia de Figurino, Visagismo &amp; Continuidade (8 Núcleos)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {CONTINUITY_COSTUME_GUIDE.map((item) => (
                            <div key={item.nucleo} className="bg-black/50 border border-white/10 rounded-xl p-4 space-y-1.5">
                              <strong className="text-xs text-cinema-gold uppercase tracking-wider block">
                                {item.nucleo}
                              </strong>
                              <p className="text-xs text-white/75 leading-relaxed">{item.diretriz}</p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Chácara vs Mala de Arte Kits 1-8 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <section className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-3">
                          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                            Estrutura da Chácara (Locação)
                          </h3>
                          <ul className="space-y-2.5">
                            {CHACARA_LOCATIONS.map((loc) => (
                              <li key={loc.area} className="bg-black/50 border border-white/10 rounded-lg p-3.5">
                                <strong className="text-xs text-white block">{loc.area}</strong>
                                <p className="text-xs text-white/70 mt-1">{loc.detalhes}</p>
                              </li>
                            ))}
                          </ul>
                        </section>

                        <section className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-3">
                          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                            Mala de Arte Oficial (Kits 1 a 8)
                          </h3>
                          <ul className="space-y-2.5">
                            {MALA_DE_ARTE_KITS.map((kit) => (
                              <li key={kit.kit} className="bg-black/50 border border-white/10 rounded-lg p-3.5">
                                <strong className="text-xs text-cinema-gold block">{kit.kit}</strong>
                                <p className="text-xs text-white/75 mt-1">{kit.itens}</p>
                              </li>
                            ))}
                          </ul>
                        </section>
                      </div>

                      {/* 35 Continuity Checkable Rows */}
                      <section className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                            Prancheta Cena a Cena ({continuityStats.completed}/{continuityStats.total} conferidas)
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 overflow-x-auto touch-pan-x pb-1 no-scrollbar">
                          {(
                            [
                              { id: 'ALL', label: 'Todos (35)' },
                              { id: 'sexta', label: 'Sexta (8)' },
                              { id: 'sabado', label: 'Sábado (20)' },
                              { id: 'domingo_segunda', label: 'Dom / Seg (7)' },
                            ] as const
                          ).map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setContinuityDayFilter(f.id)}
                              className={`min-h-[38px] px-3 rounded-lg text-xs font-bold uppercase shrink-0 ${
                                continuityDayFilter === f.id
                                  ? 'bg-cinema-gold text-accent-fg'
                                  : 'bg-white/5 text-white/65 border border-white/10'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>

                        <div className="space-y-2.5">
                          {filteredContinuityRows.map((row) => {
                            const checked = Boolean(checklistState[row.id]);
                            return (
                              <label
                                key={row.id}
                                className={`flex items-start gap-3.5 p-4 rounded-xl border transition-colors cursor-pointer ${
                                  checked
                                    ? 'bg-emerald-950/25 border-emerald-500/40'
                                    : 'bg-black/45 border-white/10 hover:bg-white/5'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => void handleToggleChecklist(row.id)}
                                  className="w-4 h-4 mt-0.5 rounded border-white/25 bg-black accent-cinema-gold shrink-0"
                                />
                                <div className="space-y-1 min-w-0">
                                  <div className="text-xs font-bold text-cinema-gold uppercase tracking-wider">
                                    {row.cenaLocal}
                                  </div>
                                  <p className="text-xs font-semibold text-white">{row.elencoFigurino}</p>
                                  <p className="text-xs text-white/75 leading-relaxed">{row.aderecosNotas}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </section>
                    </div>
                  )}

                  {manualSubTab === 'PICKUPS' && (
                    <div className="space-y-6">
                      <section className="bg-[#0e0e0e] border border-cinema-gold/30 p-5 rounded-xl space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                            Checklist Oficial de Inserts &amp; Pickups (Set 9 · Domingo 21h &amp; Segunda 16h)
                          </h3>
                          <span className="text-xs font-mono font-bold tabular-nums text-white">
                            {pickupsStats.completed}/{pickupsStats.total} ({pickupsStats.percentage}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${pickupsStats.percentage}%` }}
                          />
                        </div>
                      </section>

                      {PICKUPS_CHECKLIST_SECTIONS.map((sec) => (
                        <section key={sec.id} className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-4">
                          <div>
                            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                              {sec.title}
                            </h3>
                            <p className="text-xs text-white/65 mt-1">{sec.subtitle}</p>
                          </div>
                          <div className="space-y-2.5">
                            {sec.items.map((item) => {
                              const checked = Boolean(checklistState[item.id]);
                              return (
                                <label
                                  key={item.id}
                                  className={`flex items-start gap-3.5 min-h-[44px] p-3.5 rounded-xl border transition-colors cursor-pointer ${
                                    checked
                                      ? 'bg-emerald-950/25 border-emerald-500/40'
                                      : 'bg-black/45 border-white/10 hover:bg-white/5'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => void handleToggleChecklist(item.id)}
                                    className="w-4 h-4 mt-0.5 rounded border-white/25 bg-black accent-cinema-gold shrink-0"
                                  />
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                                      <span className="font-bold text-cinema-gold uppercase">{item.ep}</span>
                                      <span className="text-white/40">·</span>
                                      <span className="text-white/60 uppercase">{item.tag}</span>
                                    </div>
                                    <p className={`text-xs sm:text-sm leading-relaxed ${checked ? 'text-white/55 line-through' : 'text-white/85'}`}>
                                      {item.description}
                                    </p>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </section>
                      ))}
                    </div>
                  )}

                  {manualSubTab === 'PYRAMID' && (
                    <div className="space-y-6">
                      {MANUAL.sections[0] && renderControlledSection(MANUAL.sections[0], 0)}
                      {MANUAL.sections[1] && renderControlledSection(MANUAL.sections[1], 1)}

                      <section className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl space-y-4">
                        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                          Convocação Diária (Presencial vs. Remoto / Tela)
                        </h3>
                        <div className="overflow-x-auto touch-pan-x">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-white/15 text-white">
                                <th className="p-3 text-xs uppercase tracking-wider font-bold">Dia da Gravação</th>
                                <th className="p-3 text-xs uppercase tracking-wider font-bold">Elenco Presencial no Set</th>
                                <th className="p-3 text-xs uppercase tracking-wider font-bold">Participação Remota / Tela</th>
                              </tr>
                            </thead>
                            <tbody>
                              {CALL_SHEET_MATRIX.map((row) => (
                                <tr key={row.dia} className="border-b border-white/10">
                                  <td className="p-3 text-xs font-bold text-cinema-gold">{row.dia}</td>
                                  <td className="p-3 text-xs text-white/80 leading-relaxed">{row.presencial}</td>
                                  <td className="p-3 text-xs text-white/65 leading-relaxed">{row.remotoOuTela}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>

                      {MANUAL.sections[5] && renderControlledSection(MANUAL.sections[5], 5)}
                    </div>
                  )}
                </div>
              );
            })()}

            {activeTab === 'MANIFESTO' && MANIFESTO.quote && (
              <blockquote className="border border-cinema-gold/30 bg-cinema-gold/5 p-6 rounded-xl italic text-white/90 text-sm sm:text-base leading-relaxed">
                &ldquo;{MANIFESTO.quote}&rdquo;
              </blockquote>
            )}
            {activeTab === 'BIBLE' && BIBLE.intro && (
              <div className="bg-[#0e0e0e] border border-white/10 p-5 rounded-xl text-white/80 text-sm leading-relaxed">
                {BIBLE.intro}
              </div>
            )}

            {(activeTab === 'BIBLE' || activeTab === 'MANIFESTO') && (
              <div className="space-y-6 text-white/85 text-sm leading-relaxed">
                {(activeTab === 'BIBLE' ? BIBLE.sections : MANIFESTO.sections).map((s: any, i: number) => (
                  <section key={i} className="bg-[#0e0e0e] border border-white/10 p-5 sm:p-6 rounded-xl">
                    <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold mb-3">
                      {s.title}
                    </h3>

                    {s.content && <p className="whitespace-pre-wrap text-white/80 leading-relaxed">{s.content}</p>}
                    {s.intro && !s.content && (
                      <p className="whitespace-pre-wrap text-white/80 mb-4 leading-relaxed">{s.intro}</p>
                    )}

                    {s.bullets && (
                      <ul className="list-disc pl-5 mt-3 space-y-2.5">
                        {s.bullets.map((bullet: string, j: number) => (
                          <li key={j} className="text-white/75">
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}

                    {s.type === 'table' && s.headers && (
                      <div className="overflow-x-auto touch-pan-x mt-4">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-white/15 text-white">
                              {s.headers.map((h: any, j: number) => (
                                <th key={j} className="p-3 text-xs uppercase tracking-wider font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {s.rows?.map((row: any[], j: number) => (
                              <tr key={j} className="border-b border-white/10">
                                {row.map((cell: any, k: number) => (
                                  <td key={k} className="p-3 text-white/75 text-xs tabular-nums">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {s.type === 'list' && s.items && (
                      <ul className="mt-4 space-y-3">
                        {s.items.map((item: any, j: number) => (
                          <li key={j} className="bg-black/50 p-4 rounded-lg border border-white/10">
                            <strong className="block text-white mb-1 uppercase tracking-wider text-xs">
                              {item.title || item}
                            </strong>
                            {item.content && <span className="text-white/70 text-xs sm:text-sm">{item.content}</span>}
                          </li>
                        ))}
                      </ul>
                    )}

                    {s.type === 'checklist' && s.items && (
                      <div className="mt-4 space-y-2.5">
                        {s.items.map((item: string, j: number) => {
                          const key = buildManualSectionItemKey(s.id || String(i), j);
                          const checked = Boolean(checklistState[key]);
                          return (
                            <label
                              key={j}
                              className="flex flex-row items-center gap-3.5 min-h-[44px] p-3 bg-black/40 rounded-lg border border-white/10 hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => void handleToggleChecklist(key)}
                                className="w-4 h-4 rounded border-white/25 bg-black accent-cinema-gold shrink-0"
                              />
                              <span className="text-white/80 text-xs sm:text-sm">{item}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {s.note && (
                      <div className="mt-5 p-4 rounded-lg bg-blue-950/30 border border-blue-500/30 text-blue-200/90 text-xs sm:text-sm">
                        {s.note}
                      </div>
                    )}
                  </section>
                ))}

                {activeTab === 'MANIFESTO' && (
                  <section className="bg-[#0e0e0e] border border-cinema-gold/30 p-5 sm:p-6 rounded-xl space-y-5">
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-cinema-gold">
                        5. Direção Autoral &amp; Assistência de Set (Curriculums Verificados)
                      </h3>
                      <p className="text-xs text-white/65 mt-1">
                        Referências profissionais de liderança criativa, roteiro e continuidade da SENTIDO SET.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {CREW_PROFILES.map((member) => (
                        <div key={member.id} className="bg-black/55 border border-white/10 rounded-xl p-4 space-y-3">
                          <div>
                            <span className="text-[10px] uppercase tracking-widest text-cinema-gold font-bold">
                              {member.artisticName}
                            </span>
                            <h4 className="text-sm font-bold text-white uppercase mt-0.5">{member.name}</h4>
                            <p className="text-[11px] text-white/60 mt-0.5">{member.headline}</p>
                          </div>
                          <p className="text-xs text-white/80 leading-relaxed">{member.summary}</p>
                          <ul className="list-disc pl-4 space-y-1 text-[11px] text-white/75">
                            {member.competencies.map((comp, idx) => (
                              <li key={idx}>{comp}</li>
                            ))}
                          </ul>
                          <p className="text-[11px] text-white/65 pt-2 border-t border-white/10">
                            <strong>Obras:</strong> {member.credits.join(' · ')}
                          </p>
                          <p className="text-[11px] text-cinema-gold/90">
                            {member.location} · {member.phone} · {member.instagram}
                            {member.email ? ` · ${member.email}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <nav
        aria-label="Navegação do App Set"
        className="fixed bottom-0 left-0 w-full bg-[#0a0a0a]/95 backdrop-blur-md border-t border-white/10 pb-[env(safe-area-inset-bottom,8px)] pt-2 z-50 overflow-x-auto touch-pan-x no-scrollbar"
      >
        <div className="flex px-2 justify-start sm:justify-center gap-1.5 sm:gap-2 min-w-max mx-auto mb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex flex-col items-center justify-center min-w-[66px] min-h-[48px] sm:min-w-[84px] px-2 py-2 rounded-xl transition-all shrink-0 ${
                activeTab === tab.id
                  ? 'text-accent-fg bg-cinema-gold font-bold'
                  : 'text-white/55 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon className="w-4 h-4 sm:w-5 sm:h-5 mb-1" aria-hidden="true" />
              <span className="text-[10px] uppercase tracking-wider font-bold whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
