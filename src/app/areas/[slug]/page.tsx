import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, CheckCircle2 } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { Badge, ButtonLink } from "@/components/ui/primitives";
import { EnquiryForm } from "@/components/solar/enquiry-form";

export const dynamic = "force-dynamic";

export default async function ServiceAreaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { serviceAreas, services } = await getPublicCatalog();
  const area = serviceAreas.find((a) => a.slug === slug);
  if (!area) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-5">
          <Badge tone="primary">
            <MapPin className="h-3.5 w-3.5" />
            {area.district}, {area.state}
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
            Solar Enquiries in {area.name}
          </h1>
          <p className="text-base text-fg-muted leading-relaxed">{area.summary}</p>
          <div className="card-surface p-6 space-y-3">
            <h2 className="text-lg font-bold text-fg">Available Solutions</h2>
            <ul className="space-y-2 text-sm text-fg-muted">
              {services.map((s) => (
                <li key={s.id} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <Link href={`/services/${s.slug}`} className="hover:text-primary">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-xs text-fg-muted pt-2 border-t border-border">
              We do not claim branch offices or completed installations in any area without verified records. Site availability is confirmed during consultation.
            </p>
          </div>
          <ButtonLink href="/calculator" variant="outline" size="lg">
            Estimate System Size for {area.name}
          </ButtonLink>
        </div>

        <div className="lg:col-span-6">
          <EnquiryForm
            defaultLocation={area.name}
            source={`area_${area.slug}`}
          />
        </div>
      </div>
    </div>
  );
}
