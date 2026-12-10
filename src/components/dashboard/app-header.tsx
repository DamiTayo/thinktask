import { CircleUserRound } from "lucide-react";
import { BrandMark } from "@/components/ui/brand";
import { SignOutButton } from "./sign-out-button";

export function AppHeader({ email }: { email: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <BrandMark size="sm" />
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <span className="hidden min-w-0 items-center gap-2 text-sm text-muted sm:flex">
            <CircleUserRound size={18} aria-hidden="true" className="shrink-0" />
            <span className="sr-only">Signed in as </span>
            <span className="truncate" title={email}>
              {email}
            </span>
          </span>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
