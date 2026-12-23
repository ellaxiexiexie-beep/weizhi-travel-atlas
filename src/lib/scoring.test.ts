import { describe, expect, it } from "vitest";
import type { Destination, FlightSnapshot, TravelFilters } from "../types";
import { inferSeason, isRecommendedMonth } from "./season";
import { scoreDestination, seasonScore } from "./scoring";

const filters: TravelFilters = {
  windowDays: 0,
  customStart: "2027-04-01",
  customEnd: "2027-04-30",
  maxTripDays: null,
  seasonOnly: false,
};

function destination(overrides: Partial<Destination> = {}): Destination {
  return {
    id: "tokyo",
    name: "东京",
    englishName: "Tokyo",
    countryCode: "JP",
    placeCode: "TYO",
    coordinates: { lat: 35.6762, lng: 139.6503 },
    originAirports: ["HGH"],
    budgetCny: 3000,
    preferredDays: [5],
    recommendedMonths: [4],
    seasonNote: "",
    status: "wishlist",
    guide: { markdown: "", links: [], checklist: [], itinerary: [] },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

const snapshot: FlightSnapshot = {
  destinationId: "tokyo",
  tripLengthDays: 5,
  rangeStart: "2026-11-25",
  rangeEnd: "2027-02-23",
  options: [
    {
      departureDate: "2027-04-02",
      returnDate: "2027-04-07",
      priceCny: 2200,
      dailyLow: true,
    },
    {
      departureDate: "2027-04-12",
      returnDate: "2027-04-17",
      priceCny: 2900,
      dailyLow: false,
    },
  ],
  medianCny: 2700,
  fetchedAt: "2026-11-24T00:00:00.000Z",
  lastAttemptAt: "2026-11-24T00:00:00.000Z",
  source: "serpapi",
  state: "fresh",
  error: null,
  priceBaselines: [
    {
      month: 4,
      tripLengthDays: 5,
      averageCny: 2600,
      sampleCount: 3,
      lastObservedAt: "2026-11-20T00:00:00.000Z",
    },
  ],
};

describe("season scoring", () => {
  it("treats adjacent seasonal months as viable but less ideal", () => {
    const profile = inferSeason(
      destination({
        name: "某座小城",
        englishName: "Somewhere",
        recommendedMonths: [4],
      }),
    );
    expect(isRecommendedMonth(profile, 4)).toBe(true);
    expect(isRecommendedMonth(profile, 3)).toBe(false);
    expect(seasonScore(profile, 4)).toBeGreaterThan(seasonScore(profile, 3));
  });

  it("marks an in-season flight below its historical average as a deal", () => {
    const result = scoreDestination(
      destination(),
      snapshot,
      filters,
      new Date("2026-11-24T12:00:00"),
    );
    expect(result.bestOption?.priceCny).toBe(2200);
    expect(result.state).toBe("deal");
    expect(result.score).toBeGreaterThan(70);
  });

  it("keeps a known season neutral while the price baseline accumulates", () => {
    const result = scoreDestination(
      destination(),
      { ...snapshot, priceBaselines: [] },
      filters,
      new Date("2026-11-24T12:00:00"),
    );
    expect(result.state).toBe("price-unknown");
  });

  it("is explicit when season data is missing", () => {
    const result = scoreDestination(
      destination({
        name: "某座小城",
        englishName: "Somewhere",
        recommendedMonths: [],
        seasonNote: "",
      }),
      snapshot,
      filters,
      new Date("2026-11-24T12:00:00"),
    );
    expect(result.state).toBe("season-unknown");
  });

  it("marks an otherwise ideal month outside the automatic window as off-season", () => {
    const result = scoreDestination(
      destination({
        name: "泸沽湖",
        englishName: "Lugu Lake",
        recommendedMonths: [],
      }),
      snapshot,
      filters,
      new Date("2026-11-24T12:00:00"),
    );
    expect(result.state).toBe("off-season");
    expect(result.seasonProfile).toMatchObject({
      kind: "seasonal",
      bestMonths: [11, 12, 1, 2],
    });
  });

  it("treats known year-round destinations as recommended in every month", () => {
    const result = scoreDestination(
      destination({
        name: "新加坡",
        englishName: "Singapore",
        recommendedMonths: [],
      }),
      snapshot,
      filters,
      new Date("2026-11-24T12:00:00"),
    );
    expect(result.seasonProfile).toEqual({ kind: "year-round" });
    expect(result.seasonFit).toBe(1);
  });

  it("ranks an in-season well-priced destination ahead of pricey or off-season ones even before 3 samples", () => {
    const cheapInSeason = scoreDestination(
      destination({ name: "台湾", englishName: "Taiwan", coordinates: { lat: 24.15, lng: 120.95 }, recommendedMonths: [4] }),
      {
        ...snapshot,
        priceBaselines: [],
        options: [{ departureDate: "2027-04-02", returnDate: "2027-04-07", priceCny: 1650, dailyLow: true }],
      },
      filters,
      new Date("2026-11-24T12:00:00"),
    );
    const priceyInSeason = scoreDestination(
      destination({ name: "台湾", englishName: "Taiwan", coordinates: { lat: 24.15, lng: 120.95 }, recommendedMonths: [4] }),
      {
        ...snapshot,
        priceBaselines: [],
        options: [{ departureDate: "2027-04-02", returnDate: "2027-04-07", priceCny: 4200, dailyLow: false }],
      },
      filters,
      new Date("2026-11-24T12:00:00"),
    );
    const cheapOffSeason = scoreDestination(
      destination({ name: "甘肃", englishName: "Gansu", coordinates: { lat: 39.4, lng: 98.5 }, recommendedMonths: [9, 10] }),
      {
        ...snapshot,
        priceBaselines: [],
        options: [{ departureDate: "2027-04-02", returnDate: "2027-04-07", priceCny: 910, dailyLow: true }],
      },
      filters,
      new Date("2026-11-24T12:00:00"),
    );
    expect(cheapInSeason.score).toBeGreaterThan(priceyInSeason.score);
    expect(cheapInSeason.score).toBeGreaterThan(cheapOffSeason.score);
  });
});
