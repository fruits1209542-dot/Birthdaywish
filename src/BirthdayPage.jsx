export { default } from "./BirthdayWish.jsx";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function useInterval(callback, delay) {
  const saved = useRef(callback);
  useEffect(() => {
    saved.current = callback;
  }, [callback]);
  useEffect(() => {
    if (delay == null) return;
    const id = setInterval(() => saved.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

function makeBurst(seed = Math.random()) {
  const count = 26;
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = ((i / count) * Math.PI * 2 + seed) % (Math.PI * 2);
    const r = 90 + Math.random() * 70;
    out.push({
      id: `${seed}-${i}`,
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      rot: (Math.random() - 0.5) * 180,
      delay: Math.random() * 0.08,
      s: 0.8 + Math.random() * 0.6,
      t: ["✨", "💖", "💫", "🎉", "🌸"][i % 5],
    });
  }
  return out;
}

function BirthdayPageLegacy() {
  const steps = useMemo(
    () => [
      { title: "Hey you 👋", text: "Ready for something a little different?" },
      { title: "Level 1", text: "We’ve had some seriously fun memories 😂" },
      { title: "Level 2", text: "Low-key… you’ve always mattered to me." },
      { title: "Level 3", text: "Life feels lighter with you around ✨" },
      { title: "Level 4", text: "I hope this year brings you everything good 💫" },
      { title: "Final", text: "Don’t disappear… I still need my favorite person 😄" },
    ],
    [],
  );

  const reduceMotion = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  const [musicOn, setMusicOn] = useState(true);
  const [audioReady, setAudioReady] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);

  const [showSecret, setShowSecret] = useState(false);
  const [burstSeed, setBurstSeed] = useState(null);

  const startX = useRef(0);
  const audioRef = useRef(null);
  const pressTimer = useRef(null);

  const progress = ((index + 1) / steps.length) * 100;
  const isFinal = index === steps.length - 1;
  const burst = useMemo(() => (burstSeed == null ? [] : makeBurst(burstSeed)), [burstSeed]);

  const playClick = useCallback(() => {
    try {
      const a = new Audio("/click.mp3");
      a.volume = 0.35;
      a.play().catch(() => {});
    } catch {
      // ignore
    }
  }, []);

  const next = useCallback(() => {
    playClick();
    setIndex((i) => clamp(i + 1, 0, steps.length - 1));
  }, [playClick, steps.length]);

  const prev = useCallback(() => {
    playClick();
    setIndex((i) => clamp(i - 1, 0, steps.length - 1));
  }, [playClick]);

  const toggleMusic = useCallback(() => {
    playClick();
    setMusicOn((v) => !v);
  }, [playClick]);

  // Typing effect (smooth, slightly faster, respects reduced motion)
  useEffect(() => {
    const full = steps[index].text;
    if (reduceMotion) {
      setTyped(full);
      setIsTyping(false);
      return;
    }

    setTyped("");
    setIsTyping(true);
    let i = 0;
    const id = setInterval(() => {
      i++;
      setTyped(full.slice(0, i));
      if (i >= full.length) {
        clearInterval(id);
        setIsTyping(false);
      }
    }, 20);
    return () => clearInterval(id);
  }, [index, steps, reduceMotion]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key.toLowerCase() === "m") toggleMusic();
      if (e.key === "Escape") setShowSecret(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, toggleMusic]);

  // Music control (autoplay-safe)
  const startAudio = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;
    try {
      el.volume = 0.35;
      await el.play();
      setAudioBlocked(false);
      setAudioReady(true);
    } catch {
      setAudioBlocked(true);
    }
  }, []);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (!musicOn) {
      el.pause();
      return;
    }
    startAudio();
  }, [musicOn, startAudio]);

  // Finale confetti burst (once)
  useEffect(() => {
    if (!isFinal) return;
    if (reduceMotion) return;
    setBurstSeed(Math.random());
  }, [isFinal, reduceMotion]);

  // Subtle auto-shimmer on final
  const [shine, setShine] = useState(0);
  useInterval(
    () => setShine((s) => (s + 1) % 1000),
    reduceMotion ? null : isFinal ? 35 : null,
  );

  // Swipe (mobile)
  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
  };

  // Secret unlock (long press on title)
  const onPressStart = () => {
    pressTimer.current = setTimeout(() => setShowSecret(true), 700);
  };
  const onPressEnd = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  return (
    <div className="min-h-screen bg-[#070A14] text-white flex items-center justify-center px-4 py-10">
      {/* Music */}
      <audio ref={audioRef} src="/song.mp3" loop preload="auto" />

      {/* Deep gradient backdrop + glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(1200px_700px_at_10%_0%,rgba(168,85,247,0.24),transparent_55%),radial-gradient(900px_600px_at_100%_30%,rgba(236,72,153,0.22),transparent_60%),radial-gradient(900px_650px_at_40%_110%,rgba(56,189,248,0.12),transparent_60%)]" />
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-purple-600/25 blur-3xl" />
        <div className="absolute top-1/3 -right-28 w-96 h-96 rounded-full bg-pink-500/20 blur-3xl" />
        <div className="absolute bottom-[-10%] left-1/3 w-[34rem] h-[34rem] rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:42px_42px]" />
      </div>

      {/* Floating particles (hearts + sparkles) */}
      {!reduceMotion && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {[...Array(18)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: "115%", x: Math.random() * 100 + "%", opacity: 0, scale: 0.8 }}
              animate={{ y: "-15%", opacity: [0, 0.65, 0], scale: [0.85, 1, 0.95] }}
              transition={{
                duration: 9 + Math.random() * 7,
                repeat: Infinity,
                delay: i * 0.35,
                ease: "easeOut",
              }}
              className="absolute text-pink-300/60 select-none"
            >
              {i % 3 === 0 ? "❤" : "✦"}
            </motion.div>
          ))}
        </div>
      )}

      <div className="w-full max-w-md relative">
        {/* Stories progress */}
        <div className="flex gap-2 mb-5">
          {steps.map((_, i) => (
            <div key={i} className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400"
                initial={{ width: 0 }}
                animate={{
                  width:
                    i < index
                      ? "100%"
                      : i === index
                        ? `${progress - (100 / steps.length) * i}%`
                        : "0%",
                }}
                transition={{ duration: 0.28 }}
              />
            </div>
          ))}
        </div>

        {/* Card */}
        <motion.div
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative overflow-hidden backdrop-blur-2xl bg-white/[0.08] border border-white/15 rounded-3xl shadow-[0_35px_90px_-40px_rgba(0,0,0,0.85)] p-6 sm:p-8"
        >
          {/* Card sheen */}
          {!reduceMotion && (
            <motion.div
              aria-hidden="true"
              className="absolute -inset-24 opacity-40"
              animate={{ rotate: 360 }}
              transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              style={{
                background:
                  "conic-gradient(from 90deg, rgba(255,255,255,0.0), rgba(255,255,255,0.10), rgba(255,255,255,0.0))",
                filter: "blur(14px)",
              }}
            />
          )}

          {/* Header */}
          <div className="relative flex items-center justify-between mb-5">
            <div className="flex flex-col gap-1">
              <h1
                className="text-xl sm:text-2xl font-semibold tracking-tight"
                onMouseDown={onPressStart}
                onMouseUp={onPressEnd}
                onMouseLeave={onPressEnd}
                onTouchStart={onPressStart}
                onTouchEnd={onPressEnd}
                title="Hold to unlock a secret"
              >
                Happy Birthday 🎂
              </h1>
              <div className="text-[11px] text-white/55">
                A tiny story — just for you.
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMusic}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 active:scale-95 transition"
                title="Toggle music (M)"
              >
                {musicOn ? "🔊" : "🔇"}
              </button>
              <span className="text-xs text-white/60 tabular-nums">
                {index + 1}/{steps.length}
              </span>
            </div>
          </div>

          {/* Title */}
          <div className="relative flex items-center justify-between gap-3 mb-2">
            <div className="text-white/75 text-sm">{steps[index].title}</div>
            {isFinal && (
              <span className="text-[11px] px-2 py-1 rounded-full bg-emerald-400/15 text-emerald-200 border border-emerald-300/20">
                Finale ✨
              </span>
            )}
          </div>

          {/* Animated text */}
          <div className="relative min-h-[96px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={index}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
                className="text-base sm:text-lg leading-relaxed text-white"
              >
                <span className="text-white/95">{typed}</span>
                <span className={`ml-1 inline-block w-2 ${isTyping ? "opacity-100" : "opacity-0"}`}>
                  ▌
                </span>
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="relative mt-7 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={prev}
              disabled={index === 0}
              className="col-span-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-30 text-sm active:scale-95 transition"
            >
              Back
            </button>

            {index < steps.length - 1 ? (
              <button
                type="button"
                onClick={next}
                className="col-span-2 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 shadow-[0_18px_40px_-22px_rgba(236,72,153,0.9)] text-sm active:scale-95 transition"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                className="col-span-2 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-sm active:scale-95 transition"
                onClick={() => {
                  playClick();
                  setBurstSeed(null);
                  setIndex(0);
                }}
              >
                Replay ↺
              </button>
            )}
          </div>

          {/* Hint */}
          <div className="relative mt-3 text-[11px] text-white/50 text-center">
            Tip: swipe ← → or use arrows • Hold title for a surprise • Press M for music
          </div>

          {/* Finale glow strip */}
          {isFinal && !reduceMotion && (
            <motion.div
              aria-hidden="true"
              className="absolute -bottom-20 left-1/2 h-44 w-[140%] -translate-x-1/2 rounded-full blur-3xl opacity-70"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(16,185,129,0.45), rgba(236,72,153,0.18), rgba(168,85,247,0.0) 70%)",
              }}
              animate={{ y: [0, -6, 0], opacity: [0.6, 0.85, 0.6] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            />
          )}

          {/* Confetti burst */}
          <AnimatePresence>
            {burstSeed != null && (
              <motion.div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {burst.map((p) => (
                  <motion.div
                    key={p.id}
                    className="absolute text-xl select-none"
                    initial={{ x: 0, y: 0, opacity: 0, scale: 0.6, rotate: 0 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      opacity: [0, 1, 0],
                      scale: [0.6, p.s, 0.9],
                      rotate: p.rot,
                    }}
                    transition={{ duration: 1.15, ease: "easeOut", delay: p.delay }}
                  >
                    {p.t}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Secret shimmer text on final */}
          {isFinal && (
            <div className="relative mt-5 text-center text-xs sm:text-sm text-white/80">
              <span className="relative inline-block">
                <span className="opacity-90">Thanks for being you. That’s enough </span>
                <span className="opacity-100">💛</span>
                {!reduceMotion && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-x-8 -inset-y-3 rounded-full blur-xl opacity-40"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(236,72,153,0), rgba(236,72,153,0.35), rgba(168,85,247,0.25), rgba(236,72,153,0))",
                      transform: `translateX(${(shine % 160) - 80}px)`,
                    }}
                  />
                )}
              </span>
            </div>
          )}
        </motion.div>

        {/* Autoplay blocked prompt */}
        <AnimatePresence>
          {musicOn && audioBlocked && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={() => startAudio()}
              className="mt-4 w-full rounded-2xl border border-white/15 bg-white/[0.07] hover:bg-white/[0.10] px-4 py-3 text-sm text-white/90 shadow-lg active:scale-[0.99] transition"
            >
              Tap to start the music 🎵
              <span className="ml-2 text-xs text-white/55">(your browser blocked autoplay)</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Small status (kept subtle) */}
        {!audioBlocked && audioReady && (
          <div className="mt-3 text-[10px] text-white/35 text-center">
            Music is on • Press <span className="text-white/55">M</span> to toggle
          </div>
        )}
      </div>

      {/* Secret modal */}
      <AnimatePresence>
        {showSecret && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setShowSecret(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ scale: 0.96, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="relative overflow-hidden bg-white text-black rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute inset-0 opacity-70 [background:radial-gradient(circle_at_20%_0%,rgba(236,72,153,0.25),transparent_40%),radial-gradient(circle_at_100%_30%,rgba(168,85,247,0.20),transparent_45%)]" />
              <div className="relative">
                <div className="text-lg font-semibold mb-2">Secret unlocked 🔐</div>
                <p className="text-sm text-black/80">
                  Not everything needs big words… but yeah — you matter more than you think.
                </p>
                <button
                  type="button"
                  onClick={() => setShowSecret(false)}
                  className="mt-4 px-4 py-2 rounded-xl bg-black text-white hover:bg-black/90 active:scale-95 transition"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function ConfettiBurst({ active }) {
  const prefersReducedMotion = useReducedMotion();
  const pieces = useMemo(() => {
    const colors = [
      "#F472B6",
      "#A78BFA",
      "#60A5FA",
      "#34D399",
      "#FBBF24",
      "#FB7185",
    ];

    return Array.from({ length: 70 }, (_, i) => {
      const angle = randomBetween(-Math.PI * 0.85, -Math.PI * 0.15);
      const velocity = randomBetween(220, 520);
      const dx = Math.cos(angle) * velocity;
      const dy = Math.sin(angle) * velocity;
      const rotate = randomBetween(-540, 540);
      const size = randomBetween(6, 12);
      const color = colors[i % colors.length];

      return {
        id: i,
        dx,
        dy,
        rotate,
        size,
        color,
        delay: randomBetween(0, 0.12),
      };
    });
  }, []);

  if (!active || prefersReducedMotion) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: "50%", y: "55%", opacity: 0, rotate: 0, scale: 0.7 }}
          animate={{
            x: `calc(50% + ${p.dx}px)`,
            y: `calc(55% + ${p.dy}px)`,
            opacity: [0, 1, 1, 0],
            rotate: p.rotate,
            scale: [0.7, 1, 1, 0.9],
          }}
          transition={{ duration: 1.35, delay: p.delay, ease: "easeOut" }}
          className="absolute rounded-sm"
          style={{
            width: p.size,
            height: p.size * 0.6,
            background: p.color,
            boxShadow: "0 0 18px rgba(255,255,255,0.15)",
          }}
        />
      ))}
    </div>
  );
}

