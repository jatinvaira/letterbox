import Link from "next/link";
import {
  ArrowRight,
  Code2,
  ExternalLink,
  Feather,
  Github,
  Globe,
  Infinity as InfinityIcon,
  Lock,
  Share2,
  Smartphone,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { getAuthSession } from "@/lib/auth";
import {
  ArchitectureDiagramsSection,
  InteractiveHeroPreview,
  LandingDemoAccessCard,
} from "@/components/LandingShowcase";

export default async function HomePage() {
  const session = await getAuthSession();
  const isLoggedIn = Boolean(session?.user?.id);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow relative overflow-x-clip">
      {/* Subtle atmospheric dot backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)] opacity-60" />

      <Navbar />

      <main className="flex-1 flex flex-col relative z-10">
        {/* Hero Section */}
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-14 pb-16 sm:pt-24 sm:pb-24 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800/90 bg-zinc-900/75 px-4 py-1.5 text-xs text-zinc-300 mb-8 backdrop-blur-md shadow-lg">
            <Sparkles className="h-3.5 w-3.5 text-amber-300/90" />
            <span>Free &amp; open-source &bull; Unlimited letters</span>
          </div>

          <h1 className="max-w-4xl text-4xl sm:text-6xl md:text-7xl font-light tracking-tight text-white leading-[1.08]">
            Send letters that{" "}
            <span className="font-poem italic font-normal text-zinc-200 drop-shadow-[0_0_25px_rgba(255,255,255,0.18)]">
              breathe
            </span>{" "}
            one line at a time.
          </h1>

          <p className="mt-6 max-w-xl text-sm sm:text-base text-zinc-400 leading-relaxed">
            Whisper transforms heartfelt notes, apologies, wishes, and
            confessions into quiet scroll-reveal experiences. Protect them with
            a secret passcode or share an open link—completely free, forever.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
            <Link
              href={isLoggedIn ? "/dashboard" : "/register"}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-medium text-zinc-950 hover:bg-zinc-200 transition-all shadow-[0_0_35px_rgba(255,255,255,0.16)]"
            >
              <span>
                {isLoggedIn ? "Go to your letters" : "Create your first letter"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/demo"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/75 px-6 py-3.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-all"
            >
              <span>Try live experience</span>
            </Link>

            {!isLoggedIn && (
              <Link
                href="/login?demo=1"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800/70 bg-zinc-950/60 px-5 py-3.5 text-sm font-medium text-zinc-300 hover:border-zinc-700 hover:text-white transition-all"
              >
                <UserCheck className="h-4 w-4 text-zinc-400" />
                <span>Demo account</span>
              </Link>
            )}
          </div>

          <InteractiveHeroPreview />
        </section>

        {/* Demo Account & Click-to-Autofill Section */}
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pb-20">
          <LandingDemoAccessCard isLoggedIn={isLoggedIn} />
        </section>

        {/* How It Works */}
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pb-20">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Workflow
            </p>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              From thought to shareable link in under a minute
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StepCard
              step="01"
              title="Sign in or try demo"
              description="Create a free account or autofill the Demo Account to explore pre-loaded sample letters right away."
            />
            <StepCard
              step="02"
              title="Compose line by line"
              description="Write step-by-step or paste multiline text. Customize the greeting, ending serif word, and closing subtitle."
            />
            <StepCard
              step="03"
              title="Lock or leave open"
              description="Optionally protect with a passcode hashed via bcrypt and guarded by a 10/min rate limiter."
            />
            <StepCard
              step="04"
              title="Share & reveal"
              description="Send your short /l/ link. Recipients scroll or swipe to reveal each line with gentle mobile haptics."
            />
          </div>
        </section>

        {/* Detailed Engineering & Architecture Diagrams */}
        <ArchitectureDiagramsSection />

        {/* Feature Grid */}
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pb-24">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Designed for intimacy
            </p>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              Everything you need, nothing in the way
            </h2>
          </div>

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

        {/* Dedicated Creator / Author Card */}
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 pb-20">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-zinc-800/80 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />

            <div className="flex items-start sm:items-center gap-4 relative">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-zinc-700/80 bg-zinc-900 text-lg font-light tracking-wider text-white shadow-inner">
                JV
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-1">
                  Built By
                </p>
                <h2 className="text-xl sm:text-2xl font-light text-white">
                  Jatin Vaira
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-zinc-400 max-w-xl leading-relaxed">
                  Crafted as an open-source, free SaaS blending atmospheric
                  typography with full-stack Next.js, Prisma, and Supabase
                  architecture. Explore more work or inspect the source code.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 relative">
              <a
                href="https://folio.vaira.cc"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-medium text-zinc-950 hover:bg-zinc-200 transition-all shadow-[0_0_25px_rgba(255,255,255,0.12)]"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>folio.vaira.cc</span>
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>

              <a
                href="https://github.com/jatinvaira"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/90 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-all"
              >
                <Github className="h-3.5 w-3.5" />
                <span>@jatinvaira</span>
              </a>

              <a
                href="https://github.com/jatinvaira/letterbox"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-white transition-all"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Source Repo</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-zinc-900/80 py-8 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="text-zinc-300 font-light tracking-wide">
              whisper.
            </span>
            <span>&mdash; Built by</span>
            <a
              href="https://folio.vaira.cc"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-300 hover:text-white underline underline-offset-4 transition-colors"
            >
              Jatin Vaira
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href="https://folio.vaira.cc"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-300 transition-colors"
            >
              Portfolio
            </a>
            <a
              href="https://github.com/jatinvaira"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-300 transition-colors"
            >
              GitHub
            </a>
            <Link href="/demo" className="hover:text-zinc-300 transition-colors">
              Demo
            </Link>
            <Link
              href="/login?demo=1"
              className="hover:text-zinc-300 transition-colors"
            >
              Demo Account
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

function StepCard({
  step,
  title,
  description,
}: {
  step: string;
  title: string;
  description: string;
}) {
  return (
    <div className="glass-panel glass-card-hover rounded-2xl p-6 border border-zinc-800/70">
      <span className="font-mono text-xs text-zinc-500 tracking-widest">
        {step}
      </span>
      <h3 className="mt-2 text-base font-medium text-white">{title}</h3>
      <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
        {description}
      </p>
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
    <div className="glass-panel glass-card-hover rounded-2xl p-6 flex flex-col gap-3 border border-zinc-800/70">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-zinc-200">
        {icon}
      </div>
      <h3 className="text-base font-medium text-white">{title}</h3>
      <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
    </div>
  );
}
