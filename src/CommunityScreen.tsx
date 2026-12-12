import React, { useState, useEffect, useRef } from 'react';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { CAST, DOSSIER_OFFICIAL } from './data';
import { mergeAndSortCast } from './utils/productionLogic';
import { compressImageFile } from './utils/imageCompression';
import { useToast } from './components/ToastProvider';
import { SoundtrackPlayer } from './components/SoundtrackPlayer';
import { InteractiveDossierTab } from './components/InteractiveDossierTab';
import * as Tabs from '@radix-ui/react-tabs';
import {
  Image, Video, Music, Link2, FileText, Star, MessageSquare,
  ExternalLink, Instagram, Search, User, Trash2, Pencil, X, Megaphone
} from 'lucide-react';

const DEFAULT_PROD_INFO = {
  status: 'Pré / Rodagem 72h',
  scenes: '0 / 47 Cenas',
  date: 'Estreia BR + Portugal',
  team: '19 Atores + Equipe',
  timeline: [
    { phase: 'Marco 1 · Rodagem na Chácara (72h)', date: 'Sex 18h – Seg 18h', desc: '9 Sets sem madrugada + monólogos solo e 3 fotos por ator na segunda.', status: 'atual' },
    { phase: 'Marco 2 · Edição 9:16 & Trilha Original', date: 'Pós-Produção', desc: 'Montagem dos 20 episódios, inserts sincronizados e trilha "O Olho do Outro Lado".', status: 'pendente' },
    { phase: 'Marco 3 · Estreia Digital (Brasil)', date: 'Plataformas Verticais', desc: 'Lançamento estratégico com quadro interativo de pistas e trilha no aplicativo.', status: 'pendente' },
    { phase: 'Marco 4 · Lançamento em Portugal', date: 'Expansão Internacional', desc: 'Estreia luso-brasileira levando Fora De Quadro e SENTIDO SET à Europa.', status: 'pendente' }
  ]
};

