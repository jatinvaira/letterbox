import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { isDatabaseUnavailableError, prisma } from "@/lib/prisma";
import { parseLinesJson } from "@/lib/letters";
import { WhisperReader } from "@/components/WhisperReader";
import { DatabaseWakingFallback } from "@/components/DatabaseWakingFallback";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "A private whisper",
  description: "Someone left a scroll-reveal letter for you.",
  robots: {
    index: false,
    follow: false,
  },
};

interface SharePageProps {
  params: { slug: string };
}

export default async function ShareLetterPage({ params }: SharePageProps) {
  let letter = null;
  let dbUnavailable = false;
  try {
    letter = await prisma.letter.findUnique({
      where: { slug: params.slug },
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      dbUnavailable = true;
    } else {
      throw error;
    }
  }

  if (dbUnavailable) {
    return (
      <main className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 bg-[#09090b] text-[#fafafa] ambient-glow">
        <DatabaseWakingFallback />
      </main>
    );
  }

  if (!letter || !letter.isPublished) {
    return (
      <main className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 bg-[#09090b] text-[#fafafa] ambient-glow text-center">
        <div className="glass-panel rounded-2xl p-8 max-w-sm w-full border border-zinc-800/80 flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-light text-white">
            whisper unavailable.
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            This letter may have been paused by its author or the link may be
            incorrect.
          </p>
          <Link
            href="/"
            className="mt-2 inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-xs font-medium text-zinc-950 hover:bg-zinc-200 transition-all"
          >
            Create your own whisper
          </Link>
        </div>
      </main>
    );
  }

  const hasPasscode = Boolean(letter.passcodeHash);

  if (hasPasscode) {
    return (
      <WhisperReader
        slug={letter.slug}
        greeting={letter.greeting}
        hasPasscode={true}
      />
    );
  }

  return (
    <WhisperReader
      slug={letter.slug}
      greeting={letter.greeting}
      hasPasscode={false}
      initialLines={parseLinesJson(letter.linesJson)}
      initialEndingWord={letter.endingWord}
      initialEndingSubtitle={letter.endingSubtitle}
      trackView={true}
    />
  );
}
