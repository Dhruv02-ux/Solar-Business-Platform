"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Phone,
  Play,
  PlayCircle,
  Send,
  X,
} from "lucide-react";
import {
  buildPhoneUrl,
  buildWhatsAppUrl,
  getYouTubeEmbedUrl,
} from "@/lib/config/site";
import { usePrefs } from "@/lib/i18n/context";
import type { SiteSettings, VideoItem } from "@/lib/types";
import { Badge } from "@/components/ui/primitives";
import { cn, safeExternalUrl } from "@/lib/utils";

/* ---------- 1. KINETIC ROTATING HEADLINE PHRASES (3-second cycle) ---------- */
const KINETIC_EN = [
  "for Your Home.",
  "for Your Business.",
  "for Your Farm.",
  "Built to Last.",
];

const KINETIC_HI = [
  "आपके घर के लिए।",
  "आपके व्यवसाय के लिए।",
  "आपके खेत के लिए।",
  "सीधी देखरेख में।",
];

export function KineticHighlight() {
  const { lang } = usePrefs();
  const words = lang === "hi" ? KINETIC_HI : KINETIC_EN;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % words.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [words.length]);

  return (
    <span className="inline-block relative overflow-hidden align-bottom pb-1.5">
      <span
        key={`${lang}-${index}`}
        className="word-kinetic inline-block text-primary"
      >
        {words[index]}
      </span>
      <span
        aria-hidden="true"
        className="kinetic-underline absolute left-0 right-0 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-primary via-lime to-accent"
      />
    </span>
  );
}

/* ---------- 2. DYNAMIC HERO SLIDESHOW (strict 3-second cycle, zero face crop) ---------- */
export interface HeroSlide {
  src: string;
  alt: string;
  eyebrowEn: string;
  eyebrowHi: string;
  titleEn: string;
  titleHi: string;
  subEn: string;
  subHi: string;
  pointsEn?: string[];
  pointsHi?: string[];
  portrait?: boolean;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    src: "/images/owner/pardeep-portrait.jpg",
    alt: "Mr. Pardeep Saini supervising solar installation",
    eyebrowEn: "Direct Leadership",
    eyebrowHi: "प्रत्यक्ष नेतृत्व",
    titleEn: "Mr. Pardeep Saini",
    titleHi: "श्री प्रदीप सैनी",
    subEn: "Hands-on contractor & site supervision across Safidon, Jind & Panipat",
    subHi: "सफीदों, जींद और पानीपत में प्रत्यक्ष देखरेख में सोलर कार्य",
    pointsEn: [
      "Personal load & roof assessment",
      "Direct team coordination on site",
      "Call / WhatsApp: +91 83978 61062",
    ],
    pointsHi: [
      "व्यक्तिगत लोड व छत आकलन",
      "साइट पर सीधी टीम देखरेख",
      "कॉल / व्हाट्सऐप: +91 83978 61062",
    ],
    portrait: true,
  },
  {
    src: "/images/hero-solar-home.jpg",
    alt: "Modern residential rooftop solar installation",
    eyebrowEn: "Residential Rooftop",
    eyebrowHi: "घरेलू रूफटॉप सोलर",
    titleEn: "Clean Home Solar Systems",
    titleHi: "घरों के लिए स्वच्छ सोलर सिस्टम",
    subEn: "On-grid & hybrid setups planned for Haryana roofs",
    subHi: "हरियाणा की छतों के अनुसार ऑन-ग्रिड और हाइब्रिड समाधान",
  },
  {
    src: "/images/owner/pardeep-thermal.jpg",
    alt: "Thermal infrared inspection of solar modules by Mr. Pardeep Saini",
    eyebrowEn: "Safety & Inspection",
    eyebrowHi: "सुरक्षा व निरीक्षण",
    titleEn: "Thermal & Electrical Testing",
    titleHi: "थर्मल व इलेक्ट्रिकल जांच",
    subEn: "Preventive diagnostics for safer long-term performance",
    subHi: "लंबी और सुरक्षित परफॉर्मेंस के लिए नियमित जांच",
    pointsEn: [
      "Infrared hotspot detection",
      "MC4 & junction box safety checks",
      "Preventive maintenance support",
    ],
    pointsHi: [
      "थर्मल हॉटस्पॉट पहचान",
      "MC4 व जंक्शन बॉक्स सुरक्षा जांच",
      "नियमित मेंटेनेंस सहायता",
    ],
    portrait: true,
  },
  {
    src: "/images/commercial-solar.jpg",
    alt: "Commercial warehouse rooftop solar array at sunrise",
    eyebrowEn: "Commercial & Industrial",
    eyebrowHi: "कमर्शियल व औद्योगिक",
    titleEn: "Built for Daytime Loads",
    titleHi: "दिन के भारी लोड के लिए निर्मित",
    subEn: "Shops, schools, cold storages & factory sheds",
    subHi: "दुकानें, स्कूल, कोल्ड स्टोरेज और फैक्ट्रियां",
  },
  {
    src: "/images/owner/pardeep-install.jpg",
    alt: "On-site solar panel fastening and mounting work",
    eyebrowEn: "Field Execution",
    eyebrowHi: "साइट इंस्टॉलेशन",
    titleEn: "Neat Mounting & Protection",
    titleHi: "मजबूत माउंटिंग व सुरक्षा",
    subEn: "Quality fasteners, earthing & AC/DC safety boxes",
    subHi: "उच्च गुणवत्ता स्ट्रक्चर, अर्थिंग और AC/DC सुरक्षा",
    pointsEn: [
      "Galvanized wind-rated frames",
      "Proper ACDB/DCDB & earthing",
      "Clean, organized cable routing",
    ],
    pointsHi: [
      "मजबूत गैल्वनाइज्ड स्ट्रक्चर",
      "सही ACDB/DCDB और अर्थिंग",
      "व्यवस्थित केबलिंग कार्य",
    ],
    portrait: true,
  },
  {
    src: "/images/agri-solar.jpg",
    alt: "Agricultural solar array beside green farmland",
    eyebrowEn: "Agricultural Solar",
    eyebrowHi: "कृषि सोलर",
    titleEn: "Power for Farms & Irrigation",
    titleHi: "खेतों और सिंचाई के लिए ऊर्जा",
    subEn: "Practical daytime solar options for rural Haryana",
    subHi: "ग्रामीण हरियाणा के लिए व्यावहारिक सोलर विकल्प",
  },
];

