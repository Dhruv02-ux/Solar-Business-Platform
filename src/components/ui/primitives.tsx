"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  buttonClasses,
  inputBaseClasses,
  type ButtonSize,
  type ButtonVariant,
} from "@/lib/ui-classes";

export { buttonClasses, inputBaseClasses };

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return <button className={buttonClasses(variant, size, className)} {...props} />;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  external,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses(variant, size, className)}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses(variant, size, className)}>
      {children}
    </Link>
  );
}

/* ---------- Badge ---------- */
export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "primary" | "accent" | "neutral" | "warn" | "info" | "dark";
  className?: string;
}) {
  const styles = {
    primary: "bg-primary-soft text-primary border-primary/20",
    accent: "bg-accent-soft text-amber-800 dark:text-amber-300 border-accent/25",
    neutral: "bg-bg-subtle text-fg-muted border-border",
    warn: "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border-amber-300/50 dark:border-amber-700/50",
    info: "bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300 border-sky-200 dark:border-sky-800",
    dark: "bg-white/10 text-emerald-200 border-white/15",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide",
        styles,
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------- Section Header ---------- */
export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "left",
  inverse = false,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  inverse?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center"
          ? "items-center text-center max-w-3xl mx-auto"
          : "md:flex-row md:items-end md:justify-between"
      )}
    >
      <div className={cn("space-y-2.5", align === "left" && "max-w-2xl")}>
        {eyebrow && (
          <p
            className={cn(
              "text-xs font-semibold uppercase tracking-[0.16em]",
              inverse ? "text-lime" : "text-primary"
            )}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "text-2xl sm:text-3xl lg:text-[2.25rem] font-bold tracking-tight leading-[1.15]",
            inverse ? "text-white" : "text-fg"
          )}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={cn(
              "text-sm sm:text-base leading-relaxed",
              inverse ? "text-emerald-100/75" : "text-fg-muted"
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ---------- Form Controls ---------- */
export function Field({
  label,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-medium text-fg">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </span>
      {children}
      {hint && !error && <span className="block text-xs text-fg-muted">{hint}</span>}
      {error && <span className="block text-xs text-red-600 dark:text-red-400">{error}</span>}
    </label>
  );
}

/* ---------- Lightweight Scroll Reveal ---------- */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn("reveal", visible && "is-visible", className)}
    >
      {children}
    </div>
  );
}

/* ---------- Back To Top Button ---------- */
export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="no-print fixed bottom-20 md:bottom-5 right-4 md:right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-fg shadow-lg transition hover:border-primary hover:text-primary cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
