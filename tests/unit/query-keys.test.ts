import { describe, expect, it } from "vitest"

import { bookingKeys, driverKeys, tripKeys } from "../../src/lib/query-keys.ts"

describe("TanStack Query key factories", () => {
  it("builds deterministic hierarchical keys for trips, drivers, and bookings", () => {
    expect(tripKeys.all).toEqual(["trips"])
    expect(tripKeys.list({ from: "Kigali", to: "Musanze", mode: "both" })).toEqual([
      "trips",
      "list",
      { from: "Kigali", to: "Musanze", mode: "both" },
    ])
    expect(tripKeys.detail("trip-123")).toEqual(["trips", "detail", "trip-123"])
    expect(driverKeys.detail("drv-456")).toEqual(["drivers", "detail", "drv-456"])
    expect(bookingKeys.byTrip("trip-123")).toEqual([
      "bookings",
      "trip",
      "trip-123",
    ])
  })
})
