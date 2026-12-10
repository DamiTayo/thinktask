import { CheckCheck } from "lucide-react";

export function BrandMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "h-11 w-11" : size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const icon = size === "lg" ? 24 : size === "sm" ? 18 : 20;
  const text = size === "lg" ? "text-2xl" : "text-lg";
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`${box} inline-flex items-center justify-center rounded-xl bg-brand text-white shadow-card`} aria-hidden="true">
        <CheckCheck size={icon} strokeWidth={2.5} />
      </span>
      <span className={`${text} font-semibold tracking-tight text-ink`}>ThinkTask</span>
    </span>
  );
}
