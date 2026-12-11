"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Feather,
  Link2,
  Lock,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  Trash2,
  Unlock,
} from "lucide-react";
import type { LetterDTO } from "@/lib/letters";
import { notifyDatabaseUnavailable } from "@/lib/db-events";

interface DashboardClientProps {
  initialLetters: LetterDTO[];
  userName: string;
}

export function DashboardClient({
  initialLetters,
  userName,
}: DashboardClientProps) {
  const [letters, setLetters] = useState<LetterDTO[]>(initialLetters);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredLetters = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return letters;
    return letters.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.endingWord.toLowerCase().includes(q) ||
        l.slug.toLowerCase().includes(q)
    );
  }, [letters, search]);

  const totalViews = useMemo(
    () => letters.reduce((acc, l) => acc + l.viewCount, 0),
    [letters]
  );

  const activeCount = useMemo(
    () => letters.filter((l) => l.isPublished).length,
    [letters]
  );

  const handleCopy = async (letter: LetterDTO) => {
    const url = `${window.location.origin}/l/${letter.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(letter.id);
      setTimeout(() => setCopiedId((curr) => (curr === letter.id ? null : curr)), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleTogglePublished = async (letter: LetterDTO) => {
    if (busyId) return;
    setBusyId(letter.id);
    try {
      const res = await fetch(`/api/letters/${letter.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !letter.isPublished }),
      });
      if (res.status === 503) {
        notifyDatabaseUnavailable("Database is waking up. Please retry in a moment.");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setLetters((prev) =>
          prev.map((item) => (item.id === letter.id ? data.letter : item))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/letters/${id}`, { method: "DELETE" });
      if (res.status === 503) {
        notifyDatabaseUnavailable("Database is waking up. Please retry in a moment.");
        return;
      }
      if (res.ok) {
        setLetters((prev) => prev.filter((item) => item.id !== id));
        setConfirmDeleteId(null);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">
            Dashboard
          </p>
          <h1 className="text-2xl sm:text-3xl font-light text-white">
            Welcome back, <span className="text-zinc-300">{userName}</span>
          </h1>
        </div>

        <Link
          href="/dashboard/letters/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-zinc-950 hover:bg-zinc-200 transition-all shadow-lg"
        >
          <Plus className="h-4 w-4" />
          <span>New letter</span>
        </Link>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-zinc-800/70 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">
              Letters
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-light text-white">
              {letters.length}
            </p>
          </div>
          <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 text-zinc-400">
            <Feather className="h-4 w-4" />
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-zinc-800/70 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">
              Active Links
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-light text-white">
              {activeCount}
            </p>
          </div>
          <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 text-zinc-400">
            <Link2 className="h-4 w-4" />
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-zinc-800/70 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">
              Total Reads
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-light text-white">
              {totalViews}
            </p>
          </div>
          <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 text-zinc-400">
            <Eye className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Search */}
      {letters.length > 0 && (
        <div className="relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search letters by title or ending word..."
            className="w-full pl-10 pr-4 py-3 bg-zinc-900/70 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
          />
        </div>
      )}

      {/* Letters List / Empty State */}
      {letters.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 sm:p-16 text-center flex flex-col items-center border border-zinc-800/70">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-300 mb-5">
            <Feather className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-light text-white mb-2">
            No letters yet
          </h2>
          <p className="text-sm text-zinc-400 max-w-md mb-7">
            Craft your first scroll-reveal letter, optionally protect it with a
            secret passcode, and share the link anywhere.
          </p>
          <Link
            href="/dashboard/letters/new"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-zinc-950 hover:bg-zinc-200 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Write your first letter</span>
          </Link>
        </div>
      ) : filteredLetters.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-zinc-400">
          No letters match &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLetters.map((letter) => (
            <article
              key={letter.id}
              className="glass-panel glass-card-hover rounded-2xl p-5 sm:p-6 border border-zinc-800/80 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-medium text-white line-clamp-1">
                      {letter.title}
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {letter.lines.length}{" "}
                      {letter.lines.length === 1 ? "line" : "lines"} &bull;
                      Ends with{" "}
                      <span className="font-serif text-zinc-300 uppercase tracking-wider">
                        {letter.endingWord}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] border ${
                        letter.hasPasscode
                          ? "border-zinc-700 bg-zinc-900 text-zinc-300"
                          : "border-zinc-800 bg-zinc-900/50 text-zinc-400"
                      }`}
                    >
                      {letter.hasPasscode ? (
                        <>
                          <Lock className="h-3 w-3" />
                          <span>Locked</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="h-3 w-3" />
                          <span>Open</span>
                        </>
                      )}
                    </span>

                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] border ${
                        letter.isPublished
                          ? "border-emerald-800/60 bg-emerald-950/40 text-emerald-300"
                          : "border-amber-800/60 bg-amber-950/40 text-amber-300"
                      }`}
                    >
                      {letter.isPublished ? "Active" : "Paused"}
                    </span>
                  </div>
                </div>

                {/* First line snippet */}
                {letter.lines[0] && (
                  <p className="mt-4 font-poem text-base text-zinc-400 italic line-clamp-2 border-l-2 border-zinc-800 pl-3">
                    &ldquo;{letter.lines[0]}&rdquo;
                  </p>
                )}

                {/* Shareable URL bar */}
                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-zinc-800/90 bg-zinc-900/70 px-3 py-2">
                  <span className="text-xs font-mono text-zinc-400 truncate">
                    /l/{letter.slug}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(letter)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-200 hover:text-white shrink-0"
                  >
                    {copiedId === letter.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-800/70">
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                  <Eye className="h-3.5 w-3.5" />
                  <span>
                    {letter.viewCount}{" "}
                    {letter.viewCount === 1 ? "read" : "reads"}
                  </span>
                </span>

                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/l/${letter.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                    title="Open shareable link"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open</span>
                  </Link>

                  <Link
                    href={`/dashboard/letters/${letter.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                    title="Edit letter"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Link>

                  <button
                    type="button"
                    disabled={busyId === letter.id}
                    onClick={() => handleTogglePublished(letter)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors disabled:opacity-40"
                    title={
                      letter.isPublished
                        ? "Pause shareable link"
                        : "Activate shareable link"
                    }
                  >
                    {letter.isPublished ? (
                      <PauseCircle className="h-3.5 w-3.5" />
                    ) : (
                      <PlayCircle className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {confirmDeleteId === letter.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busyId === letter.id}
                        onClick={() => handleDelete(letter.id)}
                        className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-500 transition-colors"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-zinc-800 px-2 py-1.5 text-xs text-zinc-400 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(letter.id)}
                      className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900/70 p-1.5 text-zinc-400 hover:text-red-400 hover:border-red-900/60 hover:bg-red-950/30 transition-colors"
                      title="Delete letter"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
