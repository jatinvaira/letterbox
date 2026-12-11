"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Feather, LogOut, LayoutDashboard, ArrowRight, Github } from "lucide-react";

export function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-900/80 bg-[#09090b]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/90 text-zinc-200 shadow-inner">
            <Feather className="h-4 w-4" />
          </span>
          <span className="text-lg font-light tracking-tight">whisper.</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4 text-sm">
          <Link
            href="/demo"
            className="hidden sm:inline-flex px-3 py-1.5 text-zinc-400 hover:text-white transition-colors"
          >
            Live Demo
          </Link>
          <a
            href="https://github.com/jatinvaira/letterbox"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-zinc-400 hover:text-white transition-colors"
            title="View source on GitHub"
          >
            <Github className="h-4 w-4" />
            <span className="text-xs">GitHub</span>
          </a>

          {status === "loading" ? (
            <div className="h-9 w-28 rounded-xl bg-zinc-900 animate-pulse" />
          ) : session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-all"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-2 text-xs sm:text-sm text-zinc-300 hover:text-white transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-zinc-950 hover:bg-zinc-200 transition-all shadow-sm"
              >
                <span>Start free</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
