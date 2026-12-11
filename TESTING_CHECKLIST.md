# Acceptance and security test checklist
All tests start NOT RUN. Record environment (local/live), date, result, evidence and defect reference. A successful build alone is not proof. Use synthetic accounts A and B with different credentials, plus anonymous browser. Never store credentials/tokens in this file or repo.

| Test | Steps / expected result | Rubric | Result |
|---|---|---|---|
| 01 | Register new email, complete confirmation if configured; reach dashboard | A1 | NOT RUN |
| 02 | Submit empty login/signup fields; clear validation, no mutation | A5 | NOT RUN |
| 03 | Enter wrong password; safe clear error, no session | A5 | NOT RUN |
| 04 | Try existing email; safe duplicate feedback according to provider; flag rubric gap if ambiguous | A5 | NOT RUN |
| 05 | Login, refresh, navigate, close/reopen browser; valid session persists until expiry/logout | A2 A3 | NOT RUN |
| 06 | Logout; direct protected URL and browser Back/refresh do not expose private data | A2 A4 | NOT RUN |
| 07 | Anonymous direct protected route and direct data API requests cannot read/write records | A4 D3 | NOT RUN |
| 08 | Create list; reload, confirm name and initial open count zero | L1 I6 | NOT RUN |
| 09 | Rename; reload; new name persists | L2 | NOT RUN |
| 10 | Cancel list deletion; list and items remain | L3 | NOT RUN |
| 11 | Confirm deletion of disposable list; list and children removed, counts correct | L3 | NOT RUN |
| 12 | Add item; reload; item and open count persist | I1 I6 | NOT RUN |
| 13 | Edit item; save and reload; cancel another edit | I2 | NOT RUN |
| 14 | Mark done; strike-through/checked state; open count decreases; reload | I3 I4 I6 | NOT RUN |
| 15 | Undo completion; state/count restored after reload | I3 I6 | NOT RUN |
| 16 | Delete item; reload; counts correct | I5 I6 | NOT RUN |
| 17 | Same user logs in on a second browser or phone; same lists/items and state | D1 D2 | NOT RUN |
| 18 | B logs in; only B lists/items appear; no A data in HTML, response or UI | L4 D3 | NOT RUN |
| 19 | B tries A list UUID via URL and direct API select; no A data | D3 | NOT RUN |
| 20 | B attempts rename/delete A list directly; no mutation; verify as A | D3 | NOT RUN |
| 21 | B attempts insert list using A user_id; denied; verify as A | D3 | NOT RUN |
| 22 | B attempts change ownership of own list to A; denied | D3 | NOT RUN |
| 23 | B attempts select/edit/check/delete A item using ID; no data/mutation | D3 | NOT RUN |
| 24 | B attempts insert item into A list or reparent own item to A list; denied | D3 | NOT RUN |
| 25 | Send blank, whitespace-only, excessive length, invalid UUID and invalid boolean; reject safely | quality | NOT RUN |
| 26 | Save text containing HTML/script-like characters; renders literal text, no execution | security | NOT RUN |
| 27 | Simulate request/network failure; pending clears, useful error, no false success, input retained | quality | NOT RUN |
| 28 | Rapidly click create; pending prevents accidental duplicate submissions | quality | NOT RUN |
| 29 | Simulate expired/revoked session; protected data inaccessible; re-login works | A3 A4 | NOT RUN |
| 30 | Test 360px/mobile and desktop; no horizontal overflow; all actions reachable | T3 | NOT RUN |
| 31 | Keyboard navigation, visible focus, accessible field labels, confirmation dialog, readable contrast | quality | NOT RUN |
| 32 | New tester signs up, creates list and checks item without instructions | T3 | NOT RUN |
| 33 | Inspect tracked files and history for secrets; review dependencies and auth config | T2 | NOT RUN |
| 34 | Run lint, typecheck, automated tests and production build; record output | quality | NOT RUN |
| 35 | Public HTTPS URL opens incognito and on phone; no hosting access barrier | T1 | NOT RUN |
| 36 | Fresh clone follows README with own environment values and migration; app runs | T4 | NOT RUN |
| 37 | Judge account logs in on live URL and has mixed open/done sample items | deliverable | NOT RUN |
| 38 | Confirm repo permission, README, live URL, private test credentials and uptime through judging | deliverable | NOT RUN |

