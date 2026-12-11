"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { notifyDatabaseUnavailable } from "@/lib/db-events";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (res.status === 503) {
        notifyDatabaseUnavailable(
          "Supabase database is waking up. Please wait a moment."
        );
        setError("Database is starting up — retrying automatically.");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not create account.");
        return;
      }

      const signInResult = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (signInResult?.error) {
        router.push("/login?registered=1");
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
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Pitch */}
          <div className="lg:col-span-5 flex flex-col gap-5 text-left px-1">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-1 text-xs text-zinc-300">
              <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
              Free forever
            </span>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-white leading-tight">
              Give your words a{" "}
              <span className="font-poem italic text-zinc-200">quiet</span>{" "}
              room of their own.
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Create an account in seconds and start writing intimate
              scroll-reveal letters.
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-zinc-300 pt-1">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-zinc-400 shrink-0" />
                <span>Unlimited letters &amp; unique shareable links</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-zinc-400 shrink-0" />
                <span>Optional server-verified passcode protection</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-zinc-400 shrink-0" />
                <span>Edit, pause, or revoke any link anytime</span>
              </li>
            </ul>
          </div>

          {/* Right Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-4 text-left border border-zinc-800/80 relative overflow-hidden"
          >
            <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />

            <div className="mb-2">
              <h2 className="text-2xl font-light text-white">begin writing.</h2>
              <p className="text-xs text-zinc-500 mt-1">
                Create your free Whisper account
              </p>
            </div>

            <div>
              <label
                htmlFor="register-name"
                className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
              >
                Name <span className="text-zinc-600">(optional)</span>
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 w-4 h-4 text-zinc-500 pointer-events-none" />
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full pl-10 pr-4 py-3 bg-zinc-900/90 border border-zinc-800 rounded-xl text-base text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
              >
                Email
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 w-4 h-4 text-zinc-500 pointer-events-none" />
                <input
                  id="register-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-zinc-900/90 border border-zinc-800 rounded-xl text-base text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 w-4 h-4 text-zinc-500 pointer-events-none" />
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters..."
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
              disabled={isLoading}
              className="mt-2 w-full py-3.5 px-5 rounded-xl font-medium text-sm text-zinc-950 bg-white hover:bg-zinc-200 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.12)]"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create free account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-3 border-t border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-400">
              <span>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-white underline underline-offset-4 hover:text-zinc-200"
                >
                  Sign in
                </Link>
              </span>
              <Link
                href="/login"
                className="text-zinc-400 hover:text-white transition-colors"
              >
                Use Demo Account &rarr;
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
