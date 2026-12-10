"use client";

import { startTransition, useActionState, useOptimistic, useState, type FormEvent } from "react";
import { Check, Loader2, Pencil, Trash2, X } from "lucide-react";
import { deleteTask, editTask, setTaskCompleted } from "@/app/dashboard/actions";
import { Button, IconButton } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useActionFeedback } from "@/components/ui/use-action-feedback";
import { idleResult, type Task } from "@/lib/types";
import { editTaskSchema, LIMITS } from "@/lib/validation";

export function TaskRow({ task }: { task: Task }) {
  const { notify } = useToast();
  const [editing, setEditing] = useState(false);

  // Completion: optimistic tick for responsiveness. If the save fails, React drops the
  // optimistic value automatically and the checkbox returns to the saved state.
  const [toggleState, toggleAction, toggling] = useActionState(setTaskCompleted, idleResult);
  const [optimisticDone, setOptimisticDone] = useOptimistic(task.isCompleted);
  useActionFeedback(toggleState, { onError: (s) => notify("error", s.message) });

  const [deleteState, deleteAction, deletingTask] = useActionState(deleteTask, idleResult);
  useActionFeedback(deleteState, {
    onSuccess: (s) => notify("success", s.message ?? "Task deleted."),
    onError: (s) => notify("error", s.message),
  });

  function toggle(next: boolean) {
    const fd = new FormData();
    fd.set("taskId", task.id);
    fd.set("completed", String(next));
    startTransition(() => {
      setOptimisticDone(next);
      toggleAction(fd);
    });
  }

  const checkboxId = `task-${task.id}`;

  if (editing) {
    return (
      <li className="px-4 py-3 sm:px-6">
        <EditTaskForm task={task} onDone={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className={`group flex items-start gap-3 px-4 py-2.5 sm:px-6 ${deletingTask ? "opacity-50" : ""}`}>
      <span className="relative flex h-10 w-6 shrink-0 items-center justify-center">
        <input
          id={checkboxId}
          type="checkbox"
          checked={optimisticDone}
          onChange={(e) => toggle(e.target.checked)}
          disabled={toggling || deletingTask}
          className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-slate-300 bg-white transition-colors checked:border-success checked:bg-success hover:border-brand disabled:cursor-wait"
        />
        <Check size={14} strokeWidth={3} aria-hidden="true" className="pointer-events-none absolute hidden text-white peer-checked:block" />
      </span>
      <label
        htmlFor={checkboxId}
        className={`min-w-0 flex-1 cursor-pointer break-words py-2 text-sm leading-6 sm:text-[15px] ${
          optimisticDone ? "text-subtle line-through decoration-slate-400" : "text-ink"
        }`}
      >
        {task.text}
        {optimisticDone && <span className="sr-only"> (done)</span>}
      </label>
      {toggling && <Loader2 size={16} className="mt-3 shrink-0 animate-spin text-subtle" aria-label="Saving" />}
      <div className="flex shrink-0 gap-0.5 sm:opacity-60 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <IconButton label={`Edit task: ${task.text}`} onClick={() => setEditing(true)} disabled={deletingTask} icon={<Pencil size={16} aria-hidden="true" />} />
        <form action={deleteAction}>
          <input type="hidden" name="taskId" value={task.id} />
          <IconButton type="submit" variant="danger-ghost" label={`Delete task: ${task.text}`} pending={deletingTask} icon={<Trash2 size={16} aria-hidden="true" />} />
        </form>
      </div>
    </li>
  );
}

function EditTaskForm({ task, onDone }: { task: Task; onDone: () => void }) {
  const [state, action, pending] = useActionState(editTask, idleResult);
  const [text, setText] = useState(task.text);
  const [error, setError] = useState<string | null>(null);
  const { notify } = useToast();
  const inputId = `edit-${task.id}`;

  useActionFeedback(state, {
    onSuccess: (s) => {
      notify("success", s.message ?? "Task updated.");
      onDone();
    },
    onError: (s) => setError(s.fieldErrors?.text ?? s.message),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = editTaskSchema.safeParse({ taskId: task.id, text });
    if (!parsed.success) {
      event.preventDefault();
      setError(parsed.error.issues[0].message);
      return;
    }
    if (parsed.data.text === task.text) {
      event.preventDefault();
      onDone();
    }
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate onKeyDown={(e) => e.key === "Escape" && onDone()}>
      <input type="hidden" name="taskId" value={task.id} />
      <label htmlFor={inputId} className="sr-only">
        Edit task
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          name="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          maxLength={LIMITS.taskText}
          autoFocus
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`min-h-11 min-w-0 flex-1 rounded-lg border bg-white px-3 text-base sm:text-sm ${error ? "border-danger" : "border-line"}`}
        />
        <div className="flex gap-2">
          <Button type="submit" size="sm" pending={pending} className="!min-h-11" icon={<Check size={16} aria-hidden="true" />}>
            Save
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={onDone} className="!min-h-11" icon={<X size={16} aria-hidden="true" />}>
            Cancel
          </Button>
        </div>
      </div>
      {error && (
        <p id={`${inputId}-error`} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
