import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Trophy, Volume2, VolumeX, Home, Play, Timer, Target } from 'lucide-react';
import { BeachScene } from './components/BeachScene';
import { CrabSprite } from './components/CrabSprite';
import {
  playCountdownTickSound,
  playCrabHitSound,
  playGameOverSound,
  playSandMissSound,
  playStartSound,
  unlockAudio,
} from './lib/audio';
import {
  loadBestHits,
  loadBestScore,
  loadSoundPref,
  saveBestHits,
  saveBestScore,
  saveSoundPref,
} from './lib/storage';

type GamePhase = 'TITLE' | 'PLAYING' | 'GAME_OVER';
type CrabVariant = 'coral' | 'gold';

interface ActiveCrab {
  holeIndex: number;
  variant: CrabVariant;
  token: number;
  hit: boolean;
}

interface FloatingFeedback {
  id: number;
  holeIndex: number;
  text: string;
  kind: 'coral' | 'gold' | 'miss';
}

const TOTAL_HOLES = 9;
const GAME_DURATION_SEC = 30;
const GOLD_CHANCE = 0.16;

function pickNextHole(previousHole: number): number {
  const candidates: number[] = [];
  for (let i = 0; i < TOTAL_HOLES; i++) {
    if (i !== previousHole) candidates.push(i);
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function getCrabStayDurationMs(secondsLeft: number): number {
  // Smoothly gets faster as time runs down
  if (secondsLeft > 20) return 1280;
  if (secondsLeft > 10) return 1020;
  return 780;
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundPref());
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());
  const [bestHits, setBestHits] = useState<number>(() => loadBestHits());

  // Live session state
  const [score, setScore] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [taps, setTaps] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [timeLeftMs, setTimeLeftMs] = useState<number>(GAME_DURATION_SEC * 1000);
  const [activeCrab, setActiveCrab] = useState<ActiveCrab | null>(null);
  const [floats, setFloats] = useState<FloatingFeedback[]>([]);
  const [scoreBump, setScoreBump] = useState<boolean>(false);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);

  // Refs to prevent stale closures in timers
  const phaseRef = useRef<GamePhase>('TITLE');
  const soundRef = useRef<boolean>(soundEnabled);
  const scoreRef = useRef<number>(0);
  const hitsRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const maxComboRef = useRef<number>(0);
  const activeCrabRef = useRef<ActiveCrab | null>(null);
  const lastHoleRef = useRef<number>(-1);
  const tokenCounterRef = useRef<number>(0);
  const floatIdRef = useRef<number>(0);
  const endTimeRef = useRef<number>(0);
  const lastTickSecRef = useRef<number>(GAME_DURATION_SEC);

  const timerIntervalRef = useRef<number | null>(null);
  const hopTimeoutRef = useRef<number | null>(null);
  const respawnTimeoutRef = useRef<number | null>(null);
  const bumpTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const clearAllTimers = useCallback(() => {
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (hopTimeoutRef.current !== null) {
      window.clearTimeout(hopTimeoutRef.current);
      hopTimeoutRef.current = null;
    }
    if (respawnTimeoutRef.current !== null) {
      window.clearTimeout(respawnTimeoutRef.current);
      respawnTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (bumpTimeoutRef.current !== null) {
        window.clearTimeout(bumpTimeoutRef.current);
      }
    };
  }, [clearAllTimers]);

  const pushFloat = useCallback(
    (holeIndex: number, text: string, kind: 'coral' | 'gold' | 'miss') => {
      const id = ++floatIdRef.current;
      setFloats((prev) => [...prev, { id, holeIndex, text, kind }]);
      window.setTimeout(() => {
        setFloats((prev) => prev.filter((item) => item.id !== id));
      }, 600);
    },
    []
  );

  const spawnNextCrab = useCallback(() => {
    if (phaseRef.current !== 'PLAYING') return;

    if (hopTimeoutRef.current !== null) {
      window.clearTimeout(hopTimeoutRef.current);
      hopTimeoutRef.current = null;
    }

    const nextHole = pickNextHole(lastHoleRef.current);
    lastHoleRef.current = nextHole;

    const variant: CrabVariant = Math.random() < GOLD_CHANCE ? 'gold' : 'coral';
    const token = ++tokenCounterRef.current;

    const crab: ActiveCrab = { holeIndex: nextHole, variant, token, hit: false };
    activeCrabRef.current = crab;
    setActiveCrab(crab);

    const remainingSec = Math.max(0, (endTimeRef.current - Date.now()) / 1000);
    const stayMs = getCrabStayDurationMs(remainingSec);

    hopTimeoutRef.current = window.setTimeout(() => {
      if (phaseRef.current !== 'PLAYING') return;
      if (activeCrabRef.current?.token !== token) return;

      // Crab ducked away unhit -> reset combo & pop at another hole
      comboRef.current = 0;
      setCombo(0);
      activeCrabRef.current = null;
      setActiveCrab(null);

      respawnTimeoutRef.current = window.setTimeout(() => {
        spawnNextCrab();
      }, 150);
    }, stayMs);
  }, []);

  const finishGame = useCallback(() => {
    clearAllTimers();
    phaseRef.current = 'GAME_OVER';
    activeCrabRef.current = null;
    setActiveCrab(null);
    setTimeLeftMs(0);

    const finalScore = scoreRef.current;
    const finalHits = hitsRef.current;

    const prevBestScore = loadBestScore();
    const prevBestHits = loadBestHits();

    if (finalScore > prevBestScore) {
      saveBestScore(finalScore);
      setBestScore(finalScore);
      setIsNewRecord(true);
    } else {
      setIsNewRecord(false);
    }

    if (finalHits > prevBestHits) {
      saveBestHits(finalHits);
      setBestHits(finalHits);
    }

    setPhase('GAME_OVER');
    playGameOverSound(soundRef.current);
  }, [clearAllTimers]);

  const startGame = useCallback(() => {
    unlockAudio();
    clearAllTimers();

    scoreRef.current = 0;
    hitsRef.current = 0;
    comboRef.current = 0;
    maxComboRef.current = 0;
    lastHoleRef.current = -1;
    lastTickSecRef.current = GAME_DURATION_SEC;

    setScore(0);
    setHits(0);
    setTaps(0);
    setCombo(0);
    setMaxCombo(0);
    setFloats([]);
    setIsNewRecord(false);
    setTimeLeftMs(GAME_DURATION_SEC * 1000);
    activeCrabRef.current = null;
    setActiveCrab(null);

    const now = Date.now();
    endTimeRef.current = now + GAME_DURATION_SEC * 1000;
    phaseRef.current = 'PLAYING';
    setPhase('PLAYING');

    playStartSound(soundRef.current);

    // Spawn first crab almost immediately
    respawnTimeoutRef.current = window.setTimeout(() => {
      spawnNextCrab();
    }, 220);

    // Smooth drift-free countdown loop
    timerIntervalRef.current = window.setInterval(() => {
      const remaining = Math.max(0, endTimeRef.current - Date.now());
      setTimeLeftMs(remaining);

      const wholeSec = Math.ceil(remaining / 1000);
      if (wholeSec <= 5 && wholeSec >= 1 && wholeSec < lastTickSecRef.current) {
        lastTickSecRef.current = wholeSec;
        playCountdownTickSound(soundRef.current);
      }

      if (remaining <= 0) {
        finishGame();
      }
    }, 80);
  }, [clearAllTimers, finishGame, spawnNextCrab]);

  const returnToTitle = useCallback(() => {
    clearAllTimers();
    phaseRef.current = 'TITLE';
    activeCrabRef.current = null;
    setActiveCrab(null);
    setFloats([]);
    setPhase('TITLE');
  }, [clearAllTimers]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundPref(next);
      if (next) unlockAudio();
      return next;
    });
  };

  const handleHoleHit = useCallback(
    (holeIndex: number) => {
      if (phaseRef.current !== 'PLAYING') return;
      unlockAudio();

      setTaps((t) => t + 1);
      const current = activeCrabRef.current;

      if (current && current.holeIndex === holeIndex && !current.hit) {
        const isGold = current.variant === 'gold';
        const pointsEarned = isGold ? 3 : 1;

        // Mark bonked immediately so double taps don't double-score
        const bonkedCrab: ActiveCrab = { ...current, hit: true };
        activeCrabRef.current = bonkedCrab;
        setActiveCrab(bonkedCrab);

        if (hopTimeoutRef.current !== null) {
          window.clearTimeout(hopTimeoutRef.current);
          hopTimeoutRef.current = null;
        }

        const nextScore = scoreRef.current + pointsEarned;
        const nextHits = hitsRef.current + 1;
        const nextCombo = comboRef.current + 1;

        scoreRef.current = nextScore;
        hitsRef.current = nextHits;
        comboRef.current = nextCombo;
        if (nextCombo > maxComboRef.current) {
          maxComboRef.current = nextCombo;
          setMaxCombo(nextCombo);
        }

        setScore(nextScore);
        setHits(nextHits);
        setCombo(nextCombo);

        setScoreBump(false);
        if (bumpTimeoutRef.current !== null) window.clearTimeout(bumpTimeoutRef.current);
        window.requestAnimationFrame(() => {
          setScoreBump(true);
          bumpTimeoutRef.current = window.setTimeout(() => setScoreBump(false), 230);
        });

        pushFloat(holeIndex, isGold ? `+${pointsEarned} ทอง!` : `+${pointsEarned}`, isGold ? 'gold' : 'coral');
        playCrabHitSound(soundRef.current, isGold);

        // Quick funny bonk pause, then move to a different hole immediately
        const hitToken = current.token;
        respawnTimeoutRef.current = window.setTimeout(() => {
          if (phaseRef.current !== 'PLAYING') return;
          if (activeCrabRef.current?.token === hitToken) {
            spawnNextCrab();
          }
        }, 150);
      } else {
        // Missed tap on empty hole
        comboRef.current = 0;
        setCombo(0);
        pushFloat(holeIndex, 'ฟิ้ว', 'miss');
        playSandMissSound(soundRef.current);
      }
    },
    [pushFloat, spawnNextCrab]
  );

  const timeSecondsDisplay = Math.ceil(timeLeftMs / 1000);
  const progressPct = Math.max(0, Math.min(100, (timeLeftMs / (GAME_DURATION_SEC * 1000)) * 100));
  const isUrgent = phase === 'PLAYING' && timeSecondsDisplay <= 5;
  const accuracy = taps > 0 ? Math.round((hits / taps) * 100) : 0;

  return (
    <BeachScene>
      {/* Top Floating Control Row (clean, minimal, touch-safe) */}
      <div className="mb-3 flex w-full max-w-[540px] items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {phase !== 'TITLE' ? (
            <button
              type="button"
              onClick={returnToTitle}
              aria-label="กลับหน้าแรก"
              className="tap-safe inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-white/80 bg-white/85 px-4 text-sm font-semibold text-[var(--color-ink-navy)] shadow-sm backdrop-blur-sm transition-transform hover:bg-white active:scale-95"
            >
              <Home className="h-4 w-4 text-[var(--color-ocean-mid)]" />
              <span>หน้าแรก</span>
            </button>
          ) : (
            <span className="font-display text-lg font-bold text-[#0c4a6e] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)] sm:text-xl">
              ตีปูชายหาด
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
          className="tap-safe inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/80 bg-white/85 text-[var(--color-ink-navy)] shadow-sm backdrop-blur-sm transition-transform hover:bg-white active:scale-95"
        >
          {soundEnabled ? (
            <Volume2 className="h-5 w-5 text-[var(--color-ocean-mid)]" />
          ) : (
            <VolumeX className="h-5 w-5 text-slate-400" />
          )}
        </button>
      </div>

      {/* ========================= START SCREEN ========================= */}
      {phase === 'TITLE' && (
        <main className="animate-pop-in w-full max-w-[480px] rounded-[2rem] border-4 border-white bg-[#fffdf7]/95 p-6 text-center shadow-[0_16px_40px_rgba(15,41,66,0.16)] sm:p-9">
          <div className="mx-auto mb-2 flex h-32 w-40 items-center justify-center sm:h-36 sm:w-44">
            <CrabSprite variant="coral" waving className="animate-crab-bob h-full w-full drop-shadow-[0_8px_12px_rgba(214,40,71,0.22)]" />
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[#0f2942] sm:text-5xl">
            ตีปูชายหาด
          </h1>
          <p className="mt-2 text-base font-medium text-[#3b5978]">
            แตะปูที่โผล่จากหลุมทรายให้ไวที่สุดใน 30 วินาที
          </p>

          {/* Clean Rule Strip */}
          <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-[#fef3c7]/75 p-3.5 text-center">
            <div className="flex flex-col items-center gap-1">
              <div className="h-9 w-11">
                <CrabSprite variant="coral" waving={false} className="h-full w-full" />
              </div>
              <span className="text-xs font-semibold text-[#be123c]">ปูแดง +1</span>
            </div>
            <div className="flex flex-col items-center gap-1 border-x border-[#f59e0b]/25">
              <div className="h-9 w-11">
                <CrabSprite variant="gold" waving={false} className="h-full w-full" />
              </div>
              <span className="text-xs font-semibold text-[#b45309]">ปูทอง +3</span>
            </div>
            <div className="flex flex-col items-center justify-center gap-1">
              <Timer className="h-7 w-7 text-[#0284c7]" />
              <span className="text-xs font-semibold text-[#0c4a6e]">30 วินาที</span>
            </div>
          </div>

          {bestScore > 0 && (
            <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#92400e]">
              <Trophy className="h-4 w-4 text-[#f59e0b]" />
              <span>
                สถิติสูงสุด: <span className="font-num text-base">{bestScore}</span> คะแนน
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={startGame}
            className="tap-safe mt-6 inline-flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl border-b-4 border-[#be123c] bg-gradient-to-b from-[#fb7185] to-[#f43f5e] px-8 py-4 font-display text-2xl font-bold text-white shadow-[0_10px_24px_rgba(244,63,94,0.35)] transition-transform hover:brightness-105 active:translate-y-1 active:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#be123c]"
          >
            <Play className="h-6 w-6 fill-current" />
            <span>เริ่มเล่น</span>
          </button>

          <p className="mt-4 text-xs text-[#64748b]">
            รองรับทั้งแตะบนมือถือและคลิกบนคอมพิวเตอร์ · เล่นได้ทันทีในเบราว์เซอร์
          </p>
        </main>
      )}

      {/* ========================= ACTIVE PLAY SCREEN ========================= */}
      {phase === 'PLAYING' && (
        <main className="animate-pop-in w-full max-w-[540px] space-y-3.5">
          {/* Bright High-Contrast HUD Bar */}
          <div className="rounded-3xl border-3 border-white bg-white/92 p-3.5 shadow-[0_10px_28px_rgba(15,41,66,0.12)] backdrop-blur-sm sm:p-4">
            <div className="grid grid-cols-3 items-center gap-2 text-center">
              <div>
                <p className="text-xs font-medium text-[#3b5978]">คะแนน</p>
                <p
                  className={`font-num text-3xl font-bold leading-tight text-[#e11d48] sm:text-4xl ${
                    scoreBump ? 'animate-hud-bump' : ''
                  }`}
                >
                  {score}
                </p>
              </div>
              <div className="border-x border-[#e2e8f0]">
                <p className="text-xs font-medium text-[#3b5978]">ตีโดน</p>
                <p className="font-num text-3xl font-bold leading-tight text-[#0f2942] sm:text-4xl">
                  {hits}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#3b5978]">เวลาเหลือ</p>
                <p
                  className={`font-num text-3xl font-bold leading-tight sm:text-4xl ${
                    isUrgent ? 'text-[#dc2626]' : 'text-[#0284c7]'
                  }`}
                >
                  {timeSecondsDisplay}
                  <span className="ml-0.5 text-sm font-semibold">วิ</span>
                </p>
              </div>
            </div>

            {/* Smooth Countdown Bar */}
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#e0f2fe]">
              <div
                className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
                  isUrgent
                    ? 'bg-gradient-to-r from-[#ef4444] to-[#f97316]'
                    : 'bg-gradient-to-r from-[#0ea5e9] to-[#14b8a6]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {combo >= 3 && (
              <div className="mt-2 text-center text-xs font-bold text-[#b45309]" role="status">
                คอมโบต่อเนื่อง x{combo}! เก่งมาก!
              </div>
            )}
          </div>

          {/* 3×3 Sandy Beach Hole Grid */}
          <section
            aria-label="สนามตีปู 9 หลุม"
            className="grid grid-cols-3 gap-2.5 rounded-[2rem] border-4 border-[#fffbeb]/90 bg-gradient-to-b from-[#fce096] via-[#f8cb6e] to-[#f0b44c] p-3.5 shadow-[0_14px_34px_rgba(124,77,31,0.22),inset_0_3px_0_rgba(255,255,255,0.65)] sm:gap-4 sm:p-5"
          >
            {Array.from({ length: TOTAL_HOLES }).map((_, idx) => {
              const isCrabHere = activeCrab?.holeIndex === idx;
              const crabVariant = isCrabHere ? activeCrab.variant : 'coral';
              const isHit = isCrabHere && activeCrab.hit;
              const holeFloats = floats.filter((f) => f.holeIndex === idx);

              return (
                <button
                  key={idx}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleHoleHit(idx);
                  }}
                  onClick={(e) => {
                    // Keyboard activation fallback (mouse/touch already handled in onPointerDown)
                    if (e.detail === 0) {
                      handleHoleHit(idx);
                    }
                  }}
                  aria-label={isCrabHere ? (crabVariant === 'gold' ? 'ตีปูทองคำ!' : 'ตีปู!') : `หลุมทรายที่ ${idx + 1}`}
                  className="tap-safe group relative flex aspect-[1/0.96] w-full cursor-pointer flex-col items-center justify-end overflow-visible rounded-2xl bg-[#fde68a]/40 p-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                >
                  {/* Floating Score / Miss Pop */}
                  {holeFloats.map((fl) => (
                    <span
                      key={fl.id}
                      className={`animate-score-float pointer-events-none absolute top-1 left-1/2 z-30 whitespace-nowrap font-display text-xl font-bold drop-shadow-[0_2px_0_rgba(255,255,255,0.9)] sm:text-2xl ${
                        fl.kind === 'gold'
                          ? 'text-[#b45309]'
                          : fl.kind === 'coral'
                            ? 'text-[#e11d48]'
                            : 'text-sm font-semibold text-[#7c4d1f]/80 sm:text-base'
                      }`}
                    >
                      {fl.text}
                    </span>
                  ))}

                  {/* Sand Burst Ring on Hit/Miss */}
                  {holeFloats.length > 0 && (
                    <span
                      key={`burst-${holeFloats[holeFloats.length - 1].id}`}
                      aria-hidden="true"
                      className={`animate-sand-burst pointer-events-none absolute top-[62%] left-1/2 z-20 h-16 w-16 rounded-full border-4 sm:h-20 sm:w-20 ${
                        holeFloats[holeFloats.length - 1].kind === 'gold'
                          ? 'border-[#fde047]'
                          : holeFloats[holeFloats.length - 1].kind === 'coral'
                            ? 'border-[#fff1f2]'
                            : 'border-[#fef3c7]'
                      }`}
                    />
                  )}

                  {/* Recessed Sand Pit Mask */}
                  <div className="relative h-full w-full overflow-hidden rounded-b-[45%]">
                    {/* Dark Oval Sand Hole Pit */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-[7%] bottom-[5%] h-[42%] rounded-[50%] bg-gradient-to-b from-[#452408] via-[#6b3d14] to-[#8c5523] shadow-[inset_0_8px_14px_rgba(0,0,0,0.5)]"
                    />

                    {/* Crab Rising From Hole */}
                    <div
                      className={`pointer-events-none absolute inset-x-[4%] bottom-[8%] z-10 flex h-[86%] items-end justify-center transition-transform duration-150 ease-out ${
                        isCrabHere
                          ? isHit
                            ? 'translate-y-[8%] scale-95'
                            : 'translate-y-[2%] scale-100'
                          : 'translate-y-[112%] scale-90'
                      }`}
                    >
                      {isCrabHere && (
                        <CrabSprite
                          variant={crabVariant}
                          hit={isHit}
                          waving={!isHit}
                          className="h-full w-full drop-shadow-[0_6px_6px_rgba(69,36,8,0.35)]"
                        />
                      )}
                    </div>
                  </div>

                  {/* Soft Sand Mound Front Lip */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[3%] bottom-0 z-20 h-[19%] rounded-t-[55%] rounded-b-[40%] border-t-2 border-[#fef08a]/80 bg-gradient-to-b from-[#f4bd5a] to-[#d99b38]"
                  />
                </button>
              );
            })}
          </section>

          <p className="text-center text-xs font-medium text-[#0c4a6e]/80">
            แตะที่ตัวปูให้ไวที่สุด! ปูทองคำหายากได้ +3 คะแนน
          </p>
        </main>
      )}

      {/* ========================= GAME OVER SUMMARY SCREEN ========================= */}
      {phase === 'GAME_OVER' && (
        <main className="animate-pop-in w-full max-w-[480px] rounded-[2rem] border-4 border-white bg-[#fffdf7]/95 p-6 text-center shadow-[0_16px_40px_rgba(15,41,66,0.18)] sm:p-9">
          <div className="mx-auto mb-1 flex h-24 w-32 items-center justify-center">
            <CrabSprite
              variant={isNewRecord ? 'gold' : 'coral'}
              waving
              className="animate-crab-bob h-full w-full drop-shadow-[0_6px_10px_rgba(15,41,66,0.15)]"
            />
          </div>

          <p className="font-display text-sm font-bold text-[#0284c7]">
            {isNewRecord ? 'สุดยอด! ทำสถิติใหม่สำเร็จ!' : 'หมดเวลา 30 วินาทีแล้ว!'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#0f2942] sm:text-4xl">
            สรุปผลคะแนน
          </h1>

          {/* Big Final Score Highlight */}
          <div className="mt-5 rounded-3xl bg-gradient-to-b from-[#fef3c7] to-[#fde68a] px-6 py-5 shadow-inner">
            <p className="text-xs font-semibold text-[#92400e]">คะแนนรวมทั้งหมด</p>
            <p className="mt-1 font-num text-6xl font-bold leading-none text-[#e11d48]">
              {score}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#78350f]">
              <Trophy className="h-4 w-4 text-[#d97706]" />
              <span>
                สถิติสูงสุด: <span className="font-num">{bestScore}</span> คะแนน
              </span>
            </div>
          </div>

          {/* Key Stats Breakdown */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#f0f9ff] p-3">
              <div className="flex items-center justify-center gap-1 text-xs font-medium text-[#0369a1]">
                <Target className="h-3.5 w-3.5" />
                <span>ตีโดน</span>
              </div>
              <p className="mt-1 font-num text-2xl font-bold text-[#0f2942]">{hits}</p>
              <p className="text-[11px] text-[#64748b]">ครั้ง</p>
            </div>
            <div className="rounded-2xl bg-[#f0f9ff] p-3">
              <p className="text-xs font-medium text-[#0369a1]">ความแม่น</p>
              <p className="mt-1 font-num text-2xl font-bold text-[#0f2942]">{accuracy}%</p>
              <p className="text-[11px] text-[#64748b]">จาก {taps} แตะ</p>
            </div>
            <div className="rounded-2xl bg-[#f0f9ff] p-3">
              <p className="text-xs font-medium text-[#0369a1]">คอมโบสูงสุด</p>
              <p className="mt-1 font-num text-2xl font-bold text-[#0f2942]">{maxCombo}</p>
              <p className="text-[11px] text-[#64748b]">สูงสุด {bestHits} ตัว</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={startGame}
              className="tap-safe inline-flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl border-b-4 border-[#0369a1] bg-gradient-to-b from-[#38bdf8] to-[#0284c7] px-8 py-3.5 font-display text-xl font-bold text-white shadow-[0_10px_24px_rgba(2,132,199,0.3)] transition-transform hover:brightness-105 active:translate-y-1 active:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369a1]"
            >
              <RotateCcw className="h-5 w-5" />
              <span>เล่นอีกครั้ง</span>
            </button>
            <button
              type="button"
              onClick={returnToTitle}
              className="tap-safe inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#e2e8f0] bg-white px-6 py-2.5 text-sm font-semibold text-[#334155] transition-colors hover:bg-[#f8fafc]"
            >
              <Home className="h-4 w-4" />
              <span>กลับหน้าแรก</span>
            </button>
          </div>
        </main>
      )}
    </BeachScene>
  );
}
