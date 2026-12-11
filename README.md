# ThinkTask

**Organise your day. Achieve more.**

ThinkTask is a secure, multi-user to-do list web application. Each person signs up with an email and password, creates their own named lists, and adds, edits, completes and deletes tasks. Everything is stored in a cloud PostgreSQL database, so the same lists appear on any browser or device — and no user can ever see or change another user's data.

Built by **Team ThinkForge** for the **ATF AI School Warm-Up Assessment** (brief dated 9 December 2026).

| | |
|---|---|
| **Live app** | https://thinktask.vercel.app |
| **Repository** | https://github.com/DamiTayo/thinktask |
| **Judges' test account** | `judges.thinkforge@example.com` — password provided privately with the submission (not stored in this repository) |

---

## Features

**Accounts**
- Sign up with email and password (minimum 8 characters, including a letter and a number).
- Log in and log out; the session survives page refreshes until logout or expiry.
- Signed-out visitors are redirected to the login page and can never reach list data.
- Clear errors for empty fields, invalid email, wrong credentials, duplicate accounts, password mismatch and network failures.

**Lists**
- Create, rename and delete lists (deletion asks for confirmation and states how many tasks will be removed).
- See all of your own lists — and only your own — each with its count of open tasks.

**Tasks**
- Add, edit (Save / Cancel / Esc), mark as done, mark as not done, and delete tasks.
- Done tasks show a ticked checkbox, strikethrough, muted text, a screen-reader "(done)" label, and move below open tasks.

**Dashboard**
- Total, completed and outstanding counts plus an overall progress bar, all calculated from your real data.
- Responsive: stacked layout on phones, two-column layout on desktop. Keyboard and screen-reader friendly.

## Technology stack and hosting

| Layer | Technology |
|---|---|
| Framework | Next.js 16.5 (App Router, Server Components, Server Actions, Cache Components) |
| UI | React 19.3, TypeScript 5 (strict), Tailwind CSS 4.3, Lucide icons, Inter (self-hosted) |
| Validation | Zod 4 — the same schemas run in the browser and on the server |
| Authentication | Supabase Auth (email + password, cookie sessions via `@supabase/ssr`) |
| Database | Supabase PostgreSQL with Row-Level Security |
| Testing | Vitest (unit), custom RLS attack script (integration), ESLint, TypeScript |
| Hosting | Vercel (application, HTTPS) + Supabase (auth and database) |
| Source control | Git + GitHub |

## Architecture

```
Browser ──HTTPS──▶ Next.js on Vercel ──(user's own session)──▶ Supabase Auth + PostgreSQL
                    │                                           │
                    ├─ src/proxy.ts: refreshes session,          └─ Row-Level Security:
                    │  redirects signed-out users                   every row is checked
                    ├─ Server Components: read data                 against auth.uid()
                    └─ Server Actions: validate + mutate
```

- **No custom API and no service-role key.** All reads and writes run on the server *as the signed-in user*, so the database itself decides what they may see or change.
- **Three layers of protection:** (1) the proxy redirects signed-out visitors; (2) every page and Server Action re-verifies the session with `getClaims()` (cryptographically checks the token) and validates input with Zod; (3) PostgreSQL RLS policies and column-level permissions enforce ownership even if the first two were bypassed.
- **Private data is never cached on the server.** The dashboard streams in per request behind a loading skeleton.

```
src/
├── app/
│   ├── auth-actions.ts         Sign up / log in / log out (Server Actions)
│   ├── dashboard/              Protected workspace page, its Server Actions, error state
│   ├── login/ signup/ privacy/ Public pages
│   ├── layout.tsx globals.css  Root layout, design tokens
│   └── not-found.tsx global-error.tsx
├── components/
│   ├── auth/                   Login and sign-up forms
│   ├── dashboard/              Header, stats, list sidebar, list panel, task row, delete dialog
│   └── ui/                     Button, Field, Alert, Toast, brand mark
├── lib/
│   ├── supabase/               Server client + session-refresh helper
│   ├── auth.ts                 requireUser(): verified identity (Data Access Layer)
│   ├── data.ts                 getWorkspace(): the user's lists and tasks
│   ├── validation.ts           Zod schemas and limits (shared client/server)
│   ├── stats.ts                Counts, percentage, sorting (unit tested)
│   └── types.ts database.types.ts env.ts
└── proxy.ts                    Next.js 16 proxy (formerly middleware)
supabase/migrations/            Versioned SQL: tables, constraints, grants, RLS
scripts/security-test.mjs       Automated cross-account attack test
tests/unit/                     Vitest unit tests
brief/                          Original ATF brief (source of truth)
PRODUCT_SPEC.md, IMPLEMENTATION_PLAN.md, TESTING_CHECKLIST.md, PROJECT_STATUS.md, CLAUDE.md
```

## Data model

| Table | Columns | Rules |
|---|---|---|
| `lists` | `id` uuid PK, `user_id` uuid → `auth.users` (default `auth.uid()`), `name` text, `created_at`, `updated_at` | name 1–100 chars, not blank; deleting a user deletes their lists |
| `tasks` | `id` uuid PK, `list_id` uuid → `lists` (cascade delete), `text` text, `is_completed` boolean (default false), `created_at`, `updated_at` | text 1–300 chars, not blank; ownership inherited from the parent list |

