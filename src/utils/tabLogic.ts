import type { ScriptEpisode } from '../fullScriptData';
import type { KitchenMealItem, KitchenShoppingCategory } from '../kitchenData';
import type { ChecklistMap } from './productionChecklist';

export type VideoEmbedKind = 'youtube' | 'drive' | 'vimeo' | 'direct' | 'external';

export interface VideoEmbedInfo {
  kind: VideoEmbedKind;
  embedUrl: string;
}

/**
 * Validates URLs before rendering them in href/src or saving to Firestore.
 * Blocks javascript:, vbscript:, data:text/html, and unsafe schemes.
 */
export function sanitizeMediaOrDocUrl(
  rawUrl: string,
  allowedDataPrefixes: readonly string[] = [
    'data:image/',
    'data:video/',
    'data:application/pdf',
    'data:text/plain',
  ]
): string | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/assets/')) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('data:')) {
    const allowed = allowedDataPrefixes.some((prefix) => lower.startsWith(prefix));
    return allowed ? trimmed : null;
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

/**
 * Resolves external or data video URLs into safe playable/embeddable targets.
 */
export function extractVideoEmbedInfo(rawUrl: string): VideoEmbedInfo {
  const safe = sanitizeMediaOrDocUrl(rawUrl, ['data:video/']);
  if (!safe) {
    return { kind: 'external', embedUrl: '' };
  }

  if (safe.startsWith('data:video/')) {
    return { kind: 'direct', embedUrl: safe };
  }

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host === 'youtu.be') {
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
      if (/^[a-zA-Z0-9_\-]{6,20}$/.test(videoId)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
        };
      }
    }

    if (host.includes('vimeo.com')) {
      const match = parsed.pathname.match(/\/(\d{5,15})/);
      if (match?.[1]) {
        return {
          kind: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
        };
      }
    }

    if (host.includes('drive.google.com')) {
      const match = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_\-]+)/);
      if (match?.[1]) {
        return {
          kind: 'drive',
          embedUrl: `https://drive.google.com/file/d/${match[1]}/preview`,
        };
      }
    }

    if (/\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(parsed.pathname)) {
      return { kind: 'direct', embedUrl: safe };
    }
  } catch {
    return { kind: 'external', embedUrl: '' };
  }

  return { kind: 'external', embedUrl: safe };
}

export function normalizeCharacterToken(raw: string): string {
  return (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
}

export function matchesCharacterHighlight(
  elementCharacter: string | undefined,
  elementText: string,
  filterToken: string
): boolean {
  if (!filterToken || filterToken === 'NONE') return false;
  const target = normalizeCharacterToken(filterToken);
  const charNorm = normalizeCharacterToken(elementCharacter || '');
  if (charNorm && (charNorm === target || charNorm.includes(target))) {
    return true;
  }
  if (target === 'OBSERVADOR_00' || target === '@OBSERVADOR_00') {
    return normalizeCharacterToken(elementText).includes('OBSERVADOR_00');
  }
  return false;
}

export function searchAndFilterEpisodes(
  episodes: readonly ScriptEpisode[],
  episodeFilter: number | 'ALL',
  searchQuery: string
): ScriptEpisode[] {
  const byEp =
    episodeFilter === 'ALL'
      ? [...episodes]
      : episodes.filter((ep) => ep.number === episodeFilter);

  const q = normalizeCharacterToken(searchQuery);
  if (!q) return byEp;

  return byEp
    .map((ep) => {
      const matchingScenes = ep.scenes.filter((scene) => {
        if (normalizeCharacterToken(scene.heading).includes(q)) return true;
        return scene.elements.some(
          (el) =>
            normalizeCharacterToken(el.character || '').includes(q) ||
            normalizeCharacterToken(el.text).includes(q) ||
            normalizeCharacterToken(el.parenthetical || '').includes(q)
        );
      });
      return { ...ep, scenes: matchingScenes };
    })
    .filter((ep) => ep.scenes.length > 0);
}

export function countCharacterCuesInEpisodes(
  episodes: readonly ScriptEpisode[],
  characterFilter: string
): number {
  if (!characterFilter || characterFilter === 'NONE') return 0;
  let count = 0;
  for (const ep of episodes) {
    for (const sc of ep.scenes) {
      for (const el of sc.elements) {
        if (matchesCharacterHighlight(el.character, el.text, characterFilter)) {
          count += 1;
        }
      }
    }
  }
  return count;
}

export function computeKitchenProgress(
  shoppingChecklist: ChecklistMap,
  mealsServedChecklist: ChecklistMap,
  categories: readonly KitchenShoppingCategory[],
  meals: readonly KitchenMealItem[]
): {
  shoppingDone: number;
  shoppingTotal: number;
  mealsDone: number;
  mealsTotal: number;
  shoppingPercent: number;
} {
  const shoppingKeys = categories.flatMap((c) => c.items.map((i) => i.id));
  const shoppingTotal = shoppingKeys.length;
  const shoppingDone = shoppingKeys.filter((k) => Boolean(shoppingChecklist[k])).length;
  const mealsTotal = meals.length;
  const mealsDone = meals.filter((m) => Boolean(mealsServedChecklist[m.id])).length;
  const shoppingPercent = shoppingTotal === 0 ? 0 : Math.round((shoppingDone / shoppingTotal) * 100);
  return { shoppingDone, shoppingTotal, mealsDone, mealsTotal, shoppingPercent };
}

export function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Link externo';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
