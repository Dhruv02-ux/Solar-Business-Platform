import Link from "next/link";
import { buttonClasses } from "@/lib/ui-classes";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center space-y-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        404 • Page Not Found
      </p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-fg">
        We couldn&apos;t find that page
      </h1>
      <p className="text-sm text-fg-muted leading-relaxed">
        The link you opened may have moved or been removed. Explore our solar services, products, calculator or contact Mr. Pardeep Saini directly.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link href="/" className={buttonClasses("primary", "md")}>
          Back to Home
        </Link>
        <Link href="/contact" className={buttonClasses("outline", "md")}>
          Contact Us
        </Link>
      </div>
    </div>
  );
}
