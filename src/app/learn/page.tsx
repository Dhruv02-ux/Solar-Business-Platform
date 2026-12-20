import type { Metadata } from "next";
import { getPublicCatalog } from "@/lib/data/store";
import { VideoSlideshowCarousel } from "@/components/public/media-carousels";

export const metadata: Metadata = {
  title: "Learning & Video Centre",
  description:
    "Interactive solar video guides covering PM Surya Ghar online application, installation, net metering, TOPCon panels, Haryana SUPY and maintenance.",
};

export const dynamic = "force-dynamic";

export default async function LearnPage() {
  const { videos } = await getPublicCatalog();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Learning &amp; Video Centre
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Learn How to Apply, Install &amp; Maintain Solar
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          Swipe through video guides on PM Surya Ghar registration, net metering, TOPCon vs Bifacial comparisons, Haryana SUPY schemes, battery backup and maintenance. Direct YouTube watch URLs added in Admin CMS play inline via privacy-enhanced embeds.
        </p>
      </div>

      <VideoSlideshowCarousel videos={videos} />
    </div>
  );
}
