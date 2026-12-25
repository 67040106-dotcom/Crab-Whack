let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationMs: number,
  type: OscillatorType,
  gainPeak: number,
  delayMs = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime + delayMs / 1000;
  const end = start + durationMs / 1000;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), end);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

export function unlockAudio(): void {
  getCtx();
}

export function playCrabHitSound(enabled: boolean, isGolden: boolean): void {
  if (!enabled) return;
  if (isGolden) {
    playTone(523.25, 783.99, 110, 'triangle', 0.08, 0);
    playTone(783.99, 1046.5, 160, 'triangle', 0.08, 70);
    playTone(1046.5, 1318.5, 220, 'sine', 0.07, 140);
  } else {
    // Cheerful bouncy pop
    playTone(320, 640, 95, 'triangle', 0.085, 0);
    playTone(680, 920, 90, 'sine', 0.055, 55);
  }
}

export function playSandMissSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(165, 95, 85, 'sine', 0.04, 0);
}

export function playCountdownTickSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(760, 680, 55, 'triangle', 0.04, 0);
}

export function playStartSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 554.37, 100, 'triangle', 0.06, 0);
  playTone(554.37, 659.25, 130, 'triangle', 0.06, 90);
  playTone(659.25, 880, 180, 'triangle', 0.07, 180);
}

export function playGameOverSound(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    playTone(n, n * 1.02, i === notes.length - 1 ? 360 : 140, 'triangle', 0.07, i * 110);
  });
}
