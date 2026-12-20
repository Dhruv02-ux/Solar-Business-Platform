import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Solar Products Catalogue",
  description:
    "Explore solar panels (Mono PERC, TOPCon, Bifacial), inverters, lithium batteries and mounting accessories.",
};

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const { categories, products } = await getPublicCatalog();
  const activeCat = categories.find((c) => c.slug === category);
  const filtered = activeCat
    ? products.filter((p) => p.categoryId === activeCat.id)
    : products;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Equipment Catalogue
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Solar Products &amp; Components
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          All technical specifications and prices should be confirmed against verified manufacturer datasheets and current site quotations. We never publish fabricated prices.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <Link
          href="/products"
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-medium transition",
            !activeCat
              ? "bg-primary text-primary-fg border-primary"
              : "bg-surface text-fg-muted border-border hover:border-primary/40 hover:text-fg"
          )}
        >
          All Categories ({products.length})
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}`}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition",
              activeCat?.id === cat.id
                ? "bg-primary text-primary-fg border-primary"
                : "bg-surface text-fg-muted border-border hover:border-primary/40 hover:text-fg"
            )}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((prod) => (
          <Link
            key={prod.id}
            href={`/products/${prod.slug}`}
            className="card-surface overflow-hidden flex flex-col group hover:border-primary/40 transition"
          >
            <div className="relative aspect-[4/3] bg-bg-subtle overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={prod.imageUrl}
                alt={prod.name}
                className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
              />
              {!prod.isVerified && (
                <div className="absolute top-3 left-3">
                  <Badge tone="warn">Verify Spec in CMS</Badge>
                </div>
              )}
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                {prod.brand}
              </p>
              <h2 className="text-lg font-bold text-fg mt-1 group-hover:text-primary transition">
                {prod.name}
              </h2>
              <p className="text-sm text-fg-muted mt-2 flex-1 leading-relaxed">
                {prod.shortDescription}
              </p>
              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-accent">
                  {prod.priceLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Details <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card-surface p-10 text-center text-sm text-fg-muted">
          No published products in this category yet.
        </div>
      )}
    </div>
  );
}
