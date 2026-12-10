# Implementation roadmap — work milestone by milestone

Before beginning, read all specification files and inspect the actual machine. Use Windows PowerShell instructions for Damilola. Explain how to open VS Code, folder and terminal, and where each command runs. Do not execute remote dashboard actions without consent. Prefer official sources: https://nextjs.org/docs ; https://supabase.com/docs/guides/auth/server-side/nextjs ; https://supabase.com/docs/guides/database/postgres/row-level-security ; https://vercel.com/docs ; https://code.claude.com/docs/en/overview . Exact versions and dashboard labels must be verified at implementation time.

## M0 — Environment and empty repository
Check `node --version`, `npm --version`, `git --version`; confirm compatible Node LTS and Git identity. If missing, explain official installation, reopen terminal and recheck. If PowerShell blocks npm.ps1, use npm.cmd or Command Prompt rather than loosening global execution policy. Confirm intended working directory with `Get-Location`. Keep this exercise separate from ConsultBridge. Preserve these specification files; do not scaffold destructively into a nonempty root. If create-next-app refuses the existing docs, scaffold in a temporary sibling directory and carefully copy generated files into root excluding .git/node_modules, or use an approved app subdirectory and document deployment root. Initialise Git if necessary and ensure ignore rules before installing credentials. Checkpoint: tool versions and intended folder confirmed.

## M1 — Scaffold and baseline
Use current official create-next-app with App Router, TypeScript, Tailwind, ESLint, npm and src directory. Install current compatible Supabase JS/SSR packages, Lucide, validation library if needed. Record actual versions and lockfile. Suggested file structure (adapt to current framework conventions):
```
CLAUDE.md
PRODUCT_SPEC.md
IMPLEMENTATION_PLAN.md
TESTING_CHECKLIST.md
PROJECT_STATUS.md
README.md
.env.example
.gitignore
package.json
package-lock.json
src/app/layout.tsx
src/app/globals.css
src/app/page.tsx
src/app/login/page.tsx
src/app/signup/page.tsx
src/app/auth/confirm/route.ts  # if needed
src/app/dashboard/page.tsx
src/app/dashboard/actions.ts
src/components/auth/
src/components/dashboard/
src/lib/supabase/client.ts
src/lib/supabase/server.ts
src/lib/supabase/           # cookie refresh helper per current docs
src/lib/validation.ts
src/lib/types.ts
supabase/migrations/001_initial_schema.sql
tests/
```
Use current framework-required proxy/middleware filename and placement, not both. Run dev server, explain localhost, Ctrl+C to stop. Add separate lint, typecheck, test, build scripts as appropriate. Checkpoint: baseline page opens and build succeeds.

## M2 — Supabase project, schema and security
Guide user to create a Supabase project with suitable region, record project URL and publishable/anon key in local env file (never service-role). Explain difference between public client key and private credentials. Add `.env.example` placeholders (e.g. NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; match actual code/docs). Confirm `.env.local` ignored. Write versioned SQL migration for schema, constraints, indexes, explicit grants/RLS, policies and immutable ownership/parent controls. Show full SQL and explain each section. Have user apply migration via SQL editor or CLI with confirmation; do not run destructive SQL. Verify schema and RLS enabled. SQL editor alone is not proof of isolation. Checkpoint: tables exist and policies reviewed, no secret committed.

## M3 — Authentication
Implement login, registration, logout, session refresh and protected routes using current official SSR client/cookie pattern. Verify authenticated identity server-side with current supported verification method (not unverified cookie payload). Configure safe site URL/redirects for localhost and production; decide email confirmation and reliable delivery with user. Test registration duplicate behaviour and avoid insecure user enumeration workarounds. If provider default obscures duplicates, document exact UI behaviour and flag rubric issue. Do not use admin credentials to implement ordinary registration. Add server validation and accessible error states. Checkpoint: valid login/signup, refresh, logout and unauthenticated redirect tested.

## M4 — Real data and list CRUD
Implement protected workspace read and create/rename/delete list; validation and ownership enforcement; deletion confirmation with cascade warning; empty state; update selected list when removed; counts. Use real database data from the start. Test two users and anonymous access. Checkpoint: lists persist and isolate correctly.

## M5 — Item CRUD and progress
Implement add/edit/check/uncheck/delete, open counts for every list and overall summary. Use explicit boolean completion writes. Keep inputs on failure, prevent accidental double submits, confirm saved state by reload. No sample data for newly registered accounts unless explicitly requested. Checkpoint: all required item operations and counts pass.

## M6 — Usability and resilience
Apply spec design system, mobile stacked layout, keyboard support, focus, accessible labels, loading/empty/error states. Check 360px, 768px and desktop widths, long task text, slow network, empty/invalid fields. No unnecessary libraries or animations. Checkpoint: first-time user can complete happy path without coaching.

## M7 — Tests and release gate
Follow TESTING_CHECKLIST.md. Add focused unit tests for validation and derived counts and Playwright happy-path/negative tests where practical. Use dedicated test accounts and isolated test records; never wipe production data. Test RLS via direct Supabase API using normal user tokens; do not log tokens. Run lint, typecheck, tests, production build and dependency review. Record exact commands/results; mark skipped/manual tests honestly. Fix mandatory defects before stretch goals.

## M8 — GitHub and deployment
Review Git diff and staged files for secrets; commit with user approval. Guide user to create a GitHub repository, add remote and push (or use authorised tool); ensure judge access if private. Import repo into Vercel, choose correct root, set environment variables, deploy, configure Supabase production URL and auth redirects. Verify hosting plan eligibility and uptime for judging, including database inactivity/suspension limits; do not assume free tiers remain available. Check public HTTPS from incognito and phone; ensure deployment protection does not block judges. Repeat core/security tests on live URL with dedicated accounts. Do not claim deployment until URL opens and checks are run.

## M9 — Handover and submission
Create judge test account using real registration flow; verify credentials and populate at least one list with done/open items. Share credentials privately via agreed submission channel. Finish README with features, exact stack/versions, prerequisites, install commands, env placeholders, migration steps, auth configuration, dev/test/build commands, deployment URL, known issues and security design. Include source repo and judge access, test report and optional demo script. Update PROJECT_STATUS.md and map all rubric IDs to test evidence. Confirm actual deadline with team.
