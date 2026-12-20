"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Calculator, Info, Zap } from "lucide-react";
import {
  calculateSolarEstimate,
  DEFAULT_SOLAR_ASSUMPTIONS,
  SUGGESTED_TARIFFS,
  type CustomerCategory,
} from "@/lib/solar-calc";
import { formatINR } from "@/lib/config/site";
import { usePrefs } from "@/lib/i18n/context";
import {
  buttonClasses,
  Field,
  inputBaseClasses,
} from "@/components/ui/primitives";

/** Compact widget inspired by HelioGrid Works for Homepage Hero / Assessment band */
export function QuickFeasibilityWidget() {
  const { t } = usePrefs();
  const [bill, setBill] = useState("4500");
  const [category, setCategory] = useState<CustomerCategory>("residential");

  const result = useMemo(
    () =>
      calculateSolarEstimate({
        monthlyBillInr: Number(bill) || 0,
        tariffPerUnitInr: SUGGESTED_TARIFFS[category],
        category,
      }),
    [bill, category]
  );

  return (
    <div className="card-elevated p-5 sm:p-6 space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent shrink-0">
          <Calculator className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-base font-bold text-fg leading-snug">
            {t.hero.quickCheckTitle}
          </h3>
          <p className="text-xs text-fg-muted mt-0.5 leading-relaxed">
            {t.hero.quickCheckSub}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <Field label={t.hero.monthlyBillLabel}>
          <input
            type="number"
            min={0}
            step={500}
            value={bill}
            onChange={(e) => setBill(e.target.value)}
            className={inputBaseClasses}
          />
        </Field>
        <Field label={t.hero.categoryLabel}>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CustomerCategory)}
            className={inputBaseClasses}
          >
            <option value="residential">{t.common.residential}</option>
            <option value="commercial">{t.common.commercial}</option>
            <option value="industrial">{t.common.industrial}</option>
            <option value="agricultural">{t.common.agricultural}</option>
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-bg-subtle p-3.5 border border-border">
        <div>
          <p className="text-[11px] font-medium text-fg-muted">{t.hero.estSystem}</p>
          <p className="text-lg font-bold text-primary mt-0.5">
            {result.recommendedKw > 0 ? `${result.recommendedKw} kW` : "—"}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-fg-muted">{t.hero.estUnits}</p>
          <p className="text-sm sm:text-base font-bold text-fg mt-1">
            {result.recommendedKw > 0
              ? `${result.monthlyGenerationLow}–${result.monthlyGenerationHigh}`
              : "—"}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-fg-muted">{t.hero.estSavings}</p>
          <p className="text-sm sm:text-base font-bold text-accent mt-1">
            {result.recommendedKw > 0
              ? formatINR(result.monthlySavingsMidInr)
              : "—"}
          </p>
        </div>
      </div>

      <Link
        href={`/calculator?bill=${encodeURIComponent(bill)}&category=${category}`}
        className={buttonClasses("accent", "md", "w-full")}
      >
        <span>{t.hero.runEstimate}</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

