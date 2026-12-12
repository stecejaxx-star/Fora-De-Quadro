import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_CHUNK_CHAR_SIZE,
  MAX_AUDIO_CHUNKS,
  extractAudioSourceInfo,
  filterSoundtrackTracks,
  formatTrackSeconds,
  getCategoryLabel,
  normalizeTrackCategory,
  reassembleAudioChunks,
  sanitizeAudioUrl,
  splitAudioDataUrlIntoChunks,
  type UnifiedSoundtrackTrack,
} from './soundtrackLogic';

test('sanitizeAudioUrl accepts valid audio data URLs, local assets, chunked tokens, and https URLs', () => {
  assert.equal(sanitizeAudioUrl('/assets/audio/test.mp3'), '/assets/audio/test.mp3');
  assert.equal(sanitizeAudioUrl('chunked://firestore'), 'chunked://firestore');
  assert.equal(sanitizeAudioUrl('data:audio/mpeg;base64,SUQz'), 'data:audio/mpeg;base64,SUQz');
  assert.equal(sanitizeAudioUrl('https://cdn.example.com/track.mp3'), 'https://cdn.example.com/track.mp3');

  assert.equal(sanitizeAudioUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeAudioUrl('data:text/html,<script>'), null);
  assert.equal(sanitizeAudioUrl('data:image/png;base64,AAA'), null);
  assert.equal(sanitizeAudioUrl('invalid-url'), null);
});

test('extractAudioSourceInfo converts Google Drive, YouTube, Spotify, SoundCloud, and direct URLs', () => {
  assert.deepEqual(extractAudioSourceInfo('https://drive.google.com/file/d/audio123_XYZ/view'), {
    kind: 'drive',
    playUrl: 'https://drive.google.com/file/d/audio123_XYZ/preview',
    isEmbed: true,
  });

  assert.deepEqual(extractAudioSourceInfo('https://youtu.be/dQw4w9WgXcQ'), {
    kind: 'youtube',
    playUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    isEmbed: true,
  });

  assert.deepEqual(extractAudioSourceInfo('https://open.spotify.com/intl-pt/track/4uLU6hMCjMI75M1A2tKUQC'), {
    kind: 'spotify',
    playUrl: 'https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC',
    isEmbed: true,
  });

  const sc = extractAudioSourceInfo('https://soundcloud.com/sentidoset/tema-lua');
  assert.equal(sc.kind, 'soundcloud');
  assert.equal(sc.isEmbed, true);
  assert.ok(sc.playUrl.startsWith('https://w.soundcloud.com/player/?url='));

  assert.deepEqual(extractAudioSourceInfo('https://example.com/song.mp3'), {
    kind: 'direct',
    playUrl: 'https://example.com/song.mp3',
    isEmbed: false,
  });
});

test('splitAudioDataUrlIntoChunks splits and reassembles cleanly while enforcing chunk limits', () => {
  const sample = 'data:audio/mpeg;base64,' + 'A'.repeat(1000);
  const chunks = splitAudioDataUrlIntoChunks(sample, 300);
  assert.equal(chunks.length, 4);
  assert.equal(reassembleAudioChunks(chunks), sample);

  const oversized = 'A'.repeat(AUDIO_CHUNK_CHAR_SIZE * MAX_AUDIO_CHUNKS + 10);
  assert.throws(() => splitAudioDataUrlIntoChunks(oversized));
});

test('filterSoundtrackTracks, category helpers, and time formatting work accurately', () => {
  const tracks: UnifiedSoundtrackTrack[] = [
    {
      id: '1',
      title: 'O Olho do Outro Lado',
      artist: 'SENTIDO SET',
      category: 'tema',
      categoryLabel: getCategoryLabel('tema'),
      episodeTag: 'Ep 01 · Abertura',
      durationHint: '02:50',
      audioUrl: '/assets/audio/a.mp3',
      storageMode: 'official',
      visibility: 'public',
      isOfficial: true,
    },
    {
      id: '2',
      title: 'Tensão no Corredor',
      artist: 'Kayoo',
      category: 'suspense',
      categoryLabel: getCategoryLabel('suspense'),
      episodeTag: 'Ep 11 · Marcelo',
      durationHint: '01:45',
      audioUrl: 'chunked://firestore',
      storageMode: 'chunked',
      chunkCount: 3,
      visibility: 'team',
      isOfficial: false,
    },
  ];

  assert.equal(filterSoundtrackTracks(tracks, 'ALL', '').length, 2);
  assert.equal(filterSoundtrackTracks(tracks, 'OFFICIAL', '').length, 1);
  assert.equal(filterSoundtrackTracks(tracks, 'suspense', '').length, 1);
  assert.equal(filterSoundtrackTracks(tracks, 'ALL', 'marcelo')[0].id, '2');

  assert.equal(normalizeTrackCategory('unknown'), 'referencia');
  assert.equal(formatTrackSeconds(170), '02:50');
  assert.equal(formatTrackSeconds(-5), '00:00');
});
