import { redirect } from "next/navigation";

// src/proxy.ts sends "/" to /dashboard or /login depending on the session.
// This is a fallback in case the proxy is bypassed.
export default function Home() {
  redirect("/login");
}
