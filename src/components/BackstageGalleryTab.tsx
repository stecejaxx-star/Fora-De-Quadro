import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Video,
  Plus,
  Search,
  Pin,
  Trash2,
  X,
  Upload,
  ExternalLink,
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
  updateDoc,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { compressImageFile } from '../utils/imageCompression';
import { extractVideoEmbedInfo, sanitizeMediaOrDocUrl } from '../utils/tabLogic';
import { useToast } from './ToastProvider';

export interface BackstageMediaItem {
  id: string;
  title: string;
  description?: string;
  mediaType: 'photo' | 'video';
  mediaUrl: string;
  setTag?: string;
  pinned?: boolean;
  authorId: string;
  authorName: string;
  authorRole?: string;
  createdAt?: any;
}

const SET_TAG_OPTIONS = [
  'Bastidores Gerais',
  'Set 1 · Sala Noite',
  'Set 2 · Sala Dia',
  'Set 3 · Corredor/Hall',
  'Set 4 · Cafeteria/Reunião',
  'Set 5 · Clímax Ep 20',
  'Set 6 · Varanda/Estúdio',
  'Set 7 · Calçada/Garagem',
  'Set 8 · Mídia/Reacts',
  'Set 9 · Inserts/Pickups',
  'Ensaio Fotográfico & Monólogos',
];

