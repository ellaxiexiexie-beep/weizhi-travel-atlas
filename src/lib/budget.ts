import type { FlightSnapshot } from "../types";
import { daysBetween, monthOf } from "./date";

export type AutomaticPriceState = "deal" | "regular" | "price-unknown";

export interface PriceEvaluation {
  state: AutomaticPriceState;
  currentPriceCny: number | null;
  averageCny: number | null;
  savingCny: number | null;
  savingPercent: number | null;
  sampleCount: number;
}

const MIN_BASELINE_SAMPLES = 3;

export function evaluatePrice(
  snapshot: FlightSnapshot | undefined,
  departureDate: string | null | undefined,
): PriceEvaluation {
  const unknown: PriceEvaluation = {
    state: "price-unknown",
    currentPriceCny: null,
    averageCny: null,
    savingCny: null,
    savingPercent: null,
    sampleCount: 0,
  };
  if (!snapshot || !departureDate) return unknown;

  const month = monthOf(departureDate);
  const samePeriodOptions = snapshot.options.filter((option) => {
    const tripDays = daysBetween(option.departureDate, option.returnDate);
    return (
      monthOf(option.departureDate) === month &&
      tripDays === snapshot.tripLengthDays
    );
  });
  const currentPriceCny =
    samePeriodOptions.length > 0
      ? Math.min(...samePeriodOptions.map((option) => option.priceCny))
      : null;
  const baseline = snapshot.priceBaselines?.find(
    (item) =>
      item.month === month &&
      item.tripLengthDays === snapshot.tripLengthDays,
  );

  if (!currentPriceCny || !baseline) {
    return {
      ...unknown,
      currentPriceCny,
      averageCny: baseline?.averageCny ?? null,
      sampleCount: baseline?.sampleCount ?? 0,
    };
  }

  if (baseline.sampleCount < MIN_BASELINE_SAMPLES) {
    return {
      ...unknown,
      currentPriceCny,
      averageCny: baseline.averageCny,
      sampleCount: baseline.sampleCount,
    };
  }

  const savingCny = Math.max(0, baseline.averageCny - currentPriceCny);
  const savingPercent =
    savingCny > 0
      ? Math.max(1, Math.round((savingCny / baseline.averageCny) * 100))
      : 0;

  return {
    state: savingCny > 0 ? "deal" : "regular",
    currentPriceCny,
    averageCny: baseline.averageCny,
    savingCny: savingCny > 0 ? savingCny : null,
    savingPercent: savingPercent > 0 ? savingPercent : null,
    sampleCount: baseline.sampleCount,
  };
}
