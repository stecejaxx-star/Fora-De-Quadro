import test from 'node:test';
import assert from 'node:assert/strict';
import { FULL_SCRIPT_EPISODES, SCRIPT_CHARACTER_FILTERS } from '../fullScriptData';
import { KITCHEN_MEAL_GRID, KITCHEN_SHOPPING_CATEGORIES, KITCHEN_RECIPES, KITCHEN_ROUTINES } from '../kitchenData';
import { OFFICIAL_SET_PDFS } from '../officialDocsData';
import {
  sanitizeMediaOrDocUrl,
  extractVideoEmbedInfo,
  searchAndFilterEpisodes,
  countCharacterCuesInEpisodes,
  computeKitchenProgress,
  formatBytesCompact,
} from './tabLogic';

test('FULL_SCRIPT_EPISODES contains all 20 episodes in order with scenes and dialogues', () => {
  assert.equal(FULL_SCRIPT_EPISODES.length, 20);
  FULL_SCRIPT_EPISODES.forEach((ep, idx) => {
    assert.equal(ep.number, idx + 1);
    assert.ok(ep.scenes.length >= 1, `EP ${ep.number} should have at least 1 scene`);
  });
  assert.ok(SCRIPT_CHARACTER_FILTERS.includes('LUA'));
  assert.ok(SCRIPT_CHARACTER_FILTERS.includes('MARCELO'));
});

test('Kitchen dataset contains 12 meals, 7 shopping corridors, 8 recipes, and 5 routines', () => {
  assert.equal(KITCHEN_MEAL_GRID.length, 12);
  assert.equal(KITCHEN_SHOPPING_CATEGORIES.length, 7);
  const totalShoppingItems = KITCHEN_SHOPPING_CATEGORIES.reduce((acc, c) => acc + c.items.length, 0);
  assert.equal(totalShoppingItems, 39);
  assert.equal(KITCHEN_RECIPES.length, 8);
  assert.equal(KITCHEN_ROUTINES.length, 5);
});

test('Official PDFs catalog includes all 9 production documents on safe /assets paths', () => {
  assert.equal(OFFICIAL_SET_PDFS.length, 9);
  for (const doc of OFFICIAL_SET_PDFS) {
    assert.ok(doc.url.startsWith('/assets/aistudio/'));
    assert.equal(sanitizeMediaOrDocUrl(doc.url), doc.url);
  }
});

test('sanitizeMediaOrDocUrl blocks dangerous URI schemes and allows safe data/https URLs', () => {
  assert.equal(sanitizeMediaOrDocUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeMediaOrDocUrl('vbscript:msgbox(1)'), null);
  assert.equal(sanitizeMediaOrDocUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeMediaOrDocUrl('not-a-valid-url'), null);

  assert.equal(sanitizeMediaOrDocUrl('https://example.com/foto.jpg'), 'https://example.com/foto.jpg');
  assert.equal(sanitizeMediaOrDocUrl('data:image/jpeg;base64,/9j/4AAQ'), 'data:image/jpeg;base64,/9j/4AAQ');
  assert.equal(
    sanitizeMediaOrDocUrl('data:application/pdf;base64,JVBERi0xLjQ='),
    'data:application/pdf;base64,JVBERi0xLjQ='
  );
});

test('extractVideoEmbedInfo converts YouTube, Vimeo, Google Drive, and direct MP4 URLs', () => {
  assert.deepEqual(extractVideoEmbedInfo('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
    kind: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
  });
  assert.deepEqual(extractVideoEmbedInfo('https://youtu.be/dQw4w9WgXcQ'), {
    kind: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
  });
  assert.deepEqual(extractVideoEmbedInfo('https://vimeo.com/123456789'), {
    kind: 'vimeo',
    embedUrl: 'https://player.vimeo.com/video/123456789',
  });
  assert.deepEqual(extractVideoEmbedInfo('https://drive.google.com/file/d/abc123XYZ_99/view'), {
    kind: 'drive',
    embedUrl: 'https://drive.google.com/file/d/abc123XYZ_99/preview',
  });
  assert.deepEqual(extractVideoEmbedInfo('https://cdn.example.com/bastidores.mp4'), {
    kind: 'direct',
    embedUrl: 'https://cdn.example.com/bastidores.mp4',
  });
});

test('searchAndFilterEpisodes and countCharacterCuesInEpisodes filter and count accurately', () => {
  const onlyEp20 = searchAndFilterEpisodes(FULL_SCRIPT_EPISODES, 20, '');
  assert.equal(onlyEp20.length, 1);
  assert.equal(onlyEp20[0].scenes.length, 4);

  const searchMatches = searchAndFilterEpisodes(FULL_SCRIPT_EPISODES, 'ALL', 'caneca lascada');
  assert.ok(searchMatches.some((ep) => ep.number === 1));

  const marceloCuesEp11 = countCharacterCuesInEpisodes(
    FULL_SCRIPT_EPISODES.filter((e) => e.number === 11),
    'MARCELO'
  );
  assert.ok(marceloCuesEp11 >= 3);
});

test('computeKitchenProgress and formatBytesCompact compute percentages and sizes', () => {
  const firstTwoIds = KITCHEN_SHOPPING_CATEGORIES[0].items.slice(0, 2).map((i) => i.id);
  const res = computeKitchenProgress(
    { [firstTwoIds[0]]: true, [firstTwoIds[1]]: true },
    { [KITCHEN_MEAL_GRID[0].id]: true },
    KITCHEN_SHOPPING_CATEGORIES,
    KITCHEN_MEAL_GRID
  );
  assert.equal(res.shoppingDone, 2);
  assert.equal(res.shoppingTotal, 39);
  assert.equal(res.shoppingPercent, 5);
  assert.equal(res.mealsDone, 1);
  assert.equal(res.mealsTotal, 12);

  assert.equal(formatBytesCompact(0), 'Link externo');
  assert.equal(formatBytesCompact(512), '512 B');
  assert.equal(formatBytesCompact(2048), '2 KB');
});
