import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/ui/brand";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
      <Link href="/" aria-label="ThinkTask home">
        <BrandMark size="sm" />
      </Link>
      <h1 className="mt-8 text-2xl font-semibold tracking-tight text-ink">Privacy</h1>
      <div className="mt-6 space-y-4 text-sm leading-6 text-body">
        <p>ThinkTask is an assessment project built by Team ThinkForge for ATF AI School. It stores only what it needs to work:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Your email address and a securely hashed password (managed by Supabase Auth; we never see or store your password in plain text).</li>
          <li>The lists and tasks you create.</li>
          <li>A session cookie that keeps you signed in until you sign out or it expires.</li>
        </ul>
        <p>Your lists and tasks are private to your account. The database enforces this with Row-Level Security, so no other user can read or change them.</p>
        <p>We do not use advertising or analytics trackers, and we do not sell or share your data. Please use synthetic test data rather than sensitive personal information.</p>
        <p>All traffic is encrypted with HTTPS. Data is stored by Supabase and the app is hosted on Vercel.</p>
      </div>
      <Link href="/login" className="mt-8 inline-block text-sm font-medium text-brand hover:text-brand-dark">
        ← Back to ThinkTask
      </Link>
    </main>
  );
}
