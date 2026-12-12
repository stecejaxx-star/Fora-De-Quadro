import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toggleChecklistKey,
  computeChecklistStats,
  buildManualSectionItemKey,
  getSceneCountsByDay,
} from './productionChecklist';
import { SCENES, CONTINUITY_SCENE_ROWS, PICKUPS_CHECKLIST_SECTIONS } from '../productionScheduleData';

test('toggleChecklistKey toggles keys cleanly and stays immutable', () => {
  const initial = { a: true };
  const added = toggleChecklistKey(initial, 'b');
  assert.deepEqual(added, { a: true, b: true });
  assert.deepEqual(initial, { a: true });

  const removed = toggleChecklistKey(added, 'a');
  assert.deepEqual(removed, { b: true });
});

test('computeChecklistStats calculates counts and percentages accurately', () => {
  const keys = ['k1', 'k2', 'k3', 'k4'];
  assert.deepEqual(computeChecklistStats({}, keys), {
    completed: 0,
    total: 4,
    percentage: 0,
  });
  assert.deepEqual(computeChecklistStats({ k1: true, k3: true, extra: true }, keys), {
    completed: 2,
    total: 4,
    percentage: 50,
  });
  assert.deepEqual(computeChecklistStats({}, []), {
    completed: 0,
    total: 0,
    percentage: 0,
  });
});

test('buildManualSectionItemKey builds deterministic keys', () => {
  assert.equal(buildManualSectionItemKey('cronograma_72h', 2), 'manual_cronograma_72h_2');
});

test('production data invariants match definitive WA0002, WA0003 and WA0004 documents', () => {
  assert.equal(SCENES.length, 47);
  assert.equal(CONTINUITY_SCENE_ROWS.length, 35);

  const pickupItems = PICKUPS_CHECKLIST_SECTIONS.flatMap((section) => section.items);
  assert.equal(pickupItems.length, 31);

  const dayCounts = getSceneCountsByDay(SCENES);
  assert.equal(dayCounts.Sexta, 8);
  assert.equal(dayCounts.Sábado, 35);
  assert.equal(dayCounts.Domingo, 4);
  assert.equal(dayCounts.Outros, 0);
});
