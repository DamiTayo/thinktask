import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/brand";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <main id="main" className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandMark size="lg" />
          <p className="mt-3 text-sm text-muted">Organise your day. Achieve more.</p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-6 shadow-card sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        <p className="mt-8 text-center text-xs text-subtle">
          Built by Team ThinkForge · ATF AI School ·{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
            Privacy
          </Link>
        </p>
      </div>
    </main>
  );
}
