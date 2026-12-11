"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Database,
  RefreshCw,
  Sparkles,
  Wifi,
} from "lucide-react";
import { DB_UNAVAILABLE_EVENT } from "@/lib/db-events";

type GuardState = "idle" | "waking" | "recovered";

interface StatusUpdate {
  id: number;
  time: string;
  text: string;
  tone: "info" | "warn" | "success";
}

function formatTimeNow(): string {
  const now = new Date();
  return now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function DatabaseStatusGuard() {
  const router = useRouter();
  const pathname = usePathname();

  const [guardState, setGuardState] = useState<GuardState>("idle");
  const [minimized, setMinimized] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [nextCheckIn, setNextCheckIn] = useState(5);
  const [updates, setUpdates] = useState<StatusUpdate[]>([]);

  const stateRef = useRef<GuardState>("idle");
  const attemptRef = useRef(0);
  const logIdRef = useRef(0);
  const checkingRef = useRef(false);

  const pushUpdate = useCallback(
    (text: string, tone: StatusUpdate["tone"] = "info") => {
      logIdRef.current += 1;
      const entry: StatusUpdate = {
        id: logIdRef.current,
        time: formatTimeNow(),
        text,
        tone,
      };
      setUpdates((prev) => [entry, ...prev].slice(0, 5));
    },
    []
  );

  const enterWakingState = useCallback(
    (reason: string) => {
      if (stateRef.current !== "waking") {
        stateRef.current = "waking";
        setGuardState("waking");
        setElapsedSeconds(0);
        setNextCheckIn(5);
        setUpdates([]);
        pushUpdate(reason, "warn");
      } else {
        pushUpdate(reason, "info");
      }
    },
    [pushUpdate]
  );

  const runHealthCheck = useCallback(
    async (isManual = false) => {
      if (checkingRef.current) return;
      checkingRef.current = true;
      setIsChecking(true);

      const currentAttempt = attemptRef.current + 1;
      attemptRef.current = currentAttempt;
      setAttemptCount(currentAttempt);

      // If the initial check takes > 1.8s (e.g., Supabase cold-start TCP hang),
      // surface the waking overlay so the user sees live feedback right away.
      const slowTimer = setTimeout(() => {
        if (stateRef.current === "idle") {
          enterWakingState(
            "Database is taking longer than usual — waking Supabase instance..."
          );
        }
      }, 1800);

      try {
        const res = await fetch("/api/health", {
          method: "GET",
          cache: "no-store",
        });
        clearTimeout(slowTimer);

        const data = await res.json().catch(() => ({}));

        if (res.ok && data.status === "ready") {
          if (stateRef.current === "waking") {
            stateRef.current = "recovered";
            setGuardState("recovered");
            setMinimized(false);
            pushUpdate(
              `Supabase is online! Responded in ${data.latencyMs ?? 0}ms.`,
              "success"
            );
            router.refresh();
            setTimeout(() => {
              stateRef.current = "idle";
              setGuardState("idle");
              attemptRef.current = 0;
              setAttemptCount(0);
            }, 1800);
          } else {
            stateRef.current = "idle";
            setGuardState("idle");
          }
        } else {
          const detail =
            data?.error ||
            "Database is paused or booting up. Automatic retry scheduled.";
          enterWakingState(
            isManual
              ? `Manual check #${currentAttempt}: still waking up (${detail}).`
              : currentAttempt === 1
              ? "Supabase database is paused or booting. Sending wake-up signal..."
              : `Check #${currentAttempt}: still starting up — retrying shortly.`
          );
          setNextCheckIn(5);
        }
      } catch {
        clearTimeout(slowTimer);
        enterWakingState(
          `Check #${currentAttempt}: waiting for database connection...`
        );
        setNextCheckIn(5);
      } finally {
        checkingRef.current = false;
        setIsChecking(false);
      }
    },
    [enterWakingState, pushUpdate, router]
  );

  // Initial silent check on mount
  useEffect(() => {
    runHealthCheck(false);
  }, [runHealthCheck]);

  // Listen for 503 / DB-unavailable events dispatched by pages or forms
  useEffect(() => {
    const handleDbEvent = (e: Event) => {
      const custom = e as CustomEvent<{ reason?: string }>;
      enterWakingState(
        custom.detail?.reason ||
          "Database is currently sleeping. Waking up Supabase..."
      );
      setMinimized(false);
      runHealthCheck(false);
    };

    window.addEventListener(DB_UNAVAILABLE_EVENT, handleDbEvent);
    return () =>
      window.removeEventListener(DB_UNAVAILABLE_EVENT, handleDbEvent);
  }, [enterWakingState, runHealthCheck]);

  // Polling + elapsed timer while waking
  useEffect(() => {
    if (guardState !== "waking") return;

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setNextCheckIn((prev) => {
        if (prev <= 1) {
          runHealthCheck(false);
          return 5;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [guardState, runHealthCheck]);

  // Auto-minimize on /demo so user can try the offline demo uninterrupted
  useEffect(() => {
    if (pathname === "/demo" && guardState === "waking") {
      setMinimized(true);
    }
  }, [pathname, guardState]);

  if (guardState === "idle") {
    return null;
  }

  // Minimized floating status pill (e.g. while browsing /demo)
  if (guardState === "waking" && minimized) {
    return (
      <div className="fixed bottom-4 right-4 z-[100]">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="flex items-center gap-2.5 rounded-full border border-amber-500/30 bg-zinc-950/90 backdrop-blur-xl px-4 py-2.5 text-xs text-amber-200 shadow-2xl hover:border-amber-400/50 transition-all"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400" />
          </span>
          <span>
            Waking database ({formatElapsed(elapsedSeconds)}) &bull; Check in{" "}
            {nextCheckIn}s
          </span>
        </button>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        key="db-status-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#09090b]/85 backdrop-blur-xl p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-zinc-800/90 shadow-[0_30px_90px_rgba(0,0,0,0.75)] relative overflow-hidden"
        >
          {/* Subtle top ambient glow */}
          <div
            className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-72 rounded-full blur-3xl ${
              guardState === "recovered"
                ? "bg-emerald-500/15"
                : "bg-amber-500/15"
            }`}
          />

          <div className="relative flex flex-col items-center text-center">
            {/* Animated Status Icon */}
            <div className="relative mb-5">
              {guardState === "recovered" ? (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-950/50 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
              ) : (
                <>
                  <motion.div
                    animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.2,
                      ease: "easeInOut",
                    }}
                    className="absolute -inset-2 rounded-2xl bg-amber-400/15 blur-md"
                  />
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/30 bg-zinc-900/90 text-amber-300">
                    <Database className="h-7 w-7" />
                  </div>
                </>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-light text-white tracking-tight">
              {guardState === "recovered"
                ? "Database is online"
                : "Waking up the database"}
            </h2>

            <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {guardState === "recovered"
                ? "Supabase has booted and is ready. Loading your workspace..."
                : "Our free-tier Supabase database pauses after inactivity and typically boots back up within 1–2 minutes. Hang tight — we’re checking automatically."}
            </p>

            {/* Telemetry strip */}
            {guardState === "waking" && (
              <div className="mt-5 w-full grid grid-cols-3 gap-2 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Elapsed
                  </p>
                  <p className="mt-0.5 text-sm font-mono text-zinc-200">
                    {formatElapsed(elapsedSeconds)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Attempts
                  </p>
                  <p className="mt-0.5 text-sm font-mono text-zinc-200">
                    #{attemptCount}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Next check
                  </p>
                  <p className="mt-0.5 text-sm font-mono text-amber-300">
                    {isChecking ? "now..." : `${nextCheckIn}s`}
                  </p>
                </div>
              </div>
            )}

            {/* Live updates feed */}
            {updates.length > 0 && (
              <div className="mt-4 w-full rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-3.5 text-left">
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-zinc-500">
                    <Wifi className="h-3 w-3" />
                    Live Status Updates
                  </span>
                </div>
                <ul
                  data-lenis-prevent
                  className="space-y-2 max-h-36 overflow-y-auto no-scrollbar"
                >
                  {updates.map((u) => (
                    <li
                      key={u.id}
                      className="flex items-start gap-2 text-xs leading-snug"
                    >
                      <span className="font-mono text-[10px] text-zinc-600 shrink-0 mt-0.5">
                        {u.time}
                      </span>
                      <span
                        className={
                          u.tone === "success"
                            ? "text-emerald-300"
                            : u.tone === "warn"
                            ? "text-amber-200"
                            : "text-zinc-400"
                        }
                      >
                        {u.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            {guardState === "waking" && (
              <div className="mt-5 flex flex-col sm:flex-row items-center gap-2.5 w-full">
                <button
                  type="button"
                  disabled={isChecking}
                  onClick={() => runHealthCheck(true)}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-medium text-zinc-950 hover:bg-zinc-200 disabled:opacity-50 transition-all"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isChecking ? "animate-spin" : ""}`}
                  />
                  <span>{isChecking ? "Checking..." : "Check now"}</span>
                </button>

                <Link
                  href="/demo"
                  onClick={() => setMinimized(true)}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Try offline demo</span>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
