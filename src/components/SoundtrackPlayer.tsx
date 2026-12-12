import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Disc3,
  Download,
  ExternalLink,
  Music2,
  Pause,
  Pin,
  Play,
  Plus,
  Radio,
  Repeat,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { FORA_DE_QUADRO_ASSETS } from '../utils/themeManager';
import {
  AUDIO_INLINE_MAX_CHARS,
  MAX_AUDIO_FILE_BYTES,
  SOUNDTRACK_CATEGORIES,
  SoundtrackCategoryId,
  UnifiedSoundtrackTrack,
  extractAudioSourceInfo,
  filterSoundtrackTracks,
  formatTrackSeconds,
  getCategoryLabel,
  normalizeTrackCategory,
  parseTrackDurationHint,
  reassembleAudioChunks,
  sanitizeAudioUrl,
  splitAudioDataUrlIntoChunks,
} from '../utils/soundtrackLogic';
import { SET_SFX_CUES, SetSfxCueId, playSetSfxCue } from '../utils/setAudioCues';
import { useToast } from './ToastProvider';

export const OFFICIAL_SOUNDTRACK_TRACKS: UnifiedSoundtrackTrack[] = [
  {
    id: 'olho-do-outro-lado',
    title: 'O Olho do Outro Lado',
    artist: 'Vigília Perpétua · SENTIDO SET',
    category: 'tema',
    categoryLabel: 'Tema / Abertura',
    episodeTag: 'Tema Oficial de Abertura',
    durationHint: '02:50',
    audioUrl: FORA_DE_QUADRO_ASSETS.audioOOhloDoOutroLado,
    storageMode: 'official',
    visibility: 'public',
    isOfficial: true,
  },
  {
    id: 'qual-o-meu-nome',
    title: 'Qual é o meu nome?',
    artist: 'Roteiro de Horror · SENTIDO SET',
    category: 'suspense',
    categoryLabel: 'Suspense / Vigília',
    episodeTag: 'Tema @Observador_00',
    durationHint: '02:40',
    audioUrl: FORA_DE_QUADRO_ASSETS.audioQualOMeuNome,
    storageMode: 'official',
    visibility: 'public',
    isOfficial: true,
  },
];

function dataUrlToBlobUrl(dataUrl: string): string {
  const parts = dataUrl.split(',');
  if (parts.length < 2) return dataUrl;
  const header = parts[0];
  const base64 = parts[1];
  const mimeMatch = header.match(/data:([^;]+);base64/i);
  const mime = mimeMatch ? mimeMatch[1] : 'audio/mpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([bytes], { type: mime }));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo de áudio.'));
    reader.readAsDataURL(file);
  });
}

function probeAudioDuration(sourceUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const probe = new Audio();
    const cleanup = () => {
      probe.removeAttribute('src');
      probe.load();
    };
    const timer = window.setTimeout(() => {
      cleanup();
      resolve('--:--');
    }, 2500);

    probe.onloadedmetadata = () => {
      window.clearTimeout(timer);
      const hint = parseTrackDurationHint(probe.duration);
      cleanup();
      resolve(hint);
    };
    probe.onerror = () => {
      window.clearTimeout(timer);
      cleanup();
      resolve('--:--');
    };
    probe.src = sourceUrl;
  });
}

interface SoundtrackPlayerProps {
  compact?: boolean;
  userRole?: string;
  onClose?: () => void;
}

