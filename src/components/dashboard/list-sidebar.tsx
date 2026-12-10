"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { createList } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useActionFeedback } from "@/components/ui/use-action-feedback";
import { openCount } from "@/lib/stats";
import { idleResult, type TaskList } from "@/lib/types";
import { createListSchema, LIMITS } from "@/lib/validation";

export function ListSidebar({ lists, selectedId }: { lists: TaskList[]; selectedId: string | null }) {
  return (
    <aside aria-labelledby="lists-heading" className="rounded-2xl border border-line bg-card p-4 shadow-card lg:sticky lg:top-24">
      <h2 id="lists-heading" className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
        My lists
      </h2>
      <CreateListForm />
      {lists.length > 0 && (
        <nav aria-label="Your lists" className="mt-4">
          <ul className="space-y-1">
            {lists.map((list) => {
              const open = openCount(list);
              const active = list.id === selectedId;
              return (
                <li key={list.id}>
                  <Link
                    href={`/dashboard?list=${list.id}`}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 text-sm transition-colors ${
                      active ? "bg-brand-soft font-semibold text-brand-dark" : "text-body hover:bg-slate-50 hover:text-ink"
                    }`}
                  >
                    <span className="min-w-0 break-words py-2">{list.name}</span>
                    <span
                      className={`inline-flex min-w-7 shrink-0 justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        active ? "bg-white text-brand-dark" : "bg-slate-100 text-muted"
                      }`}
                    >
                      <span className="sr-only">Open tasks: </span>
                      {open}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </aside>
  );
}

function CreateListForm() {
  const [state, action, pending] = useActionState(createList, idleResult);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { notify } = useToast();

  useActionFeedback(state, {
    onSuccess: (s) => {
      setName("");
      setError(null);
      notify("success", s.message ?? "List created.");
      if (s.listId) router.push(`/dashboard?list=${s.listId}`);
    },
    onError: (s) => {
      setError(s.fieldErrors?.name ?? s.message);
      inputRef.current?.focus();
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = createListSchema.safeParse({ name });
    if (!parsed.success) {
      event.preventDefault();
      setError(parsed.error.issues[0].message);
      inputRef.current?.focus();
    }
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="mt-3">
      <label htmlFor="new-list-name" className="sr-only">
        New list name
      </label>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          id="new-list-name"
          name="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          maxLength={LIMITS.listName}
          placeholder="New list name"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "new-list-error" : undefined}
          className={`min-h-11 min-w-0 flex-1 rounded-lg border bg-white px-3 text-base sm:text-sm ${error ? "border-danger" : "border-line"}`}
        />
        <Button type="submit" pending={pending} icon={<Plus size={16} aria-hidden="true" />}>
          Create
        </Button>
      </div>
      {error && (
        <p id="new-list-error" role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
