import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const MDiv = motion.div;
const MP = motion.p;
const MSpan = motion.span;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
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
        <MSpan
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

export default function BirthdayWish() {
  const steps = useMemo(
    () => [
      { 
        title: "Happy Birthday Sayma 🎉", 
        text: "Wishing you all the happiness and success in the world 😊 May Allah always keep you happy and blessed, Mashallah ✨",
        bgGradient: "from-rose-300 via-pink-400 to-purple-500",
        isPhotoStep: true,
        photoIndex: 1,
        hasSparkles: true
      },
      { 
        title: "Beautiful Soul 💖", 
        text: "You're really beautiful and cute 😊, and you're also a genuinely kind and good person, which just makes you even better.",
        bgGradient: "from-amber-300 via-orange-400 to-rose-400",
        isPhotoStep: true,
        photoIndex: 2,
        hasHearts: true
      },
      { 
        title: "Perfect Smile 😄", 
        text: "I just hope your smile never changes… it really suits you 😄",
        bgGradient: "from-blue-300 via-purple-400 to-pink-400",
        isPhotoStep: true,
        photoIndex: 3,
        hasStars: true
      },
      { 
        title: "More Memories Together 👍", 
        text: "We'll meet soon and make more good memories together 👍",
        bgGradient: "from-purple-300 via-indigo-400 to-blue-400",
        isPhotoStep: true,
        photoIndex: 4,
        isFinal: true,
        hasFireworks: true
      }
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

  const finishCelebration = useCallback(() => {
    playClick();
    // Stop the music
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    
    // Show final celebration message
    alert('🎉 Happy Birthday Sayma! 🎂\nMay all your dreams come true! 💖');
    
    // Optionally close the window or redirect
    // window.close(); // Uncomment if you want to close the window
  }, [playClick]);

  const next = useCallback(() => {
    playClick();
    if (!isLast) {
      setIndex((i) => clamp(i + 1, 0, steps.length - 1));
    }
  }, [playClick, steps.length, isLast]);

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

  // Swipe (mobile) - Fixed to work properly
  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };
  
  const onTouchMove = (e) => {
    // Prevent default to avoid conflicts
    e.preventDefault();
  };
  
  const onTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) > 50) {
      if (dx < 0) {
        next();
      } else {
        prev();
      }
    }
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
      className={`h-screen w-screen overflow-hidden relative bg-gradient-to-br ${steps[index].bgGradient} text-white`}
      onPointerDown={onAnyUserGesture}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <audio ref={audioRef} src="/assets/audio/riverbend-serenade.mp3" loop autoPlay />
      <audio ref={clickAudioRef} src="/assets/audio/click.mp3" preload="auto" />

        {/* Vibrant animated background effects */}
        <div className="absolute inset-0">
          {/* Colorful floating bubbles */}
          <div className="absolute inset-0">
            {Array.from({ length: 25 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  y: Math.random() * window.innerHeight, 
                  x: Math.random() * window.innerWidth, 
                  opacity: 0,
                  scale: 0
                }}
                animate={{ 
                  y: [null, Math.random() * window.innerHeight], 
                  x: [null, Math.random() * window.innerWidth],
                  opacity: [0, 0.6, 0],
                  scale: [0, 1, 0]
                }}
                transition={{
                  duration: 15 + Math.random() * 10,
                  repeat: Infinity,
                  delay: Math.random() * 5,
                  ease: "easeInOut"
                }}
                className="absolute w-4 h-4 rounded-full backdrop-blur-sm border border-white/30"
                style={{
                  backgroundColor: ['#FF69B4', '#87CEEB', '#98FB98', '#DDA0DD', '#F0E68C'][Math.floor(Math.random() * 5)],
                  opacity: 0.3
                }}
              />
            ))}
          </div>
          
          {steps[index].hasConfetti && (
            <div className="absolute inset-0">
              {Array.from({ length: 40 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    y: -20, 
                    x: Math.random() * window.innerWidth, 
                    opacity: 0,
                    rotate: Math.random() * 360
                  }}
                  animate={{ 
                    y: window.innerHeight + 20, 
                    opacity: [0, 1, 1, 0],
                    rotate: Math.random() * 720
                  }}
                  transition={{
                    duration: 3 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 3,
                    ease: "linear"
                  }}
                  className="absolute w-3 h-3 rounded-full"
                  style={{
                    backgroundColor: ['#FF69B4', '#FFD700', '#87CEEB', '#98FB98', '#DDA0DD', '#FF6347'][Math.floor(Math.random() * 6)]
                  }}
                />
              ))}
            </div>
          )}
          
          {steps[index].hasHearts && (
            <div className="absolute inset-0">
              {Array.from({ length: 15 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    y: window.innerHeight + 50, 
                    x: Math.random() * window.innerWidth, 
                    opacity: 0,
                    scale: 0
                  }}
                  animate={{ 
                    y: -50, 
                    x: Math.random() * window.innerWidth,
                    opacity: [0, 0.8, 0],
                    scale: [0, 1, 0.8]
                  }}
                  transition={{
                    duration: 4 + Math.random() * 2,
                    repeat: Infinity,
                    delay: i * 0.5,
                    ease: "easeOut"
                  }}
                  className="absolute text-3xl"
                >
                  💕
                </motion.div>
              ))}
            </div>
          )}
          
          {steps[index].hasSparkles && (
            <div className="absolute inset-0">
              {Array.from({ length: 25 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0], 
                    scale: [0, 1, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: "easeInOut"
                  }}
                  className="absolute text-2xl"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`
                  }}
                >
                  ✨
                </motion.div>
              ))}
            </div>
          )}
          
          {steps[index].hasStars && (
            <div className="absolute inset-0">
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0.3, 1, 0]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: i * 0.1,
                    ease: "easeInOut"
                  }}
                  className="absolute text-3xl"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`
                  }}
                >
                  🌟
                </motion.div>
              ))}
            </div>
          )}
          
          {steps[index].hasFireworks && (
            <div className="absolute inset-0">
              {Array.from({ length: 10 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0], 
                    scale: [0, 2, 0]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.7,
                    ease: "easeOut"
                  }}
                  className="absolute text-6xl"
                  style={{
                    left: `${20 + Math.random() * 60}%`,
                    top: `${20 + Math.random() * 60}%`
                  }}
                >
                  🎆
                </motion.div>
              ))}
            </div>
          )}
        </div>

      <div className="relative z-10 h-full flex flex-col justify-between px-6 py-8 md:px-8 md:py-12">
        {/* Premium photo-focused content area */}
        <div className="flex-1 flex flex-col justify-center items-center text-center px-4">
          {/* Elegant title */}
          <motion.h1 
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-8 px-4 text-white drop-shadow-lg"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            {steps[index].title}
          </motion.h1>

          {/* Premium photo display with creative effects */}
          {steps[index].isPhotoStep && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="w-full max-w-2xl mb-8"
            >
              <div className="relative group">
                {/* Creative animated frame */}
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-br from-white/20 via-white/10 to-white/5 rounded-3xl blur-2xl"
                  animate={{
                    background: [
                      "linear-gradient(45deg, rgba(255,255,255,0.2), rgba(255,255,255,0.1), rgba(255,255,255,0.05))",
                      "linear-gradient(90deg, rgba(255,255,255,0.1), rgba(255,255,255,0.2), rgba(255,255,255,0.05))",
                      "linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.1), rgba(255,255,255,0.2))",
                      "linear-gradient(45deg, rgba(255,255,255,0.2), rgba(255,255,255,0.1), rgba(255,255,255,0.05))"
                    ]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl p-3 border border-white/20">
                  <div className="bg-white/5 rounded-2xl overflow-hidden">
                    <motion.img
                      src={`/assets/Photo${steps[index].photoIndex}.jpeg`}
                      alt={`Birthday memory ${steps[index].photoIndex}`}
                      className="w-full h-80 sm:h-96 object-cover"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.8 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    
                    {/* Creative photo overlay effects */}
                    {steps[index].hasSparkles && (
                      <div className="absolute inset-0 pointer-events-none">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0, 0.6, 0] }}
                            transition={{
                              duration: 3,
                              repeat: Infinity,
                              delay: i * 0.4,
                              ease: "easeInOut"
                            }}
                            className="absolute text-2xl"
                            style={{
                              left: `${20 + Math.random() * 60}%`,
                              top: `${20 + Math.random() * 60}%`
                            }}
                          >
                            ✨
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Creative message container */}
          <div className="max-w-3xl mx-auto w-full">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="relative"
            >
              {/* Animated background glow */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-pink-400/20 via-purple-400/20 to-blue-400/20 rounded-3xl blur-xl"
                animate={{
                  background: [
                    "linear-gradient(90deg, rgba(236,72,153,0.2), rgba(168,85,247,0.2), rgba(59,130,246,0.2))",
                    "linear-gradient(180deg, rgba(168,85,247,0.2), rgba(59,130,246,0.2), rgba(236,72,153,0.2))",
                    "linear-gradient(270deg, rgba(59,130,246,0.2), rgba(236,72,153,0.2), rgba(168,85,247,0.2))",
                    "linear-gradient(360deg, rgba(236,72,153,0.2), rgba(168,85,247,0.2), rgba(59,130,246,0.2))"
                  ]
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />
              
              {/* Glass message box */}
              <div className="relative bg-white/15 backdrop-blur-lg rounded-3xl p-8 border border-white/25 shadow-2xl">
                {/* Decorative corner elements */}
                <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-white/30 rounded-tl-lg" />
                <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-white/30 rounded-tr-lg" />
                <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-white/30 rounded-bl-lg" />
                <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-white/30 rounded-br-lg" />
                
                <AnimatePresence mode="wait">
                  <motion.p
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    className="text-lg sm:text-xl md:text-2xl leading-relaxed text-white font-medium relative z-10"
                    style={{ fontFamily: 'Georgia, serif' }}
                  >
                    {typed}
                    <span
                      className={`ml-3 inline-block w-2 h-5 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full ${isTyping ? "opacity-100 animate-pulse" : "opacity-0"}`}
                    />
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom controls with navigation arrows */}
        <div className="flex items-center justify-between px-4 py-6">
          <button
            onClick={prev}
            disabled={index === 0}
            className="px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 text-sm font-medium text-white backdrop-blur-lg border border-white/20 shadow-lg"
          >
            ← Back
          </button>
          
          <div className="flex items-center gap-4">
            <button
              onClick={toggleMusic}
              className="w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 transition-all duration-300 flex items-center justify-center backdrop-blur-lg border border-white/20 shadow-lg"
              title="Toggle music"
            >
              <span className="text-lg">{musicOn ? "🔊" : "🔇"}</span>
            </button>
          </div>
          
          {/* Dynamic button - Next or Finish */}
          {isLast ? (
            /* Enhanced final celebration button */
            <motion.button
              onClick={finishCelebration}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative px-10 py-4 rounded-full bg-gradient-to-r from-pink-500/30 via-purple-500/30 to-indigo-500/30 hover:from-pink-600/40 hover:via-purple-600/40 hover:to-indigo-600/40 transition-all duration-500 text-lg font-bold text-white backdrop-blur-xl border-2 border-white/40 shadow-2xl overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-3">
                <span>Finish Celebration</span>
                <span className="text-2xl">🎉</span>
              </span>
              
              {/* Enhanced glow effect */}
              <motion.div
                className="absolute inset-0 rounded-full bg-gradient-to-r from-pink-400/20 via-purple-400/20 to-indigo-400/20 blur-xl"
                animate={{
                  opacity: [0.5, 1, 0.5],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
              
              {/* Celebratory elements */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute -top-2 -left-2 text-2xl"
              >
                🎊
              </motion.div>
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                className="absolute -top-2 -right-2 text-2xl"
              >
                🎈
              </motion.div>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute -bottom-2 -left-2 text-2xl"
              >
                🎆
              </motion.div>
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
                className="absolute -bottom-2 -right-2 text-2xl"
              >
                🎇
              </motion.div>
            </motion.button>
          ) : (
            /* Regular next button */
            <motion.button
              onClick={next}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative px-8 py-4 rounded-full bg-gradient-to-r from-white/20 to-white/10 hover:from-white/30 hover:to-white/20 transition-all duration-500 text-lg font-medium text-white backdrop-blur-xl border border-white/30 shadow-2xl overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-2">
                <span>Next</span>
                {/* Animated curly arrow */}
                <motion.svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  animate={{ x: [0, 3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="text-white"
                >
                  <path
                    d="M9 18C9 18 15 12 15 12C15 12 9 6 9 6"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.svg>
              </span>
              
              {/* Subtle glow effect */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-white/10 to-white/5 blur-lg" />
              
              {/* Decorative elements */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="absolute -top-1 -left-1 w-3 h-3 bg-white/30 rounded-full"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                className="absolute -bottom-1 -right-1 w-3 h-3 bg-white/30 rounded-full"
              />
            </motion.button>
          )}
        </div>
        
        {/* Navigation pointer arrow */}
        {!isLast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.5, delay: 1 }}
            className="absolute bottom-24 right-8 flex flex-col items-center gap-2"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="text-white/60 text-sm font-medium"
            >
              Click to continue
            </motion.div>
            <motion.svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="text-white/40"
            >
              <path
                d="M12 24C12 24 20 16 20 16C20 16 12 8 12 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          </motion.div>
        )}
      </div>

      {/* Elegant secret modal */}
      <AnimatePresence>
        {showSecret && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-xl flex items-center justify-center p-6 z-50"
            onClick={() => setShowSecret(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="relative bg-white/15 text-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl backdrop-blur-xl border border-white/25"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Elegant background */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-white/5 to-white/2 rounded-3xl" />
              
              <div className="relative">
                <div className="text-2xl font-bold mb-6 text-white" style={{ fontFamily: 'Georgia, serif' }}>
                  A Special Message 💝
                </div>
                <p className="text-white mb-8 leading-relaxed text-lg font-medium" style={{ fontFamily: 'Georgia, serif' }}>
                  Sayma, you're truly one of a kind. Your kindness, beauty, and wonderful spirit make this world a better place. Never forget how amazing you are! 🌟
                </p>
                <button
                  type="button"
                  onClick={() => setShowSecret(false)}
                  className="px-8 py-3 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-300 font-medium text-white backdrop-blur-lg border border-white/30 shadow-lg"
                >
                  Close with Love 💕
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

