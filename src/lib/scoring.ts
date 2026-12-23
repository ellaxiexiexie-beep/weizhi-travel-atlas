import type {
  Destination,
  FlightOption,
  FlightSnapshot,
  TravelFilters,
} from "../types";
import { evaluatePrice, type PriceEvaluation } from "./budget";
import { distanceBetweenKm } from "./connections";
import { addDays, daysBetween, defaultWindow, monthOf, toIsoDate } from "./date";
import {
  inferSeason,
  isRecommendedMonth,
  type SeasonProfile,
} from "./season";

const HANGZHOU_ORIGIN = { lat: 30.2875, lng: 120.1536 };

/**
 * Typical round-trip benchmark fare (CNY) from Hangzhou by great-circle distance.
 * Used to rank price attractiveness even while historical SerpApi samples are still accumulating.
 */
export function estimatedBenchmarkFareCny(destination: Destination): number {
  const km = distanceBetweenKm(HANGZHOU_ORIGIN, destination.coordinates);
  if (km <= 1100) return 2000; // Taiwan, nearby domestic, Jeju
  if (km <= 2400) return 3100; // Hokkaido, Gansu, Qinghai, Yunnan, Japan/Korea
  if (km <= 4500) return 4400; // Xinjiang, Tibet, Southeast Asia, Bali
  if (km <= 7800) return 5600; // Turkey, Middle East
  return 6400; // Europe, Australia, New Zealand, long-haul
}

function estimatedPriceFit(destination: Destination, priceCny: number): number {
  const benchmark = estimatedBenchmarkFareCny(destination);
  const ratio = benchmark / Math.max(400, priceCny);
  // Smooth curve: 0.35 (very pricey) -> 0.70 (fair/benchmark) -> 0.94 (great deal)
  if (ratio >= 1) {
    return Math.min(0.95, 0.72 + (ratio - 1) * 0.36);
  }
  return Math.max(0.28, 0.72 * Math.pow(ratio, 1.15));
}

export type RecommendationState =
  | "now"
  | "off-season"
  | "waiting"
  | "deal"
  | "price-unknown"
  | "season-unknown";

export interface ScoredDestination {
  destination: Destination;
  bestOption: FlightOption | null;
  score: number;
  state: RecommendationState;
  priceFit: number;
  priceProfile: PriceEvaluation;
  seasonFit: number;
  seasonProfile: SeasonProfile;
  leaveFit: number;
  guideFit: number;
  leaveDays: number | null;
}

function circularMonthDistance(month: number, target: number): number {
  const raw = Math.abs(month - target);
  return Math.min(raw, 12 - raw);
}

export function seasonScore(
  profile: SeasonProfile,
  month: number,
): number {
  if (profile.kind === "year-round") return 1;
  if (profile.kind === "unknown") return 0.5;
  if (profile.bestMonths.includes(month)) return 1;
  const nearest = Math.min(
    ...profile.bestMonths.map((target) => circularMonthDistance(month, target)),
  );
  if (nearest === 1) return 0.72;
  return 0.16;
}

function preferredTripDays(destination: Destination, fallback: number): number {
  if (destination.preferredDays.length === 0) return fallback;
  return Math.min(...destination.preferredDays);
}

function leaveScore(duration: number, preferred: number): number {
  const difference = Math.abs(duration - preferred);
  return Math.max(0.1, 1 - difference / Math.max(3, preferred));
}

function guideReadiness(destination: Destination): number {
  const guide = destination.guide;
  const signals = [
    guide.markdown.trim().length > 40,
    guide.links.length > 0,
    guide.checklist.length > 0,
    guide.itinerary.length > 0,
  ];
  return signals.filter(Boolean).length / signals.length;
}

function filterOptions(
  options: FlightOption[],
  filters: TravelFilters,
  now: Date,
): FlightOption[] {
  const fallback = defaultWindow(filters.windowDays, now);
  const windowStart =
    filters.windowDays === 0 && filters.customStart
      ? filters.customStart
      : fallback.start;
  const windowEnd =
    filters.windowDays === 0 && filters.customEnd
      ? filters.customEnd
      : fallback.end;

  return options.filter((option) => {
    if (option.departureDate < windowStart || option.departureDate > windowEnd) {
      return false;
    }
    if (option.returnDate > toIsoDate(addDays(new Date(`${windowEnd}T12:00:00`), 14))) {
      return false;
    }
    const duration = daysBetween(option.departureDate, option.returnDate);
    return filters.maxTripDays === null || duration <= filters.maxTripDays;
  });
}

