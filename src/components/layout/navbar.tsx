"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Globe,
  Menu,
  Monitor,
  Moon,
  Sun,
  X,
  ArrowUpRight,
} from "lucide-react";
import {
  LEARN_DROPDOWN,
  MAIN_NAV,
  PRODUCT_CATEGORY_LINKS,
  SERVICE_LINKS,
} from "@/lib/config/site";
import { usePrefs } from "@/lib/i18n/context";
import type { SiteSettings, ThemeMode } from "@/lib/types";
import { buttonClasses } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function BrandLogo({ settings }: { settings: SiteSettings }) {
  const { lang } = usePrefs();
  const displayName =
    lang === "hi" ? settings.businessNameHi : settings.businessName;
  const cleanShort = displayName.startsWith("[")
    ? lang === "hi"
      ? "सोलर बिज़नेस"
      : "Solar Platform"
    : displayName;

  return (
    <Link href="/" className="flex items-center gap-2.5 group shrink-0">
      {settings.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={settings.logoUrl}
          alt={cleanShort}
          className="h-9 w-9 rounded-lg object-cover border border-border"
        />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-fg shadow-sm transition group-hover:scale-105">
          <Sun className="h-5 w-5" strokeWidth={2.25} />
        </span>
      )}
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-bold tracking-tight text-fg truncate max-w-[170px] sm:max-w-[210px]">
          {cleanShort}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-fg-muted mt-0.5">
          {lang === "hi" ? "सफीदों • जींद • पानीपत" : "Safidon • Jind • Panipat"}
        </span>
      </span>
    </Link>
  );
}

export function Navbar({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { lang, setLang, t, theme, setTheme } = usePrefs();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"products" | "services" | "learn" | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  const cycleTheme = () => {
    const order: ThemeMode[] = ["light", "dark", "system"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  const themeIcon =
    theme === "dark" ? (
      <Moon className="h-4 w-4" />
    ) : theme === "light" ? (
      <Sun className="h-4 w-4" />
    ) : (
      <Monitor className="h-4 w-4" />
    );

  const dropdownItems = (type: "products" | "services" | "learn") => {
    if (type === "products") {
      return [
        ...PRODUCT_CATEGORY_LINKS.map((item) => ({
          label: t.nav[item.key],
          href: item.href,
        })),
        { label: t.nav.allProducts, href: "/products" },
      ];
    }
    if (type === "services") {
      return [
        ...SERVICE_LINKS.map((item) => ({
          label: t.nav[item.key],
          href: item.href,
        })),
        { label: t.nav.allServices, href: "/services" },
      ];
    }
    return LEARN_DROPDOWN.map((item) => ({
      label: t.nav[item.key],
      href: item.href,
    }));
  };

  if (pathname?.startsWith("/admin")) return null;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-200 border-b",
        scrolled
          ? "bg-surface/92 backdrop-blur-md border-border shadow-sm"
          : "bg-surface/85 backdrop-blur-sm border-border/70"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo settings={settings} />

        {/* Desktop Navigation — guaranteed single line */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0"
          onMouseLeave={() => setOpenMenu(null)}
        >
          {MAIN_NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);

            if ("hasDropdown" in item && item.hasDropdown) {
              const key = item.hasDropdown;
              const isOpen = openMenu === key;
              return (
                <div
                  key={item.key}
                  className="relative shrink-0"
                  onMouseEnter={() => setOpenMenu(key)}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMenu(isOpen ? null : key)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2.5 xl:px-3 py-2 text-[13.5px] font-medium whitespace-nowrap transition cursor-pointer",
                      active
                        ? "text-primary bg-primary-soft/80 font-semibold"
                        : "text-fg-muted hover:text-fg hover:bg-bg-subtle"
                    )}
                  >
                    <span>{t.nav[item.key]}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 transition-transform",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="absolute left-0 top-full pt-2 w-60 z-50">
                      <div className="card-elevated p-2 space-y-0.5">
                        {dropdownItems(key).map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className="block rounded-lg px-3 py-2 text-sm text-fg hover:bg-primary-soft hover:text-primary transition"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  "rounded-lg px-2.5 xl:px-3 py-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition",
                  active
                    ? "text-primary bg-primary-soft/80 font-semibold"
                    : "text-fg-muted hover:text-fg hover:bg-bg-subtle"
                )}
              >
                {t.nav[item.key]}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            aria-label="Switch language"
            title="Switch English / Hindi"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-bg-subtle/70 px-2.5 text-xs font-semibold text-fg hover:border-primary/40 hover:text-primary transition cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{lang === "en" ? "हिंदी" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Theme: ${theme}`}
            title={`Theme: ${theme} (click to switch)`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-bg-subtle/70 text-fg hover:border-primary/40 hover:text-primary transition cursor-pointer"
          >
            {themeIcon}
          </button>

          <Link
            href="/contact#quote"
            className={cn(
              buttonClasses("primary", "sm"),
              "hidden sm:inline-flex"
            )}
          >
            <span>{t.nav.getQuote}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-fg hover:bg-bg-subtle cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-surface max-h-[calc(100vh-72px)] overflow-y-auto">
          <nav className="mx-auto max-w-7xl px-4 py-4 space-y-1">
            {MAIN_NAV.map((item) => {
              if ("hasDropdown" in item && item.hasDropdown) {
                const key = item.hasDropdown;
                return (
                  <div key={item.key} className="space-y-1 py-1">
                    <Link
                      href={item.href}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-fg hover:bg-bg-subtle"
                    >
                      {t.nav[item.key]}
                    </Link>
                    <div className="pl-4 border-l-2 border-border ml-3 space-y-0.5">
                      {dropdownItems(key).map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block rounded-lg px-3 py-1.5 text-sm text-fg-muted hover:text-primary hover:bg-primary-soft/50"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm font-semibold",
                    pathname === item.href
                      ? "bg-primary-soft text-primary"
                      : "text-fg hover:bg-bg-subtle"
                  )}
                >
                  {t.nav[item.key]}
                </Link>
              );
            })}
            <div className="pt-3 mt-3 border-t border-border flex flex-wrap gap-2">
              <Link
                href="/contact#quote"
                className={cn(buttonClasses("primary", "md"), "flex-1")}
              >
                {t.nav.getQuote}
              </Link>
              <Link
                href="/admin"
                className={cn(buttonClasses("outline", "md"))}
              >
                {t.nav.admin}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
