import { describe, expect, it } from "vitest";
import type { Destination } from "../types";
import {
  isFlightMonitored,
  secondaryEnglishName,
} from "./destination";
import {
  resolveAllConnectionPairs,
  resolveConnectionsFor,
} from "./connections";
// @ts-expect-error ESM server helper module
import { findNearestAirport, searchCuratedPlaces } from "../../server/places.mjs";

function makeDestination(overrides: Partial<Destination>): Destination {
  return {
    id: "dest-1",
    name: "丽江",
    englishName: "Lijiang",
    countryCode: "CN",
    placeCode: "LJG",
    coordinates: { lat: 26.855, lng: 100.2278 },
    originAirports: ["HGH"],
    budgetCny: null,
    preferredDays: [4],
    recommendedMonths: [],
    seasonNote: "",
    status: "wishlist",
    revisit: false,
    connections: [],
    guide: { markdown: "", links: [], checklist: [], itinerary: [] },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("destination monitoring & Chinese-primary naming", () => {
  it("keeps wishlist, planned, and visited+revisit in flight monitoring, while excluding visited+!revisit", () => {
    expect(isFlightMonitored({ status: "wishlist", revisit: false })).toBe(true);
    expect(isFlightMonitored({ status: "planned", revisit: false })).toBe(true);
    expect(isFlightMonitored({ status: "visited", revisit: true })).toBe(true);
    expect(isFlightMonitored({ status: "visited", revisit: false })).toBe(false);
    expect(isFlightMonitored({ status: "visited" })).toBe(false);
  });

  it("shows English as auxiliary only when distinct from primary Chinese name", () => {
    expect(
      secondaryEnglishName({ name: "丽江", englishName: "Lijiang" }),
    ).toBe("Lijiang");
    expect(
      secondaryEnglishName({ name: "Lijiang", englishName: "Lijiang" }),
    ).toBe("");
    expect(secondaryEnglishName({ name: "泸沽湖", englishName: "" })).toBe("");
  });
});

describe("multi-city combinable routes & transit annotations", () => {
  const lijiang = makeDestination({
    id: "lj",
    name: "丽江",
    englishName: "Lijiang",
    placeCode: "LJG",
    coordinates: { lat: 26.855, lng: 100.2278 },
  });
  const luguhu = makeDestination({
    id: "lgh",
    name: "泸沽湖",
    englishName: "Lugu Lake",
    placeCode: "NLH",
    coordinates: { lat: 27.7167, lng: 100.7833 },
  });
  const iceland = makeDestination({
    id: "is",
    name: "冰岛",
    englishName: "Iceland",
    countryCode: "IS",
    placeCode: "KEF",
    coordinates: { lat: 64.1466, lng: -21.9426 },
  });

  it("automatically pairs Lijiang and Lugu Lake with bus transit advice", () => {
    const connections = resolveConnectionsFor(lijiang, [lijiang, luguhu, iceland]);
    expect(connections).toHaveLength(1);
    expect(connections[0].target.name).toBe("泸沽湖");
    expect(connections[0].mode).toContain("大巴");
    expect(connections[0].duration).toContain("4 小时");
  });

  it("respects custom user transit overrides and deduplicates map link pairs", () => {
    const customLijiang = makeDestination({
      ...lijiang,
      connections: [
        {
          targetId: "lgh",
          mode: "商务车拼车",
          duration: "约 3.5 小时",
          note: "古城北门接送",
        },
      ],
    });
    const pairs = resolveAllConnectionPairs([customLijiang, luguhu, iceland]);
    expect(pairs).toHaveLength(1);
    expect(pairs[0].mode).toBe("商务车拼车");
    expect(pairs[0].isCustom).toBe(true);
  });
});

describe("Chinese place search & nearest airport resolution", () => {
  it("resolves Kyoto in Chinese to Kansai International Airport (KIX)", () => {
    const results = searchCuratedPlaces("京都");
    expect(results[0]).toMatchObject({
      name: "京都",
      englishName: "Kyoto",
      code: "KIX",
      airportName: "大阪关西国际机场",
    });
  });

  it("resolves Daocheng Yading and Lugu Lake in Chinese with nearest airports", () => {
    expect(searchCuratedPlaces("稻城亚丁")[0]?.code).toBe("DCY");
    expect(searchCuratedPlaces("泸沽湖")[0]?.code).toBe("NLH");
  });

  it("finds geographically nearest commercial airport for arbitrary coordinates", () => {
    // Hallstatt, Austria -> Salzburg Airport (SZG)
    const nearest = findNearestAirport(47.5622, 13.6493);
    expect(nearest?.code).toBe("SZG");
    expect(nearest?.zhName).toContain("萨尔茨堡");
  });
});