## Isolation test protocol
Use authorised test accounts on this project only. Create disposable records under A, obtain their IDs legitimately, then use B's authenticated client to exercise select/insert/update/delete and parent/owner modifications. Repeat anonymous requests. Check actual returned rows/errors and independently re-read as A to confirm no modifications. RLS may produce zero rows rather than an HTTP error; count that as denial only if no data leaked and original record remains unchanged. Never use privileged SQL editor or service-role credentials as the attacker simulation. Redact all credentials from logs/screenshots. Test both database policies and server-side route/action checks. Clean up only disposable test data with permission.

## Release gates
No unresolved mandatory defects; successful live happy path, live isolation tests and persistence; secure configuration; working judge credentials; README reproducible. If a test cannot be performed, mark NOT RUN and state reason instead of passing it.

---

## Evidence log
| Date | Env | Tests | Result | Evidence |
|---|---|---|---|---|
| 10 Dec 2026 | Local build (Linux workspace, Node 22.23) | 34 (part): lint, typecheck, unit tests, production build | PASSED | `npm run lint` 0 problems; `npm run typecheck` 0 errors; `npm test` 24/24 passed; `next build` succeeded (8 routes, proxy compiled) |
| 10 Dec 2026 | Local production server, no session | 06/07 (route level) | PASSED | `/`, `/dashboard`, `/dashboard?list=<uuid>` all 307 → `/login`; `/login`, `/signup`, `/privacy` 200; unknown route 404 |
| 10 Dec 2026 | Local production server | Security headers | PASSED | CSP frame-ancestors, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, HSTS present; X-Powered-By removed |
| 10 Dec 2026 | Unit tests | 25 / 26 (validation layer only) | PASSED | Blank, whitespace, over-length, invalid UUID, invalid boolean rejected; script-like text preserved as plain text. Still to verify in the UI and database (NOT RUN). |
| 10 Dec 2026 | Local dev (Windows, Chrome, real Supabase ca-central-1) | 01 | PASSED | Sign-up with confirmation ON showed "Check your email" message (graceful); after turning Confirm email OFF, new sign-up went straight to the dashboard |
| 10 Dec 2026 | Local dev (Windows) | 08, 12, 14 (no reload yet) | PASSED | Created "My day"; added 2 tasks; ticked one → checkbox, strikethrough, moved to bottom; counts Total 2 / Completed 1 / Outstanding 1 / 50%; sidebar badge 1; "1 outstanding task". Persistence after reload to be confirmed |
| 10 Dec 2026 | Local dev (Windows) | Dev overlay | FIXED | Hydration warning caused by browser extensions (Grammarly, QuillBot, Scribe) → suppressHydrationWarning on html/body only. "Date.now() while prerendering" from session expiry check → `await io()` in requireUser(). Overlay clear afterwards |
| 10 Dec 2026 | Real Supabase (ca-central-1) via `npm run test:security`, publishable key + normal user sessions only | 07 (data API), 11 (cascade), 18, 19 (API), 20, 21, 22, 23, 24, DB constraints | PASSED 20/20 | Anonymous read/insert denied; B could not list/read/rename/delete A's list, forge user_id, transfer ownership, insert into or reparent into A's list, edit/complete/delete A's task; blank and 301-char values rejected by DB; A's data verified unchanged; cascade delete confirmed |
| 11 Dec 2026 | LIVE https://thinktask.vercel.app (Vercel Production, commit 4772831) | 35 (part), 06/07 (route level, live) | PASSED | Build Ready in 45s; external fetch of `/` shows ThinkTask login (no Vercel auth wall); signed-out `/dashboard` shows login page only, no list data |
| 11 Dec 2026 | LIVE https://thinktask.vercel.app — laptop Chrome + iPhone Safari, same account | 09, 12, 17, 30 (phone), D1/D2/T3 | PASSED | Logged in on phone; same lists (renamed "Today", "Groceries", "Bible Study") and tasks as laptop; tasks added live; counts 7 / 2 / 5, 29% correct; stacked mobile layout, no horizontal scroll |
| 11 Dec 2026 | LIVE https://thinktask.vercel.app | 37 | PASSED | Judges' account judges.thinkforge@example.com created via the real sign-up flow; 3 lists (ATF Warm-Up Submission, Weekly Groceries, Personal Goals); 10 tasks, 5 done / 5 open, 50%. Password held privately by Damilola — not stored in repo |

All tests not listed above remain NOT RUN. `npm run test:security` automates tests 07 (data API), 18–24 and part of 11 against the real database.
