import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeCertificateCode,
  isPresenceOnline,
  mergeAndSortCast,
  clampSceneIndex,
  formatTake,
  advanceTake,
  toggleSceneRecorded,
  calculateRecordingProgress,
  formatPlanoDoDia,
  parsePlanoDoDia,
  computeTargetDimensions,
  isValidAppRole,
  getRoleAccess,
  shouldProcessRemotePropSnapshot,
} from './productionLogic';

test('sanitizeCertificateCode normalizes whitespace, casing, and invalid characters', () => {
  assert.equal(sanitizeCertificateCode(' fdq-2026!@# '), 'FDQ-2026');
  assert.equal(sanitizeCertificateCode('lua_mendes_01'), 'LUA_MENDES_01');
  assert.equal(sanitizeCertificateCode('   ***   '), '');
});

test('isPresenceOnline evaluates heartbeat timestamps accurately', () => {
  const now = 100000;
  assert.equal(isPresenceOnline(now - 5000, now), true);
  assert.equal(isPresenceOnline(now - 14999, now), true);
  assert.equal(isPresenceOnline(now - 15000, now), false);
  assert.equal(isPresenceOnline(undefined, now), false);
});

test('mergeAndSortCast keeps Lua first, prioritizes pinned items, and hides deleted when requested', () => {
  const base = [
    { id: 1, name: 'Lua Mendes', role: 'Protagonista', actor: 'Atriz A' },
    { id: 2, name: 'Marcelo', role: 'Antagonista', actor: 'Ator B' },
    { id: 3, name: 'Caio', role: 'Empresário', actor: 'Ator C' },
  ];
  const overrides = [
    { id: '3', pinned: true },
    { id: '2', deleted: true },
    { id: '100', name: 'Delegada', role: 'Polícia', actor: 'Atriz D', pinned: false },
  ];

  const merged = mergeAndSortCast(base, overrides);
  assert.deepEqual(
    merged.map((m) => m.id.toString()),
    ['1', '3', '100']
  );

  const includingDeleted = mergeAndSortCast(base, overrides, { includeDeleted: true });
  assert.equal(includingDeleted.length, 4);
});

test('clapperboard scene clamping and take formatting behave reliably', () => {
  assert.equal(clampSceneIndex(-5, 20), 0);
  assert.equal(clampSceneIndex(99, 20), 19);
  assert.equal(clampSceneIndex(4.8, 20), 4);
  assert.equal(formatTake(1), '01');
  assert.equal(formatTake(12), '12');
  assert.equal(formatTake(0), '01');
  assert.equal(advanceTake(1), 2);
});

test('recorded scenes toggle and progress summary count only valid scenes once', () => {
  let list: string[] = [];
  list = toggleSceneRecorded(list, '01.1');
  list = toggleSceneRecorded(list, '02.1');
  assert.deepEqual(list, ['01.1', '02.1']);

  list = toggleSceneRecorded(list, '01.1');
  assert.deepEqual(list, ['02.1']);

  const progress = calculateRecordingProgress(['02.1', '02.1', 'INVALID'], ['01.1', '02.1', '03.1', '04.1']);
  assert.deepEqual(progress, { completed: 1, total: 4, percent: 25 });
});

test('Plano do Dia roundtrip formats and parses lines cleanly', () => {
  const initial = [
    { number: '01.1', time: 'NOITE', location: 'SALA DE ESTAR' },
    { number: '16.2', time: 'NOITE', location: 'SUÍTE PREMIUM' },
  ];
  const text = formatPlanoDoDia(initial);
  const parsed = parsePlanoDoDia(text);
  assert.deepEqual(parsed, initial);
});

test('computeTargetDimensions preserves aspect ratio within bounding box', () => {
  assert.deepEqual(computeTargetDimensions(2400, 1600, 1200, 1200), { width: 1200, height: 800 });
  assert.deepEqual(computeTargetDimensions(1000, 2000, 1200, 1000), { width: 500, height: 1000 });
  assert.deepEqual(computeTargetDimensions(300, 200, 800, 800), { width: 300, height: 200 });
});

test('RBAC permissions recognize marcelo antagonist role properly', () => {
  assert.equal(isValidAppRole('marcelo'), true);
  assert.equal(isValidAppRole('unknown'), false);

  const marcelo = getRoleAccess('marcelo');
  assert.equal(marcelo.canAccessMarceloPhone, true);
  assert.equal(marcelo.canAccessCastStudy, true);
  assert.equal(marcelo.canAccessLuaPhone, false);
  assert.equal(marcelo.isDirectorOrAdmin, false);

  const protagonist = getRoleAccess('protagonist');
  assert.equal(protagonist.canAccessLuaPhone, true);
  assert.equal(protagonist.canAccessMarceloPhone, false);
});

test('shouldProcessRemotePropSnapshot skips initial stale snapshot even without cueNonce', () => {
  const initialNoNonce = shouldProcessRemotePropSnapshot(true, null, undefined);
  assert.equal(initialNoNonce.shouldProcess, false);

  const initialWithNonce = shouldProcessRemotePropSnapshot(true, null, 12345);
  assert.deepEqual(initialWithNonce, { shouldProcess: false, nextNonce: 12345 });

  const duplicateNonce = shouldProcessRemotePropSnapshot(false, 12345, 12345);
  assert.equal(duplicateNonce.shouldProcess, false);

  const freshCommand = shouldProcessRemotePropSnapshot(false, 12345, 12399);
  assert.deepEqual(freshCommand, { shouldProcess: true, nextNonce: 12399 });
});

