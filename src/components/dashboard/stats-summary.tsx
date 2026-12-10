import { CheckCircle2, Circle, ListTodo } from "lucide-react";
import type { WorkspaceStats } from "@/lib/stats";

export function StatsSummary({ stats }: { stats: WorkspaceStats }) {
  const items = [
    { label: "Total tasks", value: stats.total, icon: ListTodo, tone: "text-brand bg-brand-soft" },
    { label: "Completed", value: stats.completed, icon: CheckCircle2, tone: "text-success bg-success-soft" },
    { label: "Outstanding", value: stats.outstanding, icon: Circle, tone: "text-warning bg-amber-50" },
  ];
  return (
    <section aria-labelledby="summary-heading" className="rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
      <h2 id="summary-heading" className="sr-only">
        Summary
      </h2>
      <div className="grid gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.3fr)] md:items-center">
        <dl className="contents">
          {items.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="flex items-center gap-3">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`} aria-hidden="true">
                <Icon size={20} />
              </span>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
                <dd className="text-2xl font-semibold tabular-nums text-ink">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
        <div>
          <div className="flex items-baseline justify-between text-sm">
            <span id="progress-label" className="font-medium text-ink">
              Overall progress
            </span>
            <span className="font-semibold tabular-nums text-ink">{stats.percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-labelledby="progress-label"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={stats.percent}
            aria-valuetext={`${stats.percent}% — ${stats.completed} of ${stats.total} tasks completed`}
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
          >
            <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${stats.percent}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {stats.total === 0 ? "Add tasks to start tracking progress." : `${stats.completed} of ${stats.total} tasks completed`}
          </p>
        </div>
      </div>
    </section>
  );
}
