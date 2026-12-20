import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ClipboardCheck } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { ButtonLink } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { services } = await getPublicCatalog();
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Services
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Solar Service
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg">
            {service.name}
          </h1>
          <p className="text-base text-fg-muted leading-relaxed">
            {service.overview}
          </p>
          {service.whoNeedsIt && (
            <div className="rounded-xl bg-bg-subtle border border-border p-4 text-sm text-fg-muted">
              <p className="font-semibold text-fg mb-1">Who needs this?</p>
              <p>{service.whoNeedsIt}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <ButtonLink
              href={`/contact?service=${encodeURIComponent(service.name)}#quote`}
              variant="primary"
              size="lg"
            >
              Request Consultation
            </ButtonLink>
            <ButtonLink href="/calculator" variant="outline" size="lg">
              Try Solar Calculator
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-border aspect-[16/10] bg-bg-subtle shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={service.imageUrl}
              alt={service.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-surface p-6 space-y-3">
          <h2 className="text-lg font-bold text-fg">Benefits</h2>
          <ul className="space-y-2 text-sm text-fg-muted">
            {service.benefits.map((b) => (
              <li key={b} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-surface p-6 space-y-3">
          <h2 className="text-lg font-bold text-fg">Site Requirements</h2>
          <ul className="space-y-2 text-sm text-fg-muted">
            {service.requirements.map((r) => (
              <li key={r} className="flex items-start gap-2">
                <ClipboardCheck className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-surface p-6 space-y-3">
          <h2 className="text-lg font-bold text-fg">Installation Process</h2>
          <ol className="space-y-2.5 text-sm text-fg-muted">
            {service.processSteps.map((step, i) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-soft text-primary text-xs font-bold shrink-0">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {service.faqs.length > 0 && (
        <section className="card-surface p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-fg">Frequently Asked Questions</h2>
          <div className="divide-y divide-border">
            {service.faqs.map((faq) => (
              <div key={faq.q} className="py-4 space-y-1.5">
                <p className="font-semibold text-fg text-sm">{faq.q}</p>
                <p className="text-sm text-fg-muted leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
