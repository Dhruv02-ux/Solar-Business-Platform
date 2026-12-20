import type { Metadata } from "next";
import { FullSolarCalculator } from "@/components/solar/solar-calculator";
import type { CustomerCategory } from "@/lib/solar-calc";

export const metadata: Metadata = {
  title: "Solar Calculator",
  description:
    "Interactive indicative solar sizing and savings estimator for Safidon, Jind and Panipat, Haryana.",
};

export default async function CalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ bill?: string; category?: string }>;
}) {
  const params = await searchParams;
  const bill = Math.max(0, Number(params.bill) || 5000);
  const validCats: CustomerCategory[] = [
    "residential",
    "commercial",
    "industrial",
    "agricultural",
  ];
  const category = validCats.includes(params.category as CustomerCategory)
    ? (params.category as CustomerCategory)
    : "residential";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Feasibility &amp; Sizing Tool
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg">
          Interactive Solar Calculator
        </h1>
        <p className="text-base text-fg-muted leading-relaxed">
          Enter your average monthly electricity bill, tariff rate and optional roof area to get an indicative solar capacity and generation range based on transparent Haryana assumptions.
        </p>
      </div>

      <FullSolarCalculator initialBill={bill} initialCategory={category} />
    </div>
  );
}
