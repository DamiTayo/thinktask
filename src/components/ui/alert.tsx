import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

export function Alert({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const isError = tone === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${
        isError ? "border-red-200 bg-danger-soft text-danger" : "border-emerald-200 bg-success-soft text-success"
      }`}
    >
      {isError ? <AlertCircle size={18} className="mt-px shrink-0" aria-hidden="true" /> : <CheckCircle2 size={18} className="mt-px shrink-0" aria-hidden="true" />}
      <div>{children}</div>
    </div>
  );
}
