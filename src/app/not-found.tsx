import Link from "next/link";
import { BrandMark } from "@/components/ui/brand";

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <BrandMark />
      <h1 className="mt-8 text-2xl font-semibold text-ink">Page not found</h1>
      <p className="mt-2 text-sm text-muted">The page you’re looking for doesn’t exist or has moved.</p>
      <Link href="/dashboard" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-brand px-4 text-sm font-medium text-white hover:bg-brand-dark">
        Go to your dashboard
      </Link>
    </main>
  );
}
