import { describe, expect, it } from "vitest";
import type { Destination } from "../types";
import {
  inferSeason,
  isRecommendedMonth,
  seasonMonthLabel,
} from "./season";

function destination(overrides: Partial<Destination> = {}): Destination {
  return {
    id: "place",
    name: "某座小城",
    englishName: "Somewhere",
    countryCode: "",
    placeCode: "SOM",
    coordinates: { lat: 0, lng: 0 },
    originAirports: ["HGH"],
    budgetCny: null,
    preferredDays: [5],
    recommendedMonths: [],
    seasonNote: "",
    status: "wishlist",
    guide: { markdown: "", links: [], checklist: [], itinerary: [] },
    createdAt: "",
    updatedAt: "",
    ...overrides,
  };
}

describe("automatic season inference", () => {
  it("marks known four-season destinations as year-round", () => {
    const profile = inferSeason(destination({ name: "新加坡" }));
    expect(profile).toEqual({ kind: "year-round" });
    expect(isRecommendedMonth(profile, 8)).toBe(true);
    expect(seasonMonthLabel(profile)).toBe("全年皆宜");
  });

  it("uses Lugu Lake's fog season across the new year", () => {
    const profile = inferSeason(
      destination({ name: "泸沽湖", englishName: "Lugu Lake" }),
    );
    expect(profile.kind).toBe("seasonal");
    expect(seasonMonthLabel(profile)).toBe("11—2 月");
    expect(isRecommendedMonth(profile, 1)).toBe(true);
    expect(isRecommendedMonth(profile, 6)).toBe(false);
  });

  it("keeps unknown destinations explicit instead of defaulting to year-round", () => {
    expect(inferSeason(destination()).kind).toBe("unknown");
  });

  it("supports legacy seasonal records without making them year-round", () => {
    const profile = inferSeason(
      destination({ recommendedMonths: [3, 4], seasonNote: "春天最好" }),
    );
    expect(profile).toEqual({
      kind: "seasonal",
      bestMonths: [3, 4],
      experience: "春天最好",
    });
  });
});