export function CommunityScreen({ userRole }: { userRole?: string }) {
  const { showToast, confirmAction } = useToast();
  const [posts, setPosts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);

  // Post states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState('text');
  const [mediaUrl, setMediaUrl] = useState('');
  const [isEditingPost, setIsEditingPost] = useState<string | null>(null);
  const [editPostTitle, setEditPostTitle] = useState('');
  const [editPostContent, setEditPostContent] = useState('');

  // Review states
  const [reviewText, setReviewText] = useState('');
  const [reviewStars, setReviewStars] = useState(5);

  const [isEditingReview, setIsEditingReview] = useState<string | null>(null);
  const [editReviewText, setEditReviewText] = useState('');
  const [editReviewStars, setEditReviewStars] = useState(5);

  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [showComments, setShowComments] = useState<{ [postId: string]: boolean }>({});
  const [commentText, setCommentText] = useState<{ [postId: string]: string }>({});

  const [news, setNews] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [social, setSocial] = useState({ instagram: '', tiktok: '' });
  const navigate = useNavigate();

  const isAdmin = userRole === 'admin' || userRole === 'director';

  const [prodInfo, setProdInfo] = useState(DEFAULT_PROD_INFO);
  const [isEditingProd, setIsEditingProd] = useState(false);

  // --- CAST / INVESTIGATION BOARD STATES ---
  const [mergedCast, setMergedCast] = useState<any[]>(() => mergeAndSortCast(CAST, []));
  const [actorPhotos, setActorPhotos] = useState<Record<string, string>>({});

  const [isAddingActor, setIsAddingActor] = useState(false);
  const [newActor, setNewActor] = useState({ name: '', role: '', actor: '', description: '' });
  const [isEditingActor, setIsEditingActor] = useState<string | number | null>(null);
  const [editActorForm, setEditActorForm] = useState({ name: '', role: '', actor: '', description: '' });
  const [uploadingActorId, setUploadingActorId] = useState<string | number | null>(null);
  const actorFileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerActorPhotoUpload = (id: string | number) => {
    setUploadingActorId(id);
    actorFileInputRef.current?.click();
  };

  const handleActorPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadingActorId) return;

    try {
      const b64 = await compressImageFile(file, {
        maxWidth: 420,
        maxHeight: 420,
        initialQuality: 0.8,
        minQuality: 0.4,
        maxBase64Bytes: 350_000,
      });
      const upIdStr = uploadingActorId.toString();
      setActorPhotos(prev => ({ ...prev, [upIdStr]: b64 }));
      await setDoc(doc(db, 'cast_members', upIdStr), { photoBase64: b64 }, { merge: true });
      showToast('Foto atualizada no mural!', 'success');
    } catch (err: any) {
      showToast('Erro ao subir foto: ' + err.message, 'error');
    } finally {
      setUploadingActorId(null);
      if (actorFileInputRef.current) actorFileInputRef.current.value = '';
    }
  };

  const saveNewActor = async () => {
    if (!newActor.role || (!newActor.actor && !newActor.name) || !auth.currentUser) {
      showToast('Preencha o papel e o nome do personagem ou ator.', 'error');
      return;
    }
    const newId = Date.now().toString();
    try {
      const dataToSave: any = { authorId: auth.currentUser.uid, createdAt: serverTimestamp() };
      if (newActor.name) dataToSave.name = newActor.name;
      if (newActor.role) dataToSave.role = newActor.role;
      if (newActor.actor) dataToSave.actor = newActor.actor;
      if (newActor.description) dataToSave.description = newActor.description;

      await setDoc(doc(db, 'cast_members', newId), dataToSave);
      setIsAddingActor(false);
      setNewActor({ name: '', role: '', actor: '', description: '' });
      showToast('Personagem adicionado ao mural.', 'success');
    } catch (err: any) {
      showToast('Erro ao salvar personagem: ' + err.message, 'error');
    }
  };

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
      if (editActorForm.name) updateData.name = editActorForm.name;
      if (editActorForm.role) updateData.role = editActorForm.role;
      if (editActorForm.actor) updateData.actor = editActorForm.actor;
      if (editActorForm.description) updateData.description = editActorForm.description;

      const idStr = id.toString();
      if (idStr.length < 8 && !idStr.includes('custom_')) {
        await setDoc(doc(db, 'cast_members', idStr), updateData, { merge: true });
      } else {
        await updateDoc(doc(db, 'cast_members', idStr), updateData);
      }
      setIsEditingActor(null);
      showToast('Card atualizado no mural.', 'success');
    } catch (err: any) {
      showToast('Erro ao editar: ' + err.message, 'error');
    }
  };

  const handleDeleteActor = async (id: string | number) => {
    const confirmed = await confirmAction({
      title: 'Remover do Mural',
      message: 'Deseja ocultar/apagar este personagem do quadro de investigação e elenco?',
      confirmLabel: 'Remover',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      const idStr = id.toString();
      if (idStr.length < 8 && !idStr.includes('custom_')) {
        await setDoc(doc(db, 'cast_members', idStr), { deleted: true }, { merge: true });
      } else {
        await deleteDoc(doc(db, 'cast_members', idStr));
      }
      showToast('Personagem removido.', 'info');
    } catch (err: any) {
      showToast('Erro ao apagar: ' + err.message, 'error');
    }
  };

  const handleRestoreDeleted = async () => {
    const confirmed = await confirmAction({
      title: 'Restaurar Personagens',
      message: 'Deseja restaurar todos os 19 personagens originais de Fora De Quadro no mural?',
      confirmLabel: 'Restaurar Todos',
    });
    if (!confirmed) return;

    try {
      await Promise.all(
        CAST.map(a => setDoc(doc(db, 'cast_members', a.id.toString()), { deleted: false }, { merge: true }))
      );
      showToast('Personagens restaurados com sucesso!', 'success');
    } catch (err: any) {
      showToast('Erro ao restaurar: ' + err.message, 'error');
    }
  };

  useEffect(() => {
    const unsubPosts = onSnapshot(collection(db, 'community_posts'), (snapshot) => {
      const items: any[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() }));
      items.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);
      });
      setPosts(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'community_posts'));

    const unsubReviews = onSnapshot(collection(db, 'community_reviews'), (snapshot) => {
      const items: any[] = [];
      snapshot.forEach(d => items.push({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setReviews(items);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'community_reviews'));

    const unsubSettings = onSnapshot(doc(db, 'app_settings', 'global'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setNews(data.news || '');
        setSocial({ instagram: data.instagram || '', tiktok: data.tiktok || '' });
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'app_settings/global'));

    const unsubProdInfo = onSnapshot(doc(db, 'app_settings', 'production_info'), (docSnap) => {
      if (docSnap.exists()) {
        setProdInfo(docSnap.data() as any);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'app_settings/production_info'));

    const unsubCast = onSnapshot(collection(db, 'cast_members'), (snapshot) => {
      const items: any[] = [];
      const photos: Record<string, string> = {};
      snapshot.docs.forEach(d => {
        const data = d.data();
        items.push({ id: d.id, ...data });
        if (data.photoBase64) {
          photos[d.id] = data.photoBase64;
        }
      });

      const merged = mergeAndSortCast(CAST, items, { includeDeleted: false });
      setMergedCast(merged);
      setActorPhotos(photos);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'cast_members'));

    return () => {
      unsubPosts();
      unsubReviews();
      unsubSettings();
      unsubProdInfo();
      unsubCast();
    };
  }, []);

  const handleSaveProdInfo = async () => {
    try {
      await setDoc(doc(db, 'app_settings', 'production_info'), prodInfo);
      setIsEditingProd(false);
      showToast('Cronograma atualizado com sucesso!', 'success');
    } catch (e: any) {
      showToast('Erro ao salvar: ' + e.message, 'error');
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      try {
        const b64 = await compressImageFile(file, {
          maxWidth: 1000,
          maxHeight: 1000,
          initialQuality: 0.85,
          minQuality: 0.45,
          maxBase64Bytes: 600_000,
        });
        setMediaUrl(b64);
        setPostType('image');
        showToast('Imagem comprimida e anexada.', 'success');
      } catch (err: any) {
        showToast(err.message || 'Erro ao processar imagem.', 'error');
      }
    } else {
      if (file.size > 700_000) {
        showToast('Para vídeo, áudio ou PDF direto, use arquivo de até 700KB ou cole um link externo.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaUrl(reader.result as string);
        if (file.type.startsWith('video/')) setPostType('video');
        else if (file.type.startsWith('audio/')) setPostType('audio');
        else if (file.type === 'application/pdf') setPostType('pdf');
        showToast('Arquivo anexado.', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async () => {
    if (!title.trim() || !auth.currentUser) {
      showToast('Informe um título para publicar.', 'error');
      return;
    }
    const id = Date.now().toString();
    try {
      await setDoc(doc(db, 'community_posts', id), {
        title: title.trim(),
        content,
        postType,
        mediaUrl,
        authorId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
      setTitle('');
      setContent('');
      setMediaUrl('');
      setPostType('text');
      showToast('Publicação enviada ao feed!', 'success');
    } catch (e: any) {
      showToast('Erro ao publicar: ' + e.message, 'error');
    }
  };

  const handleCreateReview = async () => {
    if (!reviewText.trim() || !auth.currentUser) {
      showToast('Escreva sua avaliação antes de enviar.', 'error');
      return;
    }
    const id = Date.now().toString();
    try {
      const displayName = auth.currentUser.email?.split('@')[0] || 'Usuário';
      await setDoc(doc(db, 'community_reviews', id), {
        text: reviewText.trim(),
        stars: reviewStars,
        authorId: auth.currentUser.uid,
        authorName: displayName,
        userRole: userRole || 'fan',
        createdAt: serverTimestamp()
      });
      setReviewText('');
      setReviewStars(5);
      showToast('Avaliação publicada no mural!', 'success');
    } catch (e: any) {
      showToast('Erro ao enviar avaliação: ' + e.message, 'error');
    }
  };

  const handleDeletePost = async (postId: string) => {
    const confirmed = await confirmAction({
      title: 'Apagar Publicação',
      message: 'Deseja excluir esta publicação do feed permanentemente?',
      confirmLabel: 'Apagar',
      destructive: true,
    });
    if (!confirmed) return;

    await deleteDoc(doc(db, 'community_posts', postId))
      .then(() => showToast('Publicação apagada.', 'info'))
      .catch((e) => showToast('Sem permissão: ' + e.message, 'error'));
  };

  const handleStartEditPost = (post: any) => {
    setIsEditingPost(post.id);
    setEditPostTitle(post.title);
    setEditPostContent(post.content || '');
  };

  const handleSaveEditPost = async (postId: string) => {
    try {
      await updateDoc(doc(db, 'community_posts', postId), {
        title: editPostTitle,
        content: editPostContent
      });
      setIsEditingPost(null);
      showToast('Publicação atualizada.', 'success');
    } catch (e: any) {
      showToast('Erro ao editar: ' + e.message, 'error');
    }
  };

  const handleTogglePin = async (post: any) => {
    await updateDoc(doc(db, 'community_posts', post.id), {
      pinned: !post.pinned
    }).catch((e) => showToast('Erro ao fixar: ' + e.message, 'error'));
  };

  const handleToggleLike = async (post: any) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const likes = post.likes || [];
    const newLikes = likes.includes(uid) ? likes.filter((id: string) => id !== uid) : [...likes, uid];

    await updateDoc(doc(db, 'community_posts', post.id), {
      likes: newLikes
    }).catch((e) => showToast('Erro ao curtir: ' + e.message, 'error'));
  };

  const handlePostComment = async (post: any) => {
    const text = commentText[post.id];
    if (!text || !text.trim() || !auth.currentUser) return;

    const newComment = {
      id: Date.now().toString(),
      userId: auth.currentUser.uid,
      userName: auth.currentUser.displayName || auth.currentUser.email?.split('@')[0] || 'Usuário',
      text: text.trim(),
      createdAt: new Date().toISOString()
    };

    const newComments = [...(post.comments || []), newComment];

    try {
      await updateDoc(doc(db, 'community_posts', post.id), { comments: newComments });
      setCommentText(prev => ({ ...prev, [post.id]: '' }));
    } catch (e: any) {
      showToast('Erro ao comentar: ' + e.message, 'error');
    }
  };

  const handleDeleteComment = async (post: any, commentId: string) => {
    const confirmed = await confirmAction({
      title: 'Apagar Comentário',
      message: 'Deseja remover este comentário?',
      confirmLabel: 'Apagar',
      destructive: true,
    });
    if (!confirmed) return;

    const newComments = (post.comments || []).filter((c: any) => c.id !== commentId);
    try {
      await updateDoc(doc(db, 'community_posts', post.id), { comments: newComments });
      showToast('Comentário removido.', 'info');
    } catch (e: any) {
      showToast('Erro ao apagar: ' + e.message, 'error');
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const confirmed = await confirmAction({
      title: 'Apagar Avaliação',
      message: 'Deseja excluir esta avaliação do mural?',
      confirmLabel: 'Apagar',
      destructive: true,
    });
    if (!confirmed) return;

    await deleteDoc(doc(db, 'community_reviews', reviewId))
      .then(() => showToast('Avaliação removida.', 'info'))
      .catch((e) => showToast('Sem permissão: ' + e.message, 'error'));
  };

  const handleHideReview = async (review: any) => {
    await updateDoc(doc(db, 'community_reviews', review.id), { hidden: !review.hidden })
      .catch((e) => showToast('Sem permissão: ' + e.message, 'error'));
  };

  const handleStartEditReview = (review: any) => {
    setIsEditingReview(review.id);
    setEditReviewText(review.text);
    setEditReviewStars(review.stars);
  };

  const handleSaveEditReview = async (reviewId: string) => {
    if (!editReviewText.trim()) return;
    try {
      await updateDoc(doc(db, 'community_reviews', reviewId), {
        text: editReviewText,
        stars: editReviewStars
      });
      setIsEditingReview(null);
      showToast('Avaliação atualizada.', 'success');
    } catch (e: any) {
      showToast('Erro ao editar: ' + e.message, 'error');
    }
  };

  const renderMedia = (post: any) => {
    if (!post.mediaUrl) return null;
    switch (post.postType) {
      case 'image':
        return (
          <div className="mt-4 rounded-xl overflow-hidden border border-white/10 relative bg-black/50 min-h-[100px] flex items-center justify-center">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActiveImage(post.mediaUrl);
              }}
              className="w-full h-full block group relative cursor-pointer touch-manipulation"
            >
              <img
                src={post.mediaUrl}
                alt={post.title || 'Mídia da publicação'}
                className="w-full max-h-96 object-contain pointer-events-none"
              />
              <span className="absolute bottom-3 right-3 text-white text-[10px] font-bold uppercase tracking-widest bg-black/75 border border-white/15 px-3 py-1.5 rounded-lg">
                Ampliar Foto
              </span>
            </button>
          </div>
        );
      case 'video':
        return <video src={post.mediaUrl} controls className="w-full rounded-xl border border-white/10 mt-4 max-h-96" />;
      case 'audio':
        return <audio src={post.mediaUrl} controls className="w-full mt-4" />;
      case 'link':
        return (
          <a href={post.mediaUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 mt-4 text-purple-400 hover:underline min-h-[44px]">
            <ExternalLink className="w-4 h-4 shrink-0" /> <span className="truncate">{post.mediaUrl}</span>
          </a>
        );
      case 'pdf':
        return (
          <a href={post.mediaUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 mt-4 text-red-400 hover:underline border border-red-500/30 p-4 rounded-xl min-h-[44px]">
            <FileText className="w-5 h-5 shrink-0" /> Visualizar Documento (PDF)
          </a>
        );
      default:
        return null;
    }
  };

  const filteredPosts = posts.filter(
    p =>
      p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.content?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-[100dvh] bg-[#050505] text-white font-sans p-4 md:p-6 pb-32">
      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-black/92 flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setActiveImage(null)}
            aria-label="Fechar imagem ampliada"
            className="absolute top-4 right-4 text-white/75 hover:text-white bg-black/60 border border-white/15 rounded-full p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img src={activeImage} className="max-w-full max-h-[88vh] object-contain" alt="Ampliado" />
        </div>
      )}

      <div className="max-w-3xl mx-auto space-y-6 pt-6 md:pt-10 pb-24">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-black/60 p-6 border border-purple-500/30 rounded-2xl gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-widest text-purple-400 font-title">
              Comunidade & Fãs
            </h1>
            <p className="text-white/45 text-xs tracking-widest uppercase mt-1">
              Fora De Quadro · Bastidores, Cronograma e Avaliações
            </p>
          </div>
          <div className="flex items-center gap-3">
            {social.instagram && (
              <a
                href={social.instagram}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] flex items-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 px-4 py-2 rounded-xl shadow-lg shadow-pink-500/20 hover:opacity-90 transition-opacity"
              >
                <Instagram className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Siga-nos</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="min-h-[44px] px-4 py-2 bg-white/5 hover:bg-white/15 border border-white/15 uppercase tracking-widest text-xs font-bold rounded-xl transition-colors shrink-0"
            >
              Voltar
            </button>
          </div>
        </div>

        {news && (
          <div className="bg-red-950/25 border border-red-500/40 p-5 md:p-6 rounded-2xl relative overflow-hidden">
            <h2 className="text-xs uppercase tracking-widest text-red-400 font-bold mb-2 flex items-center gap-2">
              <Megaphone className="w-4 h-4" /> Avisos Oficiais da Produção
            </h2>
            <p className="text-white/85 whitespace-pre-wrap text-sm leading-relaxed">{news}</p>
          </div>
        )}

        <Tabs.Root defaultValue="feed" className="w-full mt-6">
          <Tabs.List className="flex border-b border-white/10 mb-6 overflow-x-auto no-scrollbar touch-pan-x">
            <Tabs.Trigger
              value="feed"
              className="min-h-[48px] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white/50 data-[state=active]:text-purple-400 data-[state=active]:border-b-2 border-purple-400 hover:text-white transition-all whitespace-nowrap"
            >
              Feed & Bastidores
            </Tabs.Trigger>
            <Tabs.Trigger
              value="production"
              className="min-h-[48px] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white/50 data-[state=active]:text-purple-400 data-[state=active]:border-b-2 border-purple-400 hover:text-white transition-all whitespace-nowrap"
            >
              Produção & Elenco
            </Tabs.Trigger>
            <Tabs.Trigger
              value="reviews"
              className="min-h-[48px] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white/50 data-[state=active]:text-purple-400 data-[state=active]:border-b-2 border-purple-400 hover:text-white transition-all whitespace-nowrap"
            >
              Mural de Avaliação
            </Tabs.Trigger>
            <Tabs.Trigger
              value="dossier"
              className="min-h-[48px] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white/50 data-[state=active]:text-purple-400 data-[state=active]:border-b-2 border-purple-400 hover:text-white transition-all whitespace-nowrap"
            >
              Dossiê &amp; Pistas
            </Tabs.Trigger>
          </Tabs.List>

          {/* TAB: FEED */}
          <Tabs.Content value="feed" className="space-y-6 focus:outline-none">
            {isAdmin && (
              <div className="bg-gradient-to-br from-black to-purple-950/25 border border-purple-500/30 p-6 rounded-2xl space-y-4">
                <h2 className="text-sm uppercase tracking-widest text-purple-400 font-bold">Criar Postagem (Direção)</h2>

                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Título da postagem"
                  className="w-full min-h-[44px] bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm focus:border-purple-500 outline-none transition-colors"
                />

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Conteúdo, bastidores da chácara ou curiosidades..."
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-4 text-white text-sm h-24 focus:border-purple-500 outline-none transition-colors"
                />

                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                  <div className="flex gap-2 flex-wrap">
                    {[
                      { id: 'text', icon: MessageSquare, label: 'Texto' },
                      { id: 'image', icon: Image, label: 'Imagem' },
                      { id: 'video', icon: Video, label: 'Vídeo' },
                      { id: 'audio', icon: Music, label: 'Áudio' },
                      { id: 'link', icon: Link2, label: 'Link' },
                      { id: 'pdf', icon: FileText, label: 'PDF' },
                    ].map(type => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setPostType(type.id)}
                        className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-widest transition-colors ${
                          postType === type.id
                            ? 'bg-purple-900/50 border-purple-500 text-purple-200'
                            : 'bg-black border-white/10 text-white/55 hover:bg-white/5'
                        }`}
                      >
                        <type.icon className="w-3.5 h-3.5" /> {type.label}
                      </button>
                    ))}
                  </div>

                  {postType !== 'text' && (
                    <div className="flex-1 flex gap-2 w-full md:w-auto">
                      <input
                        value={mediaUrl.startsWith('data:') ? 'Arquivo anexado (apague para limpar)' : mediaUrl}
                        onChange={(e) => {
                          if (mediaUrl.startsWith('data:')) setMediaUrl('');
                          else setMediaUrl(e.target.value);
                        }}
                        placeholder={`Cole a URL de ${postType}...`}
                        className="flex-1 min-h-[44px] bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-purple-500"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="min-h-[44px] px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold uppercase tracking-widest text-white transition-colors shrink-0"
                      >
                        Upload
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2 border-t border-white/10">
                  <input type="file" className="hidden" ref={fileInputRef} onChange={handleMediaUpload} />
                  <button
                    type="button"
                    onClick={handleCreatePost}
                    className="min-h-[44px] px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl transition-colors"
                  >
                    Publicar
                  </button>
                </div>
              </div>
            )}

            <div className="flex bg-black/45 border border-white/15 px-4 py-2 rounded-xl items-center focus-within:border-purple-500 transition-colors min-h-[48px]">
              <Search className="w-5 h-5 text-white/40 mr-3 shrink-0" />
              <label htmlFor="community-search-input" className="sr-only">Pesquisar publicações</label>
              <input
                id="community-search-input"
                type="text"
                placeholder="Pesquisar publicações..."
                className="bg-transparent border-none text-white w-full outline-none text-sm placeholder:text-white/35"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              {filteredPosts.map(post => {
                const isAuthor = auth.currentUser && post.authorId === auth.currentUser.uid;
                return (
                  <div
                    key={post.id}
                    className={`bg-black/45 backdrop-blur-md border ${
                      post.pinned ? 'border-yellow-500/50' : 'border-white/10 hover:border-white/20'
                    } p-6 rounded-2xl transition-colors`}
                  >
                    <div className="flex justify-between items-start mb-4 gap-3">
                      <div className="flex-1 min-w-0">
                        {isEditingPost === post.id ? (
                          <input
                            type="text"
                            value={editPostTitle}
                            onChange={e => setEditPostTitle(e.target.value)}
                            className="w-full min-h-[44px] bg-black/60 border border-white/20 px-3 py-2 rounded-lg text-white font-bold mb-2"
                          />
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            {post.pinned && (
                              <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded font-bold uppercase tracking-widest shrink-0">
                                Fixado
                              </span>
                            )}
                            <h3 className="text-lg font-bold text-white break-words flex-1 font-title">{post.title}</h3>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleTogglePin(post);
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] uppercase tracking-widest font-bold ${
                              post.pinned ? 'text-yellow-400 bg-yellow-500/10' : 'text-white/45 hover:text-yellow-400'
                            }`}
                          >
                            {post.pinned ? 'Desfixar' : 'Fixar'}
                          </button>
                        )}
                        {(isAuthor || isAdmin) &&
                          (isEditingPost === post.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setIsEditingPost(null)}
                                className="px-2.5 py-1.5 text-white/50 hover:text-white text-[10px] uppercase tracking-widest font-bold"
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEditPost(post.id)}
                                className="px-2.5 py-1.5 text-green-400 hover:text-green-300 text-[10px] uppercase tracking-widest font-bold"
                              >
                                Salvar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleStartEditPost(post)}
                                className="px-2.5 py-1.5 text-white/50 hover:text-green-400 text-[10px] uppercase tracking-widest font-bold"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePost(post.id)}
                                className="px-2.5 py-1.5 text-white/50 hover:text-red-400 text-[10px] uppercase tracking-widest font-bold"
                              >
                                Apagar
                              </button>
                            </>
                          ))}
                      </div>
                    </div>

                    {isEditingPost === post.id ? (
                      <textarea
                        value={editPostContent}
                        onChange={e => setEditPostContent(e.target.value)}
                        className="w-full h-32 bg-black/60 border border-white/20 p-3 rounded-xl text-white/80 text-sm mb-4"
                      />
                    ) : (
                      post.content && <p className="text-white/75 whitespace-pre-wrap text-sm leading-relaxed">{post.content}</p>
                    )}

                    {renderMedia(post)}

                    <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center pt-4 mt-6 border-t border-white/10 gap-4">
                      <div className="text-[11px] text-white/40 uppercase tracking-widest tabular-nums">
                        {new Date(post.createdAt?.toMillis?.() || Date.now()).toLocaleDateString('pt-BR')} · Equipe Oficial
                      </div>
                      <div className="flex gap-2 w-full md:w-auto relative z-20">
                        <button
                          type="button"
                          onClick={() => handleToggleLike(post)}
                          className={`min-h-[44px] flex-1 md:flex-none px-4 py-2.5 rounded-xl cursor-pointer text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-1.5 transition-colors tabular-nums ${
                            post.likes?.includes(auth.currentUser?.uid)
                              ? 'bg-pink-500/15 text-pink-400 border border-pink-500/30'
                              : 'bg-white/5 text-white/60 hover:text-pink-400 hover:bg-white/10'
                          }`}
                        >
                          <Star className={`w-4 h-4 shrink-0 ${post.likes?.includes(auth.currentUser?.uid) ? 'fill-pink-400' : ''}`} />
                          <span>
                            {post.likes?.includes(auth.currentUser?.uid) ? 'Curtido' : 'Curtir'}{' '}
                            {post.likes?.length ? `(${post.likes.length})` : ''}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowComments(prev => ({ ...prev, [post.id]: !prev[post.id] }))}
                          className="min-h-[44px] flex-1 md:flex-none px-4 py-2.5 rounded-xl cursor-pointer text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-1.5 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors tabular-nums"
                        >
                          <MessageSquare className="w-4 h-4 shrink-0" />
                          <span>Comentar {(post.comments?.length || 0) > 0 ? `(${post.comments.length})` : ''}</span>
                        </button>
                      </div>
                    </div>

                    {/* COMMENTS SECTION */}
                    {showComments[post.id] && (
                      <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
                        {post.comments?.map((comment: any) => (
                          <div key={comment.id} className="bg-white/5 p-3.5 rounded-xl relative">
                            <div className="flex justify-between items-start mb-1 gap-2">
                              <span className="text-white text-xs font-bold">{comment.userName}</span>
                              {(isAdmin || auth.currentUser?.uid === comment.userId) && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(post, comment.id)}
                                  aria-label="Apagar comentário"
                                  className="text-white/45 hover:text-red-400 transition-colors p-1.5 -my-1 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                            <p className="text-white/75 text-sm">{comment.text}</p>
                            <div className="text-[10px] text-white/35 uppercase tracking-widest mt-2 tabular-nums">
                              {new Date(comment.createdAt).toLocaleDateString('pt-BR')}{' '}
                              {new Date(comment.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        ))}

                        <div className="flex items-center gap-2 mt-2">
                          <input
                            type="text"
                            value={commentText[post.id] || ''}
                            onChange={(e) => setCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handlePostComment(post);
                            }}
                            placeholder="Escreva um comentário..."
                            className="flex-1 min-h-[44px] bg-black/50 border border-white/15 rounded-full px-4 py-2 text-sm text-white outline-none focus:border-purple-500"
                          />
                          <button
                            type="button"
                            onClick={() => handlePostComment(post)}
                            aria-label="Enviar comentário"
                            className="w-11 h-11 flex items-center justify-center shrink-0 bg-purple-600 hover:bg-purple-500 rounded-full transition-colors"
                          >
                            <MessageSquare className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredPosts.length === 0 && (
                <p className="text-center text-white/35 text-xs uppercase tracking-widest py-10 border border-dashed border-white/10 rounded-2xl">
                  Nenhuma publicação encontrada.
                </p>
              )}
            </div>
          </Tabs.Content>

          {/* TAB: PRODUCTION */}
          <Tabs.Content value="production" className="space-y-8 focus:outline-none">
            {isAdmin && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => (isEditingProd ? handleSaveProdInfo() : setIsEditingProd(true))}
                  className="min-h-[44px] px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-colors"
                >
                  {isEditingProd ? 'Salvar Alterações' : 'Editar Informações'}
                </button>
              </div>
            )}

            {isEditingProd ? (
              <div className="bg-black/50 border border-purple-500/30 p-6 rounded-2xl space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-2">Editar Status da Produção</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                  <input value={prodInfo.status} onChange={e => setProdInfo({ ...prodInfo, status: e.target.value })} className="min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-xs text-white" placeholder="Status" />
                  <input value={prodInfo.scenes} onChange={e => setProdInfo({ ...prodInfo, scenes: e.target.value })} className="min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-xs text-white" placeholder="Cenas Gravadas" />
                  <input value={prodInfo.date} onChange={e => setProdInfo({ ...prodInfo, date: e.target.value })} className="min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-xs text-white" placeholder="Previsão Estreia" />
                  <input value={prodInfo.team} onChange={e => setProdInfo({ ...prodInfo, team: e.target.value })} className="min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-xs text-white" placeholder="Equipe" />
                </div>

                <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-2">Editar Cronograma</h3>
                <div className="space-y-3">
                  {prodInfo.timeline.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2">
                      <input value={item.phase} onChange={e => { const newT = [...prodInfo.timeline]; newT[idx] = { ...newT[idx], phase: e.target.value }; setProdInfo({ ...prodInfo, timeline: newT }); }} className="min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-xs text-white" placeholder="Fase" />
                      <input value={item.date} onChange={e => { const newT = [...prodInfo.timeline]; newT[idx] = { ...newT[idx], date: e.target.value }; setProdInfo({ ...prodInfo, timeline: newT }); }} className="min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-xs text-white" placeholder="Data" />
                      <input value={item.desc} onChange={e => { const newT = [...prodInfo.timeline]; newT[idx] = { ...newT[idx], desc: e.target.value }; setProdInfo({ ...prodInfo, timeline: newT }); }} className="min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-xs text-white" placeholder="Descrição" />
                      <select value={item.status} onChange={e => { const newT = [...prodInfo.timeline]; newT[idx] = { ...newT[idx], status: e.target.value }; setProdInfo({ ...prodInfo, timeline: newT }); }} className="min-h-[44px] bg-black border border-white/20 px-3 py-2 rounded-lg text-xs text-white">
                        <option value="concluido">Concluído</option>
                        <option value="atual">Atual</option>
                        <option value="pendente">Pendente</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-black border border-white/10 p-4 rounded-xl text-center">
                    <span className="text-[10px] uppercase tracking-widest text-white/45 block mb-1">Status</span>
                    <span className="text-green-400 font-bold text-sm uppercase">{prodInfo.status}</span>
                  </div>
                  <div className="bg-black border border-white/10 p-4 rounded-xl text-center">
                    <span className="text-[10px] uppercase tracking-widest text-white/45 block mb-1">Cenas Gravadas</span>
                    <span className="text-white font-bold text-sm uppercase tabular-nums">{prodInfo.scenes}</span>
                  </div>
                  <div className="bg-black border border-white/10 p-4 rounded-xl text-center">
                    <span className="text-[10px] uppercase tracking-widest text-white/45 block mb-1">Previsão Estreia</span>
                    <span className="text-purple-400 font-bold text-sm uppercase tabular-nums">{prodInfo.date}</span>
                  </div>
                  <div className="bg-black border border-white/10 p-4 rounded-xl text-center">
                    <span className="text-[10px] uppercase tracking-widest text-white/45 block mb-1">Elenco & Equipe</span>
                    <span className="text-white font-bold text-sm uppercase tabular-nums">{prodInfo.team}</span>
                  </div>
                </div>

                <div className="bg-black/45 border border-white/10 p-6 rounded-2xl">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-6">Cronograma de Produção · 72h Chácara</h3>
                  <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-purple-500/30 before:to-transparent">
                    {prodInfo.timeline.map((item, idx) => (
                      <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                        <div
                          className={`flex items-center justify-center w-4 h-4 rounded-full border-2 bg-black shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-md ${
                            item.status === 'concluido'
                              ? 'border-purple-500 bg-purple-500'
                              : item.status === 'atual'
                              ? 'border-green-400 bg-green-400'
                              : 'border-white/25'
                          }`}
                        />
                        <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-white/5 border border-white/10 p-4 rounded-xl">
                          <div className="flex items-center justify-between mb-1 gap-2">
                            <h4 className="font-bold text-white text-sm">{item.phase}</h4>
                            <span
                              className={`text-[9px] uppercase tracking-widest px-2 py-0.5 rounded shrink-0 ${
                                item.status === 'concluido'
                                  ? 'bg-purple-900/50 text-purple-200'
                                  : item.status === 'atual'
                                  ? 'bg-green-900/50 text-green-200'
                                  : 'bg-white/10 text-white/55'
                              }`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <time className="text-[10px] text-white/45 uppercase tracking-widest">{item.date}</time>
                          <p className="text-xs text-white/65 mt-2 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <SoundtrackPlayer />

            {/* Dossiê Oficial (Sem Spoilers) */}
            <section className="bg-black/55 border border-cinema-gold/25 p-5 sm:p-6 rounded-2xl space-y-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-cinema-gold block">
                  Dossiê Oficial · SENTIDO SET (Brasil &amp; Portugal)
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white uppercase tracking-wide mt-1 font-title">
                  {DOSSIER_OFFICIAL.tagline}
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {DOSSIER_OFFICIAL.metrics.map((m) => (
                  <div key={m.label} className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
                    <span className="text-sm font-bold text-cinema-gold block">{m.label}</span>
                    <span className="text-[11px] text-white/65 block mt-0.5">{m.detail}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-white/80">
                  Arquitetura Narrativa (Sem Spoilers)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {DOSSIER_OFFICIAL.narrativeBlocks.map((b) => (
                    <div key={b.block} className="bg-black/50 border border-white/10 rounded-xl p-4 space-y-1.5">
                      <span className="text-[10px] uppercase tracking-widest text-cinema-gold font-bold block">
                        {b.block} · {b.title}
                      </span>
                      <p className="text-xs text-white/75 leading-relaxed">{b.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-white/80">
                    Diferenciais da Produção
                  </h4>
                  <div className="space-y-2">
                    {DOSSIER_OFFICIAL.differentials.map((d) => (
                      <div key={d.title} className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                        <strong className="text-xs text-cinema-gold block">{d.title}</strong>
                        <p className="text-[11px] text-white/70 mt-1 leading-relaxed">{d.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-white/80">
                    Ecossistema &amp; Parceiros
                  </h4>
                  <div className="space-y-2">
                    {DOSSIER_OFFICIAL.ecosystem.map((e) => (
                      <div key={e.audience} className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                        <strong className="text-xs text-purple-300 block">{e.audience}</strong>
                        <p className="text-[11px] text-white/70 mt-1 leading-relaxed">{e.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-white/55 border-t border-white/10 pt-3 text-center">
                {DOSSIER_OFFICIAL.footer}
              </p>
            </section>

            <div className="bg-black/65 border border-white/10 p-6 rounded-2xl overflow-hidden relative">
              <div className="flex flex-wrap justify-between items-center relative z-10 mb-2 gap-3">
                <h3 className="text-sm font-bold uppercase tracking-widest text-white flex items-center gap-2">
                  <Search className="w-4 h-4 text-cinema-gold" /> Quadro de Investigação ({mergedCast.length} Personagens)
                </h3>
                {isAdmin && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleRestoreDeleted}
                      className="min-h-[38px] bg-white/10 text-white/70 hover:text-white px-3 py-1.5 font-bold uppercase tracking-widest text-[10px] rounded-lg hover:bg-white/20 transition-colors"
                    >
                      Restaurar
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingActor(!isAddingActor)}
                      className="min-h-[38px] bg-cinema-gold text-black px-3 py-1.5 font-bold uppercase tracking-widest text-[10px] rounded-lg hover:bg-white transition-colors"
                    >
                      {isAddingActor ? 'Cancelar' : '+ Personagem'}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6 relative z-10">
                <p className="text-xs text-white/50">Mural de conexões, suspeitos e aliados ao redor de Lua Mendes.</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-cinema-gold/80 bg-cinema-gold/10 px-2.5 py-1 rounded-lg inline-block self-start md:hidden">
                  Deslize para explorar
                </p>
              </div>

              {isAdmin && (
                <input type="file" accept="image/*" className="hidden" ref={actorFileInputRef} onChange={handleActorPhotoUpload} />
              )}

              {isAddingActor && isAdmin && (
                <div className="bg-black/85 border border-cinema-gold/30 rounded-xl p-4 mb-6 relative z-20 space-y-3">
                  <h4 className="text-xs font-bold uppercase text-cinema-gold border-b border-cinema-gold/20 pb-2">
                    Novo Personagem para o Quadro
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Nome do Personagem"
                      className="min-h-[44px] bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white text-xs focus:border-cinema-gold outline-none"
                      value={newActor.name}
                      onChange={e => setNewActor({ ...newActor, name: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Papel / Núcleo"
                      className="min-h-[44px] bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white text-xs focus:border-cinema-gold outline-none"
                      value={newActor.role}
                      onChange={e => setNewActor({ ...newActor, role: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Nome do Ator / Atriz"
                      className="min-h-[44px] bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white text-xs focus:border-cinema-gold outline-none md:col-span-2"
                      value={newActor.actor}
                      onChange={e => setNewActor({ ...newActor, actor: e.target.value })}
                    />
                    <textarea
                      placeholder="Descrição curta"
                      className="bg-white/5 border border-white/15 rounded-lg p-3 text-white text-xs focus:border-cinema-gold outline-none md:col-span-2 h-16"
                      value={newActor.description}
                      onChange={e => setNewActor({ ...newActor, description: e.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={saveNewActor}
                    className="min-h-[44px] bg-cinema-gold text-black font-bold uppercase tracking-widest text-[10px] px-5 py-2 rounded-lg"
                  >
                    Salvar Personagem
                  </button>
                </div>
              )}

              {/* Investigation Board Container */}
              <div
                className="relative w-full overflow-x-auto pb-12 pt-6 flex items-center justify-start gap-8 z-10 touch-pan-x"
                style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.2) transparent' }}
              >
                <div className="absolute top-1/2 left-0 w-[400%] h-0.5 bg-red-600/50 -translate-y-1/2 -z-10" />

                {mergedCast.map((char, index) => {
                  const rotates = ['-rotate-2', 'rotate-2', '-rotate-3', 'rotate-3', '-rotate-1', 'rotate-1'];
                  const offsets = ['mt-3', '-mt-4', 'mt-5', '-mt-6', 'mt-2', '-mt-2'];
                  const rotate = rotates[index % rotates.length];
                  const offset = offsets[index % offsets.length];
                  const isEditing = isEditingActor === char.id;
                  const photoSrc = actorPhotos[char.id] || char.photoBase64;

                  return (
                    <div
                      key={char.id || index}
                      className={`shrink-0 w-36 md:w-48 bg-zinc-100 p-2.5 md:p-3 shadow-2xl shadow-black border-4 border-zinc-200 transition-transform ${
                        isEditing ? 'scale-105 z-30' : 'hover:scale-105 hover:z-20'
                      } ${rotate} ${offset} relative`}
                    >
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-red-600 shadow-md border border-red-800 flex items-center justify-center">
                        <div className="w-1 h-1 bg-white rounded-full opacity-60" />
                      </div>

                      {isAdmin && !isEditing && (
                        <div className="flex justify-center gap-1 mb-1.5 bg-black/85 rounded-lg p-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              triggerActorPhotoUpload(char.id);
                            }}
                            aria-label="Trocar foto"
                            className="p-1.5 text-white hover:text-cinema-gold"
                          >
                            <Image className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              startEditActor(char);
                            }}
                            aria-label="Editar personagem"
                            className="p-1.5 text-white hover:text-cinema-gold"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDeleteActor(char.id);
                            }}
                            aria-label="Remover personagem"
                            className="p-1.5 text-white hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="w-full aspect-square bg-zinc-300 flex items-center justify-center mb-2 overflow-hidden border border-zinc-400/50 grayscale contrast-125 relative">
                        {photoSrc ? (
                          <img src={photoSrc} className="w-full h-full object-cover" alt={char.name || char.role} />
                        ) : (
                          <User className="w-10 h-10 text-zinc-500" />
                        )}
                      </div>

                      {isEditing ? (
                        <div className="bg-black/95 absolute inset-0 z-40 p-2.5 flex flex-col gap-1.5 rounded text-left">
                          <h4 className="text-[9px] text-cinema-gold uppercase font-bold tracking-widest text-center">Editando</h4>
                          <input
                            type="text"
                            className="w-full bg-white/10 border border-white/20 rounded p-1.5 text-white text-[10px] outline-none"
                            value={editActorForm.name}
                            onChange={e => setEditActorForm({ ...editActorForm, name: e.target.value })}
                            placeholder="Personagem"
                          />
                          <input
                            type="text"
                            className="w-full bg-white/10 border border-white/20 rounded p-1.5 text-white text-[10px] outline-none"
                            value={editActorForm.actor}
                            onChange={e => setEditActorForm({ ...editActorForm, actor: e.target.value })}
                            placeholder="Ator/Atriz"
                          />
                          <div className="flex gap-1 mt-auto">
                            <button
                              type="button"
                              onClick={() => setIsEditingActor(null)}
                              className="flex-1 bg-white/10 hover:bg-white/20 text-white text-[9px] uppercase font-bold py-1.5 rounded"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEditActor(char.id)}
                              className="flex-1 bg-cinema-gold hover:bg-white text-black text-[9px] uppercase font-bold py-1.5 rounded"
                            >
                              Salvar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center font-mono">
                          <span className="text-[10px] md:text-xs font-bold text-black block uppercase truncate leading-tight mb-0.5" title={char.name || char.role}>
                            {char.name || char.role}
                          </span>
                          <span className="text-[8px] md:text-[9px] text-red-700 uppercase tracking-widest truncate block" title={char.actor || char.role}>
                            {char.actor || char.role}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-[10px] text-white/35 uppercase tracking-widest text-center mt-2 relative z-10">
                Mural de Conexões · Novela Vertical Fora De Quadro
              </p>
            </div>
          </Tabs.Content>

          {/* TAB: REVIEWS */}
          <Tabs.Content value="reviews" className="space-y-6 focus:outline-none">
            <div className="bg-black/45 border border-purple-500/30 p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-purple-400">Deixe sua Avaliação</h3>
              <p className="text-xs text-white/55">
                Compartilhe suas impressões sobre a narrativa, bastidores ou trabalho do elenco de Fora De Quadro.
              </p>

              <div className="flex items-center gap-2 mt-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Dar ${star} estrelas`}
                    onClick={() => setReviewStars(star)}
                    className="p-1 focus:outline-none hover:scale-110 transition-transform"
                  >
                    <Star className={`w-6 h-6 ${reviewStars >= star ? 'fill-yellow-500 text-yellow-500' : 'text-white/20'}`} />
                  </button>
                ))}
              </div>

              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Escreva sua experiência ou crítica..."
                className="w-full bg-black/60 border border-white/15 rounded-xl p-3.5 text-white text-sm h-24 focus:border-purple-500 outline-none transition-colors"
              />
              <button
                type="button"
                onClick={handleCreateReview}
                className="min-h-[44px] px-6 py-2.5 bg-white text-black font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-white/85 transition-colors"
              >
                Enviar ao Mural
              </button>
            </div>

            <div className="space-y-4">
              {reviews
                .filter(r => isAdmin || r.authorId === auth.currentUser?.uid || !r.hidden)
                .map(review => {
                  const isReviewAuthor = auth.currentUser && review.authorId === auth.currentUser.uid;
                  return (
                    <div
                      key={review.id}
                      className={`bg-black/60 border border-white/10 p-5 rounded-2xl flex flex-col gap-3 relative ${
                        review.hidden ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="flex justify-between items-center gap-2">
                        <div className="flex items-center gap-1">
                          {isEditingReview === review.id ? (
                            [1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                aria-label={`Editar para ${star} estrelas`}
                                onClick={() => setEditReviewStars(star)}
                                className="p-1"
                              >
                                <Star className={`w-4 h-4 ${star <= editReviewStars ? 'fill-yellow-500 text-yellow-500' : 'text-white/25'}`} />
                              </button>
                            ))
                          ) : (
                            [...Array(5)].map((_, i) => (
                              <Star key={i} className={`w-3.5 h-3.5 ${i < review.stars ? 'fill-yellow-500 text-yellow-500' : 'text-white/15'}`} />
                            ))
                          )}
                        </div>

                        {(isAdmin || isReviewAuthor) && (
                          <div className="flex gap-2">
                            {isEditingReview === review.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setIsEditingReview(null)}
                                  className="text-white/50 hover:text-white text-[10px] uppercase tracking-widest font-bold"
                                >
                                  Cancelar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditReview(review.id)}
                                  className="text-green-400 hover:text-green-300 text-[10px] uppercase tracking-widest font-bold"
                                >
                                  Salvar
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleHideReview(review)}
                                  className="text-white/45 hover:text-white text-[10px] uppercase tracking-widest font-bold"
                                >
                                  {review.hidden ? 'Exibir' : 'Ocultar'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStartEditReview(review)}
                                  className="text-white/45 hover:text-green-400 text-[10px] uppercase tracking-widest font-bold"
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReview(review.id)}
                                  className="text-white/45 hover:text-red-400 text-[10px] uppercase tracking-widest font-bold"
                                >
                                  Apagar
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {isEditingReview === review.id ? (
                        <textarea
                          value={editReviewText}
                          onChange={e => setEditReviewText(e.target.value)}
                          className="w-full h-24 bg-black/60 border border-white/20 p-3 rounded-xl text-white/80 text-sm"
                        />
                      ) : (
                        <p className="text-sm text-white/85 italic leading-relaxed">"{review.text}"</p>
                      )}

                      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-white/5">
                        <span className="text-xs font-bold text-white/65">{review.authorName}</span>
                        <span className="text-[9px] uppercase tracking-widest px-2 py-0.5 rounded bg-white/10 text-white/50">
                          {review.userRole}
                        </span>
                      </div>
                    </div>
                  );
                })}
              {reviews.filter(r => isAdmin || r.authorId === auth.currentUser?.uid || !r.hidden).length === 0 && (
                <p className="text-center text-white/35 text-xs uppercase tracking-widest py-10">
                  Nenhuma avaliação no mural ainda.
                </p>
              )}
            </div>
          </Tabs.Content>

          {/* TAB: DOSSIER & INTERACTIVE CLUES */}
          <Tabs.Content value="dossier" className="space-y-6 focus:outline-none">
            <InteractiveDossierTab isAdmin={isAdmin} />
          </Tabs.Content>
        </Tabs.Root>
      </div>
    </div>
  );
}
