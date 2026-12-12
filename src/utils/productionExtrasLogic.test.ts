import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDailyCallSheet,
  computeCameraLogStats,
  computeDiariaSnapshot,
  computeRehearsalPauseMs,
  DOSSIER_CLUES,
  DOSSIER_SUSPECTS,
  escapeCsvField,
  exportCameraLogsToCsv,
  filterCameraLogs,
  filterCluesByUnlockedEpisode,
  flattenEpisodesForRehearsal,
  formatCountdownHMS,
  getSpeakableLine,
  isActorCue,
  tallySuspectVotes,
  type CallSheetRow,
  type CameraLogEntry,
  type ScheduleDay,
} from './productionExtrasLogic';
import { CONTINUITY_SCENE_ROWS } from '../productionScheduleData';
import { KITCHEN_MEAL_GRID } from '../kitchenData';
import { FULL_SCRIPT_EPISODES } from '../fullScriptData';

const SAMPLE_SCHEDULE_DAYS: ScheduleDay[] = [
  {
    id: 'sabado',
    title: 'Sábado · Diária Principal de Interiores & Clímax Ep 20',
    hours: '07:30 – 23:00',
    subtitle: 'Sets 2, 3, 4 e Set 5 (Clímax Final Ep 20).',
    blocks: [
      {
        horario: '08:15 – 12:30',
        setLocal: 'Set 2: Sala',
        cenasOuAtividade: 'EP2_C1 / EP2_C3',
        elencoNecessario: 'Lua, Rogério',
      },
    ],
  },
];

const SAMPLE_CALL_MATRIX: CallSheetRow[] = [
  {
    dia: 'Sábado (07:30 – 23:00)',
    presencial: 'Lua, Marcelo, Rafael, 2 Policiais',
    remotoOuTela: 'Dra. Beatriz, Moderador',
  },
];

const SAMPLE_LOGS: CameraLogEntry[] = [
  {
    id: 'l1',
    sceneNumber: '01.1',
    episode: 'EP 01',
    takeNumber: 1,
    rating: 'RESERVA',
    sdCard: 'SD_A01',
    lens: '35mm',
    audioTrack: 'Boom + Lapela 1',
    notes: 'Caneca ok, leve ruído no fim',
    authorId: 'u1',
    authorName: 'Yasmim',
    createdAtMs: 1000,
  },
  {
    id: 'l2',
    sceneNumber: '01.1',
    episode: 'EP 01',
    takeNumber: 2,
    rating: 'BOM',
    sdCard: 'SD_A01',
    lens: '35mm',
    audioTrack: 'Boom + Lapela 1',
    notes: 'Foco cravado, reação "perfeita"',
    authorId: 'u1',
    authorName: 'Yasmim',
    createdAtMs: 2000,
  },
  {
    id: 'l3',
    sceneNumber: '16.1',
    episode: 'EP 16',
    takeNumber: 1,
    rating: 'PICKUP',
    sdCard: 'SD_B02',
    lens: '50mm',
    audioTrack: 'Wild Track',
    notes: 'Refazer close do LED no casaco',
    authorId: 'u2',
    authorName: 'Kayoo',
    createdAtMs: 3000,
  },
];

test('camera log stats and filtering work accurately', () => {
  const stats = computeCameraLogStats(SAMPLE_LOGS);
  assert.deepEqual(stats, { total: 3, bom: 1, reserva: 1, pickup: 1, descartar: 0 });

  const onlyBom = filterCameraLogs(SAMPLE_LOGS, { rating: 'BOM' });
  assert.equal(onlyBom.length, 1);
  assert.equal(onlyBom[0].id, 'l2');

  const queryMatched = filterCameraLogs(SAMPLE_LOGS, { query: 'casaco' });
  assert.equal(queryMatched.length, 1);
  assert.equal(queryMatched[0].episode, 'EP 16');

  const sortedNewest = filterCameraLogs(SAMPLE_LOGS, {});
  assert.deepEqual(
    sortedNewest.map((l) => l.id),
    ['l3', 'l2', 'l1']
  );
});

