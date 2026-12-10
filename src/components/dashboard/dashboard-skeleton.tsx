export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite" className="flex flex-1 flex-col">
      <span className="sr-only">Loading your workspace…</span>
      <div className="h-16 border-b border-line bg-white" />
      <div className="mx-auto w-full max-w-6xl flex-1 animate-pulse px-4 py-6 sm:px-6 sm:py-8" aria-hidden="true">
        <div className="h-8 w-56 rounded-lg bg-slate-200" />
        <div className="mt-6 h-24 rounded-2xl bg-white shadow-card" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr]">
          <div className="h-64 rounded-2xl bg-white shadow-card" />
          <div className="h-96 rounded-2xl bg-white shadow-card" />
        </div>
      </div>
    </div>
  );
}
