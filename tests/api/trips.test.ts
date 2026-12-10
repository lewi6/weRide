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

describe("Trips API (/api/trips)", () => {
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

  it("seeds 9 Rwanda trips idempotently and lists them", async () => {
    const secondSeedCount = await seedTripsIfEmpty()
    expect(secondSeedCount).toBe(0)

    const res = await request(app).get("/api/trips")
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(9)
    expect(res.body.trips).toHaveLength(9)
  })

  it("filters trips by corridor, mode, verifiedOnly, goods, and sorts properly", async () => {
    const kglMsz = await request(app).get(
      "/api/trips?from=Kigali&to=Musanze&mode=both&sort=earliest"
    )
    expect(kglMsz.status).toBe(200)
    expect(kglMsz.body.total).toBe(5)
    expect(kglMsz.body.trips[0].departureTime).toBe("08:30")

    const goodsOnly = await request(app).get(
      "/api/trips?from=Kigali&to=Musanze&mode=goods&sort=parcel-price"
    )
    expect(goodsOnly.status).toBe(200)
    expect(goodsOnly.body.total).toBe(4)
    expect(goodsOnly.body.trips[0].goods.pricePerKg).toBe(400)

    const verifiedOnly = await request(app).get(
      "/api/trips?from=Kigali&to=Musanze&verifiedOnly=true"
    )
    expect(verifiedOnly.status).toBe(200)
    expect(verifiedOnly.body.total).toBe(4)

    const electronics = await request(app).get(
      "/api/trips?from=Kigali&to=Musanze&goods=Electronics"
    )
    expect(electronics.status).toBe(200)
    expect(electronics.body.total).toBe(2)
  })

  it("publishes a new trip and calculates :00 arrival time and chronological order", async () => {
    const postRes = await request(app)
      .post("/api/trips")
      .send({
        originCity: "Kigali",
        origin: "Kigali (Nyabugogo)",
        destinationCity: "Musanze",
        destination: "Musanze (Centre)",
        day: "today",
        departureTime: "10:00",
        routeNote: "Direct intercity",
        driver: {
          name: "Jean-Paul H.",
          initials: "JH",
          rating: 5.0,
          verified: true,
          vehicle: "Toyota RAV4",
        },
        people: {
          seatsAvailable: 3,
          pricePerSeat: 4000,
          currency: "RWF",
        },
        goods: {
          capacityKg: 25,
          pricePerKg: 500,
          currency: "RWF",
          acceptedGoods: ["Documents", "Small Parcels"],
        },
      })

    expect(postRes.status).toBe(201)
    expect(postRes.body.trip.arrivalTime).toBe("12:15")
    expect(postRes.body.trip.departureMinutes).toBe(600)

    const listRes = await request(app).get(
      "/api/trips?from=Kigali&to=Musanze&day=today&sort=earliest"
    )
    const times = listRes.body.trips.map(
      (t: { departureTime: string }) => t.departureTime
    )
    expect(times).toEqual(["08:30", "10:00", "10:15", "13:00", "15:30"])
  })

  it("rejects same-city routes and trips with neither seats nor goods", async () => {
    const sameCity = await request(app)
      .post("/api/trips")
      .send({
        originCity: "Kigali",
        origin: "Kigali (Nyabugogo)",
        destinationCity: "Kigali",
        destination: "Kigali (Remera)",
        day: "today",
        departureTime: "09:00",
        driver: {
          name: "Eric M.",
          initials: "EM",
          rating: 4.9,
          verified: true,
          vehicle: "Toyota Corolla",
        },
        people: { seatsAvailable: 2, pricePerSeat: 2000, currency: "RWF" },
        goods: null,
      })
    expect(sameCity.status).toBe(400)

    const emptyCapacity = await request(app)
      .post("/api/trips")
      .send({
        originCity: "Kigali",
        origin: "Kigali (Nyabugogo)",
        destinationCity: "Huye",
        destination: "Huye (Campus)",
        day: "today",
        departureTime: "09:00",
        driver: {
          name: "Eric M.",
          initials: "EM",
          rating: 4.9,
          verified: true,
          vehicle: "Toyota Corolla",
        },
        people: null,
        goods: null,
      })
    expect(emptyCapacity.status).toBe(400)
  })
})
