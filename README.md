# Whisper — Intimate Scroll-Reveal Letters (Free SaaS)

**Whisper** is a minimalist, dark-themed SaaS web application for crafting heartfelt, line-by-line scroll-reveal letters and sharing them via unique links. Users can sign up for free, write unlimited letters with a live preview composer, optionally protect letters with a passcode, and manage or pause shared links from a personal dashboard.

---

## Features

- **Accounts & Unlimited Letters**: Email/password sign-up and sign-in powered by **NextAuth.js** (JWT sessions) and **Prisma**, allowing users to create, edit, pause, and delete unlimited letters for free.
- **Shareable Links (`/l/[slug]`)**: Every letter gets a short, unique URL ready to copy and share in one click.
- **Optional Passcode Protection**:
  - Letters can be **passcode-locked** (verified server-side with `bcryptjs` and sliding-window rate limiting of 10 attempts/min) or **open** for instant reading.
  - Protected letter content is never included in the initial HTML or React Server Component payload—it is only sent after server-side verification.
- **Scroll-Reveal Reading Experience**:
  - Smooth, cascading line-by-line reveal on mobile swipe, mouse wheel, trackpad, keyboard (`Space`, `ArrowDown`, `Enter`), or tap.
  - Subtle dimming of prior lines to keep focus on the current line, plus mobile haptic feedback (`navigator.vibrate`).
  - Luminous serif finale (`Cinzel Decorative`) with a customizable ending word and closing whisper.
- **Interactive Composer & Live Preview**: Write line-by-line, reorder lines, or paste bulk multiline text while previewing the final typography in real time.
- **Live Public Demo (`/demo`)**: Try both passcode-locked and open scroll-reveal experiences without creating an account.

---

## Tech Stack & Engineering Keywords

- **Frontend & UI/UX**: Next.js 14 (App Router), React 18, TypeScript, Server Components (SSR), Tailwind CSS, Framer Motion, Lenis Smooth Scroll, Lucide Icons, Responsive Mobile-First Design
- **Backend & APIs**: Node.js, RESTful API Route Handlers, Zod Schema Validation, Sliding-Window Rate Limiting (`10 req/min`), Health Check Telemetry (`/api/health`), Cold-Start Recovery Overlay
- **Authentication & Security**: NextAuth.js (Auth.js), Stateless JWT Sessions, HTTP-Only Signed Cookies, `bcryptjs` Password & Passcode Hashing, Per-User Ownership Authorization, Zero-Leakage SSR Gate
- **Database & Cloud DevOps**: PostgreSQL (Supabase), Prisma ORM, PgBouncer Connection Pooling (`DATABASE_URL` `:6543` + `DIRECT_URL` `:5432`), Relational Schema Modeling (`1:N` with Cascade Delete), Vercel Serverless Deployment

---

## System Design

```mermaid
flowchart TD
    Author["Author Client (Browser / Mobile)"] -->|"REST JSON + JWT Cookie"| AppTier["Next.js 14 App Router (SSR + Serverless APIs)"]
    Recipient["Recipient Client (/l/[slug])"] -->|"SSR Metadata + POST /unlock"| AppTier
    AppTier -->|"NextAuth JWT + Ownership Check"| AuthSec["Auth, Zod Validation, bcryptjs & 10/min Rate Limiter"]
    AppTier -->|"GET /api/health (SELECT 1)"| Guard["DatabaseStatusGuard Cold-Boot Overlay"]
    AuthSec -->|"Prisma ORM (PgBouncer :6543)"| DB[("Supabase PostgreSQL")]
    AppTier -.->|"DIRECT_URL (:5432) Schema Push"| DB
```

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Update `NEXTAUTH_SECRET` in `.env` with a secure random string (e.g. `openssl rand -base64 32`).

3. **Push the database schema**:
   ```bash
   npx prisma db push
   ```
   *(Configured for PostgreSQL with `DATABASE_URL` and `DIRECT_URL`. For local-only SQLite without Postgres, change `provider = "postgresql"` to `"sqlite"` and remove `directUrl` in `prisma/schema.prisma`, then set `DATABASE_URL="file:./dev.db"`.)*

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Production Deployment (Vercel + PostgreSQL)

1. Provision a free PostgreSQL database (e.g. [Supabase](https://supabase.com/), [Neon](https://neon.tech/), or Vercel Postgres).
2. Set the environment variables in your hosting dashboard:
   - `DATABASE_URL`: Pooled runtime PostgreSQL connection string (e.g., Supabase port `6543` with `?pgbouncer=true`)
   - `DIRECT_URL`: Direct/session PostgreSQL connection string (e.g., Supabase port `5432`, or same as `DATABASE_URL` if not using PgBouncer)
   - `NEXTAUTH_SECRET`: A strong 32+ character random secret (`openssl rand -base64 32`)
   - `NEXTAUTH_URL`: Your production URL (e.g. `https://your-app.vercel.app`)
3. Push the schema to production:
   ```bash
   npx prisma db push
   ```
4. Deploy (`npm run build` automatically runs `prisma generate && next build`).

---

## Project Structure

```text
app/
├── api/
│   ├── auth/
│   │   ├── [...nextauth]/route.ts   # NextAuth handler
│   │   └── register/route.ts        # User registration endpoint
│   ├── letters/
│   │   ├── route.ts                 # List & create user letters
│   │   └── [id]/route.ts            # Get, update, pause, delete letter
│   └── share/[slug]/
│       ├── unlock/route.ts          # Rate-limited passcode verification
│       └── view/route.ts            # View tracking for open letters
├── dashboard/
│   ├── page.tsx                     # User letters dashboard
│   └── letters/
│       ├── new/page.tsx             # Create new letter
│       └── [id]/page.tsx            # Edit letter & copy share link
├── demo/page.tsx                    # Interactive public demo
├── l/[slug]/page.tsx                # Public shareable letter reader
├── login/page.tsx                   # Sign in page
├── register/page.tsx                # Sign up page
└── page.tsx                         # SaaS landing page
components/
├── AuthProvider.tsx
├── DashboardClient.tsx
├── LetterEditor.tsx
├── Navbar.tsx
└── WhisperReader.tsx
lib/
├── auth.ts                          # NextAuth configuration
├── letters.ts                       # Zod schemas, serializers, slug generator
├── prisma.ts                        # Prisma client singleton
└── rate-limiter.ts                  # Sliding-window IP rate limiter
prisma/
└── schema.prisma                    # User & Letter models
```

---

## Author

**Jatin Vaira**
- Portfolio: [folio.vaira.cc](https://folio.vaira.cc)
- GitHub: [@jatinvaira](https://github.com/jatinvaira)

---

## License

MIT — see [LICENSE](LICENSE).
