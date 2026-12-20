/**
 * Centralized Site & Navigation Configuration
 * Single source of truth for static routes, navigation structure,
 * brand placeholder defaults, and feature boundaries.
 * Live business details are managed via CMS SiteSettings and merged at runtime.
 */

export const SITE_DEFAULTS = {
  placeholderBrandName: "[Your Solar Business Name]",
  placeholderBrandNameHi: "[आपकी सोलर कंपनी का नाम]",
  primaryRegion: "Safidon, Jind & Panipat, Haryana",
  currencySymbol: "₹",
  locale: "en-IN",
} as const;

export const MAIN_NAV = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "products", href: "/products", hasDropdown: "products" as const },
  { key: "services", href: "/services", hasDropdown: "services" as const },
  { key: "calculator", href: "/calculator" },
  { key: "projects", href: "/projects" },
  { key: "learn", href: "/technology", hasDropdown: "learn" as const },
  { key: "contact", href: "/contact" },
] as const;

export const LEARN_DROPDOWN = [
  { key: "technology", href: "/technology" },
  { key: "policies", href: "/policies" },
  { key: "videos", href: "/learn" },
  { key: "updates", href: "/updates" },
] as const;

export const PRODUCT_CATEGORY_LINKS = [
  { key: "panels", href: "/products?category=solar-panels" },
  { key: "inverters", href: "/products?category=inverters" },
  { key: "batteries", href: "/products?category=batteries" },
  { key: "accessories", href: "/products?category=accessories" },
] as const;

export const SERVICE_LINKS = [
  { key: "residential", href: "/services/residential-solar" },
  { key: "commercial", href: "/services/commercial-solar" },
  { key: "industrial", href: "/services/industrial-solar" },
  { key: "agricultural", href: "/services/agricultural-solar" },
  { key: "hybrid", href: "/services/hybrid-battery-storage" },
  { key: "amc", href: "/services/maintenance-amc" },
] as const;

export const LEAD_STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "follow_up", label: "Follow-up" },
  { value: "site_visit_scheduled", label: "Site Visit Scheduled" },
  { value: "quotation_sent", label: "Quotation Sent" },
  { value: "converted", label: "Converted" },
  { value: "lost", label: "Lost" },
] as const;

export const QUOTATION_STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
] as const;

export const ALLOWED_UPLOAD_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/** Format a clean WhatsApp click-to-chat URL safely; returns null if phone is unconfigured. */
export function buildWhatsAppUrl(phone: string | undefined | null, text?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.includes("000000")) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${normalized}${query}`;
}

/** Format a tel: link safely; returns null if phone is unconfigured placeholder. */
export function buildPhoneUrl(phone: string | undefined | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.includes("000000")) return null;
  return `tel:+${digits.length === 10 ? `91${digits}` : digits}`;
}

/** Safely parse a YouTube watch/share URL into an embeddable URL. */
export function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    let id: string | null = null;
    if (host === "youtu.be") {
      id = parsed.pathname.slice(1).split("/")[0] || null;
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        id = parsed.searchParams.get("v");
      } else if (parsed.pathname.startsWith("/embed/")) {
        id = parsed.pathname.split("/embed/")[1]?.split("/")[0] || null;
      } else if (parsed.pathname.startsWith("/shorts/")) {
        id = parsed.pathname.split("/shorts/")[1]?.split("/")[0] || null;
      }
    }
    if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    return null;
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}
