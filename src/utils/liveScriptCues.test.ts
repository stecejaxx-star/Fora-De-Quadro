import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIVE_SCRIPT_CUES,
  DEFAULT_INITIAL_CHAT,
  appendLiveChatMessages,
  filterCuesByBlock,
  findCueById,
  buildPropCuePayload,
} from './liveScriptCues';

test('LIVE_SCRIPT_CUES covers all four narrative blocks and key characters', () => {
  const blocks = new Set(LIVE_SCRIPT_CUES.map((c) => c.block));
  assert.equal(blocks.has('BLOCO_1'), true);
  assert.equal(blocks.has('BLOCO_2'), true);
  assert.equal(blocks.has('BLOCO_3'), true);
  assert.equal(blocks.has('BLOCO_4'), true);

  const ids = new Set(LIVE_SCRIPT_CUES.map((c) => c.id));
  assert.equal(ids.has('ep01_caneca'), true);
  assert.equal(ids.has('ep05_sms_armario'), true);
  assert.equal(ids.has('ep11_marcelo_celular'), true);
  assert.equal(ids.has('ep20_sinal_verde'), true);
});

test('filterCuesByBlock filters cues by block cleanly', () => {
  const all = filterCuesByBlock('ALL');
  assert.equal(all.length, LIVE_SCRIPT_CUES.length);

  const b3 = filterCuesByBlock('BLOCO_3');
  assert.ok(b3.length > 0);
  assert.equal(
    b3.every((c) => c.block === 'BLOCO_3'),
    true
  );
  assert.ok(b3.some((c) => c.id === 'ep11_marcelo_celular'));
});

test('appendLiveChatMessages preserves order and caps buffer cleanly', () => {
  const initial = [...DEFAULT_INITIAL_CHAT];
  const extra = Array.from({ length: 15 }, (_, idx) => ({
    id: `msg-${idx}`,
    handle: '@user',
    text: `Mensagem ${idx}`,
    tone: 'fan' as const,
  }));
  const result = appendLiveChatMessages(initial, extra, 14);
  assert.equal(result.length, 14);
  assert.equal(result[result.length - 1]?.text, 'Mensagem 14');
});

test('buildPropCuePayload packages Marcelo Ep 11 insert and Ep 20 Sinal Verde with unique retake nonces', () => {
  const marceloCue = findCueById('ep11_marcelo_celular');
  assert.ok(marceloCue);

  const p1 = buildPropCuePayload(marceloCue, { delaySeconds: 3, nonce: 1001 });
  const p2 = buildPropCuePayload(marceloCue, { delaySeconds: 3, nonce: 1002 });
  assert.equal(p1.insertMode, 'MARCELO_PHONE');
  assert.ok(p1.marceloPopup?.includes('@OBSERVADOR_00'));
  assert.equal(p1.timer, 3);
  assert.notEqual(p1.cueNonce, p2.cueNonce);

  const svCue = findCueById('ep20_sinal_verde');
  assert.ok(svCue);
  const svPayload = buildPropCuePayload(svCue, { nonce: 2001 });
  assert.equal(svPayload.command, 'INSERT_SIGNAL');
  assert.equal(svPayload.sinalVerde, true);
  assert.equal(svPayload.viewerCount, '128.4K');
});
