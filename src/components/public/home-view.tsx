"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Building2,
  CheckCircle2,
  Factory,
  Home as HomeIcon,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sprout,
  Sun,
  UserCheck,
  Wrench,
  Cpu,
  BookOpen,
} from "lucide-react";
import type {
  Article,
  FaqItem,
  Product,
  ProductCategory,
  Project,
  Service,
  ServiceArea,
  SiteSettings,
  TeamMember,
  Testimonial,
  VideoItem,
} from "@/lib/types";
import { buildPhoneUrl, buildWhatsAppUrl } from "@/lib/config/site";
import { usePrefs } from "@/lib/i18n/context";
import {
  Badge,
  buttonClasses,
  Reveal,
  SectionHeader,
} from "@/components/ui/primitives";
import { QuickFeasibilityWidget } from "@/components/solar/solar-calculator";
import { EnquiryForm } from "@/components/solar/enquiry-form";
import {
  HeroSlideshow,
  HighlightMarquee,
  KineticHighlight,
  OwnerWorkGallery,
  VideoSlideshowCarousel,
} from "@/components/public/media-carousels";

function ServiceIcon({ name }: { name: string }) {
  const cls = "h-5 w-5";
  switch (name) {
    case "Home":
      return <HomeIcon className={cls} />;
    case "Building2":
      return <Building2 className={cls} />;
    case "Factory":
      return <Factory className={cls} />;
    case "Sprout":
      return <Sprout className={cls} />;
    case "BatteryCharging":
      return <BatteryCharging className={cls} />;
    case "Wrench":
      return <Wrench className={cls} />;
    default:
      return <Sun className={cls} />;
  }
}

export interface HomeViewProps {
  settings: SiteSettings;
  serviceAreas: ServiceArea[];
  categories: ProductCategory[];
  products: Product[];
  services: Service[];
  team: TeamMember[];
  projects: Project[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  articles: Article[];
  videos: VideoItem[];
}

export function HomeView({
  settings,
  serviceAreas,
  products,
  services,
  projects,
  testimonials,
  articles,
  videos,
}: HomeViewProps) {
  const { lang, t } = usePrefs();
  const telUrl = buildPhoneUrl(settings.phone);
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp,
    "Hello Mr. Pardeep Saini, I would like a solar consultation and quotation."
  );