export function HeroSlideshow() {
  const { lang } = usePrefs();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [paused]);

  const go = (next: number) => {
    setActive((next + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const slide = HERO_SLIDES[active];

  return (
    <div
      className="card-elevated overflow-hidden bg-surface select-none shadow-2xl border-border-strong"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const start = touchStartX.current;
        const end = e.changedTouches[0]?.clientX ?? null;
        if (start !== null && end !== null) {
          const delta = end - start;
          if (delta < -35) go(active + 1);
          else if (delta > 35) go(active - 1);
        }
        touchStartX.current = null;
        setPaused(false);
      }}
    >
      {/* Visual Stage — exact framing for BOTH portrait (3:4) & landscape (16:9) */}
      <div className="relative h-[300px] sm:h-[340px] lg:h-[365px] bg-dark-band overflow-hidden">
        {HERO_SLIDES.map((item, idx) => {
          const isCurrent = idx === active;
          if (item.portrait) {
            return (
              <div
                key={item.src}
                className={cn(
                  "absolute inset-0 transition-opacity duration-500 ease-out flex",
                  isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                )}
              >
                {/* Exact 3:4 Portrait Column — 100% of face, helmet & hands visible! */}
                <div className="relative w-[56%] sm:w-[48%] h-full bg-[#09201c] overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={isCurrent ? `p-${idx}-${active}` : `pi-${idx}`}
                    src={item.src}
                    alt={item.alt}
                    className={cn(
                      "w-full h-full object-cover object-top",
                      isCurrent && "hero-ken-burns"
                    )}
                  />
                </div>
                {/* Editorial Info Column — zero overlap over photo */}
                <div className="flex-1 h-full bg-gradient-to-br from-[#0d2a24] via-[#091f1b] to-[#051210] p-4 sm:p-6 flex flex-col justify-center gap-3 text-white border-l border-white/10">
                  <span className="inline-flex self-start rounded-full bg-lime/15 border border-lime/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-lime">
                    {lang === "hi" ? item.eyebrowHi : item.eyebrowEn}
                  </span>
                  <h3 className="font-display text-lg sm:text-2xl font-bold leading-tight text-white">
                    {lang === "hi" ? item.titleHi : item.titleEn}
                  </h3>
                  <ul className="space-y-2 text-[11px] sm:text-xs text-emerald-100/85">
                    {(lang === "hi" ? item.pointsHi : item.pointsEn)?.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-lime shrink-0 mt-0.5" />
                        <span className="leading-snug">{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] font-semibold text-lime/80 tracking-widest mt-1">
                    0{idx + 1} / 0{HERO_SLIDES.length}
                  </p>
                </div>
              </div>
            );
          }

          return (
            <div
              key={item.src}
              className={cn(
                "absolute inset-0 transition-opacity duration-500 ease-out",
                isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={isCurrent ? `l-${idx}-${active}` : `li-${idx}`}
                src={item.src}
                alt={item.alt}
                className={cn(
                  "w-full h-full object-cover object-center",
                  isCurrent && "hero-ken-burns"
                )}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              <div className="absolute top-3 left-3">
                <span className="inline-flex rounded-full bg-black/55 backdrop-blur-sm border border-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-lime">
                  {lang === "hi" ? item.eyebrowHi : item.eyebrowEn}
                </span>
              </div>
            </div>
          );
        })}

        {/* Compact Prev / Next arrows positioned cleanly at edges */}
        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => go(active - 1)}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm border border-white/20 hover:bg-black/80 transition cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => go(active + 1)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm border border-white/20 hover:bg-black/80 transition cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Dedicated Caption + 3-Second Progress Footer Strip (NEVER overlaps photos!) */}
      <div className="p-4 sm:px-5 sm:py-3.5 bg-surface border-t border-border flex items-center justify-between gap-4">
        <div key={`cap-${active}-${lang}`} className="word-kinetic min-w-0">
          <p className="text-sm font-bold text-fg truncate">
            {lang === "hi" ? slide.titleHi : slide.titleEn}
          </p>
          <p className="text-xs text-fg-muted truncate mt-0.5">
            {lang === "hi" ? slide.subHi : slide.subEn}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.src}
              type="button"
              aria-label={`Show slide ${idx + 1}`}
              onClick={() => go(idx)}
              className={cn(
                "relative h-1.5 rounded-full overflow-hidden transition-all cursor-pointer",
                idx === active ? "w-7 bg-primary/25" : "w-1.5 bg-border-strong hover:bg-primary/60"
              )}
            >
              {idx === active && (
                <span
                  key={`prog-${active}-${paused}`}
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full bg-primary",
                    !paused ? "slide-progress-bar" : "w-1/2"
                  )}
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. SMOOTH HIGHLIGHT TICKER MARQUEE ---------- */
const TICKER_ITEMS_EN = [
  "PM Surya Ghar Guidance",
  "Safidon • Jind • Panipat",
  "Direct Supervision by Mr. Pardeep Saini",
  "TOPCon • Bifacial • Mono PERC",
  "Residential • Commercial • Agricultural",
  "Thermal & Electrical Safety Checks",
  "Hybrid Inverter & LiFePO4 Storage",
  "Free Indicative Solar Calculator",
];

const TICKER_ITEMS_HI = [
  "PM सूर्य घर मार्गदर्शन",
  "सफीदों • जींद • पानीपत",
  "श्री प्रदीप सैनी की सीधी देखरेख",
  "TOPCon • बायफेशियल • मोनो PERC",
  "घरेलू • कमर्शियल • कृषि सोलर",
  "थर्मल व इलेक्ट्रिकल सुरक्षा जांच",
  "हाइब्रिड इन्वर्टर व LiFePO4 बैटरी",
  "ऑनलाइन सोलर कैलकुलेटर",
];

export function HighlightMarquee() {
  const { lang } = usePrefs();
  const list = lang === "hi" ? TICKER_ITEMS_HI : TICKER_ITEMS_EN;
  const doubled = [...list, ...list];

  return (
    <div className="bg-dark-band text-emerald-100 border-y border-white/10 py-3 overflow-hidden">
      <div className="marquee-track gap-8 pr-8 text-xs sm:text-sm font-medium tracking-wide">
        {doubled.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-3 whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-lime shrink-0" />
            <span>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 4. OWNER ON-SITE PHOTO GALLERY (Exact 3:4 Native Framing) ---------- */
const OWNER_GALLERY = [
  {
    src: "/images/owner/pardeep-portrait.jpg",
    titleEn: "Field Leadership",
    titleHi: "साइट नेतृत्व",
    descEn: "Mr. Pardeep Saini on site with diagnostic tools beside a ground solar array.",
    descHi: "सोलर एरे के साथ निरीक्षण उपकरणों सहित श्री प्रदीप सैनी।",
  },
  {
    src: "/images/owner/pardeep-panel-test.jpg",
    titleEn: "AC/DC Panel Testing",
    titleHi: "AC/DC पैनल जांच",
    descEn: "Clamp-meter current and terminal verification inside the solar distribution cabinet.",
    descHi: "सोलर डिस्ट्रीब्यूशन बॉक्स में क्लैम्प मीटर से करंट और सुरक्षा जांच।",
  },
  {
    src: "/images/owner/pardeep-thermal.jpg",
    titleEn: "Infrared Inspection",
    titleHi: "थर्मल इन्फ्रारेड जांच",
    descEn: "Checking panels for hotspots and abnormal heating using a thermal imaging camera.",
    descHi: "थर्मल कैमरे की मदद से सोलर पैनलों में हॉटस्पॉट की पहचान।",
  },
  {
    src: "/images/owner/pardeep-tablet.jpg",
    titleEn: "Digital Diagnostics",
    titleHi: "डिजिटल डायग्नोस्टिक्स",
    descEn: "Reviewing array layout, inverter output and string performance on site.",
    descHi: "साइट पर इन्वर्टर आउटपुट और सिस्टम परफॉर्मेंस की समीक्षा।",
  },
  {
    src: "/images/owner/pardeep-install.jpg",
    titleEn: "Module Mounting",
    titleHi: "पैनल माउंटिंग कार्य",
    descEn: "Hands-on fastening and structural alignment for long-term wind stability.",
    descHi: "मजबूत और टिकाऊ इंस्टॉलेशन के लिए प्रत्यक्ष पैनल फिटिंग कार्य।",
  },
  {
    src: "/images/owner/pardeep-rooftop.jpg",
    titleEn: "Rooftop Junction Check",
    titleHi: "जंक्शन बॉक्स जांच",
    descEn: "Multimeter voltage verification on commercial rooftop combiner/junction boxes.",
    descHi: "कमर्शियल छत पर मल्टीमीटर से वोल्टेज और कनेक्शन परीक्षण।",
  },
];

export function OwnerWorkGallery() {
  const { lang } = usePrefs();
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="space-y-4">
      <div className="snap-carousel flex md:grid md:grid-cols-3 lg:grid-cols-6 gap-3.5 overflow-x-auto pb-2 md:pb-0">
        {OWNER_GALLERY.map((photo, idx) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setSelected(idx)}
            className="snap-start shrink-0 w-[165px] sm:w-[195px] md:w-auto card-surface overflow-hidden group text-left cursor-pointer hover:border-primary hover:-translate-y-1 transition-all duration-300"
          >
            <div className="aspect-[3/4] overflow-hidden bg-dark-band">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={lang === "hi" ? photo.titleHi : photo.titleEn}
                className="w-full h-full object-cover object-top transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="p-3">
              <p className="text-xs font-bold text-fg truncate">
                {lang === "hi" ? photo.titleHi : photo.titleEn}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {selected !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-md w-full card-elevated overflow-hidden bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close photo"
              onClick={() => setSelected(null)}
              className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-[3/4] bg-dark-band">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={OWNER_GALLERY[selected].src}
                alt={OWNER_GALLERY[selected].titleEn}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-fg">
                  {lang === "hi"
                    ? OWNER_GALLERY[selected].titleHi
                    : OWNER_GALLERY[selected].titleEn}
                </p>
                <p className="text-xs text-fg-muted mt-0.5">
                  {lang === "hi"
                    ? OWNER_GALLERY[selected].descHi
                    : OWNER_GALLERY[selected].descEn}
                </p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelected((selected - 1 + OWNER_GALLERY.length) % OWNER_GALLERY.length)
                  }
                  className="h-8 w-8 rounded-full border border-border flex items-center justify-center hover:bg-bg-subtle cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelected((selected + 1) % OWNER_GALLERY.length)}
                  className="h-8 w-8 rounded-full border border-border flex items-center justify-center hover:bg-bg-subtle cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- 5. VIDEO SLIDESHOW CAROUSEL (Auto-slides every 3 seconds!) ---------- */
const VIDEO_POSTERS = [
  "/images/hero-solar-home.jpg",
  "/images/solar-engineering.jpg",
  "/images/product-panel.jpg",
  "/images/agri-solar.jpg",
  "/images/product-inverter-battery.jpg",
  "/images/commercial-solar.jpg",
];

export function VideoSlideshowCarousel({ videos }: { videos: VideoItem[] }) {
  const { lang } = usePrefs();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeEmbedId, setActiveEmbedId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.min(380, el.clientWidth * 0.85);
    if (dir === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 16) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else if (dir === -1 && el.scrollLeft <= 10) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * distance, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (paused || activeEmbedId || videos.length < 2) return;
    const id = window.setInterval(() => {
      scrollByCard(1);
    }, 3000);
    return () => window.clearInterval(id);
  }, [paused, activeEmbedId, videos.length]);

  return (
    <div
      className="relative space-y-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-fg-muted">
          {paused
            ? lang === "hi"
              ? "स्लाइडशो रुका है"
              : "Slideshow paused"
            : lang === "hi"
            ? "हर 3 सेकंड में स्वतः चलता है • स्वाइप करें"
            : "Auto-advances every 3 sec • Hover to pause or swipe"}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous videos"
            className="h-9 w-9 rounded-full border border-border-strong bg-surface flex items-center justify-center text-fg hover:border-primary hover:text-primary transition cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next videos"
            className="h-9 w-9 rounded-full border border-border-strong bg-surface flex items-center justify-center text-fg hover:border-primary hover:text-primary transition cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="snap-carousel flex gap-5 overflow-x-auto pb-3"
      >
        {videos.map((vid, idx) => {
          const embedUrl = getYouTubeEmbedUrl(vid.youtubeUrl);
          const safeLink = safeExternalUrl(vid.youtubeUrl);
          const poster = VIDEO_POSTERS[idx % VIDEO_POSTERS.length];
          const title = lang === "hi" ? vid.titleHi || vid.title : vid.title;

          return (
            <div
              key={vid.id}
              className="snap-start shrink-0 w-[85vw] max-w-[360px] card-surface overflow-hidden flex flex-col group hover:border-primary/50 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="relative aspect-video bg-dark-band overflow-hidden">
                {embedUrl && activeEmbedId === vid.id ? (
                  <iframe
                    src={`${embedUrl}?autoplay=1`}
                    title={title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={poster}
                      alt={title}
                      className="w-full h-full object-cover object-center transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
                    <div className="absolute top-3 left-3">
                      <Badge tone="dark">{vid.category}</Badge>
                    </div>
                    {embedUrl ? (
                      <button
                        type="button"
                        onClick={() => setActiveEmbedId(vid.id)}
                        aria-label={`Play ${title}`}
                        className="absolute inset-0 flex items-center justify-center cursor-pointer"
                      >
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-xl transition group-hover:scale-110">
                          <Play className="h-6 w-6 fill-white ml-0.5" />
                        </span>
                      </button>
                    ) : safeLink ? (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Watch ${title} on YouTube`}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-xl transition group-hover:scale-110">
                          <Play className="h-6 w-6 fill-white ml-0.5" />
                        </span>
                      </a>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <PlayCircle className="h-12 w-12 text-lime/85" />
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col gap-2">
                <h3 className="text-base font-bold text-fg leading-snug line-clamp-2">
                  {title}
                </h3>
                <p className="text-xs text-fg-muted leading-relaxed line-clamp-2 flex-1">
                  {vid.description}
                </p>
                <div className="pt-2 border-t border-border flex items-center justify-between gap-2 text-xs">
                  <span className="text-fg-muted truncate">{vid.channelName}</span>
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400 hover:underline shrink-0"
                    >
                      YouTube <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 6. MOBILE PORTRAIT STICKY QUICK-ACTION BAR ---------- */
export function MobileQuickBar({ settings }: { settings: SiteSettings }) {
  const { lang } = usePrefs();
  const telUrl = buildPhoneUrl(settings.phone);
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp,
    "Hello Mr. Pardeep Saini, I would like to enquire about a solar system."
  );

  return (
    <div className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border px-2 py-2 shadow-2xl">
      <div className="grid grid-cols-4 gap-1 text-[11px] font-semibold">
        {telUrl ? (
          <a
            href={telUrl}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-fg hover:bg-bg-subtle"
          >
            <Phone className="h-4 w-4 text-primary" />
            <span>{lang === "hi" ? "कॉल" : "Call"}</span>
          </a>
        ) : (
          <Link
            href="/contact"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-fg"
          >
            <Phone className="h-4 w-4 text-primary" />
            <span>{lang === "hi" ? "कॉल" : "Call"}</span>
          </Link>
        )}

        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-emerald-700 dark:text-lime bg-primary-soft/80"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        ) : (
          <Link
            href="/contact"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-fg"
          >
            <MessageCircle className="h-4 w-4 text-primary" />
            <span>WhatsApp</span>
          </Link>
        )}

        <Link
          href="/calculator"
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-fg hover:bg-bg-subtle"
        >
          <Calculator className="h-4 w-4 text-accent" />
          <span>{lang === "hi" ? "हिसाब" : "Calc"}</span>
        </Link>

        <Link
          href="/contact#quote"
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl bg-primary text-primary-fg"
        >
          <Send className="h-4 w-4" />
          <span>{lang === "hi" ? "कोटेशन" : "Quote"}</span>
        </Link>
      </div>
    </div>
  );
}
