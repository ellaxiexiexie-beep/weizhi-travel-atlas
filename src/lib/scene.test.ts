import { describe, expect, it } from "vitest";
import type { Destination } from "../types";
import {
  openingSceneForDestinations,
  sceneForDestination,
} from "./scene";

function destination(
  name: string,
  englishName = "",
  status: Destination["status"] = "wishlist",
): Destination {
  return {
    id: name,
    name,
    englishName,
    countryCode: "",
    placeCode: "",
    coordinates: { lat: 0, lng: 0 },
    originAirports: [],
    budgetCny: null,
    preferredDays: [],
    recommendedMonths: [],
    seasonNote: "",
    status,
    guide: { markdown: "", links: [], checklist: [], itinerary: [] },
    createdAt: "",
    updatedAt: "",
  };
}

describe("atlas scene matching", () => {
  it("matches scenic subjects from destination names", () => {
    expect(sceneForDestination(destination("大理", "Dali"))).toBe("lake");
    expect(sceneForDestination(destination("京都", "Kyoto"))).toBe("mountains");
    expect(sceneForDestination(destination("里斯本", "Lisbon"))).toBe(
      "ocean",
    );
    expect(sceneForDestination(destination("雷克雅未克", "Reykjavik"))).toBe(
      "ocean",
    );
  });

  it("falls back to the world map for unknown places", () => {
    expect(sceneForDestination(destination("某座小城", "Somewhere"))).toBe(
      "world-map",
    );
    expect(sceneForDestination(null)).toBe("mountains");
    expect(sceneForDestination(destination("地中海邮轮", "Mediterranean cruise"))).toBe(
      "world-map",
    );
  });

  it("uses the next planned destination as the opening subject", () => {
    expect(
      openingSceneForDestinations([
        destination("大理", "Dali", "visited"),
        destination("清迈", "Chiang Mai", "planned"),
      ]),
    ).toBe("mountains");
    expect(openingSceneForDestinations([])).toBe("mountains");
  });
});
