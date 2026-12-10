"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { deleteList } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useActionFeedback } from "@/components/ui/use-action-feedback";
import { pluralise } from "@/lib/stats";
import { idleResult, type TaskList } from "@/lib/types";

/**
 * Confirmation step for deleting a list. Uses the native <dialog> element opened with
 * showModal(): the browser traps focus inside, Esc cancels, and focus returns afterwards.
 */
export function DeleteListDialog({ list, open, onClose }: { list: TaskList; open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(deleteList, idleResult);
  const router = useRouter();
  const { notify } = useToast();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useActionFeedback(state, {
    onSuccess: (s) => {
      onClose();
      notify("success", s.message ?? "List deleted.");
      router.replace("/dashboard");
    },
    onError: (s) => notify("error", s.message),
  });

  const taskCount = list.tasks.length;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="delete-list-title"
      aria-describedby="delete-list-desc"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-white p-0 text-ink shadow-xl"
    >
      <div className="p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger" aria-hidden="true">
            <AlertTriangle size={20} />
          </span>
          <div className="min-w-0">
            <h2 id="delete-list-title" className="break-words text-lg font-semibold">
              Delete “{list.name}”?
            </h2>
            <p id="delete-list-desc" className="mt-2 text-sm text-muted">
              {taskCount > 0
                ? `This permanently deletes the list and its ${pluralise(taskCount, "task")}. This cannot be undone.`
                : "This permanently deletes the list. This cannot be undone."}
            </p>
          </div>
        </div>
        <form action={action} className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <input type="hidden" name="listId" value={list.id} />
          <Button type="button" variant="secondary" onClick={onClose} autoFocus disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" pending={pending} icon={<Trash2 size={16} aria-hidden="true" />}>
            {pending ? "Deleting…" : "Delete list"}
          </Button>
        </form>
      </div>
    </dialog>
  );
}
