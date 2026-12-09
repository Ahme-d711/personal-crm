# Personal CRM

A lightweight, fast, single-user Personal CRM built with Next.js App Router, Prisma ORM (SQLite), shadcn/ui (Base UI), Tailwind CSS v4, four switchable color palettes (light & dark), and full Arabic (RTL) / English (LTR) localization.

## Features

- **Dashboard**: Real-time database metrics (Active Contacts, Total Activities, Pending Tasks, Overdue Tasks, Upcoming Follow-ups), overdue & upcoming task lists, recent activities, recently added contacts, and quick actions.
- **Contacts Management**: Full CRUD, debounced search (name, phone, email), company filtering, pagination, quick-view side Sheet, full Contact Profile page, and soft archive/restore preserving all related activities and tasks.
- **Activities & Notes**: Log calls, meetings, emails, notes, and other interactions from either the Activities page or a Contact Profile, with chronological RTL/LTR-aware timelines, filtering by type and contact, editing, and delete confirmations.
- **Follow-ups & Tasks**: Lightweight task management with priorities (`Low`, `Medium`, `High`), statuses (`To Do`, `In Progress`, `Completed`), locale-aware calendar date picker, optional contact links, quick completion/reopen toggle, and Overdue / Upcoming / Completed views.
- **Four Color Themes × Light/Dark**: Default (Graphite), Ocean (Blue/Cyan), Forest (Green/Emerald), and Violet (Purple/Violet), each supporting Light, Dark, and System appearance modes with zero hardcoded component colors.
- **Bilingual (Arabic Default + English)**: Complete Arabic (RTL) and English (LTR) localization powered by `next-intl` and `date-fns` locales, with instant switching that preserves the current page.

## Technology Stack

- **Framework**: Next.js 16 (App Router, React Server Components, Server Actions, Turbopack)
- **Language**: TypeScript (strict mode)
- **UI & Styling**: Tailwind CSS v4, shadcn/ui (`base-nova` / `@base-ui/react`), `lucide-react`, `sonner`
- **Forms & Validation**: React Hook Form, Zod v4, `@hookform/resolvers`
- **Database**: Prisma 7 + SQLite via `@prisma/adapter-better-sqlite3` (`better-sqlite3`)
- **Dates**: `date-fns` (`arSA` and `enUS` locales)
- **Theming**: `next-themes` + centralized `src/styles/themes.css`
- **Localization**: `next-intl` (cookie-based locale, Arabic default)
- **Testing**: Vitest

## Installation

```bash
npm install
```

## Environment Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Default `.env`:

```env
DATABASE_URL="file:./prisma/dev.db"
```

## Database Setup & Migrations

Generate the Prisma client and apply migrations:

```bash
npm run db:generate
npm run db:migrate
```

### Optional Sample Seed Data

To populate sample contacts, activities, and tasks into an empty database:

```bash
npm run db:seed
```

> The seed script is optional and skips automatically if contacts already exist.

## Development & Quality Commands

```bash
npm run dev        # Start development server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript compiler check
npm run test       # Run Vitest unit tests
npm run build      # Production build
npm run start      # Start production server
```

## Running with Docker

A production multi-stage `Dockerfile` and `docker-compose.yml` are included with persistent SQLite storage (`crm_data:/data`), automatic database migrations on startup, automatic first-run creation of the single admin account, non-root execution, and a `/api/health` check.

```bash
docker compose up -d --build
```

