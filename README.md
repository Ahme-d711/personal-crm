# Personal CRM

A lightweight, fast, single-user Personal CRM built with Next.js 16 (App Router), Prisma ORM 7 (Prisma Postgres / PostgreSQL), shadcn/ui (Base UI), Tailwind CSS v4, Light & Dark monochrome appearance, and full Arabic (RTL) / English (LTR) localization.

## Features

- **Dashboard**: Real-time database metrics (Active Contacts, Total Activities, Pending Tasks, Overdue Tasks, Upcoming Follow-ups), overdue & upcoming task lists, recent activities, recently added contacts, and quick actions.
- **Contacts Management**: Full CRUD, debounced case-insensitive search (name, phone, email), company filtering, pagination, quick-view side `Sheet`, full Contact Profile page, and soft archive/restore preserving all related activities and tasks.
- **Activities & Notes**: Log calls, meetings, emails, notes, and other interactions from either the Activities page or a Contact Profile, with chronological RTL/LTR timelines, filtering by type and contact, editing, and delete confirmations.
- **Follow-ups & Tasks**: Lightweight task management with priorities (`Low`, `Medium`, `High`), statuses (`To Do`, `In Progress`, `Completed`), locale-aware calendar date picker, optional contact links, quick completion/reopen toggle, and Overdue / Upcoming / Completed views.
- **Single-User Authentication**: Automatic creation of the single admin account on first run with signed `HttpOnly` session cookies and Next.js 16 `proxy.ts` route protection.
- **Light & Dark Monochrome Appearance**: Clean neutral black-and-white / graphite UI supporting Light, Dark, and System modes.
- **Bilingual (Arabic Default + English)**: Complete Arabic (RTL) and English (LTR) localization powered by `next-intl` and `date-fns` (`arSA` / `enUS`).

## Technology Stack

- **Framework**: Next.js 16.5.1 (App Router, React Server Components, Server Actions, Turbopack, Node.js runtime)
- **Language**: TypeScript (strict mode)
- **UI & Styling**: Tailwind CSS v4, shadcn/ui (`base-nova` / `@base-ui/react`), `lucide-react`, `sonner`
- **Forms & Validation**: React Hook Form, Zod v4, `@hookform/resolvers`
- **Database**: Prisma ORM 7.10.1 + Prisma Postgres (PostgreSQL) via `@prisma/adapter-pg` and `pg`
- **Dates**: `date-fns` (`arSA` and `enUS` locales)
- **Theming**: `next-themes` + centralized `src/styles/themes.css`
- **Localization**: `next-intl` (cookie-based locale, Arabic default)
- **Testing**: Vitest (unit tests + disposable Docker PostgreSQL integration tests)

---

## Database (Prisma Postgres)

### Why PostgreSQL

Prisma Postgres provides managed, SSL-encrypted PostgreSQL with built-in connection pooling suitable for serverless deployments on Vercel, avoiding ephemeral local filesystem issues.

### Required Environment Variables

Copy `.env.example` to `.env` and fill in your Prisma Postgres connection strings from Prisma Console:

```bash
cp .env.example .env
```

```env
# Pooled connection — used by the running Next.js application (Vercel Serverless)
DATABASE_URL="postgres://USER:PASSWORD@pooled.db.prisma.io:5432/postgres?sslmode=require"

# Direct connection — used by Prisma CLI migrations and Prisma Studio
DIRECT_URL="postgres://USER:PASSWORD@db.prisma.io:5432/postgres?sslmode=require"

# Single-user authentication (auto-created on first run if no user exists)
ADMIN_EMAIL="admin@personal-crm.local"
ADMIN_PASSWORD="Admin@12345"
ADMIN_NAME="Admin"
AUTH_SECRET="change-this-to-a-long-random-secret"
COOKIE_SECURE="false"
```

### Pooled vs. Direct Connections

- **`DATABASE_URL` (`pooled.db.prisma.io`)**: Used at runtime by `src/lib/db/prisma.ts` via `@prisma/adapter-pg` and a conservative `pg` pool (`max: 5`) reused across warm serverless invocations.
- **`DIRECT_URL` (`db.prisma.io`)**: Used by `prisma.config.ts` for schema migrations (`db:migrate:dev`, `db:migrate:deploy`, `db:migrate:status`) and `db:studio`. Never use the pooled endpoint for migrations, and never use the direct endpoint for normal Vercel runtime traffic.
- Always keep `sslmode=require` on both endpoints.

