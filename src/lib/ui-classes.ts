import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-fg hover:bg-primary-hover shadow-sm",
  accent: "bg-accent text-accent-fg hover:bg-accent-hover shadow-sm font-semibold",
  secondary: "bg-primary-soft text-primary hover:opacity-90 border border-primary/20",
  outline: "bg-surface text-fg border border-border-strong hover:bg-bg-subtle",
  ghost: "bg-transparent text-fg hover:bg-bg-subtle",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-sm rounded-[var(--radius-btn)] gap-1.5",
  md: "px-5 py-2.5 text-sm rounded-[var(--radius-btn)] gap-2",
  lg: "px-6 py-3.5 text-base rounded-[var(--radius-btn)] gap-2.5",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
) {
  return cn(
    "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    className
  );
}

export const inputBaseClasses =
  "w-full rounded-[var(--radius-btn)] border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-fg placeholder:text-fg-muted/70 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