Then open [http://localhost:3000](http://localhost:3000) and sign in with the default account (auto-created on first run, configurable via `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `AUTH_SECRET` in `.env` or `docker-compose.yml`):

- **Email**: `admin@personal-crm.local`
- **Password**: `Admin@12345`

To stop the container (preserving database data in the `personal_crm_data` volume):

```bash
docker compose down
```

## Project Architecture

```text
messages/
  ar.json                     # Arabic translations (default)
  en.json                     # English translations
prisma/
  schema.prisma               # Prisma 7 SQLite schema (Contact, Activity, Task)
  migrations/                 # SQL migrations
  seed.ts                     # Optional sample data seeder
src/
  app/                        # Next.js App Router pages & loading/error states
  components/
    ui/                       # shadcn/ui Base UI components
    layout/                   # AppShell, SidebarNav, LanguageSwitcher, ThemeControls
    providers/                # AppProviders, PaletteProvider
    settings/                 # SettingsView (language, appearance, 4 palettes)
    shared/                   # PageHeader, EmptyState, ConfirmDialog
  config/
    navigation.ts             # Sidebar navigation configuration
    themes.ts                 # Palette IDs, storage key, and metadata
  features/
    contacts/                 # actions, components, queries, schemas, types
    activities/               # actions, components, queries, schemas, types
    tasks/                    # actions, components, queries, schemas, types
    dashboard/                # components, queries, calculations
  i18n/                       # next-intl request config, locale config, cookie action
  lib/
    db/prisma.ts              # Prisma 7 SQLite singleton
    utils/                    # date-fns helpers, task overdue/upcoming rules, formatters
    validations/              # Shared ActionResult types and helpers
  styles/
    themes.css                # Single source of truth for all 4 color palettes (light & dark)
```

## Theme Architecture

All color tokens live in `src/styles/themes.css` using OKLCH CSS variables mapped in `src/app/globals.css`.

- Light/Dark mode is managed by `next-themes` (`class="dark"` on `<html>`).
- Color palette is managed by `PaletteProvider` (`data-palette="default|ocean|forest|violet"` on `<html>`, persisted in `localStorage` with an inline pre-hydration script in `src/app/layout.tsx` to prevent theme flashing).

### How to Add a New Theme

1. Add `[data-palette="your-theme"]` and `.dark[data-palette="your-theme"]` variable blocks in `src/styles/themes.css`.
2. Add `"your-theme"` to `PALETTES` and `PALETTE_METADATA` in `src/config/themes.ts`.
3. Add `"your-theme"` to the `valid` array in `paletteInitScript` in `src/app/layout.tsx`.
4. Add `themes.your-theme` and `themes.your-themeDescription` keys to `messages/ar.json` and `messages/en.json`.

## Localization Architecture

- Translations live in `messages/ar.json` and `messages/en.json`.
- Active locale is stored in the `NEXT_LOCALE` cookie (defaults to `ar` with `dir="rtl"`).
- Switching languages invokes `setLocaleAction` and refreshes the current route in place without losing the active page.
- Base UI's `DirectionProvider` and `date-fns` (`arSA` / `enUS`) automatically adapt layout direction and date formatting.

### How to Add a New Translation

1. Add the key to both `messages/ar.json` and `messages/en.json`.
2. Use `useTranslations("namespace")` in Client Components or `getTranslations("namespace")` in Server Components.

## Database Backup & Deployment Considerations

- **Persistent Storage**: SQLite stores data in a local file (`prisma/dev.db` by default). When deploying to a VPS, container, or PaaS, mount a persistent volume for the database directory and point `DATABASE_URL` to that volume.
- **Backups**: Back up the SQLite file regularly (e.g., using `sqlite3 prisma/dev.db ".backup '/path/to/backup.db'"` or scheduled volume snapshots).
- **Security**: This MVP is designed as a single-user, local-first application without authentication. **Do not expose an unauthenticated instance directly to the public internet.** Place it behind local network access, a VPN (such as Tailscale), or reverse-proxy authentication (e.g., Basic Auth / OAuth2 Proxy / Cloudflare Access).
- **Future PostgreSQL Migration**: Database access is isolated in `src/lib/db/prisma.ts` and `src/features/*/queries/`. Moving to PostgreSQL only requires updating `prisma/schema.prisma`, `prisma.config.ts`, and the Prisma adapter in `src/lib/db/prisma.ts`.
