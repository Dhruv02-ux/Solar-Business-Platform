import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, AlertTriangle, FileText } from "lucide-react";
import { getPublicCatalog } from "@/lib/data/store";
import { Badge, ButtonLink } from "@/components/ui/primitives";
import { safeExternalUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { products, categories } = await getPublicCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const category = categories.find((c) => c.id === product.categoryId);
  const related = products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 3);
  const datasheet = safeExternalUrl(product.datasheetUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-border bg-bg-subtle aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {category && <Badge tone="primary">{category.name}</Badge>}
            <Badge tone={product.isVerified ? "primary" : "warn"}>
              {product.isVerified ? "Verified Specification" : "Confirm Datasheet in CMS"}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-fg">
            {product.name}
          </h1>
          <p className="text-sm font-medium text-fg-muted">
            Manufacturer / Brand: <span className="text-fg">{product.brand}</span>
          </p>
          <p className="text-base text-fg-muted leading-relaxed">
            {product.shortDescription}
          </p>

          <div className="grid grid-cols-3 gap-3 py-2">
            <div className="card-surface p-3.5">
              <p className="text-[11px] text-fg-muted">Efficiency</p>
              <p className="text-sm font-bold text-fg mt-0.5">{product.efficiency || "—"}</p>
            </div>
            <div className="card-surface p-3.5">
              <p className="text-[11px] text-fg-muted">Capacity</p>
              <p className="text-sm font-bold text-fg mt-0.5">{product.capacity || "—"}</p>
            </div>
            <div className="card-surface p-3.5">
              <p className="text-[11px] text-fg-muted">Warranty</p>
              <p className="text-sm font-bold text-fg mt-0.5">{product.warranty || "—"}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <ButtonLink
              href={`/contact?product=${encodeURIComponent(product.name)}#quote`}
              variant="primary"
              size="lg"
            >
              {product.priceLabel || "Request a Quote"}
            </ButtonLink>
            {datasheet && (
              <ButtonLink href={datasheet} variant="outline" size="lg" external>
                <FileText className="h-4 w-4" /> Datasheet
              </ButtonLink>
            )}
          </div>
        </div>
      </div>

      {/* Specs, Advantages, Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-fg">Technical Specifications</h2>
          <dl className="divide-y divide-border text-sm">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="py-2.5 flex justify-between gap-4">
                <dt className="text-fg-muted">{k}</dt>
                <dd className="font-medium text-fg text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-fg">Key Advantages</h2>
          <ul className="space-y-2.5 text-sm text-fg-muted">
            {product.advantages.map((a) => (
              <li key={a} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-fg">Limitations &amp; Notes</h2>
          <ul className="space-y-2.5 text-sm text-fg-muted">
            {product.limitations.map((l) => (
              <li key={l} className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-fg">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.slug}`}
                className="card-surface p-4 hover:border-primary/40 transition"
              >
                <p className="text-xs text-fg-muted">{item.brand}</p>
                <p className="font-bold text-fg mt-1">{item.name}</p>
                <p className="text-xs text-accent font-semibold mt-2">{item.priceLabel}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
