import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { Workspace } from "@/components/dashboard/workspace";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = { title: "Dashboard" };

// Session and searchParams are request-time data, so the workspace streams in behind
// <Suspense>; only the skeleton is part of the prerendered shell.
export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <ToastProvider>
      <Suspense fallback={<DashboardSkeleton />}>
        <Workspace searchParams={searchParams} />
      </Suspense>
    </ToastProvider>
  );
}
