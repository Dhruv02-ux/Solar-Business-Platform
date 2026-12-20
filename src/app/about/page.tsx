import type { Metadata } from "next";
import { CheckCircle2, UserCheck, ShieldCheck, Compass, Phone, MessageCircle } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { buildPhoneUrl, buildWhatsAppUrl } from "@/lib/config/site";
import { Badge, ButtonLink } from "@/components/ui/primitives";
import { OwnerWorkGallery } from "@/components/public/media-carousels";

export const metadata: Metadata = {
  title: "About Us & Team",
  description:
    "Meet the business owner, operations approach and team behind our solar services in Safidon, Jind and Panipat.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { settings, team, serviceAreas } = await getPublicCatalog();
  const isOwnerPlaceholder = settings.ownerName.startsWith("[");
  const telUrl = buildPhoneUrl(settings.phone);
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp,
    "Hello Mr. Pardeep Saini, I would like to discuss a solar project."
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-16">
      {/* Intro */}
      <div className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          About Our Business
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg leading-tight">
          Practical Solar Work Grounded in Direct Accountability
        </h1>
        <p className="text-base sm:text-lg text-fg-muted leading-relaxed">
          We serve homes, farms, commercial sites and industrial facilities across{" "}
          {serviceAreas.map((a) => a.name).join(", ")} in Haryana (confirming other locations individually).
          All business details, team records and approved credentials on this page are maintained cleanly in the Admin CMS.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-surface p-7 space-y-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Compass className="h-5 w-5" />
          </span>
          <h2 className="text-xl font-bold text-fg">Our Mission</h2>
          <p className="text-sm text-fg-muted leading-relaxed">
            To help customers make well-informed solar decisions through honest load reviews, verified component specifications, careful site execution and clear after-sales guidance.
          </p>
        </div>
        <div className="card-surface p-7 space-y-3 bg-dark-band text-white border-white/10">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h2 className="text-xl font-bold">Our Approach</h2>
          <p className="text-sm text-emerald-100/80 leading-relaxed">
            {settings.ownerPhilosophy}
          </p>
        </div>
      </div>

      {/* Owner Profile */}
      <section className="card-elevated p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-border bg-dark-band aspect-[4/5] max-w-sm mx-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.ownerPhotoUrl}
                alt={settings.ownerName}
                className="w-full h-full object-cover object-top"
              />
              {isOwnerPlaceholder && (
                <div className="absolute top-3 left-3">
                  <Badge tone="warn">Awaiting Real Owner Photo</Badge>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">Leadership Profile</Badge>
              {isOwnerPlaceholder && <Badge tone="warn">Editable Placeholder</Badge>}
            </div>
            <h2 className="text-3xl font-bold text-fg">{settings.ownerName}</h2>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
              <UserCheck className="h-4 w-4" />
              {settings.ownerDesignation}
            </p>
            <p className="text-base text-fg-muted leading-relaxed">
              &ldquo;{settings.ownerBio}&rdquo;
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Overall operations & team coordination",
                "Customer consultation & requirement review",
                "Project planning & site supervision",
                "Quality & safety oversight through handover",
              ].map((resp) => (
                <div key={resp} className="flex items-start gap-2 text-sm text-fg">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <span>{resp}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              {telUrl && (
                <ButtonLink href={telUrl} variant="primary">
                  <Phone className="h-4 w-4" /> Call {settings.phone}
                </ButtonLink>
              )}
              {waUrl && (
                <ButtonLink href={waUrl} variant="secondary" external>
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </ButtonLink>
              )}
              <ButtonLink href="/contact#quote" variant="outline">
                Discuss Your Project
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* Authentic On-Site Work Photos */}
      <section className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Field Work Gallery
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-fg">
          {settings.ownerName} — On-Site Inspections &amp; Installations
        </h2>
        <OwnerWorkGallery />
      </section>

      {/* Team Section */}
      <section className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Our Team
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-fg">
            People Coordinating Your Solar Project
          </h2>
          <p className="text-sm text-fg-muted">
            Add, edit, reorder or deactivate employee profiles securely via Admin CMS. No private contact details are exposed publicly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {team.map((member) => (
            <div key={member.id} className="card-surface overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] bg-dark-band">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={member.photoUrl}
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
                {member.isPlaceholder && (
                  <div className="absolute top-3 left-3">
                    <Badge tone="warn">Placeholder Slot</Badge>
                  </div>
                )}
              </div>
              <div className="p-5 space-y-2.5 flex-1">
                <h3 className="text-lg font-bold text-fg">{member.name}</h3>
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">
                  {member.designation}
                </p>
                <p className="text-sm text-fg-muted leading-relaxed">{member.bio}</p>
                {member.responsibilities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {member.responsibilities.map((r) => (
                      <Badge key={r} tone="neutral">
                        {r}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
