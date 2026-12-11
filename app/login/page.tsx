"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Navbar } from "@/components/Navbar";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const justRegistered = searchParams.get("registered") === "1";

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
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center text-center">
      <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-white mb-2">
        welcome back.
      </h1>
      <p className="text-zinc-500 text-xs sm:text-sm mb-8">
        sign in to write and manage your letters
      </p>

      <form
        onSubmit={handleSubmit}
        className="w-full glass-panel rounded-2xl p-6 sm:p-8 flex flex-col gap-4 text-left border border-zinc-800/80"
      >
        {justRegistered && (
          <div className="text-xs px-3.5 py-2.5 rounded-lg border bg-emerald-950/40 border-emerald-800/60 text-emerald-300">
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
              onChange={(e) => setEmail(e.target.value)}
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
              onChange={(e) => setPassword(e.target.value)}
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
          <div className="text-xs px-3.5 py-2.5 rounded-lg border bg-red-950/40 border-red-800/60 text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 w-full py-3 px-5 rounded-xl font-medium text-sm text-zinc-950 bg-white hover:bg-zinc-200 disabled:opacity-40 transition-all flex items-center justify-center gap-2"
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

        <p className="pt-3 border-t border-zinc-800/60 text-center text-xs text-zinc-400">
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
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md h-80 rounded-2xl glass-panel animate-pulse" />
          }
        >
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
