import type { Metadata } from "next";
import { AlertCircle, ExternalLink, ShieldCheck } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { Badge } from "@/components/ui/primitives";
import { safeExternalUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Government Schemes & Policies",
  description:
    "Authoritative links and eligibility notes for PM Surya Ghar, MNRE, ALMM, HAREDA and Haryana net metering.",
};

export const dynamic = "force-dynamic";

export default async function PoliciesPage() {
  const { articles } = await getPublicCatalog();
  const policies = articles.filter((a) => a.contentType === "policy");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Policies &amp; Schemes
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Solar Schemes, Net Metering &amp; Compliance
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          Government rules, subsidy portals and DISCOM procedures change periodically. Always verify latest terms directly on the official government portals linked below.
        </p>
      </div>

      <div className="rounded-xl border border-amber-300/60 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/30 p-4 text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
        <p>
          <strong>No subsidy guarantee:</strong> Private solar businesses cannot guarantee government subsidies, net-metering approvals or disbursement timelines. Eligibility depends strictly on official MNRE, HAREDA and DISCOM rules.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {policies.map((pol) => {
          const official = safeExternalUrl(pol.sourceUrl);
          return (
            <article
              key={pol.id}
              id={pol.slug}
              className="card-surface p-6 sm:p-7 flex flex-col gap-4 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">{pol.category}</Badge>
                {pol.audienceType && (
                  <Badge tone={pol.audienceType === "residential" ? "primary" : "info"}>
                    {pol.audienceType === "residential"
                      ? "Residential Only"
                      : pol.audienceType === "commercial"
                      ? "Commercial"
                      : "Residential & Commercial"}
                  </Badge>
                )}
              </div>
              <h2 className="text-xl font-bold text-fg">{pol.title}</h2>
              <p className="text-sm text-fg-muted leading-relaxed">{pol.body}</p>
              {pol.eligibility && (
                <div className="rounded-xl bg-bg-subtle border border-border p-4 text-xs text-fg-muted space-y-1">
                  <p className="font-semibold text-fg flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Eligibility Overview
                  </p>
                  <p className="leading-relaxed">{pol.eligibility}</p>
                </div>
              )}
              <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-4 text-xs">
                <span className="text-fg-muted">
                  Last verified: {pol.lastVerifiedDate}
                </span>
                {official && (
                  <a
                    href={official}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    Official Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