export function SoundtrackPlayer({
  compact = false,
  userRole = 'fan',
  onClose,
}: SoundtrackPlayerProps) {
  const { showToast, confirmAction } = useToast();
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const blobCacheRef = useRef<Record<string, string>>({});

  const isAdmin = userRole === 'admin' || userRole === 'director';
  const canUpload = isAdmin;

  const [cloudTracks, setCloudTracks] = useState<UnifiedSoundtrackTrack[]>([]);
  const [activeTrackId, setActiveTrackId] = useState<string>(OFFICIAL_SOUNDTRACK_TRACKS[0].id);
  const [resolvedPlayUrl, setResolvedPlayUrl] = useState<string>(
    OFFICIAL_SOUNDTRACK_TRACKS[0].audioUrl
  );
  const [isLoadingChunked, setIsLoadingChunked] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Filter & Search
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'OFFICIAL' | SoundtrackCategoryId>(
    'ALL'
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Soundboard (SFX) Panel
  const [showSfxBoard, setShowSfxBoard] = useState(false);
  const [lastTriggeredCue, setLastTriggeredCue] = useState<SetSfxCueId | null>(null);

  // Upload Composer
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadArtist, setUploadArtist] = useState('SENTIDO SET');
  const [uploadCategory, setUploadCategory] = useState<SoundtrackCategoryId>('tema');
  const [uploadEpisodeTag, setUploadEpisodeTag] = useState('');
  const [uploadVisibility, setUploadVisibility] = useState<'team' | 'public'>('team');
  const [uploadUrlInput, setUploadUrlInput] = useState('');
  const [pendingAudioDataUrl, setPendingAudioDataUrl] = useState<string>('');
  const [pendingMimeType, setPendingMimeType] = useState<string>('');
  const [pendingDurationHint, setPendingDurationHint] = useState<string>('--:--');
  const [pendingFileName, setPendingFileName] = useState<string>('');
  const [uploadProgressText, setUploadProgressText] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const cache = blobCacheRef.current;
    return () => {
      Object.values(cache).forEach((url) => {
        if (typeof url === 'string' && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  useEffect(() => {
    let unsubSnap: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubSnap) {
        unsubSnap();
        unsubSnap = null;
      }
      if (!user) {
        setCloudTracks([]);
        return;
      }

      const q = canUpload
        ? query(collection(db, 'soundtrack_tracks'), orderBy('createdAt', 'desc'), limit(80))
        : query(
            collection(db, 'soundtrack_tracks'),
            where('visibility', '==', 'public'),
            orderBy('createdAt', 'desc'),
            limit(40)
          );

      unsubSnap = onSnapshot(
        q,
        (snap) => {
          const loaded: UnifiedSoundtrackTrack[] = snap.docs.map((docSnap) => {
            const d = docSnap.data();
            const cat = normalizeTrackCategory(String(d.category || 'referencia'));
            return {
              id: docSnap.id,
              title: String(d.title || 'Sem Título'),
              artist: String(d.artist || 'SENTIDO SET'),
              category: cat,
              categoryLabel: getCategoryLabel(cat),
              episodeTag: String(d.episodeTag || ''),
              durationHint: String(d.durationHint || '--:--'),
              audioUrl: String(d.audioUrl || ''),
              storageMode: (d.storageMode as 'url' | 'inline' | 'chunked') || 'url',
              mimeType: typeof d.mimeType === 'string' ? d.mimeType : undefined,
              chunkCount: typeof d.chunkCount === 'number' ? d.chunkCount : undefined,
              visibility: d.visibility === 'public' ? 'public' : 'team',
              pinned: Boolean(d.pinned),
              authorId: String(d.authorId || ''),
              authorName: String(d.authorName || ''),
              isOfficial: false,
            };
          });
          loaded.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
          setCloudTracks(loaded);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'soundtrack_tracks');
        }
      );
    });

    return () => {
      if (unsubSnap) unsubSnap();
      unsubAuth();
    };
  }, [canUpload]);

  const allTracks = useMemo(() => {
    const pinnedCloud = cloudTracks.filter((t) => t.pinned);
    const regularCloud = cloudTracks.filter((t) => !t.pinned);
    return [...pinnedCloud, ...OFFICIAL_SOUNDTRACK_TRACKS, ...regularCloud];
  }, [cloudTracks]);

  const filteredTracks = useMemo(
    () => filterSoundtrackTracks(allTracks, categoryFilter, searchQuery),
    [allTracks, categoryFilter, searchQuery]
  );

  const activeTrack = useMemo(
    () => allTracks.find((t) => t.id === activeTrackId) || allTracks[0],
    [allTracks, activeTrackId]
  );

  const sourceInfo = useMemo(
    () => extractAudioSourceInfo(activeTrack.audioUrl),
    [activeTrack.audioUrl]
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = isLooping;
    audio.muted = isMuted;
    audio.volume = volume;
  }, [isLooping, isMuted, volume]);

  // Resolve active track audio source (supports local assets, inline Data URL, HTTPS, and chunked Firestore audio)
  useEffect(() => {
    let cancelled = false;
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);

    const resolveSource = async () => {
      if (activeTrack.storageMode === 'chunked' || sourceInfo.kind === 'chunked') {
        const cached = blobCacheRef.current[activeTrack.id];
        if (cached) {
          setResolvedPlayUrl(cached);
          return;
        }
        setIsLoadingChunked(true);
        setResolvedPlayUrl('');
        try {
          const chunkSnap = await getDocs(
            query(
              collection(db, 'soundtrack_tracks', activeTrack.id, 'chunks'),
              orderBy('index', 'asc'),
              limit(16)
            )
          );
          if (cancelled) return;
          const orderedChunks = chunkSnap.docs
            .map((d) => ({
              index: Number(d.data().index || 0),
              data: String(d.data().data || ''),
            }))
            .sort((a, b) => a.index - b.index)
            .map((c) => c.data);

          if (orderedChunks.length === 0) {
            throw new Error('Partes de áudio não encontradas na nuvem.');
          }
          const fullDataUrl = reassembleAudioChunks(orderedChunks);
          const blobUrl = dataUrlToBlobUrl(fullDataUrl);
          blobCacheRef.current[activeTrack.id] = blobUrl;
          setResolvedPlayUrl(blobUrl);
        } catch (err: any) {
          if (!cancelled) {
            handleFirestoreError(
              err,
              OperationType.LIST,
              `soundtrack_tracks/${activeTrack.id}/chunks`
            );
            setAudioError(err?.message || 'Erro ao carregar faixa enviada.');
            setIsPlaying(false);
          }
        } finally {
          if (!cancelled) setIsLoadingChunked(false);
        }
        return;
      }

      if (sourceInfo.isEmbed) {
        setResolvedPlayUrl('');
        return;
      }

      setResolvedPlayUrl(sourceInfo.playUrl);
    };

    void resolveSource();
    return () => {
      cancelled = true;
    };
  }, [activeTrack.id, activeTrack.storageMode, sourceInfo.kind, sourceInfo.isEmbed, sourceInfo.playUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !resolvedPlayUrl || sourceInfo.isEmbed) return;
    audio.load();
    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedPlayUrl]);

  const togglePlay = async () => {
    if (sourceInfo.isEmbed || isLoadingChunked) return;
    const audio = audioRef.current;
    if (!audio || !resolvedPlayUrl) return;
    setAudioError(null);
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setAudioError('Toque novamente para liberar a reprodução de áudio neste aparelho.');
        setIsPlaying(false);
      }
    }
  };

  const selectTrackById = (trackId: string, autoPlay = true) => {
    setActiveTrackId(trackId);
    const chosen = allTracks.find((t) => t.id === trackId);
    const info = chosen ? extractAudioSourceInfo(chosen.audioUrl) : null;
    setIsPlaying(Boolean(autoPlay && info && !info.isEmbed));
  };

  const stepTrack = (delta: number) => {
    const pool = filteredTracks.length > 0 ? filteredTracks : allTracks;
    const idx = pool.findIndex((t) => t.id === activeTrack.id);
    const nextIdx = idx < 0 ? 0 : (idx + delta + pool.length) % pool.length;
    selectTrackById(pool[nextIdx].id, true);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const val = Number(e.target.value);
    audio.currentTime = val;
    setCurrentTime(val);
  };

  const handleAudioFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const looksLikeAudio =
      file.type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|flac|webm)$/i.test(file.name);
    if (!looksLikeAudio) {
      showToast('Selecione um arquivo de áudio válido (MP3, WAV, M4A ou OGG).', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_AUDIO_FILE_BYTES) {
      showToast(
        'Arquivo acima de 4,2 MB. Para faixas longas ou de estúdio, cole o link (Google Drive, Spotify, SoundCloud ou MP3 direto).',
        'info'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      setUploadProgressText('Lendo arquivo de áudio...');
      const dataUrl = await readFileAsDataUrl(file);
      const durationText = await probeAudioDuration(dataUrl);
      setPendingAudioDataUrl(dataUrl);
      setPendingMimeType(file.type || 'audio/mpeg');
      setPendingDurationHint(durationText);
      setPendingFileName(file.name);
      setUploadUrlInput('');
      if (!uploadTitle.trim()) {
        setUploadTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 120));
      }
      setUploadProgressText('');
      showToast('Música carregada! Preencha os detalhes e clique em Publicar.', 'success');
    } catch (err: any) {
      setUploadProgressText('');
      showToast(err?.message || 'Não foi possível carregar o áudio.', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePublishTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || !canUpload) {
      showToast('Faça login com conta de equipe/elenco autorizada para subir músicas.', 'error');
      return;
    }

    const cleanTitle = uploadTitle.trim().slice(0, 160);
    const cleanArtist = (uploadArtist.trim() || 'SENTIDO SET').slice(0, 120);
    const cleanEpisodeTag = uploadEpisodeTag.trim().slice(0, 80);

    if (!cleanTitle) {
      showToast('Informe o título da música.', 'error');
      return;
    }

    const hasFile = Boolean(pendingAudioDataUrl);
    const sanitizedLink = hasFile ? null : sanitizeAudioUrl(uploadUrlInput);
    if (!hasFile && !sanitizedLink) {
      showToast('Envie um arquivo de áudio (MP3/WAV/M4A) ou cole um link HTTPS válido.', 'error');
      return;
    }

    const trackId = `trk_${Date.now()}_${user.uid.slice(0, 6).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const visibilityValue: 'team' | 'public' = isAdmin ? uploadVisibility : 'team';

    setIsUploading(true);
    try {
      if (hasFile) {
        if (pendingAudioDataUrl.length <= AUDIO_INLINE_MAX_CHARS) {
          setUploadProgressText('Salvando faixa na nuvem...');
          await setDoc(doc(db, 'soundtrack_tracks', trackId), {
            title: cleanTitle,
            artist: cleanArtist,
            category: uploadCategory,
            episodeTag: cleanEpisodeTag,
            durationHint: pendingDurationHint,
            storageMode: 'inline',
            audioUrl: pendingAudioDataUrl,
            mimeType: pendingMimeType.slice(0, 100),
            chunkCount: 0,
            visibility: visibilityValue,
            pinned: false,
            authorId: user.uid,
            authorName: (user.email?.split('@')[0] || 'Equipe').slice(0, 100),
            authorRole: userRole.slice(0, 40),
            createdAt: serverTimestamp(),
          });
        } else {
          const chunks = splitAudioDataUrlIntoChunks(pendingAudioDataUrl);
          setUploadProgressText(`Preparando faixa (${chunks.length} partes)...`);
          await setDoc(doc(db, 'soundtrack_tracks', trackId), {
            title: cleanTitle,
            artist: cleanArtist,
            category: uploadCategory,
            episodeTag: cleanEpisodeTag,
            durationHint: pendingDurationHint,
            storageMode: 'chunked',
            audioUrl: 'chunked://firestore',
            mimeType: pendingMimeType.slice(0, 100),
            chunkCount: chunks.length,
            visibility: visibilityValue,
            pinned: false,
            authorId: user.uid,
            authorName: (user.email?.split('@')[0] || 'Equipe').slice(0, 100),
            authorRole: userRole.slice(0, 40),
            createdAt: serverTimestamp(),
          });

          try {
            for (let idx = 0; idx < chunks.length; idx += 1) {
              setUploadProgressText(`Enviando parte ${idx + 1} de ${chunks.length}...`);
              await setDoc(doc(db, 'soundtrack_tracks', trackId, 'chunks', `chunk_${idx}`), {
                index: idx,
                data: chunks[idx],
                authorId: user.uid,
              });
            }
          } catch (chunkErr) {
            await deleteDoc(doc(db, 'soundtrack_tracks', trackId)).catch(() => {});
            throw chunkErr;
          }
        }
      } else if (sanitizedLink) {
        setUploadProgressText('Registrando link da trilha...');
        await setDoc(doc(db, 'soundtrack_tracks', trackId), {
          title: cleanTitle,
          artist: cleanArtist,
          category: uploadCategory,
          episodeTag: cleanEpisodeTag,
          durationHint: 'Link',
          storageMode: 'url',
          audioUrl: sanitizedLink,
          mimeType: 'audio/external',
          chunkCount: 0,
          visibility: visibilityValue,
          pinned: false,
          authorId: user.uid,
          authorName: (user.email?.split('@')[0] || 'Equipe').slice(0, 100),
          authorRole: userRole.slice(0, 40),
          createdAt: serverTimestamp(),
        });
      }

      setUploadTitle('');
      setUploadEpisodeTag('');
      setUploadUrlInput('');
      setPendingAudioDataUrl('');
      setPendingMimeType('');
      setPendingDurationHint('--:--');
      setPendingFileName('');
      setUploadProgressText('');
      setShowUploadForm(false);
      setActiveTrackId(trackId);
      showToast('Música publicada na Trilha Sonora!', 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, `soundtrack_tracks/${trackId}`);
      showToast(err?.message || 'Não foi possível publicar a música.', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgressText('');
    }
  };

  const handleTogglePin = async (track: UnifiedSoundtrackTrack) => {
    if (!isAdmin || track.isOfficial) return;
    try {
      await updateDoc(doc(db, 'soundtrack_tracks', track.id), {
        pinned: !track.pinned,
      });
      showToast(!track.pinned ? 'Música fixada no topo.' : 'Destaque removido.', 'info');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, `soundtrack_tracks/${track.id}`);
      showToast('Erro ao atualizar destaque.', 'error');
    }
  };

  const handleDeleteTrack = async (track: UnifiedSoundtrackTrack) => {
    if (track.isOfficial) return;
    const canDelete = isAdmin || auth.currentUser?.uid === track.authorId;
    if (!canDelete) return;

    const confirmed = await confirmAction({
      title: 'Excluir Música',
      message: `Remover "${track.title}" da Trilha Sonora?`,
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      if (track.storageMode === 'chunked') {
        const chunkSnap = await getDocs(
          collection(db, 'soundtrack_tracks', track.id, 'chunks')
        );
        await Promise.all(
          chunkSnap.docs.map((d) =>
            deleteDoc(doc(db, 'soundtrack_tracks', track.id, 'chunks', d.id))
          )
        );
      }
      await deleteDoc(doc(db, 'soundtrack_tracks', track.id));
      if (activeTrackId === track.id) {
        setIsPlaying(false);
        setActiveTrackId(OFFICIAL_SOUNDTRACK_TRACKS[0].id);
      }
      showToast('Música removida da trilha.', 'info');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, `soundtrack_tracks/${track.id}`);
      showToast('Erro ao remover música.', 'error');
    }
  };

  const handleTriggerSfx = (cueId: SetSfxCueId) => {
    const ok = playSetSfxCue(cueId);
    if (!ok) {
      showToast('Áudio bloqueado pelo navegador neste momento.', 'error');
      return;
    }
    setLastTriggeredCue(cueId);
    window.setTimeout(() => {
      setLastTriggeredCue((prev) => (prev === cueId ? null : prev));
    }, 900);
  };

  const isDownloadableTrack = !sourceInfo.isEmbed && Boolean(resolvedPlayUrl);

  return (
    <div
      className={`bg-[#141417]/95 border border-fdq-gold/30 rounded-2xl shadow-2xl overflow-hidden ${
        compact ? 'p-4 space-y-3.5' : 'p-5 sm:p-6 space-y-4'
      }`}
    >
      <audio
        ref={audioRef}
        src={resolvedPlayUrl || undefined}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          if (!isLooping) {
            stepTrack(1);
          }
        }}
        onError={() => {
          if (!sourceInfo.isEmbed && resolvedPlayUrl) {
            setIsPlaying(false);
            setAudioError('Não foi possível reproduzir esta faixa neste navegador.');
          }
        }}
      />

      {/* Header + Action Buttons */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-black/70 border border-fdq-gold/40 flex items-center justify-center shrink-0 p-1.5">
            <img
              src={FORA_DE_QUADRO_ASSETS.logoSeloFQTransparent}
              alt="Fora De Quadro"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-fdq-gold font-fdq-tech">
              <Music2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Trilha Sonora &amp; Áudio · {allTracks.length} faixas</span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
              {activeTrack.title}
            </h3>
            <p className="text-[11px] text-white/60 truncate">
              {activeTrack.artist} · {activeTrack.categoryLabel}
              {activeTrack.episodeTag ? ` · ${activeTrack.episodeTag}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canUpload && (
            <button
              type="button"
              onClick={() => setShowUploadForm((prev) => !prev)}
              aria-expanded={showUploadForm}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                showUploadForm
                  ? 'bg-cinema-gold text-accent-fg'
                  : 'bg-cinema-gold/15 border border-cinema-gold/40 text-cinema-gold hover:bg-cinema-gold/25'
              }`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showUploadForm ? 'Fechar Envio' : 'Subir Música'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowSfxBoard((prev) => !prev)}
            aria-expanded={showSfxBoard}
            className={`min-h-[40px] px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              showSfxBoard
                ? 'bg-white text-black'
                : 'bg-white/10 hover:bg-white/15 text-white/80 hover:text-white border border-white/15'
            }`}
          >
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mesa SFX</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar player de trilha sonora"
              className="min-h-[40px] min-w-[40px] rounded-full bg-white/10 hover:bg-white/20 text-white/75 hover:text-white flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Upload Music Composer */}
      {showUploadForm && canUpload && (
        <form
          onSubmit={handlePublishTrack}
          className="bg-black/60 border border-cinema-gold/35 rounded-xl p-4 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-cinema-gold">
              Adicionar Nova Música / Áudio de Cena
            </h4>
            <span className="text-[11px] text-white/55">
              MP3, WAV, M4A, OGG até 4,2 MB · ou link externo
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="track-title" className="block text-[11px] text-white/60 uppercase mb-1">
                Título da Música
              </label>
              <input
                id="track-title"
                type="text"
                required
                maxLength={160}
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Ex: Tema do Armário Ep 05"
                className="w-full min-h-[42px] bg-[#0a0a0d] border border-white/15 rounded-lg px-3 text-sm text-white focus:border-cinema-gold outline-none"
              />
            </div>

            <div>
              <label htmlFor="track-artist" className="block text-[11px] text-white/60 uppercase mb-1">
                Artista / Compositor
              </label>
              <input
                id="track-artist"
                type="text"
                maxLength={120}
                value={uploadArtist}
                onChange={(e) => setUploadArtist(e.target.value)}
                placeholder="SENTIDO SET"
                className="w-full min-h-[42px] bg-[#0a0a0d] border border-white/15 rounded-lg px-3 text-sm text-white focus:border-cinema-gold outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="track-category" className="block text-[11px] text-white/60 uppercase mb-1">
                Clima / Categoria
              </label>
              <select
                id="track-category"
                value={uploadCategory}
                onChange={(e) => setUploadCategory(normalizeTrackCategory(e.target.value))}
                className="w-full min-h-[42px] bg-[#0a0a0d] border border-white/15 rounded-lg px-3 text-sm text-white focus:border-cinema-gold outline-none"
              >
                {SOUNDTRACK_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="track-episode" className="block text-[11px] text-white/60 uppercase mb-1">
                Cena / Episódio (opcional)
              </label>
              <input
                id="track-episode"
                type="text"
                maxLength={80}
                value={uploadEpisodeTag}
                onChange={(e) => setUploadEpisodeTag(e.target.value)}
                placeholder="Ex: Ep 20 · Clímax"
                className="w-full min-h-[42px] bg-[#0a0a0d] border border-white/15 rounded-lg px-3 text-sm text-white focus:border-cinema-gold outline-none"
              />
            </div>

            <div>
              <label htmlFor="track-visibility" className="block text-[11px] text-white/60 uppercase mb-1">
                Quem Pode Ouvir
              </label>
              <select
                id="track-visibility"
                disabled={!isAdmin}
                value={isAdmin ? uploadVisibility : 'team'}
                onChange={(e) => setUploadVisibility(e.target.value === 'public' ? 'public' : 'team')}
                className="w-full min-h-[42px] bg-[#0a0a0d] border border-white/15 rounded-lg px-3 text-sm text-white focus:border-cinema-gold outline-none disabled:opacity-60"
              >
                <option value="team">Equipe &amp; Elenco</option>
                {isAdmin && <option value="public">Público (Inclui Fãs)</option>}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="track-url" className="block text-[11px] text-white/60 uppercase">
              Arquivo de Áudio (MP3/WAV/M4A) ou Link (Drive, Spotify, SoundCloud, YouTube, MP3)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="track-url"
                type="text"
                value={
                  pendingFileName
                    ? `Arquivo pronto: ${pendingFileName} (${pendingDurationHint})`
                    : uploadUrlInput
                }
                onChange={(e) => {
                  setPendingAudioDataUrl('');
                  setPendingFileName('');
                  setUploadUrlInput(e.target.value);
                }}
                placeholder="https://open.spotify.com/... ou envie o arquivo ao lado"
                className="flex-1 min-h-[44px] bg-[#0a0a0d] border border-white/15 rounded-lg px-3 text-sm text-white focus:border-cinema-gold outline-none"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac"
                className="hidden"
                onChange={handleAudioFilePick}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 shrink-0"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Escolher Áudio</span>
              </button>
            </div>
          </div>

          {uploadProgressText && (
            <p className="text-xs text-fdq-gold font-semibold">{uploadProgressText}</p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={isUploading}
              className="min-h-[42px] px-5 bg-cinema-gold text-accent-fg font-bold uppercase tracking-widest text-xs rounded-xl hover:opacity-90 disabled:opacity-50"
            >
              {isUploading ? 'Enviando...' : 'Publicar Música'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowUploadForm(false);
                setPendingAudioDataUrl('');
                setPendingFileName('');
              }}
              className="min-h-[42px] px-4 bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase tracking-widest rounded-xl"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Set SFX Quick Pads */}
      {showSfxBoard && (
        <div className="bg-black/55 border border-white/15 rounded-xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-fdq-gold">
              Mesa SFX Instantânea (Para Gravação no Set)
            </span>
            <span className="text-[11px] text-white/50">Toque ao vivo na cena</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {SET_SFX_CUES.map((cue) => {
              const active = lastTriggeredCue === cue.id;
              return (
                <button
                  key={cue.id}
                  type="button"
                  onClick={() => handleTriggerSfx(cue.id)}
                  className={`min-h-[46px] px-3 py-2 rounded-xl border text-left transition-all active:scale-[0.97] ${
                    active
                      ? 'bg-cinema-gold text-accent-fg border-cinema-gold font-bold'
                      : 'bg-[#0c0d12] border-white/15 text-white hover:border-cinema-gold/60'
                  }`}
                >
                  <span className="block text-xs font-bold truncate">{cue.label}</span>
                  <span
                    className={`block text-[10px] truncate ${
                      active ? 'text-accent-fg/85' : 'text-white/50'
                    }`}
                  >
                    {cue.episode}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Embedded Player Stage (Spotify / YouTube / SoundCloud / Drive) OR Native Scrubber */}
      {sourceInfo.isEmbed ? (
        <div className="space-y-2">
          <iframe
            src={sourceInfo.playUrl}
            title={activeTrack.title}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className={`w-full rounded-xl border border-white/15 bg-black ${
              sourceInfo.kind === 'spotify' || sourceInfo.kind === 'soundcloud'
                ? 'h-[152px]'
                : 'aspect-video max-h-[260px]'
            }`}
          />
          <div className="flex items-center justify-between text-xs text-white/60">
            <span>Reprodução externa via {sourceInfo.kind.toUpperCase()}</span>
            <a
              href={sanitizeAudioUrl(activeTrack.audioUrl) || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-fdq-gold hover:underline font-semibold"
            >
              <span>Abrir original</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Scrubber & Time */}
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 180}
              step={0.5}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Linha do tempo da faixa"
              className="w-full accent-[#d62839] cursor-pointer h-1.5 bg-white/15 rounded-lg"
            />
            <div className="flex items-center justify-between text-[11px] font-fdq-tech tabular-nums text-white/60">
              <span>{formatTrackSeconds(currentTime)}</span>
              <span className="text-[10px] text-fdq-gold uppercase tracking-wider">
                {isLoadingChunked
                  ? 'Carregando áudio da nuvem...'
                  : isPlaying
                  ? 'Tocando no Set'
                  : 'Pronto para Tocar'}
              </span>
              <span>{duration > 0 ? formatTrackSeconds(duration) : activeTrack.durationHint}</span>
            </div>
          </div>

          {audioError && (
            <p className="text-xs text-red-300 bg-red-950/50 border border-red-500/30 rounded-lg px-3 py-2">
              {audioError}
            </p>
          )}

          {/* Playback Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsLooping((prev) => !prev)}
                aria-label="Alternar repetição contínua"
                title={isLooping ? 'Repetição ativa' : 'Repetição desligada'}
                className={`min-h-[42px] min-w-[42px] rounded-xl border flex items-center justify-center transition-colors ${
                  isLooping
                    ? 'bg-fdq-gold/20 border-fdq-gold/50 text-fdq-gold'
                    : 'bg-black/50 border-white/10 text-white/55 hover:text-white'
                }`}
              >
                <Repeat className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                aria-label={isMuted ? 'Ativar som' : 'Silenciar som'}
                className="min-h-[42px] min-w-[42px] rounded-xl bg-black/50 border border-white/10 text-white/75 hover:text-white flex items-center justify-center"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                aria-label="Volume do áudio"
                className="hidden sm:block w-20 accent-[#c8a97e] cursor-pointer h-1.5 bg-white/15 rounded-lg"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepTrack(-1)}
                aria-label="Faixa anterior"
                className="min-h-[42px] min-w-[42px] rounded-xl bg-black/50 border border-white/15 text-white hover:bg-white/10 flex items-center justify-center"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => void togglePlay()}
                disabled={isLoadingChunked}
                aria-label={isPlaying ? 'Pausar música' : 'Tocar música'}
                className="min-h-[44px] px-5 rounded-xl bg-cinema-gold hover:opacity-90 disabled:opacity-50 text-accent-fg font-bold uppercase tracking-widest text-xs flex items-center gap-2 shadow-lg transition-opacity"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isPlaying ? 'Pausar' : 'Tocar'}</span>
              </button>
              <button
                type="button"
                onClick={() => stepTrack(1)}
                aria-label="Próxima faixa"
                className="min-h-[42px] min-w-[42px] rounded-xl bg-black/50 border border-white/15 text-white hover:bg-white/10 flex items-center justify-center"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {isDownloadableTrack && (
                <a
                  href={resolvedPlayUrl}
                  download={`${activeTrack.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.mp3`}
                  aria-label={`Baixar ${activeTrack.title}`}
                  className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">Baixar</span>
                </a>
              )}
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-white/45 uppercase tracking-widest">
                <Disc3 className={`w-4 h-4 ${isPlaying ? 'animate-spin text-cinema-gold' : ''}`} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter & Search Bar for Playlist */}
      <div className="flex flex-col sm:flex-row gap-2 pt-1 border-t border-white/10">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'ALL', label: `Todas (${allTracks.length})` },
              { id: 'OFFICIAL', label: 'Oficiais' },
              { id: 'tema', label: 'Tema' },
              { id: 'suspense', label: 'Suspense' },
              { id: 'sfx', label: 'SFX' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategoryFilter(f.id)}
              className={`min-h-[36px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider shrink-0 transition-colors ${
                categoryFilter === f.id
                  ? 'bg-cinema-gold text-accent-fg'
                  : 'bg-black/45 border border-white/10 text-white/65 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {allTracks.length > 2 && (
          <div className="relative flex-1 min-w-[160px]">
            <Search
              className="w-3.5 h-3.5 text-white/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Filtrar músicas na trilha"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar música ou episódio..."
              className="w-full min-h-[36px] bg-black/50 border border-white/15 rounded-lg pl-8 pr-3 text-xs text-white placeholder:text-white/40 focus:border-cinema-gold outline-none"
            />
          </div>
        )}
      </div>

      {/* Playlist Rows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-0.5">
        {filteredTracks.length === 0 ? (
          <p className="sm:col-span-2 text-xs text-white/50 text-center py-4">
            Nenhuma música encontrada neste filtro.
          </p>
        ) : (
          filteredTracks.map((item, idx) => {
            const active = item.id === activeTrack.id;
            const canDelete = !item.isOfficial && (isAdmin || auth.currentUser?.uid === item.authorId);
            return (
              <div
                key={item.id}
                className={`rounded-xl border transition-colors flex items-center justify-between gap-2 px-3 py-2 ${
                  active
                    ? 'bg-cinema-gold/15 border-cinema-gold text-white'
                    : 'bg-black/45 border-white/10 text-white/75 hover:border-white/25'
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectTrackById(item.id, true)}
                  className="flex-1 min-w-0 text-left py-1"
                >
                  <span className="block text-xs font-bold truncate">
                    {idx + 1}. {item.title}
                  </span>
                  <span className="block text-[10px] text-white/55 truncate mt-0.5">
                    {item.categoryLabel}
                    {item.episodeTag ? ` · ${item.episodeTag}` : ''}
                    {!item.isOfficial && item.visibility === 'public' ? ' · Pública' : ''}
                  </span>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] font-fdq-tech tabular-nums text-fdq-gold px-1">
                    {item.durationHint}
                  </span>
                  {isAdmin && !item.isOfficial && (
                    <button
                      type="button"
                      onClick={() => void handleTogglePin(item)}
                      aria-label={item.pinned ? `Desafixar ${item.title}` : `Fixar ${item.title}`}
                      className={`min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center transition-colors ${
                        item.pinned
                          ? 'bg-cinema-gold/25 text-cinema-gold'
                          : 'bg-white/5 text-white/50 hover:text-white'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteTrack(item)}
                      aria-label={`Excluir ${item.title}`}
                      className="min-h-[32px] min-w-[32px] rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
