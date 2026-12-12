export interface CastSortable {
  id: string | number;
  name?: string;
  role?: string;
  actor?: string;
  pinned?: boolean;
  deleted?: boolean;
  level?: number;
  [key: string]: any;
}

export interface PlanoDoDiaItem {
  number: string;
  time: string;
  location: string;
}

/**
 * Normalizes a certificate code to uppercase ASCII alphanumeric + hyphen/underscore.
 */
export function sanitizeCertificateCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '');
}

/**
 * Checks whether a prop device heartbeat timestamp is online within a threshold (default 15s).
 */
export function isPresenceOnline(timestamp: number | undefined | null, now = Date.now(), thresholdMs = 15000): boolean {
  if (!timestamp || typeof timestamp !== 'number') return false;
  return (now - timestamp) < thresholdMs;
}

/**
 * Identifies the protagonist (Lua Mendes) so she always anchors first in cast lists and the investigation board.
 */
export function isProtagonistMember(member: CastSortable): boolean {
  if (member.id === 1 || member.id === '1') return true;
  const normalizedName = (member.name || '').trim().toLowerCase();
  return normalizedName === 'lua' || normalizedName === 'lua mendes';
}

/**
 * Merges static cast definitions with Firestore overrides and sorts:
 * 1) Protagonist (Lua Mendes) first
 * 2) Pinned members next
 * 3) Remaining members preserving relative order
 */
export function mergeAndSortCast<T extends CastSortable>(
  baseCast: T[],
  dbItems: CastSortable[],
  options: { includeDeleted?: boolean } = {}
): CastSortable[] {
  const cleanOverride = (dbItem: CastSortable) => {
    const clean = { ...dbItem };
    Object.keys(clean).forEach((k) => {
      if (clean[k] === '') delete clean[k];
    });
    return clean;
  };

  const mergedBase = baseCast
    .map((member) => {
      const dbVersion = dbItems.find(
        (i) => i.id?.toString() === member.id?.toString()
      );
      if (dbVersion) {
        return { ...member, ...cleanOverride(dbVersion) };
      }
      return { ...member };
    })
    .filter((member) => options.includeDeleted || !member.deleted);

  const customOnly = dbItems
    .filter(
      (i) =>
        (options.includeDeleted || !i.deleted) &&
        !baseCast.some((m) => m.id?.toString() === i.id?.toString())
    )
    .map(cleanOverride);

  const combined = [...mergedBase, ...customOnly];

  combined.sort((a, b) => {
    const isALua = isProtagonistMember(a);
    const isBLua = isProtagonistMember(b);
    if (isALua && !isBLua) return -1;
    if (!isALua && isBLua) return 1;
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return 0;
  });

  return combined;
}

/**
 * Clamps clapperboard scene index within available scenes.
 */
export function clampSceneIndex(index: number, totalScenes: number): number {
  if (totalScenes <= 0) return 0;
  if (!Number.isFinite(index) || index < 0) return 0;
  if (index >= totalScenes) return totalScenes - 1;
  return Math.floor(index);
}

/**
 * Formats clapperboard take number with leading zero (minimum 1).
 */
export function formatTake(take: number): string {
  const safe = Number.isFinite(take) && take >= 1 ? Math.floor(take) : 1;
  return safe.toString().padStart(2, '0');
}

/**
 * Advances take counter safely.
 */
export function advanceTake(currentTake: number): number {
  const safe = Number.isFinite(currentTake) && currentTake >= 1 ? Math.floor(currentTake) : 1;
  return safe + 1;
}

/**
 * Toggles a scene number in the recorded scenes list without duplicates.
 */
export function toggleSceneRecorded(recordedScenes: string[], sceneNumber: string): string[] {
  if (recordedScenes.includes(sceneNumber)) {
    return recordedScenes.filter((s) => s !== sceneNumber);
  }
  return [...recordedScenes, sceneNumber];
}

/**
 * Calculates recording completion summary.
 */
export function calculateRecordingProgress(recordedScenes: string[], validSceneNumbers: string[]): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = validSceneNumbers.length;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  const validSet = new Set(validSceneNumbers);
  const completed = new Set(recordedScenes.filter((num) => validSet.has(num))).size;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

/**
 * Formats and parses inline "Plano do Dia" text blocks ("Cena X | Tempo | Local").
 */
export function formatPlanoDoDia(items: PlanoDoDiaItem[]): string {
  return items.map((s) => `Cena ${s.number} | ${s.time} | ${s.location}`).join('\n');
}

export function parsePlanoDoDia(draft: string): PlanoDoDiaItem[] {
  return draft
    .split('\n')
    .filter((l) => l.trim().length > 0)
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      const rawCena = parts[0] || '';
      return {
        number: rawCena.replace(/^Cena\s+/i, '').trim() || 'TBD',
        time: parts[1] || 'TBD',
        location: parts[2] || 'TBD',
      };
    });
}

/**
 * Computes proportional resized canvas dimensions fitting within maxWidth x maxHeight.
 */
export function computeTargetDimensions(
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  if (width <= 0 || height <= 0) {
    return { width: maxWidth, height: maxHeight };
  }
  let nextW = width;
  let nextH = height;

  if (nextW > maxWidth) {
    nextH = Math.round((nextH * maxWidth) / nextW);
    nextW = maxWidth;
  }
  if (nextH > maxHeight) {
    nextW = Math.round((nextW * maxHeight) / nextH);
    nextH = maxHeight;
  }

  return {
    width: Math.max(1, nextW),
    height: Math.max(1, nextH),
  };
}

export type AppUserRole =
  | 'admin'
  | 'director'
  | 'protagonist'
  | 'marcelo'
  | 'cast'
  | 'fan'
  | 'user';

export function isValidAppRole(role: string | null | undefined): role is AppUserRole {
  return (
    role === 'admin' ||
    role === 'director' ||
    role === 'protagonist' ||
    role === 'marcelo' ||
    role === 'cast' ||
    role === 'fan' ||
    role === 'user'
  );
}

export function getRoleAccess(role: string | null | undefined) {
  const safeRole = role || 'fan';
  const isAdmin = safeRole === 'admin';
  const isDirectorOrAdmin = isAdmin || safeRole === 'director';
  const canAccessLuaPhone = isAdmin || safeRole === 'director' || safeRole === 'protagonist';
  const canAccessMarceloPhone = isAdmin || safeRole === 'director' || safeRole === 'marcelo';
  const canAccessCastStudy =
    isAdmin ||
    safeRole === 'director' ||
    safeRole === 'protagonist' ||
    safeRole === 'marcelo' ||
    safeRole === 'cast';

  return {
    isAdmin,
    isDirectorOrAdmin,
    canAccessLuaPhone,
    canAccessMarceloPhone,
    canAccessCastStudy,
  };
}

/**
 * Ensures initial Firestore prop snapshots never hijack local phone home state,
 * even on legacy documents lacking cueNonce.
 */
export function shouldProcessRemotePropSnapshot(
  isInitialSnapshot: boolean,
  lastNonce: number | null,
  incomingNonce: unknown
): { shouldProcess: boolean; nextNonce: number | null } {
  const numericNonce = typeof incomingNonce === 'number' ? incomingNonce : null;

  if (isInitialSnapshot) {
    return {
      shouldProcess: false,
      nextNonce: numericNonce,
    };
  }

  if (numericNonce !== null && lastNonce !== null && numericNonce === lastNonce) {
    return {
      shouldProcess: false,
      nextNonce: lastNonce,
    };
  }

  return {
    shouldProcess: true,
    nextNonce: numericNonce !== null ? numericNonce : lastNonce,
  };
}

