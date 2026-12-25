const BEST_SCORE_KEY = 'crab_whack_best_score_v1';
const BEST_HITS_KEY = 'crab_whack_best_hits_v1';
const SOUND_PREF_KEY = 'crab_whack_sound_enabled_v1';

export function loadBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // Ignore storage errors
  }
}

export function loadBestHits(): number {
  try {
    const raw = window.localStorage.getItem(BEST_HITS_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
  } catch {
    return 0;
  }
}

export function saveBestHits(hits: number): void {
  try {
    window.localStorage.setItem(BEST_HITS_KEY, String(Math.max(0, Math.floor(hits))));
  } catch {
    // Ignore storage errors
  }
}

export function loadSoundPref(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundPref(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}
