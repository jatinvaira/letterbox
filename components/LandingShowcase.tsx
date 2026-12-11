"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  ArrowRight,
  Check,
  ChevronUp,
  Copy,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MousePointerClick,
  RotateCcw,
  Server,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { DEMO_CREDENTIALS } from "@/lib/letters";
import { notifyDatabaseUnavailable } from "@/lib/db-events";

const HERO_LINES = [
  "Some words are too delicate for a chat bubble.",
  "They deserve quiet air and unhurried time.",
  "One breath, one scroll, one honest line at a time.",
];

export function InteractiveHeroPreview() {
  const [step, setStep] = useState(3);
  const total = HERO_LINES.length + 1;

  const handleAdvance = () => {
    setStep((prev) => (prev < total ? prev + 1 : 1));
  };

  return (
    <div className="mt-14 sm:mt-16 w-full max-w-2xl glass-panel rounded-3xl p-6 sm:p-10 text-center relative overflow-hidden border border-zinc-800/80">
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-80 rounded-full bg-white/[0.04] blur-3xl" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="floating-ember absolute left-1/4 bottom-12 w-1 h-1 rounded-full bg-white/30"
          style={{ animationDelay: "0s", animationDuration: "5.5s" }}
        />
        <div
          className="floating-ember absolute right-1/4 bottom-20 w-1.5 h-1.5 rounded-full bg-zinc-300/25"
          style={{ animationDelay: "2s", animationDuration: "6.5s" }}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-zinc-500 pb-5 border-b border-zinc-800/70">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950/70 px-3 py-1 font-mono lowercase text-zinc-400">
          <Lock className="h-3 w-3 text-zinc-500" />
          whisper.app/l/x8K2mP
        </span>
        <span className="font-mono text-zinc-400">
          {step <= HERO_LINES.length ? `${step} / ${HERO_LINES.length}` : "complete"}
        </span>
      </div>

      <div className="py-8 sm:py-10 min-h-[260px] flex flex-col items-center justify-center gap-4 relative">
        {HERO_LINES.slice(0, Math.min(step, HERO_LINES.length)).map((line, idx) => {
          const isLatest = idx === step - 1 && step <= HERO_LINES.length;
          return (
            <p
              key={idx}
              className={`font-poem transition-all duration-500 ${
                isLatest
                  ? "text-2xl sm:text-3xl text-white drop-shadow-[0_0_25px_rgba(255,255,255,0.22)]"
                  : "text-lg sm:text-xl text-zinc-500/80 blur-[0.35px]"
              }`}
            >
              {line}
            </p>
          );
        })}

        {step === total && (
          <div className="mt-4 flex flex-col items-center animate-fade-in">
            <span className="font-serif ending-text-gradient text-3xl sm:text-4xl font-bold tracking-[0.2em] uppercase">
              Always
            </span>
            <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-zinc-500 to-transparent my-3" />
            <span className="text-[10px] tracking-[0.22em] uppercase text-zinc-500">
              with all my sincerity.
            </span>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-zinc-800/60 flex items-center justify-center gap-3">
        {step < total ? (
          <button
            type="button"
            onClick={handleAdvance}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900/90 px-4 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800 hover:text-white transition-all"
          >
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Preview next reveal</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900/90 px-4 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800 hover:text-white transition-all"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay line-by-line</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function LandingDemoAccessCard({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [autofilled, setAutofilled] = useState(false);
  const [copiedField, setCopiedField] = useState<"email" | "password" | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAutofill = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setAutofilled(true);
    setError(null);
  };

  const handleCopy = async (
    e: React.MouseEvent,
    field: "email" | "password",
    value: string
  ) => {
    e.stopPropagation();
    handleAutofill();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });
      if (res?.error === "DATABASE_UNAVAILABLE") {
        notifyDatabaseUnavailable(
          "Supabase database is waking up. Please wait while it boots..."
        );
        setError("Database is starting up — retrying automatically.");
      } else if (res?.error) {
        setError("Invalid email or password.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-zinc-800/80 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 -bottom-24 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />

      {/* Left: Demo Credentials (click to autofill) */}
      <div className="lg:col-span-6 flex flex-col gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700/80 bg-zinc-900/80 px-3 py-1 text-[11px] text-zinc-300 mb-3">
            <Sparkles className="h-3 w-3 text-amber-300" />
            Live Demo Workspace
          </span>
          <h3 className="text-2xl sm:text-3xl font-light text-white">
            Explore the full SaaS with pre-loaded demo data
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
            The demo account comes pre-populated with 4 sample letters (locked
            with passcode <code className="text-zinc-200">whisper</code> /{" "}
            <code className="text-zinc-200">dawn</code>, open links, and a paused
            draft).{" "}
            <span className="text-zinc-200">
              Click the credentials box to autofill
            </span>{" "}
            the sign-in form right beside it.
          </p>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={handleAutofill}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleAutofill();
            }
          }}
          className={`group cursor-pointer rounded-2xl border p-4 space-y-2.5 transition-all ${
            autofilled
              ? "border-emerald-500/40 bg-emerald-950/15"
              : "border-zinc-800 bg-zinc-950/75 hover:border-zinc-600 hover:bg-zinc-900/70"
          }`}
        >
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5 text-zinc-400 group-hover:text-white transition-colors">
              <MousePointerClick className="h-3.5 w-3.5" />
              {autofilled ? "Autofilled into form" : "Click credentials to autofill"}
            </span>
            {autofilled && (
              <span className="text-emerald-300 inline-flex items-center gap-1">
                <Check className="h-3 w-3" /> Ready
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                Demo Email
              </p>
              <p className="text-xs sm:text-sm font-mono text-zinc-200 truncate">
                {DEMO_CREDENTIALS.email}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => handleCopy(e, "email", DEMO_CREDENTIALS.email)}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white"
              aria-label="Copy demo email"
            >
              {copiedField === "email" ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <div className="h-[1px] bg-zinc-800/70" />

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                Demo Password
              </p>
              <p className="text-xs sm:text-sm font-mono text-zinc-200 truncate">
                {DEMO_CREDENTIALS.password}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) =>
                handleCopy(e, "password", DEMO_CREDENTIALS.password)
              }
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white"
              aria-label="Copy demo password"
            >
              {copiedField === "password" ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right: Autofillable Sign-in Box */}
      <div className="lg:col-span-6 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-5 sm:p-6">
        {isLoggedIn ? (
          <div className="text-center py-6 flex flex-col items-center gap-4">
            <UserCheck className="h-8 w-8 text-emerald-400" />
            <div>
              <p className="text-base font-medium text-white">
                You are already signed in
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Head to your dashboard to manage letters or open the live reader
                demo.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-medium text-zinc-950 hover:bg-zinc-200"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
              >
                <span>Try Reader Demo</span>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSignIn} className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-300">
                Quick Demo Sign-In
              </span>
              <Link
                href="/login?demo=1"
                className="text-[11px] text-zinc-400 hover:text-white underline underline-offset-4"
              >
                Open full login page
              </Link>
            </div>

            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setAutofilled(false);
                }}
                placeholder="Click demo credentials to autofill email..."
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setAutofilled(false);
                }}
                placeholder="Click demo credentials to autofill password..."
                className="w-full pl-10 pr-10 py-2.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                tabIndex={-1}
                className="absolute right-3 text-zinc-500 hover:text-zinc-300"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {error && (
              <p className="text-xs text-red-300 bg-red-950/40 border border-red-800/60 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleAutofill}
                className="sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-all"
              >
                <MousePointerClick className="h-3.5 w-3.5" />
                <span>Autofill</span>
              </button>
              <button
                type="submit"
                disabled={isLoading || !email || !password}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-medium text-zinc-950 hover:bg-zinc-200 disabled:opacity-40 transition-all"
              >
                {isLoading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Sign in to Demo Dashboard</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function ArchitectureDiagramsSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pb-24 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
          Architecture &amp; Engineering
        </p>
        <h2 className="text-2xl sm:text-4xl font-light text-white">
          How Whisper works under the hood
        </h2>
        <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
          Built as a full-stack Next.js 14 App Router application with
          zero-leakage passcode gates, sliding-window rate limiting, and
          resilient Supabase cold-boot handling.
        </p>
      </div>

      {/* 1. High-Level System Design Diagram */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-zinc-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-zinc-800/70">
          <div>
            <h3 className="text-base sm:text-lg font-medium text-white">
              High-Level System Design Diagram
            </h3>
            <p className="text-xs text-zinc-400">
              Multi-tier serverless architecture separating author management,
              zero-leakage public reads, rate-limited unlock, and pooled DB access
            </p>
          </div>
          <span className="text-[11px] font-mono text-zinc-500">
            Vercel Edge + Serverless &bull; Supabase PostgreSQL
          </span>
        </div>

        {/* Visual Multi-Tier System Design SVG + Nodes */}
        <div className="space-y-4">
          {/* Tier 1: Actors / Clients */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-sky-500/25 bg-sky-950/10 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-sky-300">
                  Author Client (Browser / Mobile)
                </span>
                <span className="font-mono text-[10px] text-sky-400/80">
                  HTTPS + JWT Cookie
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Signs up/in via NextAuth, writes letters in live-preview
                composer, toggles passcodes, pauses/deletes links from{" "}
                <code className="text-zinc-200">/dashboard</code>.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-amber-950/10 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-amber-300">
                  Recipient Client (Shareable Link)
                </span>
                <span className="font-mono text-[10px] text-amber-400/80">
                  HTTPS /l/[slug]
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Opens unique URL. Unlocks passcode gate if protected, then
                reveals lines via swipe, wheel, keyboard, and haptic feedback.
              </p>
            </div>
          </div>

          {/* Downward Flow Arrows */}
          <div className="grid grid-cols-2 gap-4 py-1">
            <div className="flex flex-col items-center text-[10px] font-mono text-zinc-500">
              <span>REST JSON &bull; Session Auth</span>
              <span className="text-zinc-600">&darr;</span>
            </div>
            <div className="flex flex-col items-center text-[10px] font-mono text-zinc-500">
              <span>SSR Metadata &bull; POST /unlock</span>
              <span className="text-zinc-600">&darr;</span>
            </div>
          </div>

          {/* Tier 2: Next.js 14 Application & Security Layer */}
          <div className="rounded-2xl border border-violet-500/25 bg-violet-950/10 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-violet-300">
                <Server className="h-4 w-4" />
                <span>Next.js 14 App Router (SSR + Serverless API Tier)</span>
              </div>
              <span className="font-mono text-[10px] text-violet-300/70">
                Node.js Runtime &bull; TypeScript Strict
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/75 p-3">
                <p className="font-medium text-zinc-200">Auth &amp; RBAC</p>
                <p className="text-zinc-400 mt-1">
                  NextAuth Credentials, JWT HTTP-only session, per-user{" "}
                  <code className="text-zinc-300">userId</code> ownership checks.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/75 p-3">
                <p className="font-medium text-zinc-200">Rate Limiter</p>
                <p className="text-zinc-400 mt-1">
                  In-memory sliding window (10 attempts/min per IP+slug) with{" "}
                  <code className="text-zinc-300">429 Retry-After</code>.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/75 p-3">
                <p className="font-medium text-zinc-200">Validation &amp; Crypto</p>
                <p className="text-zinc-400 mt-1">
                  Zod schema enforcement +{" "}
                  <code className="text-zinc-300">bcryptjs</code> password &amp;
                  passcode hashing.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/75 p-3">
                <p className="font-medium text-zinc-200">Health &amp; Recovery</p>
                <p className="text-zinc-400 mt-1">
                  <code className="text-zinc-300">/api/health</code> 4.5s probe +{" "}
                  <code className="text-zinc-300">DatabaseStatusGuard</code>{" "}
                  auto-polling overlay.
                </p>
              </div>
            </div>
          </div>

          {/* Downward Flow Arrow to ORM & DB */}
          <div className="flex flex-col items-center text-[10px] font-mono text-zinc-500 py-1">
            <span>Prisma ORM &bull; TLS Encrypted Postgres Wire Protocol</span>
            <span className="text-zinc-600">&darr;</span>
          </div>

          {/* Tier 3: Connection Pooling & Persistence Layer */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-5 rounded-2xl border border-zinc-800 bg-zinc-950/80 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-zinc-200">
                  Connection Routing (Prisma)
                </span>
                <span className="font-mono text-[10px] text-zinc-500">
                  Dual URL
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 flex items-center justify-between">
                  <span className="text-zinc-300 font-mono">DATABASE_URL</span>
                  <span className="text-emerald-300 font-mono text-[11px]">
                    PgBouncer :6543
                  </span>
                </div>
                <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 flex items-center justify-between">
                  <span className="text-zinc-300 font-mono">DIRECT_URL</span>
                  <span className="text-sky-300 font-mono text-[11px]">
                    Direct Session :5432
                  </span>
                </div>
              </div>
            </div>

            <div className="hidden md:flex md:col-span-1 items-center justify-center text-zinc-600 font-mono text-sm">
              &rarr;
            </div>

            <div className="md:col-span-6 rounded-2xl border border-emerald-500/25 bg-emerald-950/10 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
                  <Database className="h-4 w-4" />
                  <span>Supabase Managed PostgreSQL</span>
                </div>
                <span className="font-mono text-[10px] text-emerald-400/80">
                  ACID Persistence
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Stores <code className="text-zinc-200">User</code> accounts,{" "}
                <code className="text-zinc-200">Letter</code> payloads, bcrypt
                hashes, unique <code className="text-zinc-200">slug</code>{" "}
                indexes, publish toggles, and atomic{" "}
                <code className="text-zinc-200">viewCount</code> increments.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Security Flow & Cold-Boot Resilience Diagrams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Zero-Leakage Passcode Unlock Flow */}
        <div className="glass-panel rounded-3xl p-6 border border-zinc-800/80 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-amber-300 mb-1.5">
              <ShieldCheck className="h-4 w-4" />
              <span>Zero-Leakage Passcode Flow</span>
            </div>
            <h3 className="text-lg font-medium text-white">
              Secret lines never touch the client until unlocked
            </h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <FlowStep
              num="1"
              title="GET /l/[slug] (Server Component)"
              desc="Checks isPublished & passcodeHash. When locked, omits linesJson & endingWord from HTML/RSC payload."
            />
            <FlowStep
              num="2"
              title="POST /api/share/[slug]/unlock"
              desc="Enforces 10/min sliding-window rate limit per IP+slug and verifies passcode via bcrypt.compare()."
            />
            <FlowStep
              num="3"
              title="Unlock & Track Read"
              desc="Returns lines, endingWord, and endingSubtitle over HTTPS and atomically increments viewCount."
            />
          </div>
        </div>

        {/* Supabase Cold-Boot / Wakeup Flow */}
        <div className="glass-panel rounded-3xl p-6 border border-zinc-800/80 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-300 mb-1.5">
              <Database className="h-4 w-4" />
              <span>Supabase Pause &amp; Wake-Up Guard</span>
            </div>
            <h3 className="text-lg font-medium text-white">
              Graceful handling when free-tier DB sleeps
            </h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <FlowStep
              num="1"
              title="SSR Guard + GET /api/health"
              desc="Server pages catch DB connection errors cleanly; client guard runs a 4.5s timeout SELECT 1 probe."
            />
            <FlowStep
              num="2"
              title="Live Wake-Up Overlay"
              desc="On 503 or slow boot, shows live status logs, elapsed timer, manual Retry, and offline /demo option."
            />
            <FlowStep
              num="3"
              title="Automatic Recovery"
              desc="Polls every 5s until Supabase boots, displays latency, calls router.refresh(), and resumes seamlessly."
            />
          </div>
        </div>
      </div>

      {/* 3. Database Schema (ERD Diagram) */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-zinc-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-zinc-800/70">
          <div>
            <h3 className="text-base font-medium text-white">
              Database Schema (Entity-Relationship Diagram)
            </h3>
            <p className="text-xs text-zinc-400">
              One-to-many ownership with cascade deletion and indexed user queries
            </p>
          </div>
          <span className="text-[11px] font-mono text-zinc-500">
            prisma/schema.prisma
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* User Table */}
          <div className="md:col-span-5 rounded-2xl border border-zinc-800 bg-zinc-950/80 overflow-hidden">
            <div className="bg-zinc-900/90 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-white">
                User
              </span>
              <span className="text-[10px] font-mono text-zinc-500">table</span>
            </div>
            <div className="p-4 space-y-1.5 font-mono text-xs">
              <ErdRow field="id" type="String @id (cuid)" badge="PK" />
              <ErdRow field="name" type="String?" />
              <ErdRow field="email" type="String @unique" badge="UQ" />
              <ErdRow field="passwordHash" type="String (bcrypt)" />
              <ErdRow field="createdAt" type="DateTime" />
              <ErdRow field="updatedAt" type="DateTime" />
            </div>
          </div>

          {/* 1:N Connector */}
          <div className="md:col-span-1 flex flex-col items-center justify-center py-2">
            <span className="text-[10px] font-mono text-zinc-400 mb-1">
              1 : N
            </span>
            <svg viewBox="0 0 60 20" className="w-14 h-5 text-zinc-600 hidden md:block">
              <line
                x1="2"
                y1="10"
                x2="58"
                y2="10"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="6" cy="10" r="2.5" fill="currentColor" />
              <polyline
                points="52,4 58,10 52,16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <span className="text-[10px] font-mono text-zinc-600 mt-1">
              cascade
            </span>
          </div>

          {/* Letter Table */}
          <div className="md:col-span-5 rounded-2xl border border-zinc-800 bg-zinc-950/80 overflow-hidden">
            <div className="bg-zinc-900/90 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-white">
                Letter
              </span>
              <span className="text-[10px] font-mono text-zinc-500">table</span>
            </div>
            <div className="p-4 space-y-1.5 font-mono text-xs">
              <ErdRow field="id" type="String @id (cuid)" badge="PK" />
              <ErdRow field="slug" type="String @unique" badge="UQ" />
              <ErdRow field="title" type="String" />
              <ErdRow field="greeting" type="String" />
              <ErdRow field="linesJson" type="String (JSON[])" />
              <ErdRow field="endingWord" type="String" />
              <ErdRow field="endingSubtitle" type="String" />
              <ErdRow field="passcodeHash" type="String? (bcrypt)" />
              <ErdRow field="isPublished" type="Boolean" />
              <ErdRow field="viewCount" type="Int" />
              <ErdRow field="userId" type="String @@index" badge="FK" />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Tech Stack & ATS Engineering Matrix */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-zinc-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-zinc-800/70">
          <div>
            <h3 className="text-base sm:text-lg font-medium text-white">
              Tech Stack &amp; Engineering Capabilities
            </h3>
            <p className="text-xs text-zinc-400">
              Full-stack technologies, security primitives, and cloud
              architecture powering Whisper
            </p>
          </div>
          <span className="text-[11px] font-mono text-zinc-500">
            Production SaaS Stack
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              category: "Frontend & UI/UX",
              items: [
                "Next.js 14 (App Router)",
                "React 18 & TypeScript",
                "Server Components (SSR)",
                "Tailwind CSS",
                "Framer Motion",
                "Lenis Smooth Scroll",
                "Responsive Mobile-First UI",
              ],
            },
            {
              category: "Backend & APIs",
              items: [
                "Node.js Runtime",
                "RESTful API Route Handlers",
                "Zod Schema Validation",
                "Sliding-Window Rate Limiting",
                "Health Check Telemetry",
                "Graceful Cold-Start Recovery",
              ],
            },
            {
              category: "Auth & Security",
              items: [
                "NextAuth.js (Auth.js)",
                "Stateless JWT Sessions",
                "HTTP-Only Signed Cookies",
                "bcryptjs Password Hashing",
                "Ownership Access Control",
                "Zero-Leakage SSR Gate",
              ],
            },
            {
              category: "Database & Cloud",
              items: [
                "PostgreSQL (Supabase)",
                "Prisma ORM",
                "PgBouncer Connection Pooling",
                "Relational Modeling (1:N)",
                "Vercel Serverless Hosting",
                "Git CI/CD Workflow",
              ],
            },
          ].map((group) => (
            <div
              key={group.category}
              className="rounded-2xl border border-zinc-800/80 bg-zinc-950/65 p-4 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
                <KeyRound className="h-3.5 w-3.5 text-zinc-400" />
                <span>{group.category}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 text-[11px] text-zinc-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FlowStep({
  num,
  title,
  desc,
}: {
  num: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 font-mono text-[11px] text-zinc-200">
        {num}
      </span>
      <div>
        <p className="font-medium text-zinc-200">{title}</p>
        <p className="text-zinc-400 mt-0.5 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function ErdRow({
  field,
  type,
  badge,
}: {
  field: string;
  type: string;
  badge?: "PK" | "FK" | "UQ";
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5 border-b border-zinc-900 last:border-0">
      <div className="flex items-center gap-1.5">
        <span className="text-zinc-200">{field}</span>
        {badge && (
          <span
            className={`rounded px-1.5 py-0.2 text-[9px] ${
              badge === "PK"
                ? "bg-amber-950/70 text-amber-300 border border-amber-800/50"
                : badge === "FK"
                ? "bg-sky-950/70 text-sky-300 border border-sky-800/50"
                : "bg-zinc-900 text-zinc-400 border border-zinc-700"
            }`}
          >
            {badge}
          </span>
        )}
      </div>
      <span className="text-zinc-500 text-[11px]">{type}</span>
    </div>
  );
}
