// ============================================================================
// ThinkTask — automated data-isolation (Row-Level Security) test
//
// Plays an "attacker" (User B) against a "victim" (User A) using ONLY the public
// publishable key and normal user sessions — exactly what a malicious user could do
// by crafting API requests. It never uses an admin/service-role key.
//
// Run from the project folder:   node --env-file=.env.local scripts/security-test.mjs
// Optional env vars: SECURITY_TEST_PASSWORD, SECURITY_TEST_A_EMAIL, SECURITY_TEST_B_EMAIL
// It creates two disposable test accounts (or reuses them) and cleans up its own
// lists/tasks afterwards. No passwords or tokens are printed.
// ============================================================================
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Run with --env-file=.env.local");
  process.exit(1);
}

const PASSWORD = process.env.SECURITY_TEST_PASSWORD ?? "RlsTest-2026-pass";
const EMAIL_A = process.env.SECURITY_TEST_A_EMAIL ?? "thinktask.rls.user.a@example.com";
const EMAIL_B = process.env.SECURITY_TEST_B_EMAIL ?? "thinktask.rls.user.b@example.com";

const newClient = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const results = [];
const record = (id, name, pass, detail = "") => {
  results.push({ id, name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${id.padEnd(4)} ${name}${detail ? `  (${detail})` : ""}`);
};

async function signedIn(email) {
  const client = newClient();
  let { error } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (error) {
    const signUp = await client.auth.signUp({ email, password: PASSWORD });
    if (signUp.error) throw new Error(`Could not create test account ${email}: ${signUp.error.message}`);
    ({ error } = await client.auth.signInWithPassword({ email, password: PASSWORD }));
    if (error) throw new Error(`Could not sign in ${email}: ${error.message}`);
  }
  const { data } = await client.auth.getClaims();
  return { client, userId: data.claims.sub };
}

/** Denied = the request errored OR affected/returned zero rows (RLS filters silently). */
const denied = ({ data, error }) => Boolean(error) || !data || (Array.isArray(data) && data.length === 0);

async function main() {
  console.log(`ThinkTask RLS isolation test against ${new URL(url).host}\n`);

  // ---- Anonymous (signed-out) access -------------------------------------
  const anon = newClient();
  record("S1", "Anonymous cannot read lists", denied(await anon.from("lists").select("id").limit(1)));
  record("S2", "Anonymous cannot read tasks", denied(await anon.from("tasks").select("id").limit(1)));
  record("S3", "Anonymous cannot create a list", denied(await anon.from("lists").insert({ name: "anon" }).select()));

  // ---- Set up victim (A) and attacker (B) --------------------------------
  const A = await signedIn(EMAIL_A);
  const B = await signedIn(EMAIL_B);
  if (A.userId === B.userId) throw new Error("A and B must be different accounts");

  const aList = await A.client.from("lists").insert({ name: "RLS test — A private list" }).select("id, name").single();
  if (aList.error) throw new Error(`A could not create a list: ${aList.error.message}`);
  const aTask = await A.client.from("tasks").insert({ list_id: aList.data.id, text: "A private task" }).select("id, text, is_completed").single();
  if (aTask.error) throw new Error(`A could not create a task: ${aTask.error.message}`);
  const bList = await B.client.from("lists").insert({ name: "RLS test — B list" }).select("id").single();
  const bTask = await B.client.from("tasks").insert({ list_id: bList.data.id, text: "B task" }).select("id").single();
  record("S4", "Owner can create and read own list and task", !aList.error && !aTask.error && !bList.error && !bTask.error);

  // ---- Attacks by B on A's data ------------------------------------------
  const aListId = aList.data.id;
  const aTaskId = aTask.data.id;
  record("S5", "B cannot list A's lists", !(await B.client.from("lists").select("id")).data.some((l) => l.id === aListId));
  record("S6", "B cannot read A's list by ID", denied(await B.client.from("lists").select("id").eq("id", aListId)));
  record("S7", "B cannot read A's task by ID", denied(await B.client.from("tasks").select("id").eq("id", aTaskId)));
  record("S8", "B cannot rename A's list", denied(await B.client.from("lists").update({ name: "hacked" }).eq("id", aListId).select()));
  record("S9", "B cannot delete A's list", denied(await B.client.from("lists").delete().eq("id", aListId).select()));
  record("S10", "B cannot create a list owned by A (forged user_id)", denied(await B.client.from("lists").insert({ name: "forged", user_id: A.userId }).select()));
  record("S11", "B cannot transfer own list to A", denied(await B.client.from("lists").update({ user_id: A.userId }).eq("id", bList.data.id).select()));
  record("S12", "B cannot add a task to A's list", denied(await B.client.from("tasks").insert({ list_id: aListId, text: "injected" }).select()));
  record("S13", "B cannot move own task into A's list", denied(await B.client.from("tasks").update({ list_id: aListId }).eq("id", bTask.data.id).select()));
  record("S14", "B cannot edit A's task", denied(await B.client.from("tasks").update({ text: "hacked" }).eq("id", aTaskId).select()));
  record("S15", "B cannot complete A's task", denied(await B.client.from("tasks").update({ is_completed: true }).eq("id", aTaskId).select()));
  record("S16", "B cannot delete A's task", denied(await B.client.from("tasks").delete().eq("id", aTaskId).select()));

  // ---- Database constraints ----------------------------------------------
  record("S17", "Database rejects a blank list name", denied(await A.client.from("lists").insert({ name: "   " }).select()));
  record("S18", "Database rejects an over-long task", denied(await A.client.from("tasks").insert({ list_id: aListId, text: "x".repeat(301) }).select()));

  // ---- Verify A's data is untouched --------------------------------------
  const listAfter = await A.client.from("lists").select("id, name, user_id").eq("id", aListId).single();
  const taskAfter = await A.client.from("tasks").select("id, text, is_completed, list_id").eq("id", aTaskId).single();
  const intact =
    listAfter.data?.name === aList.data.name &&
    listAfter.data?.user_id === A.userId &&
    taskAfter.data?.text === "A private task" &&
    taskAfter.data?.is_completed === false &&
    taskAfter.data?.list_id === aListId;
  record("S19", "A's list and task are unchanged after all attacks", intact);

  // ---- Cascade delete + cleanup ------------------------------------------
  await A.client.from("lists").delete().eq("id", aListId);
  const orphan = await A.client.from("tasks").select("id").eq("id", aTaskId);
  record("S20", "Deleting a list also deletes its tasks (cascade)", !orphan.error && orphan.data.length === 0);
  await B.client.from("lists").delete().eq("id", bList.data.id);
  await A.client.auth.signOut({ scope: "local" });
  await B.client.auth.signOut({ scope: "local" });

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(`\nTest run aborted: ${err.message}`);
  process.exitCode = 1;
});
