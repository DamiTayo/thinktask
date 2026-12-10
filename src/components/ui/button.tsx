import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "danger-ghost";
type Size = "sm" | "md";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark shadow-sm disabled:bg-brand/60",
  secondary: "bg-white text-ink border border-line hover:bg-canvas disabled:text-subtle",
  ghost: "text-muted hover:bg-slate-100 hover:text-ink disabled:text-subtle",
  danger: "bg-danger text-white hover:bg-red-800 shadow-sm disabled:bg-danger/60",
  "danger-ghost": "text-muted hover:bg-danger-soft hover:text-danger disabled:text-subtle",
};

const sizes: Record<Size, string> = {
  sm: "min-h-9 px-3 text-sm gap-1.5",
  md: "min-h-11 px-4 text-sm gap-2",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  pending?: boolean;
  icon?: ReactNode;
};

export function Button({ variant = "primary", size = "md", pending = false, icon, className = "", children, disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg font-medium transition-colors disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {pending ? <Loader2 className="animate-spin" size={16} aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}

/** Square icon-only button: always has an accessible name and a 40px+ tap target. */
export function IconButton({ label, variant = "ghost", className = "", ...props }: ButtonProps & { label: string }) {
  return (
    <Button {...props} variant={variant} size="sm" aria-label={label} title={label} className={`!min-h-10 !w-10 !px-0 ${className}`} />
  );
}
