import type { Metadata } from "next";
import { ExternalLink, CheckCircle2, AlertTriangle } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { Badge } from "@/components/ui/primitives";
import { safeExternalUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Solar Technology Centre",
  description:
    "Compare commercial, emerging and research-stage solar technologies including TOPCon, Bifacial, HJT, Perovskite Tandem, BESS, Agrivoltaics and more.",
};

export const dynamic = "force-dynamic";

export default async function TechnologyPage() {
  const { articles } = await getPublicCatalog();
  const techs = articles.filter((a) => a.contentType === "technology");

  const commercialCount = techs.filter((t) => t.maturity === "commercial").length;
  const emergingCount = techs.filter((t) => t.maturity === "emerging").length;
  const researchCount = techs.filter((t) => t.maturity === "research").length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Solar Technology Centre
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Understand Solar Technologies Clearly
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          We distinguish proven commercial options from emerging applications and early research-stage concepts so customers never get sold experimental hype.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Badge tone="primary">Commercial: {commercialCount}</Badge>
          <Badge tone="accent">Emerging: {emergingCount}</Badge>
          <Badge tone="info">Research Stage: {researchCount}</Badge>
        </div>
      </div>

      <div className="space-y-6">
        {techs.map((tech) => {
          const source = safeExternalUrl(tech.sourceUrl);
          return (
            <article
              key={tech.id}
              id={tech.slug}
              className="card-surface p-6 sm:p-8 scroll-mt-24 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{tech.category}</Badge>
                    {tech.maturity && (
                      <Badge
                        tone={
                          tech.maturity === "commercial"
                            ? "primary"
                            : tech.maturity === "emerging"
                            ? "accent"
                            : "info"
                        }
                      >
                        {tech.maturity === "commercial"
                          ? "Commercially Available"
                          : tech.maturity === "emerging"
                          ? "Emerging Technology"
                          : "Research Stage"}
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-2xl font-bold text-fg">{tech.title}</h2>
                  <p className="text-sm text-fg-muted">{tech.summary}</p>
                </div>
                <div className="text-xs text-fg-muted text-right space-y-1 shrink-0">
                  <p>Last verified: {tech.lastVerifiedDate}</p>
                  {source && (
                    <a
                      href={source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      {tech.sourceName || "Source"}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="rounded-xl bg-bg-subtle border border-border p-4 space-y-1">
                  <p className="font-semibold text-fg">Simple Explanation</p>
                  <p className="text-fg-muted leading-relaxed">
                    {tech.simpleExplanation || tech.summary}
                  </p>
                </div>
                <div className="rounded-xl bg-bg-subtle border border-border p-4 space-y-1">
                  <p className="font-semibold text-fg">Working / Technical Note</p>
                  <p className="text-fg-muted leading-relaxed">
                    {tech.technicalExplanation || tech.body}
                  </p>
                </div>
                <div className="rounded-xl bg-primary-soft/60 border border-primary/20 p-4 space-y-1">
                  <p className="font-semibold text-fg">Business Relevance</p>
                  <p className="text-fg-muted leading-relaxed">
                    {tech.businessRelevance || "Review with team based on site profile."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                {tech.advantages.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-semibold text-fg">Advantages</p>
                    <ul className="space-y-1.5 text-fg-muted">
                      {tech.advantages.map((a) => (
                        <li key={a} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {tech.limitations.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-semibold text-fg">Limitations</p>
                    <ul className="space-y-1.5 text-fg-muted">
                      {tech.limitations.map((l) => (
                        <li key={l} className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                          <span>{l}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
