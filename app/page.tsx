"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUp,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowRight,
  RotateCcw,
  ChevronUp,
} from "lucide-react";

export default function Home() {
  // Authentication states
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number>(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Secret content securely retrieved from server after password verification
  const [secretLines, setSecretLines] = useState<string[]>([]);
  const [endingWord, setEndingWord] = useState<string>("Forever");

  // Step progression:
  // 0 = Just unlocked, displaying the "Scroll Up" sign
  // 1..N = Line-by-line reveal
  // N + 1 = The Ending Word in special font
  const [revealedIndex, setRevealedIndex] = useState(0);

  // Touch & scroll refs
  const scrollCooldownRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);

  // Countdown timer for 10/min rate limiting
  useEffect(() => {
    if (rateLimitSeconds <= 0) return;
    const interval = setInterval(() => {
      setRateLimitSeconds((prev) => {
        if (prev <= 1) {
          setErrorMessage(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [rateLimitSeconds]);

  // Handle password submission to server
  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!password.trim() || isLoading || rateLimitSeconds > 0) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });

      const data = await res.json();

      if (res.status === 429) {
        const waitTime = data.retryAfter || 60;
        setRateLimitSeconds(waitTime);
        setErrorMessage(
          `Rate limit exceeded (10 attempts/min). Please wait ${waitTime}s.`
        );
      } else if (res.ok && data.success) {
        setSecretLines(data.lines || []);
        setEndingWord(data.endingWord || "Sorry");
        setRevealedIndex(0);
        setIsAuthenticated(true);
        if (typeof window !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate?.([30, 40, 30]);
        }
      } else {
        setErrorMessage(data.error || "Incorrect password. Please try again.");
      }
    } catch {
      setErrorMessage("Network error. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  // Tactile haptic feedback on mobile
  const triggerHaptic = useCallback(() => {
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(20);
    }
  }, []);

  // Gentle, soft heartbeat vibration for the ending word
  const triggerEndingHeartbeat = useCallback(() => {
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.([35, 100, 25]);
    }
  }, []);

  // Total progression: secret lines + 1 ending word
  const totalSteps = secretLines.length + 1;

  // Advance by exactly 1 line on scroll/swipe
  const advanceStep = useCallback(() => {
    if (scrollCooldownRef.current) return;
    scrollCooldownRef.current = true;

    setRevealedIndex((prev) => {
      if (prev < totalSteps) {
        const next = prev + 1;
        triggerHaptic();
        if (next === totalSteps) {
          setTimeout(triggerEndingHeartbeat, 300);
        }
        return next;
      }
      return prev;
    });

    // 550ms cooldown prevents scroll momentum on wheels/trackpads from skipping lines
    setTimeout(() => {
      scrollCooldownRef.current = false;
    }, 550);
  }, [totalSteps, triggerHaptic, triggerEndingHeartbeat]);

  // Retreat by 1 line (if user scrolls back down)
  const retreatStep = useCallback(() => {
    if (scrollCooldownRef.current) return;
    scrollCooldownRef.current = true;

    setRevealedIndex((prev) => {
      if (prev > 0) {
        triggerHaptic();
        return prev - 1;
      }
      return prev;
    });

    setTimeout(() => {
      scrollCooldownRef.current = false;
    }, 550);
  }, [triggerHaptic]);

  // Touch swipe and wheel listeners
  useEffect(() => {
    if (!isAuthenticated) return;

    // Mobile touch handling:
    // User swiping up (moving finger bottom -> top) produces negative deltaY
    const handleTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaY = touchEndY - touchStartYRef.current;
      touchStartYRef.current = null;

      // Swiped up by more than 35px -> Reveal next line
      if (deltaY < -35) {
        advanceStep();
      } else if (deltaY > 55) {
        // Swiped down -> Previous line
        retreatStep();
      }
    };

    // Desktop/Laptop wheel handling
    const handleWheel = (e: WheelEvent) => {
      // deltaY > 15 is standard scroll down / swipe up on trackpads
      if (e.deltaY > 15) {
        advanceStep();
      } else if (e.deltaY < -20) {
        retreatStep();
      }
    };

    // Keyboard support (Space, Down Arrow, Up Arrow, Enter)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === " " || e.key === "Enter" || e.key === "PageDown") {
        e.preventDefault();
        advanceStep();
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        retreatStep();
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAuthenticated, advanceStep, retreatStep]);

  // Smoothly keep the latest line comfortably in view
  useEffect(() => {
    if (!isAuthenticated || revealedIndex === 0) return;
    const timeout = setTimeout(() => {
      bottomAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    return () => clearTimeout(timeout);
  }, [revealedIndex, isAuthenticated]);

  // Reset back to the beginning
  const handleReset = () => {
    setRevealedIndex(0);
    triggerHaptic();
  };

  return (
    <main className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between p-4 sm:p-6 md:p-8 bg-[#09090b] text-[#fafafa] selection:bg-zinc-800 selection:text-white ambient-glow">
      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          // =========================================================
          // PHASE 1: "hello" text and password input
          // =========================================================
          <div
            key="login-container"
            className="w-full flex-1 flex flex-col items-center justify-center z-10"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -25, filter: "blur(10px)" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm sm:max-w-md flex flex-col items-center text-center"
            >
              {/* Normal "hello" text as requested */}
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.8 }}
                className="text-4xl sm:text-5xl font-light tracking-tight text-white mb-2"
              >
                hello.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="text-zinc-500 text-xs sm:text-sm mb-8 tracking-wide font-sans"
              >
                enter password to unlock
              </motion.p>

              {/* Password card */}
              <motion.form
                onSubmit={handleVerify}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.7 }}
                className="w-full glass-panel rounded-2xl p-6 sm:p-8 flex flex-col gap-4 text-left shadow-2xl relative border border-zinc-800/80"
              >
                <div>
                  <label
                    htmlFor="password-input"
                    className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
                  >
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 text-zinc-500 pointer-events-none">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="password-input"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      disabled={isLoading || rateLimitSeconds > 0}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMessage && rateLimitSeconds === 0) setErrorMessage(null);
                      }}
                      placeholder="Enter password..."
                      className="w-full pl-10 pr-12 py-3 bg-zinc-900/90 border border-zinc-800 rounded-xl text-base text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400 transition-all duration-200 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                      className="absolute right-3 text-zinc-500 hover:text-zinc-300 transition-colors p-1"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isLoading || !password.trim() || rateLimitSeconds > 0}
                  className="mt-2 w-full py-3 px-5 rounded-xl font-medium text-sm text-zinc-950 bg-white hover:bg-zinc-200 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                      Verifying...
                    </span>
                  ) : rateLimitSeconds > 0 ? (
                    <span>Wait {rateLimitSeconds}s (Rate limited)</span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Unlock <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </button>

                {/* Error and Rate limit alert */}
                <AnimatePresence>
                  {errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div
                        className={`text-xs px-3.5 py-2.5 rounded-lg border flex items-center justify-between ${
                          rateLimitSeconds > 0
                            ? "bg-amber-950/40 border-amber-800/60 text-amber-300"
                            : "bg-red-950/40 border-red-800/60 text-red-300"
                        }`}
                      >
                        <span>{errorMessage}</span>
                        {rateLimitSeconds > 0 && (
                          <span className="font-mono text-[11px] bg-amber-900/60 px-2 py-0.5 rounded text-amber-200">
                            {rateLimitSeconds}s
                          </span>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Security footer note */}
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-600">
                  <span>Protected: 10/min</span>
                  <span>Server-side auth</span>
                </div>
              </motion.form>
            </motion.div>
          </div>
        ) : (
          // =========================================================
          // PHASE 2 & 3: PASSWORD ACCEPTED -> SCROLL REVEAL EXPERIENCE
          // =========================================================
          <div
            key="story-container"
            className="w-full max-w-2xl min-h-[100dvh] flex flex-col justify-between items-center py-6 sm:py-10 px-4 relative z-10"
          >
            {/* Top Status Bar */}
            <header className="w-full flex items-center justify-between text-xs text-zinc-500 font-sans tracking-wider uppercase pb-4 border-b border-zinc-900/60">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <Unlock className="w-3.5 h-3.5 text-zinc-400" /> unlocked
              </span>
              <span>
                {revealedIndex === 0
                  ? "ready"
                  : revealedIndex < totalSteps
                  ? `${revealedIndex} / ${secretLines.length}`
                  : "complete"}
              </span>
            </header>

            {/* Central Area: Scroll Sign OR Revealed Lines */}
            <div className="flex-1 w-full flex flex-col items-center justify-center my-auto py-8">
              {/* If no lines have been revealed yet -> Show the Scroll Up sign */}
              {revealedIndex === 0 ? (
                <motion.div
                  key="scroll-indicator"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30, filter: "blur(6px)" }}
                  transition={{ duration: 0.8 }}
                  className="flex flex-col items-center justify-center text-center p-6 select-none"
                >
                  {/* Glowing Animated Scroll Sign */}
                  <div className="relative mb-6">
                    <motion.div
                      animate={{ y: [0, -14, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.8,
                        ease: "easeInOut",
                      }}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-zinc-700 bg-zinc-900/90 backdrop-blur-md flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.12)]"
                    >
                      <ArrowUp className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                    </motion.div>
                    <div className="absolute -inset-2 rounded-full bg-white/5 filter blur-xl -z-10 animate-pulse-slow" />
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-light tracking-wide text-white mb-2">
                    Scroll up
                  </h2>
                  <p className="text-zinc-500 text-xs sm:text-sm max-w-xs font-sans mb-6">
                    Swipe up on your phone or scroll to reveal each line
                  </p>

                  {/* Mobile Tap helper button */}
                  <button
                    type="button"
                    onClick={advanceStep}
                    className="flex items-center gap-2 text-xs tracking-wider uppercase text-zinc-400 bg-zinc-900/80 hover:bg-zinc-800 hover:text-white px-4 py-2 rounded-full border border-zinc-800 transition-all active:scale-95 shadow-sm"
                  >
                    <span>Swipe up or tap here to begin</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ) : (
                /* As user scrolls: Each scroll reveals one line */
                <div className="w-full flex flex-col items-center justify-center gap-6 sm:gap-8 text-center select-none py-4">
                  {secretLines.slice(0, revealedIndex).map((line, idx) => {
                    const isLatestLine =
                      idx === revealedIndex - 1 && revealedIndex <= secretLines.length;

                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 22, filter: "blur(10px)" }}
                        animate={{
                          opacity: isLatestLine ? 1 : 0.42,
                          y: 0,
                          filter: isLatestLine ? "blur(0px)" : "blur(0.5px)",
                          scale: isLatestLine ? 1 : 0.98,
                        }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        className="max-w-xl px-4 transition-all duration-500"
                      >
                        <p
                          className={`font-poem text-xl sm:text-2xl md:text-3xl leading-relaxed tracking-wide ${
                            isLatestLine
                              ? "text-white font-normal drop-shadow-[0_0_25px_rgba(255,255,255,0.22)]"
                              : "text-zinc-500 font-light"
                          }`}
                        >
                          {line}
                        </p>
                      </motion.div>
                    );
                  })}

                  {/* =========================================================
                      PHASE 4: THE ENDING WORD IN A GOOD FONT (POIGNANT & SINCERE)
                     ========================================================= */}
                  {revealedIndex === totalSteps && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.92, y: 30, filter: "blur(14px)" }}
                      animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                      transition={{ delay: 0.2, duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-10 sm:mt-16 flex flex-col items-center text-center px-4 relative"
                    >
                      {/* Quiet breathing ambient aura behind the word */}
                      <motion.div
                        animate={{
                          scale: [0.95, 1.08, 0.95],
                          opacity: [0.15, 0.35, 0.15],
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 4.5,
                          ease: "easeInOut",
                        }}
                        className="absolute -inset-10 bg-gradient-to-r from-zinc-700/20 via-zinc-400/20 to-zinc-700/20 rounded-full blur-3xl -z-10 pointer-events-none"
                      />

                      {/* Gentle floating ambient embers drifting into the dark */}
                      <div className="absolute inset-0 pointer-events-none -z-5 overflow-visible">
                        <div
                          className="floating-ember absolute left-1/4 top-1/2 w-1.5 h-1.5 rounded-full bg-white/40 blur-[0.5px]"
                          style={{ animationDelay: "0s", animationDuration: "5s" }}
                        />
                        <div
                          className="floating-ember absolute left-3/4 top-1/3 w-1 h-1 rounded-full bg-zinc-300/35 blur-[0.5px]"
                          style={{ animationDelay: "1.8s", animationDuration: "6s" }}
                        />
                        <div
                          className="floating-ember absolute left-1/2 top-2/3 w-1.5 h-1.5 rounded-full bg-zinc-200/40 blur-[0.5px]"
                          style={{ animationDelay: "3.2s", animationDuration: "5.5s" }}
                        />
                      </div>

                      {/* Ending word styled in an exquisite serif font with quiet moonlight gradient */}
                      <h1 className="font-serif ending-text-gradient text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.22em] uppercase my-3 select-none">
                        {endingWord}
                      </h1>

                      {/* Delicate horizon line gently expanding outward */}
                      <motion.div
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ delay: 0.6, duration: 1.4, ease: "easeOut" }}
                        className="w-24 sm:w-36 h-[1px] bg-gradient-to-r from-transparent via-zinc-500 to-transparent my-6"
                      />

                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.2, duration: 1.2 }}
                        className="text-zinc-500 font-sans text-xs tracking-widest uppercase font-light"
                      >
                        with all my sincerity.
                      </motion.p>
                    </motion.div>
                  )}

                  <div ref={bottomAnchorRef} />
                </div>
              )}
            </div>

            {/* Bottom Floating Control / Gesture Indicator */}
            <footer className="w-full flex flex-col items-center gap-3 pt-4 pb-2 text-center">
              {revealedIndex > 0 && revealedIndex < totalSteps && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={advanceStep}
                  className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-900/80 hover:bg-zinc-800 hover:text-white border border-zinc-800 px-4 py-2 rounded-full cursor-pointer transition-all active:scale-95 shadow-lg select-none"
                >
                  <ArrowUp className="w-3.5 h-3.5 animate-bounce-slow text-zinc-300" />
                  <span>
                    Swipe up or scroll for next line ({revealedIndex}/{secretLines.length})
                  </span>
                </motion.button>
              )}

              {/* When complete, offer gentle read again button */}
              {revealedIndex === totalSteps && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  onClick={handleReset}
                  className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white bg-zinc-900/90 border border-zinc-800 px-4 py-2 rounded-full transition-all hover:bg-zinc-800 active:scale-95 shadow-lg"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Read from beginning</span>
                </motion.button>
              )}

              <p className="text-[10px] text-zinc-700 tracking-wider font-mono">
                DARK THEME &bull; MOBILE OPTIMIZED
              </p>
            </footer>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
