import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";

export const metadata: Metadata = {
  title: "Solar Solutions & Services",
  description:
    "Residential, commercial, industrial, agricultural, battery storage and solar maintenance services in Haryana.",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const { services } = await getPublicCatalog();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Solar Solutions &amp; Services
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Services Managed Directly by Our Team
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          Each service below can be enabled or disabled inside the Admin CMS so customers only see capabilities the business genuinely provides.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((srv) => (
          <Link
            key={srv.id}
            href={`/services/${srv.slug}`}
            className="card-surface overflow-hidden flex flex-col group hover:border-primary/40 transition"
          >
            <div className="aspect-[16/10] bg-bg-subtle overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={srv.imageUrl}
                alt={srv.name}
                className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h2 className="text-xl font-bold text-fg group-hover:text-primary transition">
                {srv.name}
              </h2>
              <p className="text-sm text-fg-muted mt-2 leading-relaxed flex-1">
                {srv.shortDescription}
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-5">
                Explore Service <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
