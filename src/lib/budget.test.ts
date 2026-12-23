import { describe, expect, it } from "vitest";
import type { FlightSnapshot } from "../types";
import { evaluatePrice } from "./budget";

function snapshot(
  priceBaselines: FlightSnapshot["priceBaselines"],
): FlightSnapshot {
  return {
    destinationId: "lugu",
    tripLengthDays: 5,
    rangeStart: "2026-11-25",
    rangeEnd: "2027-02-23",
    options: [
      {
        departureDate: "2026-12-04",
        returnDate: "2026-12-09",
        priceCny: 1800,
        dailyLow: true,
      },
      {
        departureDate: "2026-12-12",
        returnDate: "2026-12-19",
        priceCny: 2400,
        dailyLow: false,
      },
    ],
    medianCny: 2100,
    fetchedAt: "2026-11-24T00:00:00.000Z",
    lastAttemptAt: "2026-11-24T00:00:00.000Z",
    source: "serpapi",
    state: "fresh",
    error: null,
    priceBaselines,
  };
}

const baseline = {
  month: 12,
  tripLengthDays: 5,
  averageCny: 2400,
  sampleCount: 4,
  lastObservedAt: "2026-11-20T00:00:00.000Z",
};

describe("automatic price evaluation", () => {
  it("marks a same-period price below the historical average as a deal", () => {
    const result = evaluatePrice(snapshot([baseline]), "2026-12-04");
    expect(result.state).toBe("deal");
    expect(result.savingCny).toBe(600);
    expect(result.savingPercent).toBe(25);
  });

  it("does not call a price at or above the average a deal", () => {
    const result = evaluatePrice(
      snapshot([{ ...baseline, averageCny: 1500 }]),
      "2026-12-04",
    );
    expect(result.state).toBe("regular");
    expect(result.savingCny).toBeNull();
  });

  it("keeps insufficient history in a neutral accumulating state", () => {
    const result = evaluatePrice(
      snapshot([{ ...baseline, sampleCount: 2 }]),
      "2026-12-04",
    );
    expect(result.state).toBe("price-unknown");
    expect(result.sampleCount).toBe(2);
  });

  it("matches both departure month and trip length", () => {
    const result = evaluatePrice(snapshot([baseline]), "2027-01-08");
    expect(result.state).toBe("price-unknown");
    expect(result.currentPriceCny).toBeNull();
  });
});
