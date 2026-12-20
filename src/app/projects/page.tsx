import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { Badge } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Project Portfolio",
  description:
    "Authentic solar installation portfolio. Placeholder slots stay marked until real photographs and verified details are approved.",
};

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const { projects } = await getPublicCatalog();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Project Portfolio
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Verified Installations &amp; Work Records
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          We do not publish fake installation counts, synthetic photos or fabricated generation metrics. Add real site photographs and commissioning records via the Admin CMS.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        {projects.map((proj) => (
          <Link
            key={proj.id}
            href={`/projects/${proj.slug}`}
            className="card-surface overflow-hidden flex flex-col group hover:border-primary/40 transition"
          >
            <div className="relative aspect-[16/10] bg-dark-band overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={proj.images[0] || "/images/project-placeholder.svg"}
                alt={proj.title}
                className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                <Badge tone="dark">{proj.projectType}</Badge>
                {proj.isPlaceholder && <Badge tone="warn">Placeholder Record</Badge>}
              </div>
            </div>
            <div className="p-6 space-y-2.5 flex-1 flex flex-col">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {proj.location}
                {proj.capacityKw ? ` • ${proj.capacityKw} kW` : ""}
              </p>
              <h2 className="text-xl font-bold text-fg group-hover:text-primary transition">
                {proj.title}
              </h2>
              <p className="text-sm text-fg-muted leading-relaxed flex-1">
                {proj.description}
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary pt-2">
                View Case Record <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
