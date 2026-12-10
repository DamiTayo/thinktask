# ThinkTask | Product specification
Version 1.0 — proposed implementation, based on ATF Warm Up Exercise Brief dated 9 December 2026.

## 1. Purpose
A simple personal productivity web app where users register, create multiple private lists, add and manage items, and resume work on another device. Judges must be able to use it without instructions. Quality, security and shipping take priority over features. Deadline is not stated in the supplied brief; confirm separately.

## 2. Required scope (ATF rubric)
| ID | Requirement and acceptance criterion |
|---|---|
| A1 | Sign up using email/password; valid new account can complete registration and access app. |
| A2 | Log in and log out; logout terminates local session and sends user to login. |
| A3 | Refresh retains valid session; expired/invalid session returns to login. |
| A4 | Signed-out visitor cannot see/reach any list data, including direct URLs or API requests; redirect protected pages to login. |
| A5 | Empty fields, wrong credentials and duplicate registration attempts provide clear, safe feedback; verify provider behaviour and document any gap. |
| L1 | Create a list with a non-empty name and display saved list. |
| L2 | Rename a list and persist new name. |
| L3 | Delete a list only after explicit confirmation; cancel leaves data untouched. |
| L4 | Show all own lists and no other user's lists. |
| I1 | Add an item to selected list. |
| I2 | Edit item text and persist edit. |
| I3 | Mark done and undo completion, persist both. |
| I4 | Done items have strikethrough and checked state; optionally order after open items. |
| I5 | Delete item, persist removal. |
| I6 | Each list shows accurate open-item count, updated after mutations. |
| D1 | Store lists/items in server-side PostgreSQL, not browser-only storage. |
| D2 | Same account sees same data on a different browser/device. |
| D3 | Other users cannot read or mutate any data even via modified URLs or direct API requests. |
| T1 | Public HTTPS deployment available throughout judging, no deployment access wall. |
| T2 | No plaintext passwords or secret credentials in repository; HTTPS in production. |
| T3 | Usable on desktop and phone; first-time workflow needs no instructions. |
| T4 | README enables another developer to reproduce local app. |

## 3. Proposed UX (not additional ATF requirements)
Brand: ThinkTask by Team ThinkForge. Tagline: Organise your day. Achieve more. Use a calm professional productivity look; no complex landing page. Light theme: off-white #F8FAFC canvas, white panels, #0F172A primary text, #475569 secondary text, #4F46E5 primary action, #047857 success, #B91C1C destructive. Use accessible contrast, system sans or locally bundled font, 8px spacing rhythm, 8–12px corners, subtle borders, restrained shadows. Use Lucide icons with text labels or accessible names. Do not require external image assets. Proposed design choices may be revised with user approval.

### Routes and states
- `/`: redirect authenticated users to `/dashboard`, others to `/login`.
- `/login`: brand, email, password, show/hide password, login button, sign-up link, safe inline validation, pending state and friendly errors.
- `/signup`: email, password, confirm password, validation, create account button, login link, appropriate email confirmation instructions if required. Never say account is active until verified/session exists. Password minimum proposed 8 characters; align with auth provider settings. Provide a working confirmation callback if configured.
- `/dashboard`: protected workspace. Brand/header and sign-out; summary counts Total items, Completed, Outstanding, progress; list selector with open counts, create list; selected list title, rename/delete, add item, editable item rows with checkbox and delete. Empty workspace: Create your first list. Empty list: Add your first item. Confirm list deletion with list name, warning items will be deleted, Cancel and Delete. Focus sensible location after mutations; no fake analytics.
- Optional `/dashboard/[listId]` if useful for deep links: validate UUID; unauthorised/nonexistent list returns generic not-found or safe dashboard redirect without disclosing owner/existence.
- Mobile: stack list selector above items, make list selection and add controls reachable; no horizontal scroll at 360px; tap targets approximately 44px. Desktop: left list panel and right task panel. All controls work by keyboard, dialogs manage focus, errors announced accessibly.

### Visual reference (text wireframe)
```
ThinkTask                         user@email   Sign out
Your workspace
[Total 5] [Completed 2] [Outstanding 3]  Progress 40%
------------------------------------------------------
MY LISTS                 My day          Rename Delete
+ New list               3 outstanding items
My day           3       [Add an item...] [Add]
ATF AI School    0       [ ] Review requirements Edit Delete
Personal         0       [ ] Set up project      Edit Delete
                         [x] Read brief          Edit Delete
```
Illustrative only; metrics must derive from actual stored user data, not fixed sample values. Use clear save/cancel controls for inline edits. On network error preserve input, communicate failure, and allow retry. Avoid misleading optimistic updates; if used, roll back failed writes. Do not use localStorage for list/item persistence.

## 4. Data model and invariants
Managed `auth.users`: UUID id, email, provider-managed password hash and sessions. Do not create own credentials table.
`public.lists`: id UUID primary key default generated, user_id UUID NOT NULL references auth.users(id) ON DELETE CASCADE default auth.uid(), name text NOT NULL, created_at timestamptz NOT NULL default now(). Check trimmed name length 1–100, no whitespace-only input. Index user_id.
`public.items`: id UUID primary key default generated, list_id UUID NOT NULL references public.lists(id) ON DELETE CASCADE, text text NOT NULL, is_completed boolean NOT NULL default false, created_at timestamptz NOT NULL default now(). Check trimmed text length 1–300. Index list_id. No separate owner column needed; derive from parent list. Multiple lists with identical names allowed (proposed). Stable sort by created_at/id; open counts derived from item state. Cascade list deletion is atomic; no orphan items.

## 5. Access and operation contracts
Use server actions or route handlers consistently; avoid redundant custom API if server actions suffice. Authenticated Supabase client scoped to request cookies. Each mutation verifies session, validates payload, handles errors and refreshes UI/data without leaking other users' existence. Return a consistent typed success/error shape; generic errors to user, safe diagnostics without sensitive data. No mutation via GET.
| Operation | Input | Expected result |
|---|---|---|
| createList | name | saved list owned by verified user |
| renameList | listId, name | updated own list |
| deleteList | listId | own list and items removed |
| createItem | listId, text | new open item in own list |
| editItem | itemId, text | updated own item |
| setItemCompleted | itemId, boolean | idempotently set exact state |
| deleteItem | itemId | own item removed |
| readWorkspace | no user ID parameter | all own lists/items and derived counts |
Validate UUIDs and lengths; missing or inaccessible records yield a safe generic result. Verify affected rows for mutations (RLS can silently filter rows). RLS enabled explicitly on both tables. Lists policies compare `auth.uid()` to user_id for USING/WITH CHECK. Items policies require existence of a parent list owned by auth.uid() for USING/WITH CHECK. Use authenticated role only, revoke inappropriate anonymous access and protect immutable columns, including against direct API requests. Version schema and policies in a migration; test with user credentials, not SQL editor's privileged role.

## 6. Out of scope until approved
Due dates, drag/drop, filters/clear completed, reset/social login, sharing, CI and dark mode are optional in the brief. Basic accessibility and responsive behaviour are still design quality requirements. Do not add AI, payments or team workspaces. No claims of complete security certification.

## 7. Deliverables
Public HTTPS URL; repository link with judge access if private; README (what was built, stack/hosting, local setup, known issues); working test email/password with at least one list and mixed open/done items. Supply credentials privately, not in public repo. Optional <=3-minute demo video. See original brief for precedence.
