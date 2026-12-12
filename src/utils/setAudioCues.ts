export type SetSfxCueId =
  | 'intercom'
  | 'observer_ping'
  | 'private_call'
  | 'slate_beep'
  | 'siren_distant';

export interface SetSfxCueOption {
  id: SetSfxCueId;
  label: string;
  episode: string;
}

export const SET_SFX_CUES: readonly SetSfxCueOption[] = [
  { id: 'intercom', label: 'Interfone', episode: 'Ep 01' },
  { id: 'observer_ping', label: 'Notificação @Obs', episode: 'Deixa Live' },
  { id: 'private_call', label: 'Chamada Privada', episode: 'Ep 03' },
  { id: 'slate_beep', label: 'Bip Claquete', episode: 'Sync Set' },
  { id: 'siren_distant', label: 'Sirene Polícia', episode: 'Ep 20' },
];

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function playSetSfxCue(cueId: SetSfxCueId): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  const now = ctx.currentTime;

  if (cueId === 'slate_beep') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.32, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
    return true;
  }

  if (cueId === 'intercom') {
    [0, 0.35].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, now + offset);
      osc.frequency.setValueAtTime(520, now + offset + 0.12);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.18, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.28);
    });
    return true;
  }

  if (cueId === 'observer_ping') {
    const freqs = [1180, 880];
    freqs.forEach((freq, idx) => {
      const t = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.24, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
    return true;
  }

  if (cueId === 'private_call') {
    [0, 0.45, 0.9].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now + offset);
      osc.frequency.setValueAtTime(784, now + offset + 0.15);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.2, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.34);
    });
    return true;
  }

  if (cueId === 'siren_distant') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.linearRampToValueAtTime(920, now + 0.85);
    osc.frequency.linearRampToValueAtTime(520, now + 1.7);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.75);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.8);
    return true;
  }

  return false;
}
