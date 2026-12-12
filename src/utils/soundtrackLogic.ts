export type SoundtrackCategoryId =
  | 'tema'
  | 'suspense'
  | 'drama'
  | 'climax'
  | 'sfx'
  | 'referencia';

export type AudioSourceKind =
  | 'direct'
  | 'chunked'
  | 'drive'
  | 'youtube'
  | 'spotify'
  | 'soundcloud';

export interface AudioSourceInfo {
  kind: AudioSourceKind;
  playUrl: string;
  isEmbed: boolean;
}

export interface UnifiedSoundtrackTrack {
  id: string;
  title: string;
  artist: string;
  category: SoundtrackCategoryId;
  categoryLabel: string;
  episodeTag: string;
  durationHint: string;
  audioUrl: string;
  storageMode: 'official' | 'url' | 'inline' | 'chunked';
  mimeType?: string;
  chunkCount?: number;
  visibility: 'public' | 'team';
  pinned?: boolean;
  authorId?: string;
  authorName?: string;
  isOfficial: boolean;
}

export const AUDIO_INLINE_MAX_CHARS = 750_000;
export const AUDIO_CHUNK_CHAR_SIZE = 480_000;
export const MAX_AUDIO_CHUNKS = 12;
export const MAX_AUDIO_FILE_BYTES = 4_200_000;

export const SOUNDTRACK_CATEGORIES: readonly {
  id: SoundtrackCategoryId;
  label: string;
}[] = [
  { id: 'tema', label: 'Tema / Abertura' },
  { id: 'suspense', label: 'Suspense / Vigília' },
  { id: 'drama', label: 'Drama / Emocional' },
  { id: 'climax', label: 'Clímax / Ação' },
  { id: 'sfx', label: 'Efeito Sonoro (SFX)' },
  { id: 'referencia', label: 'Referência / Ensaio' },
];

export function getCategoryLabel(category: string): string {
  const found = SOUNDTRACK_CATEGORIES.find((c) => c.id === category);
  return found ? found.label : 'Trilha / Áudio';
}

export function normalizeTrackCategory(raw: string): SoundtrackCategoryId {
  if (SOUNDTRACK_CATEGORIES.some((c) => c.id === raw)) {
    return raw as SoundtrackCategoryId;
  }
  return 'referencia';
}

export function formatTrackSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function sanitizeAudioUrl(rawUrl: string): string | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/assets/') || trimmed === 'chunked://firestore') {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('data:')) {
    return lower.startsWith('data:audio/') || lower.startsWith('data:video/mp4') || lower.startsWith('data:video/webm')
      ? trimmed
      : null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function extractAudioSourceInfo(rawUrl: string): AudioSourceInfo {
  const safe = sanitizeAudioUrl(rawUrl);
  if (!safe) {
    return { kind: 'direct', playUrl: '', isEmbed: false };
  }

  if (safe === 'chunked://firestore') {
    return { kind: 'chunked', playUrl: '', isEmbed: false };
  }

  if (safe.startsWith('data:') || safe.startsWith('/assets/')) {
    return { kind: 'direct', playUrl: safe, isEmbed: false };
  }

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('drive.google.com')) {
      const match = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_\-]+)/);
      if (match?.[1]) {
        return {
          kind: 'drive',
          playUrl: `https://drive.google.com/file/d/${match[1]}/preview`,
          isEmbed: true,
        };
      }
    }

    if (host.includes('youtube.com') || host === 'youtu.be') {
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
      if (/^[a-zA-Z0-9_\-]{6,20}$/.test(videoId)) {
        return {
          kind: 'youtube',
          playUrl: `https://www.youtube.com/embed/${videoId}`,
          isEmbed: true,
        };
      }
    }

    if (host === 'open.spotify.com') {
      const cleanPath = parsed.pathname.replace(/^\/intl-[a-z-]+/, '');
      if (/^\/(track|album|playlist|episode)\/[a-zA-Z0-9]+/.test(cleanPath)) {
        return {
          kind: 'spotify',
          playUrl: `https://open.spotify.com/embed${cleanPath}`,
          isEmbed: true,
        };
      }
    }

    if (host.includes('soundcloud.com')) {
      return {
        kind: 'soundcloud',
        playUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(safe)}&color=%23d62839&auto_play=false&show_teaser=false`,
        isEmbed: true,
      };
    }
  } catch {
    return { kind: 'direct', playUrl: '', isEmbed: false };
  }

  return { kind: 'direct', playUrl: safe, isEmbed: false };
}

export function splitAudioDataUrlIntoChunks(
  dataUrl: string,
  chunkSize: number = AUDIO_CHUNK_CHAR_SIZE
): string[] {
  if (!dataUrl || typeof dataUrl !== 'string') return [];
  if (chunkSize <= 0) throw new Error('chunkSize must be positive');
  const chunks: string[] = [];
  for (let i = 0; i < dataUrl.length; i += chunkSize) {
    chunks.push(dataUrl.slice(i, i + chunkSize));
  }
  if (chunks.length > MAX_AUDIO_CHUNKS) {
    throw new Error('Arquivo excede o tamanho máximo suportado de 4,2 MB.');
  }
  return chunks;
}

export function reassembleAudioChunks(chunks: readonly string[]): string {
  return chunks.join('');
}

export function filterSoundtrackTracks(
  tracks: readonly UnifiedSoundtrackTrack[],
  categoryFilter: 'ALL' | 'OFFICIAL' | SoundtrackCategoryId,
  searchQuery: string
): UnifiedSoundtrackTrack[] {
  const q = (searchQuery || '').trim().toLowerCase();
  return tracks.filter((t) => {
    if (categoryFilter === 'OFFICIAL' && !t.isOfficial) return false;
    if (categoryFilter !== 'ALL' && categoryFilter !== 'OFFICIAL' && t.category !== categoryFilter) {
      return false;
    }
    if (!q) return true;
    return (
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.categoryLabel.toLowerCase().includes(q) ||
      (t.episodeTag || '').toLowerCase().includes(q) ||
      (t.authorName || '').toLowerCase().includes(q)
    );
  });
}

export function parseTrackDurationHint(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '--:--';
  return formatTrackSeconds(seconds);
}
