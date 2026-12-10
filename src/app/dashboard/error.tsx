"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { Button } from "@/components/ui/button";

// Shown if loading the dashboard fails (e.g. network or database outage).
// The raw error is never displayed to the user.
export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  return (
    <main id="main" className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-xl font-semibold text-ink">We couldn’t load your workspace</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">Check your internet connection and try again. Your saved lists and tasks are safe.</p>
      <Button
        className="mt-6"
        icon={<RefreshCw size={16} aria-hidden="true" />}
        onClick={() =>
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
      >
        Try again
      </Button>
    </main>
  );
}
