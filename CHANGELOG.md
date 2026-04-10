# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- **Auth pages** — Login, Signup, Forgot Password, Reset Password, Verify Email (full functional UI)
- **Auth server actions** — `signIn`, `signUp`, `signOut`, `forgotPassword`, `resetPassword` via Supabase Auth
- **Auth callback route** — `/auth/callback` exchanges code for session (email verification flow)
- **Dashboard layout** — persistent sidebar + sticky header, mobile drawer nav (fully responsive)
- **Sidebar** — active-state highlighting, all dashboard nav links, logo
- **Header** — subscription tier badge, user avatar dropdown (company name, email, sign out)
- **Mobile nav** — slide-in drawer with backdrop for < lg viewports
- **UI component library** — Button, Input, Label, Card, Select, Separator, Avatar, DropdownMenu, Badge (Radix UI + CVA)
- **Design tokens** — CSS variables for green primary colour, sidebar, card, muted, destructive states (Tailwind v4 compatible)
- **`src/lib/utils.ts`** — `cn()` helper (clsx + tailwind-merge)
- **`next.config.ts`** — Turbopack root set to silence workspace root warning

### Changed
- `src/middleware.ts` → `src/proxy.ts` and export renamed to `proxy` (Next.js 16 convention)
- `globals.css` — full HSL CSS variable design token system replacing minimal scaffold defaults
- Stripe API version updated to `2026-03-25.dahlia`

### Added
- Project Bible (CLAUDE.md) — full architecture, schema, user journeys, admin journeys, feature list, UK-specific challenges, delivery milestones. Updated with Git/GitHub workflow and changelog policy (v1.1)
- CHANGELOG.md initialised with Keep a Changelog format
- .gitignore for Next.js / Node.js project
- GitHub repository created: `sinankmuriyanal/carbon-app`
- Next.js 14 (App Router) scaffold — TypeScript, Tailwind CSS, ESLint
- Core dependencies installed: `@supabase/supabase-js`, `@supabase/ssr`, `stripe`, `@stripe/stripe-js`, `resend`, `recharts`, `@react-pdf/renderer`, `zod`
- Full directory structure: `src/app`, `src/components`, `src/lib`, `src/types`, `src/constants`, `src/hooks`, `src/utils`
- Placeholder pages for all routes: public, dashboard, admin (18 routes total)
- `src/types/index.ts` — TypeScript types for all database entities
- `src/constants/emission-factors.ts` — DEFRA 2024 seed values and tier limits
- `src/lib/supabase/client.ts` — browser Supabase client
- `src/lib/supabase/server.ts` — server Supabase client + admin client (service role)
- `src/lib/calculations/engine.ts` — deterministic CO₂ calculation engine (all 4 fuel types, gas m³→kWh conversion, UK car equivalence)
- `src/lib/stripe/client.ts` — Stripe server client
- `src/middleware.ts` — auth-guard middleware (protects `/dashboard`, `/admin`)
- `supabase/migrations/001_initial_schema.sql` — full DB schema with RLS policies, DEFRA seed data, indexes
- `.env.local.example` — all required environment variable keys documented
