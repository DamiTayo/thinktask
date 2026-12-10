import { FolderPlus } from "lucide-react";
import { getWorkspace } from "@/lib/data";
import { computeStats } from "@/lib/stats";
import { idSchema } from "@/lib/validation";
import { AppHeader } from "./app-header";
import { ListPanel } from "./list-panel";
import { ListSidebar } from "./list-sidebar";
import { StatsSummary } from "./stats-summary";

/**
 * Server Component: reads the verified user's data on every request (never cached on the
 * server). The selected list comes from ?list=<uuid>. An invalid, deleted or someone
 * else's ID is never looked up separately: we only search the user's own lists, so a
 * foreign ID simply falls back to the first list without revealing that it exists.
 */
export async function Workspace({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ user, lists }, params] = await Promise.all([getWorkspace(), searchParams]);
  const requested = typeof params.list === "string" && idSchema.safeParse(params.list).success ? params.list : null;
  const selected = lists.find((l) => l.id === requested) ?? lists[0] ?? null;
  const stats = computeStats(lists.flatMap((l) => l.tasks));

  return (
    <>
      <AppHeader email={user.email} />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Your workspace</h1>
          <p className="mt-1 text-sm text-muted">Organise your day. Achieve more.</p>
        </div>
        <StatsSummary stats={stats} />
        <div className="mt-6 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
          <ListSidebar lists={lists} selectedId={selected?.id ?? null} />
          {selected ? (
            <ListPanel key={selected.id} list={selected} />
          ) : (
            <section className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-card px-6 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand" aria-hidden="true">
                <FolderPlus size={28} />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-ink">Create your first list</h2>
              <p className="mt-1 max-w-sm text-sm text-muted">
                Lists keep related tasks together, like “Today”, “Work” or “Shopping”. Type a name under <strong>My lists</strong> to get started.
              </p>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