export function BackstageGalleryTab({
  userRole,
  accentClass = 'text-cinema-gold',
}: {
  userRole: string;
  accentClass?: string;
}) {
  const { showToast, confirmAction } = useToast();
  const isAdmin = userRole === 'admin' || userRole === 'director';
  const [items, setItems] = useState<BackstageMediaItem[]>([]);
  const [filterType, setFilterType] = useState<'ALL' | 'photo' | 'video'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [lightboxItem, setLightboxItem] = useState<BackstageMediaItem | null>(null);

  // Upload Composer States
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [mediaType, setMediaType] = useState<'photo' | 'video'>('photo');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [setTag, setSetTag] = useState(SET_TAG_OPTIONS[0]);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let unsubSnapshot: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubSnapshot) {
        unsubSnapshot();
        unsubSnapshot = null;
      }
      if (!user) {
        setItems([]);
        return;
      }

      const q = query(
        collection(db, 'backstage_gallery'),
        orderBy('createdAt', 'desc'),
        limit(120)
      );
      unsubSnapshot = onSnapshot(
        q,
        (snap) => {
          const list: BackstageMediaItem[] = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<BackstageMediaItem, 'id'>),
          }));
          list.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
          setItems(list);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'backstage_gallery')
      );
    });

    return () => {
      if (unsubSnapshot) unsubSnapshot();
      unsubAuth();
    };
  }, []);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (mediaType === 'photo') {
        const compressed = await compressImageFile(file, {
          maxWidth: 1400,
          maxHeight: 1400,
          initialQuality: 0.82,
          maxBase64Bytes: 640_000,
        });
        setMediaUrlInput(compressed);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 120));
        }
        showToast('Foto otimizada e pronta para publicar.', 'success');
      } else {
        if (!file.type.startsWith('video/')) {
          showToast('Selecione um arquivo de vídeo válido (MP4/WebM) ou cole um link.', 'error');
          return;
        }
        if (file.size > 620_000) {
          showToast(
            'Vídeos maiores que 600 KB devem ser enviados via link (Google Drive, YouTube ou MP4).',
            'info'
          );
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          setMediaUrlInput(String(reader.result || ''));
          if (!title.trim()) {
            setTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 120));
          }
          showToast('Clipe curto carregado e pronto para publicar.', 'success');
        };
        reader.readAsDataURL(file);
      }
    } catch (err: any) {
      showToast(err?.message || 'Não foi possível processar o arquivo.', 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      showToast('Faça login com sua conta autorizada para publicar.', 'error');
      return;
    }

    const cleanTitle = title.trim().slice(0, 160);
    const safeUrl = sanitizeMediaOrDocUrl(
      mediaUrlInput,
      mediaType === 'photo' ? ['data:image/'] : ['data:video/']
    );

    if (!cleanTitle || !safeUrl) {
      showToast('Informe um título e envie um arquivo ou link HTTPS válido.', 'error');
      return;
    }
    if (safeUrl.length > 890_000) {
      showToast('Arquivo excede o limite permitido. Use uma imagem menor ou link externo.', 'error');
      return;
    }

    const docId = `media_${Date.now()}_${user.uid.slice(0, 6).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    setIsUploading(true);
    try {
      await setDoc(doc(db, 'backstage_gallery', docId), {
        title: cleanTitle,
        description: description.trim().slice(0, 1200),
        mediaType,
        mediaUrl: safeUrl,
        setTag: setTag.slice(0, 80),
        pinned: false,
        authorId: user.uid,
        authorName: (user.email?.split('@')[0] || 'Equipe').slice(0, 100),
        authorRole: (userRole || 'cast').slice(0, 40),
        createdAt: serverTimestamp(),
      });
      setTitle('');
      setDescription('');
      setMediaUrlInput('');
      setIsComposerOpen(false);
      showToast('Material publicado na Galeria de Bastidores.', 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, `backstage_gallery/${docId}`);
      showToast('Erro ao salvar mídia: ' + (err?.message || 'permissão negada'), 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleTogglePin = async (item: BackstageMediaItem) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'backstage_gallery', item.id), {
        pinned: !item.pinned,
      });
      showToast(!item.pinned ? 'Destaque fixado no topo.' : 'Destaque removido.', 'info');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, `backstage_gallery/${item.id}`);
      showToast('Erro ao atualizar destaque.', 'error');
    }
  };

  const handleDelete = async (item: BackstageMediaItem) => {
    const canDelete = isAdmin || auth.currentUser?.uid === item.authorId;
    if (!canDelete) return;
    const confirmed = await confirmAction({
      title: 'Remover da Galeria',
      message: `Deseja excluir "${item.title}" dos bastidores?`,
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, 'backstage_gallery', item.id));
      if (lightboxItem?.id === item.id) setLightboxItem(null);
      showToast('Item removido da galeria.', 'info');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, `backstage_gallery/${item.id}`);
      showToast('Erro ao remover item.', 'error');
    }
  };

  const visibleItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (filterType !== 'ALL' && item.mediaType !== filterType) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.setTag || '').toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q)
      );
    });
  }, [items, filterType, searchTerm]);

  const photoCount = items.filter((i) => i.mediaType === 'photo').length;
  const videoCount = items.filter((i) => i.mediaType === 'video').length;

  const renderVideoPlayer = (item: BackstageMediaItem) => {
    const embed = extractVideoEmbedInfo(item.mediaUrl);
    if (!embed.embedUrl) {
      return (
        <div className="aspect-video bg-black flex items-center justify-center text-xs text-white/50">
          Link de vídeo indisponível
        </div>
      );
    }
    if (embed.kind === 'direct') {
      return (
        <video
          src={embed.embedUrl}
          controls
          playsInline
          preload="metadata"
          className="w-full aspect-video object-cover bg-black"
        />
      );
    }
    if (embed.kind === 'youtube' || embed.kind === 'vimeo' || embed.kind === 'drive') {
      return (
        <iframe
          src={embed.embedUrl}
          title={item.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full aspect-video bg-black border-0"
        />
      );
    }
    return (
      <div className="aspect-video bg-black/80 flex flex-col items-center justify-center gap-2 p-4 text-center">
        <Video className="w-7 h-7 text-cinema-gold" aria-hidden="true" />
        <a
          href={embed.embedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[40px] px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2"
        >
          <span>Abrir Vídeo Externo</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold uppercase tracking-widest ${accentClass}`}>
            Galeria de Bastidores
          </h2>
          <p className="text-xs text-white/60 mt-1">
            Acervo oficial de fotos, making-of, claquete e vídeos de set · {photoCount} fotos · {videoCount} vídeos
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsComposerOpen((prev) => !prev)}
          className="min-h-[44px] px-5 bg-cinema-gold text-accent-fg font-bold uppercase tracking-widest text-xs rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{isComposerOpen ? 'Fechar Envio' : 'Subir Foto / Vídeo'}</span>
        </button>
      </div>

      {/* Upload Composer */}
      {isComposerOpen && (
        <form
          onSubmit={handlePublish}
          className="bg-[#0d0d0d] border border-cinema-gold/35 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMediaType('photo');
                setMediaUrlInput('');
              }}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
                mediaType === 'photo'
                  ? 'bg-cinema-gold text-accent-fg'
                  : 'bg-white/5 text-white/70 border border-white/10'
              }`}
            >
              <ImageIcon className="w-4 h-4" aria-hidden="true" />
              <span>Foto de Bastidor</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMediaType('video');
                setMediaUrlInput('');
              }}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
                mediaType === 'video'
                  ? 'bg-cinema-gold text-accent-fg'
                  : 'bg-white/5 text-white/70 border border-white/10'
              }`}
            >
              <Video className="w-4 h-4" aria-hidden="true" />
              <span>Vídeo / Making-Of</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="gallery-title" className="block text-xs text-white/60 uppercase mb-1.5">
                Título / Momento
              </label>
              <input
                id="gallery-title"
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Ensaio de iluminação no Set 1"
                className="w-full min-h-[44px] bg-black border border-white/15 rounded-lg px-3.5 text-sm text-white focus:border-cinema-gold outline-none"
              />
            </div>

            <div>
              <label htmlFor="gallery-set-tag" className="block text-xs text-white/60 uppercase mb-1.5">
                Set / Diária
              </label>
              <select
                id="gallery-set-tag"
                value={setTag}
                onChange={(e) => setSetTag(e.target.value)}
                className="w-full min-h-[44px] bg-black border border-white/15 rounded-lg px-3 text-sm text-white focus:border-cinema-gold outline-none"
              >
                {SET_TAG_OPTIONS.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="gallery-media-url" className="block text-xs text-white/60 uppercase">
              {mediaType === 'photo'
                ? 'Enviar arquivo de foto ou colar link HTTPS'
                : 'Colar link (YouTube, Google Drive, Vimeo, MP4) ou clipe curto (até 600 KB)'}
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="gallery-media-url"
                type="text"
                value={mediaUrlInput.startsWith('data:') ? 'Arquivo pronto para envio' : mediaUrlInput}
                onChange={(e) => setMediaUrlInput(e.target.value)}
                placeholder={
                  mediaType === 'photo'
                    ? 'https://... ou use o botão de enviar foto'
                    : 'https://youtu.be/... ou https://drive.google.com/file/d/...'
                }
                className="flex-1 min-h-[44px] bg-black border border-white/15 rounded-lg px-3.5 text-sm text-white focus:border-cinema-gold outline-none"
              />
              <input
                ref={fileRef}
                type="file"
                accept={mediaType === 'photo' ? 'image/*' : 'video/mp4,video/webm,video/*'}
                className="hidden"
                onChange={handleFilePick}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-[44px] px-4 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 shrink-0"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{mediaType === 'photo' ? 'Escolher Foto' : 'Arquivo Curto'}</span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="gallery-desc" className="block text-xs text-white/60 uppercase mb-1.5">
              Legenda / Observação (opcional)
            </label>
            <textarea
              id="gallery-desc"
              maxLength={1200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes de câmera, figurino ou contexto do momento..."
              className="w-full h-20 bg-black border border-white/15 rounded-lg p-3 text-sm text-white focus:border-cinema-gold outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isUploading}
              className="min-h-[44px] px-6 bg-cinema-gold text-accent-fg font-bold uppercase tracking-widest text-xs rounded-xl hover:opacity-90 disabled:opacity-50"
            >
              {isUploading ? 'Publicando...' : 'Publicar na Galeria'}
            </button>
            <button
              type="button"
              onClick={() => setIsComposerOpen(false)}
              className="min-h-[44px] px-5 bg-white/10 hover:bg-white/15 text-white font-bold uppercase tracking-widest text-xs rounded-xl"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2">
          {(
            [
              { id: 'ALL', label: `Todos (${items.length})` },
              { id: 'photo', label: `Fotos (${photoCount})` },
              { id: 'video', label: `Vídeos (${videoCount})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
                filterType === f.id
                  ? 'bg-cinema-gold text-accent-fg'
                  : 'bg-[#0d0d0d] border border-white/10 text-white/70 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Buscar na galeria de bastidores"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filtrar por set, legenda ou autor..."
            className="w-full min-h-[42px] bg-[#0d0d0d] border border-white/15 rounded-xl pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-cinema-gold outline-none"
          />
        </div>
      </div>

      {/* Gallery Grid */}
      {visibleItems.length === 0 ? (
        <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-10 text-center space-y-2">
          <ImageIcon className="w-9 h-9 text-white/30 mx-auto" aria-hidden="true" />
          <p className="text-sm font-semibold text-white/75">
            Nenhum material de bastidores publicado ainda.
          </p>
          <p className="text-xs text-white/50">
            Use &ldquo;Subir Foto / Vídeo&rdquo; para guardar fotos de continuidade, figurino e making-of.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleItems.map((item) => {
            const canDelete = isAdmin || auth.currentUser?.uid === item.authorId;
            return (
              <article
                key={item.id}
                className="bg-[#0d0d0d] border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {item.mediaType === 'photo' ? (
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="block w-full aspect-[4/3] bg-black overflow-hidden group focus:outline-none"
                    >
                      <img
                        src={sanitizeMediaOrDocUrl(item.mediaUrl, ['data:image/']) || ''}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </button>
                  ) : (
                    renderVideoPlayer(item)
                  )}

                  <div className="p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/55">
                      <span className="font-bold uppercase tracking-wider text-cinema-gold">
                        {item.setTag || 'Bastidores'}
                      </span>
                      <span>
                        {item.mediaType === 'photo' ? 'Foto' : 'Vídeo'} · {item.authorName}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-white/70 leading-relaxed line-clamp-3">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                {(isAdmin || canDelete) && (
                  <div className="px-4 pb-3.5 pt-2 border-t border-white/10 flex items-center justify-end gap-2">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => void handleTogglePin(item)}
                        className={`min-h-[36px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                          item.pinned
                            ? 'bg-cinema-gold/20 text-cinema-gold border border-cinema-gold/40'
                            : 'bg-white/5 text-white/65 hover:text-white'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{item.pinned ? 'Fixado' : 'Fixar'}</span>
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        className="min-h-[36px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center gap-1.5 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Excluir</span>
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Photo Lightbox */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
        >
          <div className="max-w-4xl w-full bg-[#0d0d0d] border border-white/15 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">{lightboxItem.title}</h3>
                <p className="text-[11px] text-white/55 truncate">
                  {lightboxItem.setTag} · {lightboxItem.authorName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Fechar visualização"
                className="min-h-[40px] min-w-[40px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={sanitizeMediaOrDocUrl(lightboxItem.mediaUrl, ['data:image/']) || ''}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            {lightboxItem.description && (
              <p className="p-4 text-xs sm:text-sm text-white/80 leading-relaxed">
                {lightboxItem.description}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
