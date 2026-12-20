/**
 * Reusable, transparent solar feasibility calculation engine.
 * All outputs are indicative estimates based on documented Haryana/North India
 * planning assumptions — never guaranteed generation or savings.
 */

export type CustomerCategory =
  | "residential"
  | "commercial"
  | "industrial"
  | "agricultural";

export interface SolarCalcInput {
  monthlyBillInr: number;
  tariffPerUnitInr: number;
  category: CustomerCategory;
  roofAreaSqFt?: number | null;
  /** Optional user-supplied system cost per kW (in INR). Payback is ONLY shown if provided. */
  costPerKwInr?: number | null;
}

export interface SolarCalcAssumptions {
  lowYieldUnitsPerKwMonth: number;
  highYieldUnitsPerKwMonth: number;
  midYieldUnitsPerKwMonth: number;
  sqFtPerKw: number;
  targetOffsetRatio: number;
}

export interface SolarCalcResult {
  monthlyUnitsEstimated: number;
  recommendedKwByBill: number;
  maxKwByRoof: number | null;
  recommendedKw: number;
  roofConstrained: boolean;
  estimatedRoofAreaNeededSqFt: number;
  monthlyGenerationLow: number;
  monthlyGenerationMid: number;
  monthlyGenerationHigh: number;
  approximateOffsetPercent: number;
  monthlySavingsLowInr: number;
  monthlySavingsMidInr: number;
  monthlySavingsHighInr: number;
  annualSavingsMidInr: number;
  indicativePaybackYears: number | null;
  estimatedSystemCostInr: number | null;
  assumptions: SolarCalcAssumptions;
}

/**
 * Typical Haryana / North India conservative yield assumptions:
 * ~3.8 to 4.5 kWh / kW / day -> ~115 to 135 kWh / kW / month (midpoint 125).
 * Shadow-free rooftop space rule of thumb: ~95–100 sq ft per kW (standard Mono/TOPCon).
 */
export const DEFAULT_SOLAR_ASSUMPTIONS: SolarCalcAssumptions = {
  lowYieldUnitsPerKwMonth: 115,
  midYieldUnitsPerKwMonth: 125,
  highYieldUnitsPerKwMonth: 135,
  sqFtPerKw: 100,
  targetOffsetRatio: 0.9,
};

export const SUGGESTED_TARIFFS: Record<CustomerCategory, number> = {
  residential: 6.5,
  commercial: 8.5,
  industrial: 8.0,
  agricultural: 4.5,
};

export function roundToHalf(value: number): number {
  return Math.max(0.5, Math.round(value * 2) / 2);
}

export function calculateSolarEstimate(
  input: SolarCalcInput,
  assumptions: SolarCalcAssumptions = DEFAULT_SOLAR_ASSUMPTIONS
): SolarCalcResult {
  const bill = Math.max(0, Number(input.monthlyBillInr) || 0);
  const tariff = Math.max(1, Number(input.tariffPerUnitInr) || SUGGESTED_TARIFFS[input.category]);
  const roofArea =
    input.roofAreaSqFt && Number(input.roofAreaSqFt) > 0
      ? Number(input.roofAreaSqFt)
      : null;

  const monthlyUnitsEstimated = Math.round(bill / tariff);
  const rawKwByBill =
    (monthlyUnitsEstimated * assumptions.targetOffsetRatio) /
    assumptions.midYieldUnitsPerKwMonth;

  const recommendedKwByBill = bill > 0 ? Math.min(500, roundToHalf(rawKwByBill)) : 0;
  const maxKwByRoof = roofArea
    ? Math.max(0.5, Math.floor((roofArea / assumptions.sqFtPerKw) * 2) / 2)
    : null;

  const roofConstrained =
    maxKwByRoof !== null && recommendedKwByBill > maxKwByRoof;
  const recommendedKw =
    maxKwByRoof !== null && recommendedKwByBill > 0
      ? Math.min(recommendedKwByBill, maxKwByRoof)
      : recommendedKwByBill;

  const monthlyGenerationLow = Math.round(
    recommendedKw * assumptions.lowYieldUnitsPerKwMonth
  );
  const monthlyGenerationMid = Math.round(
    recommendedKw * assumptions.midYieldUnitsPerKwMonth
  );
  const monthlyGenerationHigh = Math.round(
    recommendedKw * assumptions.highYieldUnitsPerKwMonth
  );

  const offsetRatio =
    monthlyUnitsEstimated > 0
      ? Math.min(1, monthlyGenerationMid / monthlyUnitsEstimated)
      : 0;
  const approximateOffsetPercent = Math.round(offsetRatio * 100);

  const billableGenLow = Math.min(monthlyUnitsEstimated, monthlyGenerationLow);
  const billableGenMid = Math.min(monthlyUnitsEstimated, monthlyGenerationMid);
  const billableGenHigh = Math.min(monthlyUnitsEstimated, monthlyGenerationHigh);

  const monthlySavingsLowInr = Math.round(billableGenLow * tariff);
  const monthlySavingsMidInr = Math.round(billableGenMid * tariff);
  const monthlySavingsHighInr = Math.round(billableGenHigh * tariff);
  const annualSavingsMidInr = monthlySavingsMidInr * 12;

  const costPerKw =
    input.costPerKwInr && Number(input.costPerKwInr) > 0
      ? Number(input.costPerKwInr)
      : null;
  const estimatedSystemCostInr =
    costPerKw && recommendedKw > 0 ? Math.round(costPerKw * recommendedKw) : null;
  const indicativePaybackYears =
    estimatedSystemCostInr && annualSavingsMidInr > 0
      ? Math.round((estimatedSystemCostInr / annualSavingsMidInr) * 10) / 10
      : null;

  return {
    monthlyUnitsEstimated,
    recommendedKwByBill,
    maxKwByRoof,
    recommendedKw,
    roofConstrained,
    estimatedRoofAreaNeededSqFt: Math.round(recommendedKw * assumptions.sqFtPerKw),
    monthlyGenerationLow,
    monthlyGenerationMid,
    monthlyGenerationHigh,
    approximateOffsetPercent,
    monthlySavingsLowInr,
    monthlySavingsMidInr,
    monthlySavingsHighInr,
    annualSavingsMidInr,
    indicativePaybackYears,
    estimatedSystemCostInr,
    assumptions,
  };
}
