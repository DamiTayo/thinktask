"use server";

/**
 * Every mutation follows the same secure pattern:
 * 1. Validate input with Zod (reject bad IDs, blank or over-long text, unexpected values).
 * 2. Verify the session on the server (requireUser) — never trust the browser.
 * 3. Run the query as the user, so PostgreSQL RLS enforces ownership.
 * 4. Ask for the affected row back: RLS silently filters rows the user does not own,
 *    so "no row returned" means "not found or not yours" and we report a safe error.
 * 5. Refresh the page data only after the database confirms success.
 */

import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  createListSchema,
  createTaskSchema,
  deleteListSchema,
  deleteTaskSchema,
  editTaskSchema,
  fieldErrors,
  pick,
  renameListSchema,
  setTaskCompletedSchema,
} from "@/lib/validation";
import type { ActionResult } from "@/lib/types";

const ok = (message?: string): ActionResult => ({ status: "success", message, nonce: Date.now() });
const fail = (message: string, errors?: Record<string, string>): ActionResult => ({
  status: "error",
  message,
  fieldErrors: errors,
  nonce: Date.now(),
});

const NOT_FOUND = "That item no longer exists or you don't have access to it. Refresh and try again.";
const DB_ERROR = "We couldn't save that change. Check your connection and try again.";

function logDbError(action: string, error: { code?: string } | null) {
  // Log only the error code: never user content, tokens or emails.
  console.error(`${action} failed`, { code: error?.code });
}

export async function createList(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = createListSchema.safeParse(pick(formData, ["name"]));
  if (!parsed.success) return fail(parsed.error.issues[0].message, fieldErrors(parsed.error));

  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("lists").insert({ name: parsed.data.name }).select("id").single();
  if (error || !data) {
    logDbError("createList", error);
    return fail(DB_ERROR);
  }
  refresh();
  return { status: "success", message: `List "${parsed.data.name}" created.`, nonce: Date.now(), listId: data.id };
}

export async function renameList(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = renameListSchema.safeParse(pick(formData, ["listId", "name"]));
  if (!parsed.success) return fail(parsed.error.issues[0].message, fieldErrors(parsed.error));

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("lists")
    .update({ name: parsed.data.name })
    .eq("id", parsed.data.listId)
    .select("id");
  if (error) {
    logDbError("renameList", error);
    return fail(DB_ERROR);
  }
  if (!data?.length) return fail(NOT_FOUND);
  refresh();
  return ok("List renamed.");
}

export async function deleteList(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = deleteListSchema.safeParse(pick(formData, ["listId"]));
  if (!parsed.success) return fail(NOT_FOUND);

  const { supabase } = await requireUser();
  // Tasks in the list are removed by ON DELETE CASCADE in the same transaction.
  const { data, error } = await supabase.from("lists").delete().eq("id", parsed.data.listId).select("id");
  if (error) {
    logDbError("deleteList", error);
    return fail(DB_ERROR);
  }
  if (!data?.length) return fail(NOT_FOUND);
  refresh();
  return ok("List deleted.");
}

export async function createTask(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = createTaskSchema.safeParse(pick(formData, ["listId", "text"]));
  if (!parsed.success) return fail(parsed.error.issues[0].message, fieldErrors(parsed.error));

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("tasks")
    .insert({ list_id: parsed.data.listId, text: parsed.data.text })
    .select("id")
    .single();
  if (error || !data) {
    logDbError("createTask", error);
    // RLS WITH CHECK rejects inserts into lists the user does not own (code 42501).
    return fail(error?.code === "42501" ? NOT_FOUND : DB_ERROR);
  }
  refresh();
  return ok("Task added.");
}

export async function editTask(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = editTaskSchema.safeParse(pick(formData, ["taskId", "text"]));
  if (!parsed.success) return fail(parsed.error.issues[0].message, fieldErrors(parsed.error));

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("tasks")
    .update({ text: parsed.data.text })
    .eq("id", parsed.data.taskId)
    .select("id");
  if (error) {
    logDbError("editTask", error);
    return fail(DB_ERROR);
  }
  if (!data?.length) return fail(NOT_FOUND);
  refresh();
  return ok("Task updated.");
}

export async function setTaskCompleted(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = setTaskCompletedSchema.safeParse(pick(formData, ["taskId", "completed"]));
  if (!parsed.success) return fail(NOT_FOUND);

  const { supabase } = await requireUser();
  // Explicit boolean write (idempotent): sets the exact state rather than toggling blindly.
  const { data, error } = await supabase
    .from("tasks")
    .update({ is_completed: parsed.data.completed })
    .eq("id", parsed.data.taskId)
    .select("id");
  if (error) {
    logDbError("setTaskCompleted", error);
    return fail(DB_ERROR);
  }
  if (!data?.length) return fail(NOT_FOUND);
  refresh();
  return ok(parsed.data.completed ? "Task marked as done." : "Task marked as not done.");
}

export async function deleteTask(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = deleteTaskSchema.safeParse(pick(formData, ["taskId"]));
  if (!parsed.success) return fail(NOT_FOUND);

  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("tasks").delete().eq("id", parsed.data.taskId).select("id");
  if (error) {
    logDbError("deleteTask", error);
    return fail(DB_ERROR);
  }
  if (!data?.length) return fail(NOT_FOUND);
  refresh();
  return ok("Task deleted.");
}
