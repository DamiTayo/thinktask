"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { Check, ListPlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { createTask, renameList } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useActionFeedback } from "@/components/ui/use-action-feedback";
import { openCount, pluralise, sortTasks } from "@/lib/stats";
import { idleResult, type TaskList } from "@/lib/types";
import { createTaskSchema, LIMITS, renameListSchema } from "@/lib/validation";
import { DeleteListDialog } from "./delete-list-dialog";
import { TaskRow } from "./task-row";

export function ListPanel({ list }: { list: TaskList }) {
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const open = openCount(list);
  const tasks = sortTasks(list.tasks);

  return (
    <section aria-labelledby="list-title" className="rounded-2xl border border-line bg-card shadow-card">
      <div className="border-b border-line p-4 sm:p-6">
        {renaming ? (
          <RenameListForm list={list} onDone={() => setRenaming(false)} />
        ) : (
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="list-title" className="break-words text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                {list.name}
              </h2>
              <p className="mt-1 text-sm text-muted" aria-live="polite">
                {open === 0 && list.tasks.length > 0 ? "All tasks done — nice work!" : `${pluralise(open, "outstanding task")}`}
              </p>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => setRenaming(true)} icon={<Pencil size={16} aria-hidden="true" />}>
                Rename
              </Button>
              <Button variant="danger-ghost" size="sm" onClick={() => setDeleting(true)} icon={<Trash2 size={16} aria-hidden="true" />}>
                Delete
              </Button>
            </div>
          </div>
        )}
        <AddTaskForm listId={list.id} />
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand" aria-hidden="true">
            <ListPlus size={24} />
          </span>
          <h3 className="mt-4 text-base font-semibold text-ink">Add your first task</h3>
          <p className="mt-1 max-w-xs text-sm text-muted">Type a task above and press Enter. Tick it off when it’s done.</p>
        </div>
      ) : (
        <ul aria-label={`Tasks in ${list.name}`} className="divide-y divide-line">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </ul>
      )}

      <DeleteListDialog list={list} open={deleting} onClose={() => setDeleting(false)} />
    </section>
  );
}

function RenameListForm({ list, onDone }: { list: TaskList; onDone: () => void }) {
  const [state, action, pending] = useActionState(renameList, idleResult);
  const [name, setName] = useState(list.name);
  const [error, setError] = useState<string | null>(null);
  const { notify } = useToast();

  useActionFeedback(state, {
    onSuccess: (s) => {
      notify("success", s.message ?? "List renamed.");
      onDone();
    },
    onError: (s) => setError(s.fieldErrors?.name ?? s.message),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = renameListSchema.safeParse({ listId: list.id, name });
    if (!parsed.success) {
      event.preventDefault();
      setError(parsed.error.issues[0].message);
      return;
    }
    if (parsed.data.name === list.name) {
      event.preventDefault();
      onDone();
    }
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate onKeyDown={(e) => e.key === "Escape" && onDone()}>
      <input type="hidden" name="listId" value={list.id} />
      <label htmlFor="rename-list" className="text-sm font-medium text-ink">
        List name
      </label>
      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
        <input
          id="rename-list"
          name="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          maxLength={LIMITS.listName}
          autoFocus
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "rename-list-error" : undefined}
          className={`min-h-11 min-w-0 flex-1 rounded-lg border bg-white px-3 text-base sm:text-sm ${error ? "border-danger" : "border-line"}`}
        />
        <div className="flex gap-2">
          <Button type="submit" pending={pending} icon={<Check size={16} aria-hidden="true" />}>
            Save
          </Button>
          <Button type="button" variant="secondary" onClick={onDone} icon={<X size={16} aria-hidden="true" />}>
            Cancel
          </Button>
        </div>
      </div>
      {error && (
        <p id="rename-list-error" role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}

function AddTaskForm({ listId }: { listId: string }) {
  const [state, action, pending] = useActionState(createTask, idleResult);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { notify } = useToast();

  useActionFeedback(state, {
    onSuccess: () => {
      setText("");
      setError(null);
      inputRef.current?.focus();
    },
    onError: (s) => {
      // Keep the typed text so the user can retry.
      setError(s.fieldErrors?.text ?? s.message);
      if (!s.fieldErrors) notify("error", s.message);
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = createTaskSchema.safeParse({ listId, text });
    if (!parsed.success) {
      event.preventDefault();
      setError(parsed.error.issues[0].message);
      inputRef.current?.focus();
    }
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="mt-5">
      <input type="hidden" name="listId" value={listId} />
      <label htmlFor="new-task" className="sr-only">
        New task
      </label>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          id="new-task"
          name="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
          maxLength={LIMITS.taskText}
          placeholder="Add a task…"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "new-task-error" : undefined}
          className={`min-h-11 min-w-0 flex-1 rounded-lg border bg-white px-3.5 text-base sm:text-sm ${error ? "border-danger" : "border-line"}`}
        />
        <Button type="submit" pending={pending} icon={<Plus size={16} aria-hidden="true" />}>
          Add
        </Button>
      </div>
      {error && (
        <p id="new-task-error" role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