export default function BirthdayPage() {
  const steps = useMemo(
    () => [
      { title: "Hey you 👋", text: "Ready for something a little different?" },
      { title: "Chapter 1", text: "We’ve had some seriously fun memories 😂" },
      {
        title: "Chapter 2",
        text: "Low-key… you’ve always been important to me",
      },
      {
        title: "Chapter 3",
        text: "Life feels lighter with you around ✨",
      },
      {
        title: "Chapter 4",
        text: "I hope this year brings you everything good 💫",
      },
      {
        title: "Final",
        text: "Don't disappear… I still need my favorite person 😄",
      },
      {
        title: "Photo Memories 📸",
        text: "Some special moments I wanted to share with you...",
        isPhotoStep: true,
      },
    ],
    []
  );

  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [showSecret, setShowSecret] = useState(false);
  const [needsUserGesture, setNeedsUserGesture] = useState(false);
  const [confettiOn, setConfettiOn] = useState(false);

  const startX = useRef(0);
  const audioRef = useRef(null);
  const clickAudioRef = useRef(null);
  const pressTimer = useRef(null);

  const progress = ((index + 1) / steps.length) * 100;
  const isLast = index === steps.length - 1;

  const playClick = useCallback(() => {
    const a = clickAudioRef.current;
    if (!a) return;
    try {
      a.currentTime = 0;
      a.volume = 0.35;
      a.play().catch(() => {});
    } catch {
      // ignore
    }
  }, []);

  const next = useCallback(() => {
    playClick();
    setIndex((i) => clamp(i + 1, 0, steps.length - 1));
  }, [playClick, steps.length]);

  const prev = useCallback(() => {
    playClick();
    setIndex((i) => clamp(i - 1, 0, steps.length - 1));
  }, [playClick, steps.length]);

  const toggleMusic = useCallback(() => {
    playClick();
    setMusicOn((v) => !v);
  }, [playClick]);

  // Typing effect
  useEffect(() => {
    setTyped("");
    setIsTyping(true);

    const full = steps[index].text;
    let i = 0;
    const speed = prefersReducedMotion ? 0 : 22;

    if (speed === 0) {
      setTyped(full);
      setIsTyping(false);
      return;
    }

    const id = window.setInterval(() => {
      i++;
      setTyped(full.slice(0, i));
      if (i >= full.length) {
        window.clearInterval(id);
        setIsTyping(false);
      }
    }, speed);

    return () => window.clearInterval(id);
  }, [index, prefersReducedMotion, steps]);

  // Finale moment
  useEffect(() => {
    if (!isLast) return;
    setConfettiOn(true);
    const id = window.setTimeout(() => setConfettiOn(false), 1550);
    return () => window.clearTimeout(id);
  }, [isLast]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key.toLowerCase() === "m") toggleMusic();
      if (e.key === "Escape") setShowSecret(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, toggleMusic]);

  // Music control (autoplay-safe)
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    if (!musicOn) {
      el.pause();
      return;
    }

    el.volume = 0.33;
    el.play()
      .then(() => setNeedsUserGesture(false))
      .catch(() => setNeedsUserGesture(true));
  }, [musicOn]);

  const onAnyUserGesture = useCallback(() => {
    if (!needsUserGesture) return;
    const el = audioRef.current;
    if (!el) return;

    el.volume = 0.33;
    el.play()
      .then(() => setNeedsUserGesture(false))
      .catch(() => {});
  }, [needsUserGesture]);

  // Swipe (mobile)
  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
  };

  // Secret unlock (long press on title)
  const onPressStart = () => {
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
    pressTimer.current = window.setTimeout(() => setShowSecret(true), 700);
  };
  const onPressEnd = () => {
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };

  return (
    <div
      className="min-h-screen bg-[#070A18] text-white flex items-center justify-center px-4 py-6 selection:bg-pink-500/30 selection:text-white"
      onPointerDown={onAnyUserGesture}
      onTouchStart={onAnyUserGesture}
    >
      {/* Audio */}
      <audio ref={audioRef} src="/assets/audio/birthday-song.mp3" loop autoPlay />
      <audio ref={clickAudioRef} src="/assets/audio/click.mp3" preload="auto" />

      {/* Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-28 -left-28 h-[26rem] w-[26rem] rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-pink-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-[30rem] w-[30rem] rounded-full bg-indigo-500/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 22%, rgba(255,255,255,0.12) 0 1px, transparent 1px), radial-gradient(circle at 74% 62%, rgba(255,255,255,0.10) 0 1px, transparent 1px), radial-gradient(circle at 46% 78%, rgba(255,255,255,0.08) 0 1px, transparent 1px)",
            backgroundSize: "260px 260px, 320px 320px, 380px 380px",
          }}
        />
      </div>

      {/* Floating hearts */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {Array.from({ length: 16 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: "112%", x: Math.random() * 100 + "%", opacity: 0 }}
            animate={{ y: "-12%", opacity: [0, 0.55, 0] }}
            transition={{
              duration: 8 + Math.random() * 7,
              repeat: Infinity,
              delay: i * 0.35,
            }}
            className="absolute text-pink-200/60 drop-shadow-[0_0_10px_rgba(244,114,182,0.25)]"
          >
            ❤
          </motion.div>
        ))}
      </div>

      <div className="w-full max-w-md">
        {/* Stories progress */}
        <div className="flex gap-2 mb-4">
          {steps.map((_, i) => (
            <div
              key={i}
              className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden"
            >
              <motion.div
                className="h-full bg-gradient-to-r from-purple-300 via-pink-300 to-amber-200"
                initial={{ width: 0 }}
                animate={{
                  width:
                    i < index
                      ? "100%"
                      : i === index
                        ? `${progress - (100 / steps.length) * i}%`
                        : "0%",
                }}
                transition={{ duration: 0.25 }}
              />
            </div>
          ))}
        </div>

        {/* Gradient border frame */}
        <div className="relative rounded-[28px] p-[1px] bg-gradient-to-br from-white/20 via-white/5 to-white/15 shadow-[0_20px_70px_-30px_rgba(0,0,0,0.9)]">
          {/* Card */}
          <motion.div
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-[27px] backdrop-blur-2xl bg-white/[0.06] border border-white/10 p-5 sm:p-7"
          >
            <ConfettiBurst active={confettiOn} />

            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1
                  className="text-xl sm:text-2xl font-semibold tracking-tight leading-tight"
                  onPointerDown={onPressStart}
                  onPointerUp={onPressEnd}
                  onPointerLeave={onPressEnd}
                  onPointerCancel={onPressEnd}
                  title="Hold to unlock a secret"
                >
                  Happy Birthday
                  <span className="ml-2 inline-block">🎂</span>
                </h1>
                <div className="text-[11px] text-white/55 mt-1">
                  Swipe or arrows • Press <span className="text-white/75">M</span>{" "}
                  for music
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMusic}
                  className="text-xs px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 active:scale-95 transition focus:outline-none focus:ring-2 focus:ring-pink-300/40"
                  title="Toggle music (M)"
                >
                  {musicOn ? "🔊" : "🔇"}
                </button>
                <span className="text-xs text-white/60 tabular-nums">
                  {index + 1}/{steps.length}
                </span>
              </div>
            </div>

            {/* Title */}
            <div className="text-white/75 text-sm mb-2">
              {steps[index].title}
            </div>

            {/* Animated text */}
            <div className="min-h-[92px] flex items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={index}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="text-base sm:text-lg leading-relaxed text-white/95"
                >
                  {typed}
                  <span
                    className={`ml-1 inline-block w-2 ${isTyping ? "opacity-100" : "opacity-0"}`}
                  >
                    ▌
                  </span>
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Photo Gallery */}
            {steps[index].isPhotoStep && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <motion.img
                    src="/assets/images/birthday-1.jpg"
                    alt="Birthday memory 1"
                    className="w-full h-40 object-cover rounded-lg shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  />
                  <motion.img
                    src="/assets/images/birthday-2.jpg"
                    alt="Birthday memory 2"
                    className="w-full h-40 object-cover rounded-lg shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  />
                  <motion.img
                    src="/assets/images/birthday-3.jpg"
                    alt="Birthday memory 3"
                    className="w-full h-40 object-cover rounded-lg shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  />
                  <motion.img
                    src="/assets/images/birthday-4.jpg"
                    alt="Birthday memory 4"
                    className="w-full h-40 object-cover rounded-lg shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  />
                </div>
              </motion.div>
            )}

            {/* Controls */}
            <div className="mt-6 grid grid-cols-3 gap-2">
              <button
                onClick={prev}
                disabled={index === 0}
                className="col-span-1 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 disabled:opacity-30 text-sm active:scale-[0.98] transition focus:outline-none focus:ring-2 focus:ring-white/20"
              >
                Back
              </button>

              {index < steps.length - 1 ? (
                <button
                  onClick={next}
                  className="col-span-2 py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 text-sm font-medium shadow-[0_16px_40px_-24px_rgba(244,114,182,0.9)] active:scale-[0.98] transition focus:outline-none focus:ring-2 focus:ring-pink-300/40"
                >
                  Next →
                </button>
              ) : (
                <button
                  className="col-span-2 py-2.5 rounded-2xl bg-emerald-500/90 hover:bg-emerald-500 text-sm font-medium active:scale-[0.98] transition focus:outline-none focus:ring-2 focus:ring-emerald-200/40"
                  onClick={() => setIndex(0)}
                >
                  Replay ↺
                </button>
              )}
            </div>

            {/* Hint / Autoplay notice */}
            <div className="mt-3 text-[11px] text-white/55 text-center">
              {needsUserGesture ? (
                <button
                  className="underline underline-offset-4 decoration-white/30 hover:decoration-white/60"
                  onClick={() => {
                    setMusicOn(true);
                    onAnyUserGesture();
                  }}
                >
                  Tap to enable music
                </button>
              ) : (
                <>Tip: swipe ← → or use arrows • Hold title for a surprise</>
              )}
            </div>

            {/* Subtle glow on final */}
            {isLast && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="pointer-events-none absolute inset-0"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-amber-300/10 via-pink-400/5 to-transparent" />
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Footer reveal */}
        {isLast && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-xs sm:text-sm text-white/70 text-center"
          >
            Thanks for being you. That’s enough 💛
          </motion.p>
        )}
      </div>

      {/* Secret modal */}
      <AnimatePresence>
        {showSecret && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4"
            onClick={() => setShowSecret(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 8 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="bg-white text-black rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Secret message"
            >
              <div className="text-lg font-semibold mb-2">Secret unlocked 🔐</div>
              <p className="text-sm text-black/75">
                Not everything needs big words… but yeah, you matter more than you
                think.
              </p>
              <button
                onClick={() => setShowSecret(false)}
                className="mt-4 px-4 py-2 rounded-xl bg-black text-white active:scale-[0.98] transition"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