Passwords are stored only by Supabase Auth as salted hashes; ThinkTask has no password table.

## Security summary

| Threat | Protection |
|---|---|
| Reading or changing someone else's lists/tasks (IDOR / broken object-level authorisation) | RLS policies on SELECT/INSERT/UPDATE/DELETE with `USING` and `WITH CHECK`; tasks checked through the parent list's owner; server only searches the caller's own lists |
| Forging ownership or moving tasks between users | Column-level grants: `user_id` and `list_id` cannot be written by users at all after creation; `user_id` is set by the database from the verified token |
| Signed-out access | Proxy redirect + `requireUser()` in every data path + `anon` role has no table privileges |
| Forged/expired sessions | `getClaims()` verifies the JWT signature; `getSession()` is never trusted for authorisation |
| SQL injection | Parameterised queries via the Supabase client; no SQL string building |
| Cross-site scripting | React escapes all user text; no `dangerouslySetInnerHTML` |
| Invalid / oversized input | Zod validation on client and server + PostgreSQL `CHECK` constraints |
| Cross-site request forgery | Mutations are POST-only Server Actions (Next.js checks the request origin); logout is POST |
| Clickjacking, MIME sniffing, referrer leakage | `frame-ancestors 'none'`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, HSTS headers |
| Leaked secrets | Only public Supabase URL + publishable key are used; `.env*` files are git-ignored; no service-role key anywhere |
| Double submissions | Buttons disable and show a spinner while saving |

## Run it locally

### 1. Prerequisites
- **Node.js 20.9 or newer** (LTS 24 or 26 recommended) — check with `node --version`
- **npm** (comes with Node.js) and **Git**
- A free **Supabase** account: <https://supabase.com>

### 2. Get the code and install dependencies
```bash
git clone <repository-url> thinktask
cd thinktask
npm install
```
> On Windows PowerShell, if you see "running scripts is disabled", use `npm.cmd install` (and `npm.cmd run …`) instead of changing the execution policy.

### 3. Create the Supabase project and database
1. In Supabase, create a new project (choose a region close to your users and save the database password somewhere safe).
2. Open **SQL Editor → New query**, paste the whole of `supabase/migrations/20261210120000_initial_schema.sql`, and click **Run**. You should see "Success. No rows returned".
3. (Optional) Run `supabase/verify_schema.sql` to confirm RLS is enabled on both tables and 8 policies exist.
4. Go to **Authentication → Sign In / Providers → Email** and turn **off** "Confirm email" (see Known issues for why), and set the minimum password length to 8.

### 4. Configure environment variables
Copy the example file and fill in your project's values from **Project Settings → API Keys** and **Data API**:
```bash
cp .env.example .env.local        # Windows PowerShell: Copy-Item .env.example .env.local
```
```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```
Both values are public identifiers by design. **Never** use the `service_role` / secret key in this project.

### 5. Start the app
```bash
npm run dev
```
Open <http://localhost:3000>. Stop the server with **Ctrl + C**.

## Scripts and tests

| Command | What it does |
|---|---|
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run build` / `npm start` | Production build / run the production build |
| `npm run lint` | ESLint (Next.js + TypeScript rules) |
| `npm run typecheck` | Generates Next.js route types, then runs TypeScript |
| `npm test` | 24 Vitest unit tests (validation rules, counts, sorting) |
| `npm run check` | lint + typecheck + unit tests |
| `npm run test:security` | Runs 20 live isolation checks against your Supabase project using two disposable accounts and the public key only (requires `.env.local`) |

Manual acceptance tests and evidence are tracked in `TESTING_CHECKLIST.md`; progress and decisions in `PROJECT_STATUS.md`.

## Deployment (Vercel)

1. Push the repository to GitHub.
2. In Vercel: **Add New → Project → Import** the repository (framework preset: Next.js, root directory: the repository root).
3. Add the two environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) for Production and Preview, then **Deploy**.
4. In Supabase **Authentication → URL Configuration**, set **Site URL** to the Vercel URL.
5. Make sure Vercel **Deployment Protection** does not require judges to log in to the production URL.

## Known issues and limitations

- **Email confirmation is turned off.** With confirmation on, Supabase deliberately hides whether an email is already registered (to stop attackers discovering accounts), which conflicts with the brief's requirement for a clear duplicate-account error; Supabase's built-in email service is also limited to a few emails per hour, which could block judges. With it off, sign-up is instant and duplicates show "An account with this email already exists". Trade-off: email addresses are not verified, and the duplicate message reveals that an address is registered. A production version should enable confirmation with a custom SMTP provider. (The code still handles the confirmation-on case gracefully.)
- **No password reset** (an optional stretch goal in the brief).
- **Free-tier hosting:** Supabase may pause free projects after a period of inactivity; the team will keep the project active (or upgrade) throughout judging.
- **ESLint peer-dependency warnings** during `npm install` come from the official Next.js 16.5 template (ESLint 10 with plugins that declare support up to ESLint 9). They do not affect the app.
- Test accounts created by `npm run test:security` remain in Supabase Auth (their data is cleaned up); remove them from the Supabase dashboard if desired.

## Team

Team ThinkForge — ATF AI School. Developer: Damilola Tayo.
