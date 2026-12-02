import { describe, expect, it } from "vitest"

import {
  computeArrivalTime,
  estimateCorridorMinutes,
  formatDriverName,
  formatDuration,
  formatRwf,
} from "../../src/data/trips.ts"

describe("Rwanda trip corridor helpers", () => {
  it("calculates arrival time accurately when departure minutes are :00", () => {
    const result = computeArrivalTime("10:00", 135)
    expect(result).toEqual({
      arrivalTime: "12:15",
      departureMinutes: 600,
    })
  })

  it("estimates Kigali <-> Musanze corridor symmetrically", () => {
    expect(estimateCorridorMinutes("Kigali", "Musanze")).toBe(135)
    expect(estimateCorridorMinutes("Musanze", "Kigali")).toBe(135)
    expect(formatDuration(135)).toBe("2h 15m")
  })

  it("formats driver display name, initials, and RWF currency", () => {
    expect(formatDriverName("Jean-Paul Habimana")).toEqual({
      displayName: "Jean-Paul H.",
      initials: "JH",
    })
    expect(formatRwf(3500)).toBe("3,500 RWF")
  })
})
