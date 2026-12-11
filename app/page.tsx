import Link from "next/link";
import {
  ArrowRight,
  Lock,
  Sparkles,
  Share2,
  Feather,
  Infinity as InfinityIcon,
  Smartphone,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { getAuthSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getAuthSession();
  const isLoggedIn = Boolean(session?.user?.id);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow">
      <Navbar />

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 px-3.5 py-1.5 text-xs text-zinc-300 mb-8 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
            <span>Free &amp; open-source • Unlimited letters</span>
          </div>

          <h1 className="max-w-3xl text-4xl sm:text-6xl md:text-7xl font-light tracking-tight text-white leading-[1.1]">
            Send letters that{" "}
            <span className="font-poem italic font-normal text-zinc-200">
              breathe
            </span>{" "}
            one line at a time.
          </h1>

          <p className="mt-6 max-w-xl text-sm sm:text-base text-zinc-400 leading-relaxed">
            Whisper turns heartfelt notes, apologies, wishes, and confessions into
            intimate scroll-reveal experiences. Protect them with a secret
            passcode or share an open link—completely free, forever.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
            <Link
              href={isLoggedIn ? "/dashboard" : "/register"}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-medium text-zinc-950 hover:bg-zinc-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.12)]"
            >
              <span>
                {isLoggedIn ? "Go to your letters" : "Create your first letter"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/demo"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-6 py-3.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-all"
            >
              <span>Try live experience</span>
            </Link>
          </div>

          {/* Interactive Visual Preview Mockup */}
          <div className="mt-16 sm:mt-20 w-full max-w-2xl glass-panel rounded-3xl p-6 sm:p-10 text-center relative overflow-hidden">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-zinc-500 pb-5 border-b border-zinc-800/70">
              <span className="flex items-center gap-1.5">
                <Lock className="h-3 w-3" />
                whisper.link/l/x8K2mP
              </span>
              <span>3 / 4</span>
            </div>

            <div className="py-10 sm:py-12 flex flex-col items-center gap-5">
              <p className="font-poem text-lg sm:text-2xl text-zinc-500/80 blur-[0.4px]">
                Some words are too delicate for a chat bubble.
              </p>
              <p className="font-poem text-lg sm:text-2xl text-zinc-500/90 blur-[0.3px]">
                They deserve quiet air and unhurried time.
              </p>
              <p className="font-poem text-2xl sm:text-3xl text-white drop-shadow-[0_0_25px_rgba(255,255,255,0.22)]">
                One breath, one scroll, one honest line at a time.
              </p>

              <div className="mt-6 flex flex-col items-center">
                <span className="font-serif ending-text-gradient text-2xl sm:text-4xl font-bold tracking-[0.18em] uppercase">
                  Always
                </span>
                <div className="w-20 h-[1px] bg-gradient-to-r from-transparent via-zinc-500 to-transparent my-3" />
                <span className="text-[10px] tracking-widest uppercase text-zinc-500">
                  with all my sincerity.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pb-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            <FeatureCard
              icon={<Feather className="h-5 w-5" />}
              title="Line-by-Line Reveal"
              description="Each scroll, swipe, or key press unveils a single line while gently dimming previous ones—keeping the focus on what matters."
            />
            <FeatureCard
              icon={<Lock className="h-5 w-5" />}
              title="Optional Passcode Lock"
              description="Add a private passcode verified server-side with rate-limiting, or keep your link open for instant reading."
            />
            <FeatureCard
              icon={<InfinityIcon className="h-5 w-5" />}
              title="Unlimited & Free Forever"
              description="Create, edit, pause, and manage as many letters as you want from your personal dashboard at zero cost."
            />
            <FeatureCard
              icon={<Share2 className="h-5 w-5" />}
              title="Unique Shareable Links"
              description="Every letter receives a clean, short URL you can copy in one click and send over text, email, or DM."
            />
            <FeatureCard
              icon={<Smartphone className="h-5 w-5" />}
              title="Mobile-First & Haptics"
              description="Built for phones with 100dvh layout, smooth swipe gestures, tactile vibration feedback, and pure obsidian dark mode."
            />
            <FeatureCard
              icon={<Sparkles className="h-5 w-5" />}
              title="Signature Ending Word"
              description="Close your letter with a luminous serif finale and a custom closing whisper tailored to your message."
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-900/80 py-8 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="text-zinc-300 font-light tracking-wide">
              whisper.
            </span>
            <span>— Intimate scroll-reveal letters</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/demo" className="hover:text-zinc-300 transition-colors">
              Demo
            </Link>
            <Link href="/login" className="hover:text-zinc-300 transition-colors">
              Sign in
            </Link>
            <Link
              href="/register"
              className="hover:text-zinc-300 transition-colors"
            >
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="glass-panel rounded-2xl p-6 flex flex-col gap-3 border border-zinc-800/70">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-zinc-200">
        {icon}
      </div>
      <h3 className="text-base font-medium text-white">{title}</h3>
      <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
    </div>
  );
}
