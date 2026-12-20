"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { buildPhoneUrl, buildWhatsAppUrl } from "@/lib/config/site";
import { usePrefs } from "@/lib/i18n/context";
import type { SiteSettings } from "@/lib/types";

export function Footer({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { lang, t } = usePrefs();
  if (pathname?.startsWith("/admin")) return null;

  const businessName =
    lang === "hi" ? settings.businessNameHi : settings.businessName;
  const tagline = lang === "hi" ? settings.taglineHi : settings.tagline;
  const address = lang === "hi" ? settings.addressHi : settings.address;
  const telUrl = buildPhoneUrl(settings.phone);
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp,
    "Hello, I would like to enquire about a solar energy system."
  );

  return (
    <footer className="bg-dark-band text-emerald-50 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime text-[#071614]">
                <Sun className="h-5 w-5" strokeWidth={2.25} />
              </span>
              <span className="text-base font-bold text-white leading-tight">
                {businessName.startsWith("[") ? "Solar Platform" : businessName}
              </span>
            </div>
            <p className="text-sm text-emerald-100/70 leading-relaxed">
              {tagline}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-emerald-200/90">
              <ShieldCheck className="h-3.5 w-3.5 text-lime" />
              <span>{t.footer.copyrightNote}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-lime mb-4">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/75">
              <li><Link href="/" className="hover:text-white transition">{t.nav.home}</Link></li>
              <li><Link href="/about" className="hover:text-white transition">{t.nav.about}</Link></li>
              <li><Link href="/products" className="hover:text-white transition">{t.nav.products}</Link></li>
              <li><Link href="/calculator" className="hover:text-white transition">{t.nav.calculator}</Link></li>
              <li><Link href="/projects" className="hover:text-white transition">{t.nav.projects}</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">{t.nav.contact}</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-lime mb-4">
              {t.footer.resources}
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/75">
              <li><Link href="/services" className="hover:text-white transition">{t.nav.services}</Link></li>
              <li><Link href="/technology" className="hover:text-white transition">{t.nav.technology}</Link></li>
              <li><Link href="/policies" className="hover:text-white transition">{t.nav.policies}</Link></li>
              <li><Link href="/learn" className="hover:text-white transition">{t.nav.videos}</Link></li>
              <li><Link href="/updates" className="hover:text-white transition">{t.nav.updates}</Link></li>
              <li><Link href="/admin" className="hover:text-white transition">{t.nav.admin}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-lime mb-4">
              {t.footer.contactTitle}
            </h3>
            <p className="flex items-start gap-2.5 text-sm text-emerald-100/75">
              <MapPin className="h-4 w-4 text-lime mt-0.5 shrink-0" />
              <span>{address}</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-emerald-100/75">
              <Phone className="h-4 w-4 text-lime shrink-0" />
              {telUrl ? (
                <a href={telUrl} className="hover:text-white transition">
                  {settings.phone}
                </a>
              ) : (
                <span className="text-emerald-200/60">{settings.phone}</span>
              )}
            </p>
            {waUrl && (
              <p className="flex items-center gap-2.5 text-sm text-emerald-100/75">
                <MessageCircle className="h-4 w-4 text-lime shrink-0" />
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  {t.hero.whatsappCta}
                </a>
              </p>
            )}
            {settings.email && (
              <p className="flex items-center gap-2.5 text-sm text-emerald-100/75">
                <Mail className="h-4 w-4 text-lime shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-white transition">
                  {settings.email}
                </a>
              </p>
            )}
            {!settings.isVerified && (
              <p className="text-[11px] text-amber-300/85 bg-amber-500/10 border border-amber-400/20 rounded-lg px-2.5 py-1.5 mt-2">
                {t.footer.unconfiguredContact}
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-100/55">
          <p>© {new Date().getFullYear()} {businessName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/areas/safidon" className="hover:text-white transition">Safidon</Link>
            <Link href="/areas/jind" className="hover:text-white transition">Jind</Link>
            <Link href="/areas/panipat" className="hover:text-white transition">Panipat</Link>
            <Link href="/privacy" className="hover:text-white transition">{t.footer.privacy}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
