import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { Badge } from "@/components/ui/primitives";
import { safeExternalUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "News & Industry Updates",
  description:
    "CMS-managed solar industry updates with source links and last verified dates.",
};

export const dynamic = "force-dynamic";

export default async function UpdatesPage() {
  const { articles } = await getPublicCatalog();
  const news = articles.filter((a) => a.contentType === "news" || a.contentType === "guide");

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          News &amp; Industry Updates
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Verified Updates &amp; Notices
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          All updates are manually curated and published via the Admin CMS. We do not display fabricated live news feeds.
        </p>
      </div>

      <div className="space-y-6">
        {news.map((item) => {
          const source = safeExternalUrl(item.sourceUrl);
          return (
            <article
              key={item.id}
              id={item.slug}
              className="card-surface overflow-hidden md:grid md:grid-cols-12"
            >
              <div className="md:col-span-4 aspect-[16/10] md:aspect-auto bg-bg-subtle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="md:col-span-8 p-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-fg-muted">
                  <Badge tone="primary">{item.category}</Badge>
                  <span>Published: {item.publishedDate}</span>
                  <span>• Verified: {item.lastVerifiedDate}</span>
                </div>
                <h2 className="text-2xl font-bold text-fg">{item.title}</h2>
                <p className="text-sm text-fg-muted leading-relaxed">{item.body}</p>
                {item.businessRelevance && (
                  <p className="text-xs text-fg bg-bg-subtle border border-border rounded-lg p-3">
                    <strong>Why it matters:</strong> {item.businessRelevance}
                  </p>
                )}
                {source && (
                  <a
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    {item.sourceName || "Source Link"}
                    <ExternalLink className="h-3.5 w-3.5" />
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
