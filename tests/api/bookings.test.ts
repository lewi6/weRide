import request from "supertest"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { createApp } from "../../server/app.ts"
import { seedTripsIfEmpty } from "../../server/db/seed.ts"
import {
  clearTestDatabase,
  startTestDatabase,
  stopTestDatabase,
} from "../helpers/mongo.ts"

const app = createApp()

describe("Bookings API (/api/bookings)", () => {
  beforeAll(async () => {
    await startTestDatabase()
  })

  beforeEach(async () => {
    await clearTestDatabase()
    await seedTripsIfEmpty()
  })

  afterAll(async () => {
    await stopTestDatabase()
  })

  it("books seats, computes authoritative RWF total, and decrements remaining seats", async () => {
    const listRes = await request(app).get(
      "/api/trips?from=Kigali&to=Musanze&day=today&sort=earliest"
    )
    const ericTrip = listRes.body.trips[0]
    expect(ericTrip.people.seatsAvailable).toBe(3)

    const bookRes = await request(app).post("/api/bookings").send({
      tripId: ericTrip.id,
      intent: "seat",
      seatCount: 2,
    })

    expect(bookRes.status).toBe(201)
    expect(bookRes.body.booking).toMatchObject({
      tripId: ericTrip.id,
      intent: "seat",
      seatCount: 2,
      totalPriceRwf: 7000,
      status: "pending",
    })
    expect(bookRes.body.trip.people.seatsAvailable).toBe(1)

    // Attempting to book 2 more seats should fail with 409 Conflict
    const overbook = await request(app).post("/api/bookings").send({
      tripId: ericTrip.id,
      intent: "seat",
      seatCount: 2,
    })
    expect(overbook.status).toBe(409)
    expect(overbook.body.error).toContain("Only 1 seats remain")
  })

  it("books parcel delivery, validates accepted categories, and decrements capacityKg", async () => {
    const listRes = await request(app).get(
      "/api/trips?from=Kigali&to=Musanze&day=today&sort=earliest"
    )
    const ericTrip = listRes.body.trips[0]

    // Unaccepted category returns 400
    const badCategory = await request(app).post("/api/bookings").send({
      tripId: ericTrip.id,
      intent: "goods",
      parcelKg: 5,
      parcelCategory: "Electronics",
    })
    expect(badCategory.status).toBe(400)

    // Valid parcel booking
    const parcelRes = await request(app).post("/api/bookings").send({
      tripId: ericTrip.id,
      intent: "goods",
      parcelKg: 6,
      parcelCategory: "Groceries",
    })
    expect(parcelRes.status).toBe(201)
    expect(parcelRes.body.booking.totalPriceRwf).toBe(3000)
    expect(parcelRes.body.trip.goods.capacityKg).toBe(19)

    // Listing bookings by tripId
    const bookingsRes = await request(app).get(
      `/api/bookings?tripId=${ericTrip.id}`
    )
    expect(bookingsRes.status).toBe(200)
    expect(bookingsRes.body.total).toBe(1)
  })

  it("rejects mismatched track bookings (seat on cargo-only, parcel on seats-only) and unknown trips", async () => {
    const listRes = await request(app).get("/api/trips?from=Kigali&to=Musanze")
    const cargoOnlyTrip = listRes.body.trips.find(
      (t: { people: unknown; goods: unknown }) =>
        t.people === null && t.goods !== null
    )
    const seatsOnlyTrip = listRes.body.trips.find(
      (t: { people: unknown; goods: unknown }) =>
        t.people !== null && t.goods === null
    )

    const seatOnCargo = await request(app).post("/api/bookings").send({
      tripId: cargoOnlyTrip.id,
      intent: "seat",
      seatCount: 1,
    })
    expect(seatOnCargo.status).toBe(400)

    const parcelOnSeats = await request(app).post("/api/bookings").send({
      tripId: seatsOnlyTrip.id,
      intent: "goods",
      parcelKg: 2,
      parcelCategory: "Documents",
    })
    expect(parcelOnSeats.status).toBe(400)

    const missingTrip = await request(app).post("/api/bookings").send({
      tripId: "656f1234567890abcdef1234",
      intent: "seat",
      seatCount: 1,
    })
    expect(missingTrip.status).toBe(404)
  })
})