test('exportCameraLogsToCsv properly escapes commas and double quotes', () => {
  assert.equal(escapeCsvField('simples'), 'simples');
  assert.equal(escapeCsvField('com, virgula'), '"com, virgula"');
  assert.equal(escapeCsvField('reação "perfeita"'), '"reação ""perfeita"""');

  const csv = exportCameraLogsToCsv(SAMPLE_LOGS);
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 4);
  assert.ok(lines[0].startsWith('Episodio,Cena,Take,Classificacao'));
  assert.ok(lines[2].includes('"Foco cravado, reação ""perfeita"""'));
});

test('diaria timer detects active Saturday climax, meal alerts, and formatting', () => {
  assert.equal(formatCountdownHMS(3661), '01:01:01');

  // Saturday 2026-12-12 20:50 -> Dinner in progress, Clímax Ep 20 in 10 min (alertSoon=true)
  const satDinner = new Date(2026, 11, 12, 20, 50, 0);
  const snap = computeDiariaSnapshot(satDinner);
  assert.equal(snap.inShootWindow, true);
  assert.equal(snap.dayId, 'sabado');
  assert.equal(snap.isMealNow, true);
  assert.equal(snap.minutesToNextTransition, 10);
  assert.equal(snap.alertSoon, true);
  assert.ok(snap.nextTransitionLabel.includes('Clímax Final Ep 20'));

  // Wednesday outside shoot window
  const wed = new Date(2026, 11, 9, 14, 0, 0);
  const offSnap = computeDiariaSnapshot(wed);
  assert.equal(offSnap.inShootWindow, false);
  assert.equal(offSnap.dayId, 'pre_shoot');
});

test('buildDailyCallSheet aggregates schedule, meals, matrix, and continuity cleanly', () => {
  const sheet = buildDailyCallSheet(
    'sabado',
    SAMPLE_SCHEDULE_DAYS,
    SAMPLE_CALL_MATRIX,
    CONTINUITY_SCENE_ROWS,
    KITCHEN_MEAL_GRID
  );
  assert.equal(sheet.dayId, 'sabado');
  assert.equal(sheet.meals.length, 4);
  assert.equal(sheet.continuityItems.length, 20);
  assert.ok(sheet.presencial.includes('2 Policiais'));
  assert.ok(sheet.whatsappText.includes('*ORDEM DO DIA — FORA DE QUADRO (SENTIDO SET)*'));
  assert.ok(sheet.whatsappText.includes('*ALERTAS DE CONTINUIDADE & ARTE (20 itens):*'));
});

test('teleprompter flattens script episodes and detects actor cues & pause length', () => {
  const steps = flattenEpisodesForRehearsal([FULL_SCRIPT_EPISODES[0]]);
  assert.ok(steps.length > 5);
  const luaStep = steps.find((s) => s.type === 'dialogue' && s.character === 'LUA');
  assert.ok(luaStep);
  assert.equal(isActorCue(luaStep!, 'LUA'), true);
  assert.equal(isActorCue(luaStep!, 'MARCELO'), false);
  assert.ok(getSpeakableLine(luaStep!).startsWith('LUA. '));

  const pauseMs = computeRehearsalPauseMs('Uma fala curta', 3);
  assert.ok(pauseMs >= 3000);
});

test('interactive dossier tallies suspect votes and unlocks clues by episode limit', () => {
  const { totalVotes, results } = tallySuspectVotes(
    [{ suspectId: 'marcelo' }, { suspectId: 'marcelo' }, { suspectId: 'caio' }, { suspectId: 'invalid' }],
    DOSSIER_SUSPECTS
  );
  assert.equal(totalVotes, 3);
  assert.equal(results[0].id, 'marcelo');
  assert.equal(results[0].votes, 2);
  assert.equal(results[0].percentage, 67);
  assert.equal(results[1].id, 'caio');
  assert.equal(results[1].percentage, 33);

  const ep5 = filterCluesByUnlockedEpisode(DOSSIER_CLUES, 5);
  assert.equal(ep5.unlocked.length, 4);
  assert.equal(ep5.locked.length, 4);

  const ep20 = filterCluesByUnlockedEpisode(DOSSIER_CLUES, 20);
  assert.equal(ep20.unlocked.length, DOSSIER_CLUES.length);
  assert.equal(ep20.locked.length, 0);
});