/** Full transparent Solar Calculator for /calculator page */
export function FullSolarCalculator({
  initialBill = 5000,
  initialCategory = "residential",
}: {
  initialBill?: number;
  initialCategory?: CustomerCategory;
}) {
  const { t } = usePrefs();
  const [bill, setBill] = useState(String(initialBill));
  const [category, setCategory] = useState<CustomerCategory>(initialCategory);
  const [tariff, setTariff] = useState(String(SUGGESTED_TARIFFS[initialCategory]));
  const [roofArea, setRoofArea] = useState("");
  const [costPerKw, setCostPerKw] = useState("");
  const [location, setLocation] = useState("Safidon");

  const handleCategoryChange = (next: CustomerCategory) => {
    setCategory(next);
    setTariff(String(SUGGESTED_TARIFFS[next]));
  };

  const result = useMemo(
    () =>
      calculateSolarEstimate({
        monthlyBillInr: Number(bill) || 0,
        tariffPerUnitInr: Number(tariff) || SUGGESTED_TARIFFS[category],
        category,
        roofAreaSqFt: roofArea ? Number(roofArea) : null,
        costPerKwInr: costPerKw ? Number(costPerKw) : null,
      }),
    [bill, tariff, category, roofArea, costPerKw]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Inputs */}
      <div className="lg:col-span-6 card-surface p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t.calculator.monthlyBill} required>
            <input
              type="number"
              min={0}
              step={250}
              value={bill}
              onChange={(e) => setBill(e.target.value)}
              className={inputBaseClasses}
            />
          </Field>
          <Field label={t.calculator.tariff} required>
            <input
              type="number"
              min={1}
              step={0.25}
              value={tariff}
              onChange={(e) => setTariff(e.target.value)}
              className={inputBaseClasses}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t.calculator.category}>
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value as CustomerCategory)}
              className={inputBaseClasses}
            >
              <option value="residential">{t.common.residential}</option>
              <option value="commercial">{t.common.commercial}</option>
              <option value="industrial">{t.common.industrial}</option>
              <option value="agricultural">{t.common.agricultural}</option>
            </select>
          </Field>
          <Field label="Location (optional)">
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputBaseClasses}
            >
              <option value="Safidon">Safidon</option>
              <option value="Jind">Jind</option>
              <option value="Panipat">Panipat</option>
              <option value="Other Haryana">Other (Confirm availability)</option>
            </select>
          </Field>
        </div>

        <Field label={t.calculator.roofArea}>
          <input
            type="number"
            min={0}
            placeholder="e.g. 400"
            value={roofArea}
            onChange={(e) => setRoofArea(e.target.value)}
            className={inputBaseClasses}
          />
        </Field>

        <Field label={t.calculator.costPerKw} hint={t.calculator.costHint}>
          <input
            type="number"
            min={0}
            placeholder="Leave blank if unknown"
            value={costPerKw}
            onChange={(e) => setCostPerKw(e.target.value)}
            className={inputBaseClasses}
          />
        </Field>

        <div className="rounded-xl bg-bg-subtle border border-border p-4 text-xs text-fg-muted space-y-2">
          <p className="font-semibold text-fg flex items-center gap-1.5">
            <Info className="h-4 w-4 text-primary" />
            {t.calculator.assumptionsTitle}
          </p>
          <ul className="list-disc pl-4 space-y-1">
            <li>
              Haryana yield assumption: {DEFAULT_SOLAR_ASSUMPTIONS.lowYieldUnitsPerKwMonth}–
              {DEFAULT_SOLAR_ASSUMPTIONS.highYieldUnitsPerKwMonth} kWh per kW per month (mid{" "}
              {DEFAULT_SOLAR_ASSUMPTIONS.midYieldUnitsPerKwMonth}).
            </li>
            <li>
              Shadow-free roof rule of thumb: ~{DEFAULT_SOLAR_ASSUMPTIONS.sqFtPerKw} sq ft per kW.
            </li>
            <li>
              Target bill offset ratio: {Math.round(DEFAULT_SOLAR_ASSUMPTIONS.targetOffsetRatio * 100)}% (before shading, inverter clipping & DISCOM tariff slab nuances).
            </li>
          </ul>
        </div>
      </div>

      {/* Results */}
      <div className="lg:col-span-6 space-y-5">
        <div className="card-elevated p-6 sm:p-8 bg-dark-band text-white border-white/10 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">
                {location}
              </p>
              <h3 className="text-xl font-bold mt-1">{t.calculator.resultsTitle}</h3>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime/15 text-lime">
              <Zap className="h-6 w-6" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs text-emerald-100/70">{t.calculator.capacityLabel}</p>
              <p className="text-3xl font-bold text-lime mt-1">
                {result.recommendedKw} <span className="text-base font-semibold">kW</span>
              </p>
              <p className="text-[11px] text-emerald-100/60 mt-1">
                Est. usage: ~{result.monthlyUnitsEstimated} units/mo
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs text-emerald-100/70">{t.calculator.roofNeededLabel}</p>
              <p className="text-2xl font-bold text-white mt-1.5">
                {result.estimatedRoofAreaNeededSqFt} <span className="text-sm font-medium">sq ft</span>
              </p>
              <p className="text-[11px] text-emerald-100/60 mt-1">
                {t.calculator.offsetLabel}: ~{result.approximateOffsetPercent}%
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs text-emerald-100/70">{t.calculator.monthlyGenLabel}</p>
              <p className="text-xl font-bold text-white mt-1.5">
                {result.monthlyGenerationLow}–{result.monthlyGenerationHigh}
              </p>
              <p className="text-[11px] text-emerald-100/60 mt-1">kWh / month (range)</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs text-emerald-100/70">{t.calculator.monthlySavingsLabel}</p>
              <p className="text-xl font-bold text-amber-300 mt-1.5">
                {formatINR(result.monthlySavingsLowInr)}–{formatINR(result.monthlySavingsHighInr)}
              </p>
              <p className="text-[11px] text-emerald-100/60 mt-1">
                Annual mid: {formatINR(result.annualSavingsMidInr)}
              </p>
            </div>
          </div>

          {result.roofConstrained && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-400/30 p-3.5 text-xs text-amber-200 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{t.calculator.roofLimitedNotice}</span>
            </div>
          )}

          {result.indicativePaybackYears !== null && result.estimatedSystemCostInr !== null && (
            <div className="rounded-xl bg-white/5 border border-lime/25 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-emerald-100/75">{t.calculator.paybackLabel}</p>
                <p className="text-xs text-emerald-100/55 mt-0.5">
                  Assumed system cost: {formatINR(result.estimatedSystemCostInr)}
                </p>
              </div>
              <p className="text-2xl font-bold text-lime">
                ~{result.indicativePaybackYears} yrs
              </p>
            </div>
          )}

          <Link
            href={`/contact?bill=${encodeURIComponent(bill)}&location=${encodeURIComponent(location)}&category=${category}#quote`}
            className={buttonClasses("accent", "lg", "w-full")}
          >
            <span>{t.calculator.ctaButton}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-xl border border-amber-300/60 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <p className="font-semibold flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {t.calculator.disclaimerTitle}
          </p>
          <p className="leading-relaxed">{t.calculator.disclaimerBody}</p>
        </div>
      </div>
    </div>
  );
}
