import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { Badge, ButtonLink } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { projects } = await getPublicCatalog();
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Projects
      </Link>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge tone="primary">{project.projectType}</Badge>
          <Badge tone="neutral">{project.projectStatus.replace("_", " ")}</Badge>
          {project.isPlaceholder && <Badge tone="warn">Placeholder Record</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-fg">{project.title}</h1>
        <p className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
          <MapPin className="h-4 w-4 text-primary" />
          {project.location}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {project.images.map((img, i) => (
          <div key={`${img}-${i}`} className="rounded-2xl overflow-hidden border border-border bg-dark-band aspect-[16/9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={`${project.title} image ${i + 1}`} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card-surface p-5">
          <p className="text-xs text-fg-muted">System Capacity</p>
          <p className="text-lg font-bold text-fg mt-1">
            {project.capacityKw ? `${project.capacityKw} kW` : "Confirm in CMS"}
          </p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-fg-muted">Installation Date</p>
          <p className="text-lg font-bold text-fg mt-1">
            {project.installationDate || "—"}
          </p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-fg-muted">Verified Generation Data</p>
          <p className="text-sm font-semibold text-fg mt-1">
            {project.verifiedGenerationNote || "Not published yet"}
          </p>
        </div>
      </div>

      <div className="card-surface p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-fg">Project Summary</h2>
        <p className="text-base text-fg-muted leading-relaxed">{project.description}</p>
        {project.equipmentUsed.length > 0 && (
          <div className="pt-2">
            <h3 className="text-sm font-semibold text-fg mb-2">Equipment Used</h3>
            <div className="flex flex-wrap gap-2">
              {project.equipmentUsed.map((eq) => (
                <Badge key={eq} tone="neutral">
                  {eq}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      <ButtonLink href="/contact#quote" variant="primary" size="lg">
        Enquire About a Similar System
      </ButtonLink>
    </div>
  );
}
