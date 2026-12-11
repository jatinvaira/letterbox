"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MousePointerClick,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { DEMO_CREDENTIALS } from "@/lib/letters";
import { notifyDatabaseUnavailable } from "@/lib/db-events";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const justRegistered = searchParams.get("registered") === "1";
  const demoParam = searchParams.get("demo") === "1";

  const [email, setEmail] = useState(
    demoParam ? DEMO_CREDENTIALS.email : ""
  );
  const [password, setPassword] = useState(
    demoParam ? DEMO_CREDENTIALS.password : ""
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [autofilled, setAutofilled] = useState(demoParam);
  const [copiedField, setCopiedField] = useState<"email" | "password" | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (demoParam) {
      setEmail(DEMO_CREDENTIALS.email);
      setPassword(DEMO_CREDENTIALS.password);
      setAutofilled(true);
    }
  }, [demoParam]);

  const performSignIn = async (
    targetEmail: string,
    targetPassword: string,
    demo = false
  ) => {
    if (demo) {
      setIsDemoLoading(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const result = await signIn("credentials", {
        email: targetEmail.trim().toLowerCase(),
        password: targetPassword,
        redirect: false,
      });

      if (result?.error === "DATABASE_UNAVAILABLE") {
        notifyDatabaseUnavailable(
          "Supabase database is waking up. Please wait while it boots..."
        );
        setError("Database is starting up — retrying automatically.");
      } else if (result?.error) {
        setError("Invalid email or password.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
      setIsDemoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || isLoading || isDemoLoading) return;
    await performSignIn(email, password, false);
  };

  const handleAutofillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError(null);
    setAutofilled(true);
  };

  const handleDemoSignIn = async () => {
    if (isLoading || isDemoLoading) return;
    handleAutofillDemo();
    await performSignIn(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password, true);
  };

  const handleCopy = async (
    e: React.MouseEvent,
    field: "email" | "password",
    value: string
  ) => {
    e.stopPropagation();
    handleAutofillDemo();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Main Login Form */}
      <div
        className={`lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 border transition-all duration-300 relative overflow-hidden ${
          autofilled
            ? "border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.08)]"
            : "border-zinc-800/80"
        }`}
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Account Access
            </p>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-white">
              welcome back.
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm mt-1.5">
              Sign in to compose, edit, and share your letters.
            </p>
          </div>
          {autofilled && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/50 px-3 py-1 text-[11px] text-emerald-300 shrink-0">
              <Check className="h-3 w-3" />
              Demo filled
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
          {justRegistered && (
            <div className="text-xs px-3.5 py-2.5 rounded-xl border bg-emerald-950/40 border-emerald-800/60 text-emerald-300">
              Account created! Sign in to start writing letters.
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
            >
              Email
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 w-4 h-4 text-zinc-500 pointer-events-none" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setAutofilled(false);
                }}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 bg-zinc-900/90 border border-zinc-800 rounded-xl text-base text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400 transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 w-4 h-4 text-zinc-500 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setAutofilled(false);
                }}
                placeholder="Your password..."
                className="w-full pl-10 pr-12 py-3 bg-zinc-900/90 border border-zinc-800 rounded-xl text-base text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                tabIndex={-1}
                className="absolute right-3 text-zinc-500 hover:text-zinc-300 p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-xs px-3.5 py-2.5 rounded-xl border bg-red-950/40 border-red-800/60 text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || isDemoLoading}
            className="mt-2 w-full py-3.5 px-5 rounded-xl font-medium text-sm text-zinc-950 bg-white hover:bg-zinc-200 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.12)]"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="pt-4 border-t border-zinc-800/60 text-center text-xs text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="text-white underline underline-offset-4 hover:text-zinc-200"
            >
              Create one free
            </Link>
          </p>
        </form>
      </div>

      {/* Right: Portfolio Demo Account Card (Click credentials to autofill!) */}
      <aside className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-7 border border-zinc-800/80 relative overflow-hidden flex flex-col gap-5">
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-44 w-44 rounded-full bg-rose-500/10 blur-3xl" />

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700/80 bg-zinc-900/80 px-2.5 py-1 text-[11px] text-zinc-300 mb-3">
            <Sparkles className="h-3 w-3 text-amber-300" />
            Instant Preview
          </span>
          <h2 className="text-lg font-medium text-white">Demo Account</h2>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            Pre-loaded with 4 sample letters (locked, open, and draft states).{" "}
            <span className="text-zinc-200">
              Click the credentials below to autofill
            </span>{" "}
            or sign in with one click.
          </p>
        </div>

        {/* Clickable credential box that autofills both Email & Password */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleAutofillDemo}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleAutofillDemo();
            }
          }}
          className={`group cursor-pointer space-y-2.5 rounded-2xl border p-4 transition-all ${
            autofilled
              ? "border-emerald-500/40 bg-emerald-950/15"
              : "border-zinc-800/90 bg-zinc-950/70 hover:border-zinc-600 hover:bg-zinc-900/70"
          }`}
          title="Click to autofill demo credentials into the login form"
        >
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
            <span className="inline-flex items-center gap-1 text-zinc-400 group-hover:text-white transition-colors">
              <MousePointerClick className="h-3 w-3" />
              {autofilled ? "Autofilled into form" : "Click anywhere to autofill"}
            </span>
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
              className="shrink-0 rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white transition-colors"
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
              className="shrink-0 rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white transition-colors"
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

        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={isLoading || isDemoLoading}
            onClick={handleDemoSignIn}
            className="w-full py-3 px-4 rounded-xl bg-white/10 border border-zinc-700 hover:bg-white/15 hover:border-zinc-500 text-sm font-medium text-white transition-all flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {isDemoLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Signing in to demo...</span>
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4 text-zinc-200" />
                <span>Autofill &amp; Sign In Now</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-4xl h-96 rounded-3xl glass-panel animate-pulse" />
          }
        >
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
