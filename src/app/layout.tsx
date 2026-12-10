import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Inter (variable weight) bundled from the @fontsource-variable/inter npm package and
// self-hosted by Next.js: no request to Google at build time or at runtime.
const inter = localFont({
  src: [
    { path: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../../node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "ThinkTask — Organise your day. Achieve more.", template: "%s · ThinkTask" },
  description: "ThinkTask is a secure, simple task manager built by Team ThinkForge.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning applies to these two tags only (not their children): browser
    // extensions such as Grammarly and QuillBot inject attributes into <html>/<body> before
    // React loads, which would otherwise trigger harmless hydration-mismatch warnings.
    <html lang="en-GB" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-card"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
