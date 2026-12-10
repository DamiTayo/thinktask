import "server-only";
import { requireUser } from "@/lib/auth";
import type { TaskList } from "@/lib/types";

/**
 * Loads the signed-in user's lists and tasks. No user ID is accepted as a parameter:
 * identity comes from the verified session and RLS filters rows to the owner.
 * The explicit user_id filter is defence in depth on top of RLS.
 */
export async function getWorkspace() {
  const { user, supabase } = await requireUser();

  const { data, error } = await supabase
    .from("lists")
    .select("id, name, created_at, tasks(id, list_id, text, is_completed, created_at)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error("getWorkspace failed", { code: error.code });
    throw new Error("We couldn't load your lists. Please refresh the page.");
  }

  const lists: TaskList[] = (data ?? []).map((list) => ({
    id: list.id,
    name: list.name,
    createdAt: list.created_at,
    tasks: (list.tasks ?? []).map((t) => ({
      id: t.id,
      listId: t.list_id,
      text: t.text,
      isCompleted: t.is_completed,
      createdAt: t.created_at,
    })),
  }));

  return { user, lists };
}