### Database Commands

```bash
npm run db:generate        # Generate Prisma Client (works offline without DB credentials)
npm run db:migrate:dev     # Create & apply development migrations (requires DIRECT_URL)
npm run db:migrate:deploy  # Apply existing migrations to production/staging (requires DIRECT_URL)
npm run db:migrate:status  # Inspect migration status (requires DIRECT_URL)
npm run db:studio          # Open Prisma Studio (requires DIRECT_URL)
npm run db:seed            # Optional: seed sample contacts, activities, and tasks (requires DATABASE_URL)
```

> Migration commands run a preflight check (`scripts/require-env.mjs`) and fail fast if `DIRECT_URL` is missing or still contains a placeholder.

---

## Development & Testing Commands

```bash
npm run dev                      # Start Next.js development server
npm run lint                     # Run ESLint
npm run typecheck                # Run TypeScript compiler check
npm run test                     # Run unit test suite (no database required)
npm run test:unit                # Run unit tests explicitly
npm run test:integration:docker  # Run PostgreSQL integration tests in a disposable local Docker container
npm run test:integration         # Run PostgreSQL integration tests against TEST_DATABASE_URL
npm run build                    # Run prisma generate && next build
npm run start                    # Start production server
```

---

## Vercel Deployment

### 1. First Deployment Sequence

1. Add your Prisma Postgres `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) to your local `.env`.
2. Apply the initial PostgreSQL migration from your machine:
   ```bash
   npm run db:migrate:deploy
   npm run db:migrate:status
   ```
3. Push your repository to GitHub and import the repository in **Vercel → Add New Project**.
4. Configure Environment Variables in **Vercel → Project → Settings → Environment Variables** (Production):
   - `DATABASE_URL` → Prisma Postgres **pooled** connection string (`pooled.db.prisma.io`, `sslmode=require`)
   - `DIRECT_URL` → Prisma Postgres **direct** connection string (`db.prisma.io`, `sslmode=require`)
   - `ADMIN_EMAIL` → Your desired login email
   - `ADMIN_PASSWORD` → A strong password
   - `ADMIN_NAME` → Display name
   - `AUTH_SECRET` → A strong random secret (`openssl rand -hex 32`)
   - `COOKIE_SECURE` → `true` (recommended on HTTPS in Vercel production)
5. Deploy!

### 2. Build Configuration on Vercel

- `postinstall` runs `prisma generate` automatically when Vercel installs dependencies.
- `npm run build` runs `prisma generate && next build` without requiring a live database connection during static compilation.
- **Do not run `prisma migrate deploy` automatically on every Vercel build** — run migrations explicitly (`npm run db:migrate:deploy`) as a controlled release step so Preview builds or concurrent deployments never mutate production schema unexpectedly.

### 3. Preview Environments & Security

- **Preview Environments**: Do not point Vercel Preview deployments at the production database. Either use a separate Prisma Postgres preview database or restrict Preview deployments.
- **Access Protection**: Never prefix database variables with `NEXT_PUBLIC_`. In addition to the built-in single-user login, consider enabling **Vercel Deployment Protection** (or placing private deployments behind a VPN/access proxy) for defense in depth.

---

## Legacy SQLite Migration Archive

- **Archived SQLite migrations**: Preserved untouched at `prisma/migrations-sqlite-archive/`.
- **Legacy SQLite database**: `prisma/dev.db` was preserved untouched in place (ignored by Git).
- **Existing records check**: Read-only inspection confirmed `0` records across `Contact`, `Activity`, `Task`, and `User`, so no SQLite-to-PostgreSQL data import script was required.
- Keep a backup copy of `prisma/dev.db` outside the repo if you ever populate it locally.

---

## Appearance & Localization Architecture

- **Appearance**: Clean monochrome Light (`:root`) and Dark (`.dark`) tokens live in `src/styles/themes.css`, managed by `next-themes` (Light, Dark, System).
- **Localization**: Translations live in `messages/ar.json` (Arabic, default RTL) and `messages/en.json` (English, LTR). Locale is stored in the `NEXT_LOCALE` cookie and adapts `dir`, Base UI `DirectionProvider`, and `date-fns` locales automatically.