  const featuredServices = services.filter((s) => s.isFeatured).slice(0, 6);
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 4);
  const techArticles = articles
    .filter((a) => a.contentType === "technology")
    .slice(0, 3);
  const policyAndNews = articles
    .filter((a) => a.contentType === "policy" || a.contentType === "news")
    .slice(0, 3);

  const ownerBio = lang === "hi" ? settings.ownerBioHi : settings.ownerBio;
  const ownerRole =
    lang === "hi" ? settings.ownerDesignationHi : settings.ownerDesignation;

  return (
    <div className="overflow-x-clip">
      {/* 1. HERO SECTION — Atmospheric, balanced 2-line display heading + split-portrait 3s slideshow */}
      <section className="relative border-b border-border hero-atmosphere">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 xl:col-span-6 space-y-5">
              <Badge tone="primary">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                {t.hero.badge}
              </Badge>

              <h1 className="font-display text-[2.2rem] sm:text-5xl xl:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.08] text-fg">
                <span className="block">{t.hero.titleStart}</span>
                <span className="block min-h-[1.22em] mt-1">
                  <KineticHighlight />
                </span>
              </h1>

              <p className="text-[15px] sm:text-[17px] text-fg-muted leading-relaxed max-w-lg font-normal">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/contact#quote"
                  className={buttonClasses("primary", "md")}
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/calculator"
                  className={buttonClasses("outline", "md")}
                >
                  <span>{t.hero.secondaryCta}</span>
                </Link>
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses("secondary", "md")}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t.hero.whatsappCta}</span>
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className={buttonClasses("ghost", "md")}
                  >
                    <MessageCircle className="h-4 w-4 text-primary" />
                    <span>{t.hero.whatsappCta}</span>
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-border/80 text-xs sm:text-[13px] font-medium text-fg-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  {t.common.residential} &amp; {t.common.commercial}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                  {lang === "hi" ? "स्वामी-निर्देशित कार्य" : "Owner-Supervised"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  Safidon • Jind • Panipat
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 xl:col-span-6 relative">
              <HeroSlideshow />
            </div>
          </div>
        </div>
      </section>

      {/* Smooth Highlight Ticker Strip */}
      <HighlightMarquee />

      {/* 2. QUICK FEASIBILITY & SERVICE AREA BAR — HelioGrid Works inspired */}
      <section className="py-14 sm:py-16 bg-bg-subtle border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                {t.sections.serviceAreasEyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg leading-tight">
                {t.sections.serviceAreasTitle}
              </h2>
              <p className="text-sm sm:text-base text-fg-muted leading-relaxed">
                {lang === "hi"
                  ? "हम केवल उन्हीं क्षेत्रों में प्रोजेक्ट लेते हैं जहां हमारी टीम उचित निरीक्षण, इंस्टॉलेशन और समय पर सेवा सहायता दे सके।"
                  : "We focus on nearby Haryana locations where our team can provide genuine site inspection, supervised execution and responsive support."}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {serviceAreas.map((area) => (
                  <Link
                    key={area.id}
                    href={`/areas/${area.slug}`}
                    className="card-surface p-4 hover:border-primary/50 transition group"
                  >
                    <div className="flex items-center justify-between">
                      <MapPin className="h-4 w-4 text-primary" />
                      <ArrowRight className="h-3.5 w-3.5 text-fg-muted group-hover:text-primary group-hover:translate-x-0.5 transition" />
                    </div>
                    <p className="text-base font-bold text-fg mt-2">
                      {lang === "hi" ? area.nameHi : area.name}
                    </p>
                    <p className="text-xs text-fg-muted mt-0.5">{area.state}</p>
                  </Link>
                ))}
              </div>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-6">
              <QuickFeasibilityWidget />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION — Clean balanced grid */}
      <section className="py-16 sm:py-20 bg-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeader
            eyebrow={t.sections.servicesEyebrow}
            title={t.sections.servicesTitle}
            subtitle={t.sections.servicesSub}
            action={
              <Link href="/services" className={buttonClasses("outline", "sm")}>
                {t.common.viewAll}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((srv, idx) => (
              <Reveal key={srv.id} delay={idx * 40}>
                <Link
                  href={`/services/${srv.slug}`}
                  className="card-surface overflow-hidden flex flex-col h-full group hover:border-primary/40 transition-all"
                >
                  <div className="relative h-44 overflow-hidden bg-bg-subtle">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={srv.imageUrl}
                      alt={lang === "hi" ? srv.nameHi : srv.name}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-xl bg-surface/95 text-primary border border-border shadow-sm">
                      <ServiceIcon name={srv.iconName} />
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold text-fg group-hover:text-primary transition">
                      {lang === "hi" ? srv.nameHi : srv.name}
                    </h3>
                    <p className="text-sm text-fg-muted mt-2 leading-relaxed flex-1">
                      {lang === "hi" ? srv.shortDescriptionHi : srv.shortDescription}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-4">
                      {t.common.viewDetails}
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DARK PROCESS & WHY CHOOSE US BAND — NavikX premium forest-navy aesthetic */}
      <section className="py-16 sm:py-20 bg-dark-band text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <SectionHeader
            eyebrow={t.sections.processEyebrow}
            title={t.sections.processTitle}
            inverse
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.sections.processSteps.map((step, i) => (
              <Reveal key={step.n} delay={i * 50}>
                <div
                  className={
                    i === 2
                      ? "rounded-2xl bg-lime text-[#071614] p-6 h-full flex flex-col justify-between shadow-lg"
                      : "rounded-2xl bg-white/5 border border-white/10 p-6 h-full flex flex-col justify-between"
                  }
                >
                  <span
                    className={
                      i === 2
                        ? "text-xs font-extrabold tracking-widest opacity-70"
                        : "text-xs font-bold tracking-widest text-lime"
                    }
                  >
                    STEP {step.n}
                  </span>
                  <div className="mt-6 space-y-2">
                    <h3 className="text-xl font-bold">{step.title}</h3>
                    <p
                      className={
                        i === 2
                          ? "text-sm leading-relaxed opacity-85"
                          : "text-sm leading-relaxed text-emerald-100/75"
                      }
                    >
                      {step.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.sections.whyItems.map((item) => (
              <div key={item.title} className="space-y-2">
                <CheckCircle2 className="h-5 w-5 text-lime" />
                <h4 className="text-base font-bold text-white">{item.title}</h4>
                <p className="text-sm text-emerald-100/70 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FEATURED PRODUCTS CATALOGUE */}
      <section className="py-16 sm:py-20 bg-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeader
            eyebrow={t.sections.productsEyebrow}
            title={t.sections.productsTitle}
            subtitle={t.sections.productsSub}
            action={
              <Link href="/products" className={buttonClasses("outline", "sm")}>
                {t.nav.allProducts}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((prod) => (
              <Link
                key={prod.id}
                href={`/products/${prod.slug}`}
                className="card-surface overflow-hidden flex flex-col group hover:border-primary/40 transition"
              >
                <div className="aspect-[4/3] bg-bg-subtle overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={prod.imageUrl}
                    alt={lang === "hi" ? prod.nameHi : prod.name}
                    className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    {prod.brand}
                  </p>
                  <h3 className="text-base font-bold text-fg mt-1 group-hover:text-primary transition">
                    {lang === "hi" ? prod.nameHi : prod.name}
                  </h3>
                  <p className="text-xs text-fg-muted mt-2 line-clamp-2 flex-1">
                    {lang === "hi" ? prod.shortDescriptionHi : prod.shortDescription}
                  </p>
                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-accent">
                      {prod.priceLabel}
                    </span>
                    <ArrowRight className="h-4 w-4 text-primary group-hover:translate-x-0.5 transition" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. OWNER PROFILE PREVIEW & ON-SITE WORK GALLERY */}
      <section className="py-16 sm:py-20 bg-bg-subtle border-y border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-border bg-dark-band shadow-xl aspect-[4/5] max-w-sm sm:max-w-md mx-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.ownerPhotoUrl}
                  alt={settings.ownerName}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-black/65 backdrop-blur-sm border border-white/15 px-3.5 py-2.5 text-white">
                  <p className="text-sm font-bold">{settings.ownerName}</p>
                  <p className="text-[11px] text-emerald-200">{settings.phone}</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {t.sections.ownerEyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-fg">
                {settings.ownerName}
              </h2>
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
                <UserCheck className="h-4 w-4" />
                {ownerRole}
              </p>
              <blockquote className="text-base sm:text-lg text-fg-muted leading-relaxed border-l-4 border-primary pl-5">
                &ldquo;{ownerBio}&rdquo;
              </blockquote>

              <div className="flex flex-wrap gap-3 pt-1">
                {telUrl && (
                  <a href={telUrl} className={buttonClasses("primary", "md")}>
                    <Phone className="h-4 w-4" />
                    <span>{settings.phone}</span>
                  </a>
                )}
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses("secondary", "md")}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t.hero.whatsappCta}</span>
                  </a>
                )}
                <Link href="/about" className={buttonClasses("outline", "md")}>
                  {t.sections.ownerCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {lang === "hi" ? "साइट पर प्रत्यक्ष कार्य झलक" : "Authentic On-Site Work Gallery"}
            </p>
            <OwnerWorkGallery />
          </div>
        </div>
      </section>

      {/* 7. PROJECTS, TECHNOLOGY & UPDATES */}
      <section className="py-16 sm:py-20 bg-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Projects */}
          <div className="space-y-8">
            <SectionHeader
              eyebrow={t.sections.projectsEyebrow}
              title={t.sections.projectsTitle}
              subtitle={t.sections.projectsSub}
              action={
                <Link href="/projects" className={buttonClasses("outline", "sm")}>
                  {t.common.viewAll}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.slice(0, 2).map((proj) => (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.slug}`}
                  className="card-surface overflow-hidden group hover:border-primary/40 transition"
                >
                  <div className="relative aspect-[16/9] bg-dark-band overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={proj.images[0] || "/images/project-placeholder.svg"}
                      alt={lang === "hi" ? proj.titleHi : proj.title}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    {proj.isPlaceholder && (
                      <div className="absolute top-3 left-3">
                        <Badge tone="warn">{t.common.placeholderBadge}</Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-5 space-y-1.5">
                    <p className="text-xs font-medium text-primary uppercase tracking-wider">
                      {proj.location} • {proj.projectType}
                    </p>
                    <h3 className="text-lg font-bold text-fg group-hover:text-primary transition">
                      {lang === "hi" ? proj.titleHi : proj.title}
                    </h3>
                    <p className="text-sm text-fg-muted line-clamp-2">
                      {lang === "hi" ? proj.descriptionHi : proj.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Tech & Policy Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                    {t.sections.techEyebrow}
                  </p>
                  <h3 className="text-2xl font-bold text-fg mt-1">
                    {t.sections.techTitle}
                  </h3>
                </div>
                <Link href="/technology" className="text-sm font-semibold text-primary hover:underline shrink-0">
                  {t.common.viewAll}
                </Link>
              </div>
              <div className="space-y-3">
                {techArticles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/technology#${art.slug}`}
                    className="card-surface p-4 flex items-start gap-4 hover:border-primary/40 transition"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary shrink-0">
                      <Cpu className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-fg">
                          {lang === "hi" ? art.titleHi : art.title}
                        </h4>
                        {art.maturity && (
                          <Badge
                            tone={
                              art.maturity === "commercial"
                                ? "primary"
                                : art.maturity === "emerging"
                                ? "accent"
                                : "info"
                            }
                          >
                            {art.maturity === "commercial"
                              ? t.common.commercialBadge
                              : art.maturity === "emerging"
                              ? t.common.emergingBadge
                              : t.common.researchBadge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-fg-muted mt-1 line-clamp-2">
                        {lang === "hi" ? art.summaryHi : art.summary}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                    {t.sections.updatesEyebrow}
                  </p>
                  <h3 className="text-2xl font-bold text-fg mt-1">
                    {t.sections.updatesTitle}
                  </h3>
                </div>
                <Link href="/policies" className="text-sm font-semibold text-primary hover:underline shrink-0">
                  {t.common.viewAll}
                </Link>
              </div>
              <div className="space-y-3">
                {policyAndNews.map((art) => (
                  <Link
                    key={art.id}
                    href={art.contentType === "policy" ? `/policies#${art.slug}` : `/updates#${art.slug}`}
                    className="card-surface p-4 flex items-start gap-4 hover:border-primary/40 transition"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent shrink-0">
                      <BookOpen className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-fg">
                        {lang === "hi" ? art.titleHi : art.title}
                      </h4>
                      <p className="text-xs text-fg-muted mt-1 line-clamp-2">
                        {lang === "hi" ? art.summaryHi : art.summary}
                      </p>
                      <p className="text-[11px] text-fg-muted/80 mt-1.5">
                        {art.sourceName} • {t.common.lastVerified}: {art.lastVerifiedDate}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive YouTube Video Slideshow Carousel */}
          {settings.featureFlags.showVideos && videos.length > 0 && (
            <div className="space-y-4">
              <SectionHeader
                eyebrow={t.sections.learnEyebrow}
                title={
                  lang === "hi"
                    ? "सोलर कैसे लगाएं, सब्सिडी और वीडियो गाइड"
                    : "Video Guides: How to Apply, Install & Save"
                }
                subtitle={
                  lang === "hi"
                    ? "स्वाइप करें या तीरों से PM सूर्य घर, इंस्टॉलेशन, TOPCon और हरियाणा योजनाओं के YouTube वीडियो देखें।"
                    : "Swipe or use arrows to browse YouTube guides on PM Surya Ghar application, installation, net metering, TOPCon & Haryana schemes."
                }
                action={
                  <Link href="/learn" className={buttonClasses("outline", "sm")}>
                    {t.common.viewAll}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
              <VideoSlideshowCarousel videos={videos} />
            </div>
          )}

          {/* Testimonials — rendered ONLY if genuine consented reviews exist */}
          {settings.featureFlags.showTestimonials && testimonials.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.slice(0, 3).map((rev) => (
                <div key={rev.id} className="card-surface p-6 space-y-3">
                  <p className="text-sm text-fg leading-relaxed">
                    &ldquo;{lang === "hi" ? rev.quoteHi || rev.quote : rev.quote}&rdquo;
                  </p>
                  <p className="text-xs font-semibold text-primary">
                    {rev.customerName} {rev.location ? `• ${rev.location}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 8. FINAL CONTACT & QUOTATION SECTION */}
      <section
        id="quote"
        className="py-16 sm:py-20 bg-bg-subtle border-t border-border"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {t.nav.contact}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-fg leading-tight">
                {t.sections.ctaTitle}
              </h2>
              <p className="text-base text-fg-muted leading-relaxed">
                {t.sections.ctaSub}
              </p>
              <div className="card-surface p-5 space-y-3 text-sm text-fg-muted">
                <p className="font-semibold text-fg">
                  {lang === "hi" ? "मुख्य सेवा क्षेत्र" : "Primary Service Areas"}
                </p>
                <p>Safidon, Jind &amp; Panipat (Haryana)</p>
                <p className="text-xs">
                  {lang === "hi" ? settings.workingHoursHi : settings.workingHours}
                </p>
              </div>
              <div className="rounded-2xl overflow-hidden border border-border aspect-[16/9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/commercial-solar.jpg"
                  alt="Commercial rooftop solar panels in North India"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <EnquiryForm source="homepage_form" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