export function scoreDestination(
  destination: Destination,
  snapshot: FlightSnapshot | undefined,
  filters: TravelFilters,
  now = new Date(),
): ScoredDestination {
  const guideFit = guideReadiness(destination);
  const seasonProfile = inferSeason(destination);
  const preferredDays = preferredTripDays(
    destination,
    snapshot?.tripLengthDays ?? 5,
  );
  const options = snapshot ? filterOptions(snapshot.options, filters, now) : [];

  const ranked = options
    .map((option) => {
      const month = monthOf(option.departureDate);
      const season = seasonScore(seasonProfile, month);
      const price = evaluatePrice(snapshot, option.departureDate);
      const priceFit =
        price.state === "price-unknown"
          ? estimatedPriceFit(destination, option.priceCny)
          : price.state === "deal"
            ? 1
            : Math.min(
                0.96,
                ((price.averageCny ?? option.priceCny) / option.priceCny) * 0.85,
              );
      const duration = daysBetween(option.departureDate, option.returnDate);
      const leaveFit = leaveScore(duration, preferredDays);
      // Synergy bonus when BOTH date/season AND price are genuinely attractive
      const dateAndPriceSynergy =
        season >= 1 && priceFit >= 0.72 ? 0.08 : season >= 0.72 && priceFit >= 0.78 ? 0.03 : 0;
      const total = Math.min(
        1,
        priceFit * 0.46 +
          season * 0.36 +
          leaveFit * 0.1 +
          guideFit * 0.08 +
          dateAndPriceSynergy,
      );
      return {
        option,
        total,
        priceFit,
        seasonFit: season,
        leaveFit,
        duration,
        month,
      };
    })
    .sort((a, b) => b.total - a.total);

  if (ranked.length === 0) {
    const month = filters.customStart
      ? monthOf(filters.customStart)
      : now.getMonth() + 1;
    const season = seasonScore(seasonProfile, month);
    const total = season * 0.3 + guideFit * 0.1;
    let state: RecommendationState = "waiting";
    if (seasonProfile.kind === "unknown") state = "season-unknown";
    else if (!isRecommendedMonth(seasonProfile, month)) {
      state = "off-season";
    }
    return {
      destination,
      bestOption: null,
      score: Math.round(total * 100),
      state,
      priceFit: 0,
      priceProfile: evaluatePrice(snapshot, filters.customStart || null),
      seasonFit: season,
      seasonProfile,
      leaveFit: 0,
      guideFit,
      leaveDays: null,
    };
  }

  const best = ranked[0];
  const price = evaluatePrice(snapshot, best.option.departureDate);
  let state: RecommendationState = "now";
  if (seasonProfile.kind === "unknown") {
    state = "season-unknown";
  } else if (!isRecommendedMonth(seasonProfile, best.month)) {
    state = "off-season";
  } else if (price.state === "deal") {
    state = "deal";
  } else if (price.state === "price-unknown") {
    state = "price-unknown";
  }

  return {
    destination,
    bestOption: best.option,
    score: Math.round(best.total * 100),
    state,
    priceFit: best.priceFit,
    priceProfile: price,
    seasonFit: best.seasonFit,
    seasonProfile,
    leaveFit: best.leaveFit,
    guideFit,
    leaveDays: best.duration,
  };
}

export const recommendationCopy: Record<
  RecommendationState,
  { label: string; tone: string }
> = {
  now: { label: "现在出发", tone: "positive" },
  "off-season": { label: "等好季节", tone: "neutral" },
  waiting: { label: "等价格刷新", tone: "muted" },
  deal: { label: "划算，可出发", tone: "positive" },
  "price-unknown": { label: "价格基准积累中", tone: "muted" },
  "season-unknown": { label: "季节资料待确认", tone: "muted" },
};
