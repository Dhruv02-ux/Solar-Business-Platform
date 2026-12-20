import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { buildPhoneUrl, buildWhatsAppUrl } from "@/lib/config/site";
import { Badge } from "@/components/ui/primitives";
import { buttonClasses } from "@/lib/ui-classes";
import { EnquiryForm } from "@/components/solar/enquiry-form";

export const metadata: Metadata = {
  title: "Contact & Request Quotation",
  description:
    "Submit a solar quotation or site consultation enquiry across Safidon, Jind and Panipat, Haryana.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{
    location?: string;
    bill?: string;
    category?: string;
    service?: string;
    product?: string;
  }>;
}) {
  const params = await searchParams;
  const { settings, serviceAreas } = await getPublicCatalog();
  const telUrl = buildPhoneUrl(settings.phone);
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp,
    params.product
      ? `Hello, I would like a quote for: ${params.product}`
      : "Hello, I would like to enquire about solar installation."
  );

  const validCats = ["residential", "commercial", "industrial", "agricultural"] as const;
  const defaultCategory = validCats.includes(params.category as (typeof validCats)[number])
    ? (params.category as (typeof validCats)[number])
    : "residential";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Contact &amp; Enquiries
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Request a Solar Quotation
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          Reach out for residential, commercial, industrial or agricultural solar consultations across Safidon, Jind and Panipat. Other locations are confirmed case-by-case.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-fg">Direct Contact</h2>
              {!settings.isVerified && <Badge tone="warn">Editable in CMS</Badge>}
            </div>

            <div className="space-y-3 text-sm text-fg-muted">
              <p className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                {telUrl ? (
                  <a href={telUrl} className="hover:text-primary font-medium text-fg">
                    {settings.phone}
                  </a>
                ) : (
                  <span>{settings.phone}</span>
                )}
              </p>
              {settings.email && (
                <p className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-primary text-fg">
                    {settings.email}
                  </a>
                </p>
              )}
              <p className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{settings.workingHours}</span>
              </p>
            </div>

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("primary", "md", "w-full mt-2")}
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            )}
          </div>

          <div className="card-surface p-6 space-y-3">
            <h3 className="text-base font-bold text-fg">Confirmed Service Areas</h3>
            <div className="flex flex-wrap gap-2">
              {serviceAreas.map((a) => (
                <Link
                  key={a.id}
                  href={`/areas/${a.slug}`}
                  className="rounded-full border border-border bg-bg-subtle px-3 py-1 text-xs font-medium text-fg hover:border-primary hover:text-primary transition"
                >
                  {a.name}, {a.state}
                </Link>
              ))}
            </div>
            <p className="text-xs text-fg-muted">
              A verified Google Maps embed or exact office coordinates can be added once your confirmed business address is supplied.
            </p>
          </div>
        </div>

        <div id="quote" className="lg:col-span-7">
          <EnquiryForm
            defaultLocation={params.location || ""}
            defaultBill={params.bill || ""}
            defaultCategory={defaultCategory}
            defaultService={
              params.product ||
              params.service ||
              "Residential Solar Installation"
            }
            source={params.product ? "product_enquiry" : "contact_page"}
          />
        </div>
      </div>
    </div>
  );
}
