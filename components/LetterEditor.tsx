"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Unlock,
  AlignLeft,
  List,
} from "lucide-react";
import type { LetterDTO } from "@/lib/letters";
import { notifyDatabaseUnavailable } from "@/lib/db-events";

interface LetterEditorProps {
  mode: "create" | "edit";
  initialLetter?: LetterDTO;
  justCreated?: boolean;
}

export function LetterEditor({
  mode,
  initialLetter,
  justCreated = false,
}: LetterEditorProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialLetter?.title ?? "");
  const [greeting, setGreeting] = useState(initialLetter?.greeting ?? "hello.");
  const [lines, setLines] = useState<string[]>(
    initialLetter?.lines?.length ? initialLetter.lines : [""]
  );
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState(
    initialLetter?.lines?.join("\n") ?? ""
  );
  const [endingWord, setEndingWord] = useState(
    initialLetter?.endingWord ?? "Forever"
  );
  const [endingSubtitle, setEndingSubtitle] = useState(
    initialLetter?.endingSubtitle ?? "with all my sincerity."
  );

  const [usePasscode, setUsePasscode] = useState(
    initialLetter?.hasPasscode ?? false
  );
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [isPublished, setIsPublished] = useState(
    initialLetter?.isPublished ?? true
  );

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(justCreated);
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined" && initialLetter?.slug
      ? `${window.location.origin}/l/${initialLetter.slug}`
      : initialLetter?.slug
      ? `/l/${initialLetter.slug}`
      : "";

  const handleToggleBulkMode = () => {
    if (!bulkMode) {
      setBulkText(lines.filter((l) => l.trim().length > 0).join("\n"));
      setBulkMode(true);
    } else {
      const parsed = bulkText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      setLines(parsed.length > 0 ? parsed : [""]);
      setBulkMode(false);
    }
  };

  const handleLineChange = (idx: number, value: string) => {
    setLines((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const handleAddLine = (afterIdx?: number) => {
    setLines((prev) => {
      if (afterIdx === undefined) return [...prev, ""];
      const next = [...prev];
      next.splice(afterIdx + 1, 0, "");
      return next;
    });
  };

  const handleRemoveLine = (idx: number) => {
    setLines((prev) => {
      if (prev.length <= 1) return [""];
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleMoveLine = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= lines.length) return;
    setLines((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  const handleCopyLink = async () => {
    if (!initialLetter?.slug) return;
    const url = `${window.location.origin}/l/${initialLetter.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const cleanLines = (
      bulkMode
        ? bulkText.split("\n").map((l) => l.trim())
        : lines.map((l) => l.trim())
    ).filter(Boolean);

    if (!title.trim()) {
      setError("Please enter a title for your letter.");
      return;
    }
    if (cleanLines.length === 0) {
      setError("Please add at least one line to your letter.");
      return;
    }
    if (!endingWord.trim()) {
      setError("Please enter an ending word.");
      return;
    }
    if (
      mode === "create" &&
      usePasscode &&
      passcode.trim().length === 0
    ) {
      setError("Enter a passcode or turn off passcode protection.");
      return;
    }
    if (
      mode === "edit" &&
      usePasscode &&
      !initialLetter?.hasPasscode &&
      passcode.trim().length === 0
    ) {
      setError("Enter a passcode to enable passcode protection.");
      return;
    }

    setIsSaving(true);
    setError(null);
    setSavedNotice(false);

    try {
      const payload: Record<string, unknown> = {
        title: title.trim(),
        greeting: greeting.trim() || "hello.",
        lines: cleanLines,
        endingWord: endingWord.trim(),
        endingSubtitle: endingSubtitle.trim(),
        isPublished,
      };

      if (!usePasscode) {
        payload.removePasscode = true;
      } else if (passcode.trim().length > 0) {
        payload.passcode = passcode.trim();
      }

      const endpoint =
        mode === "create"
          ? "/api/letters"
          : `/api/letters/${initialLetter?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.status === 503) {
        notifyDatabaseUnavailable(
          "Database is waking up. Please wait while Supabase boots..."
        );
        setError("Database is starting up — retrying automatically.");
        return;
      }

      if (!res.ok) {
        setError(data.error || "Could not save letter.");
        return;
      }

      if (mode === "create") {
        router.push(`/dashboard/letters/${data.letter.id}?created=1`);
        router.refresh();
      } else {
        setPasscode("");
        setSavedNotice(true);
        router.refresh();
      }
    } catch {
      setError("Network error while saving. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const previewLines = (
    bulkMode
      ? bulkText.split("\n").map((l) => l.trim())
      : lines.map((l) => l.trim())
  ).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-light text-white">
              {mode === "create" ? "Write a new whisper" : "Edit whisper"}
            </h1>
          </div>
        </div>

        {mode === "edit" && initialLetter && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-all"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Link copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy share link</span>
                </>
              )}
            </button>
            <Link
              href={`/l/${initialLetter.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-zinc-950 hover:bg-zinc-200 transition-all"
            >
              <span>Open link</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {savedNotice && initialLetter && (
        <div className="mb-6 glass-panel rounded-2xl p-4 sm:p-5 border border-emerald-800/50 bg-emerald-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-300">
              {justCreated
                ? "Your whisper is ready to share!"
                : "Changes saved."}
            </p>
            <p className="text-xs text-zinc-400 mt-1 font-mono break-all">
              {shareUrl}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-4 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/30 transition-all"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy shareable URL</span>
              </>
            )}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 glass-panel rounded-2xl p-5 sm:p-7 flex flex-col gap-6 border border-zinc-800/80"
        >
          {/* Basic Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="letter-title"
                className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
              >
                Title <span className="text-zinc-600">(private to you)</span>
              </label>
              <input
                id="letter-title"
                type="text"
                required
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. For your big day"
                className="w-full px-3.5 py-2.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400"
              />
            </div>

            <div>
              <label
                htmlFor="letter-greeting"
                className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
              >
                Opening Greeting
              </label>
              <input
                id="letter-greeting"
                type="text"
                maxLength={60}
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
                placeholder="hello."
                className="w-full px-3.5 py-2.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400"
              />
            </div>
          </div>

          {/* Lines Composer */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs uppercase tracking-wider text-zinc-400 font-medium">
                Letter Lines{" "}
                <span className="text-zinc-600">
                  (revealed one per scroll)
                </span>
              </label>
              <button
                type="button"
                onClick={handleToggleBulkMode}
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1 transition-colors"
              >
                {bulkMode ? (
                  <>
                    <List className="h-3.5 w-3.5" />
                    <span>Line-by-line mode</span>
                  </>
                ) : (
                  <>
                    <AlignLeft className="h-3.5 w-3.5" />
                    <span>Paste / bulk edit</span>
                  </>
                )}
              </button>
            </div>

            {bulkMode ? (
              <div>
                <textarea
                  rows={8}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={"Write or paste each line on a new line...\nEvery line becomes one scroll step."}
                  className="w-full px-4 py-3 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400 leading-relaxed"
                />
                <p className="mt-1.5 text-[11px] text-zinc-500">
                  Each non-empty line creates one reveal step ({previewLines.length}{" "}
                  {previewLines.length === 1 ? "line" : "lines"}).
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {lines.map((line, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 text-right text-xs font-mono text-zinc-600 shrink-0">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      maxLength={500}
                      value={line}
                      onChange={(e) => handleLineChange(idx, e.target.value)}
                      placeholder={`Line ${idx + 1}...`}
                      className="flex-1 px-3.5 py-2.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400"
                    />
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveLine(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 disabled:opacity-25"
                        aria-label="Move line up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveLine(idx, 1)}
                        disabled={idx === lines.length - 1}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 disabled:opacity-25"
                        aria-label="Move line down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(idx)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/40"
                        aria-label="Remove line"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => handleAddLine()}
                  className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-zinc-800 py-2.5 text-xs text-zinc-400 hover:text-white hover:border-zinc-600 hover:bg-zinc-900/50 transition-all"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add another line</span>
                </button>
              </div>
            )}
          </div>

          {/* Ending Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-800/70">
            <div>
              <label
                htmlFor="ending-word"
                className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
              >
                Ending Word
              </label>
              <input
                id="ending-word"
                type="text"
                required
                maxLength={60}
                value={endingWord}
                onChange={(e) => setEndingWord(e.target.value)}
                placeholder="e.g. Forever, Always, Sorry"
                className="w-full px-3.5 py-2.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400"
              />
            </div>

            <div>
              <label
                htmlFor="ending-subtitle"
                className="block text-xs uppercase tracking-wider text-zinc-400 font-medium mb-2"
              >
                Closing Whisper <span className="text-zinc-600">(optional)</span>
              </label>
              <input
                id="ending-subtitle"
                type="text"
                maxLength={120}
                value={endingSubtitle}
                onChange={(e) => setEndingSubtitle(e.target.value)}
                placeholder="with all my sincerity."
                className="w-full px-3.5 py-2.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400"
              />
            </div>
          </div>

          {/* Privacy & Link Controls */}
          <div className="pt-4 border-t border-zinc-800/70 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300">
                  {usePasscode ? (
                    <Lock className="h-4 w-4" />
                  ) : (
                    <Unlock className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    Passcode Protection
                  </p>
                  <p className="text-xs text-zinc-500">
                    {usePasscode
                      ? "Recipients must enter a passcode before reading."
                      : "Anyone with the shareable link can open directly."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={usePasscode}
                onClick={() => setUsePasscode((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                  usePasscode
                    ? "bg-white border-white"
                    : "bg-zinc-800 border-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full transition-transform ${
                    usePasscode
                      ? "translate-x-5 bg-zinc-950"
                      : "translate-x-0 bg-zinc-400"
                  }`}
                />
              </button>
            </div>

            {usePasscode && (
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 w-4 h-4 text-zinc-500 pointer-events-none" />
                <input
                  type={showPasscode ? "text" : "password"}
                  maxLength={100}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder={
                    mode === "edit" && initialLetter?.hasPasscode
                      ? "Passcode is set (leave blank to keep current)"
                      : "Enter secret passcode for recipient..."
                  }
                  className="w-full pl-10 pr-12 py-2.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((p) => !p)}
                  tabIndex={-1}
                  className="absolute right-3 text-zinc-500 hover:text-zinc-300 p-1"
                  aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
                >
                  {showPasscode ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 pt-2">
              <div>
                <p className="text-sm font-medium text-white">Link Active</p>
                <p className="text-xs text-zinc-500">
                  Pause anytime to temporarily hide this letter.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isPublished}
                onClick={() => setIsPublished((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                  isPublished
                    ? "bg-emerald-500 border-emerald-400"
                    : "bg-zinc-800 border-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    isPublished ? "translate-x-5" : "translate-x-0"
                  }`}
                />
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
            disabled={isSaving}
            className="w-full py-3 px-5 rounded-xl font-medium text-sm text-zinc-950 bg-white hover:bg-zinc-200 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            {isSaving ? (
              <>
                <span className="w-4 h-4 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>
                  {mode === "create"
                    ? "Publish & generate share link"
                    : "Save changes"}
                </span>
              </>
            )}
          </button>
        </form>

        {/* Live Preview Column */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-4">
          <div className="glass-panel rounded-2xl p-6 border border-zinc-800/80 text-center flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-[11px] uppercase tracking-widest text-zinc-500 pb-4 border-b border-zinc-800/70">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                Live Preview
              </span>
              <span>
                {usePasscode ? "Passcode locked" : "Open link"}
              </span>
            </div>

            {usePasscode && (
              <div className="w-full mt-5 pb-5 border-b border-zinc-800/60 flex flex-col items-center">
                <p className="text-2xl font-light text-white mb-1">
                  {greeting.trim() || "hello."}
                </p>
                <p className="text-[11px] text-zinc-500 mb-3">
                  enter passcode to unlock
                </p>
                <div className="w-full max-w-xs rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs text-zinc-500 flex items-center gap-2">
                  <Lock className="h-3 w-3" />
                  <span>••••••••</span>
                </div>
              </div>
            )}

            <div
              data-lenis-prevent
              className="w-full py-6 flex flex-col items-center gap-3.5 max-h-80 overflow-y-auto no-scrollbar"
            >
              {previewLines.length === 0 ? (
                <p className="text-xs text-zinc-600 italic py-6">
                  Your lines will appear here as you write...
                </p>
              ) : (
                previewLines.map((line, idx) => {
                  const isLast = idx === previewLines.length - 1;
                  return (
                    <p
                      key={idx}
                      className={`font-poem text-lg sm:text-xl leading-relaxed transition-all ${
                        isLast ? "text-white" : "text-zinc-500"
                      }`}
                    >
                      {line}
                    </p>
                  );
                })
              )}
            </div>

            <div className="w-full pt-5 border-t border-zinc-800/70 flex flex-col items-center">
              <h2 className="font-serif ending-text-gradient text-2xl sm:text-3xl font-bold tracking-[0.16em] uppercase">
                {endingWord.trim() || "Forever"}
              </h2>
              <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-zinc-500 to-transparent my-3" />
              {endingSubtitle.trim() && (
                <p className="text-[10px] tracking-widest uppercase text-zinc-500">
                  {endingSubtitle.trim()}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
