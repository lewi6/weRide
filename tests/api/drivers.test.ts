import request from "supertest"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { createApp } from "../../server/app.ts"
import {
  clearTestDatabase,
  startTestDatabase,
  stopTestDatabase,
} from "../helpers/mongo.ts"

const app = createApp()

const VALID_DRIVER_PAYLOAD = {
  fullName: "Jean-Paul Habimana",
  phone: "078 000 0000",
  baseCity: "Kigali",
  vehicle: "Toyota RAV4",
  plateNumber: "rad 412 c",
  vehicleColor: "Silver",
  carryMode: "both",
  defaultSeats: 3,
  defaultGoodsKg: 25,
  acceptedGoods: ["Documents", "Small Parcels", "Groceries"],
  payoutMethod: "mtn-momo",
  idUploaded: true,
  licenseUploaded: true,
}

describe("Drivers API (/api/drivers)", () => {
  beforeAll(async () => {
    await startTestDatabase()
  })

  beforeEach(async () => {
    await clearTestDatabase()
  })

  afterAll(async () => {
    await stopTestDatabase()
  })

  it("creates a verified driver account and persists formatted metadata", async () => {
    const res = await request(app).post("/api/drivers").send(VALID_DRIVER_PAYLOAD)
    expect(res.status).toBe(201)
    expect(res.body.driver).toMatchObject({
      fullName: "Jean-Paul Habimana",
      displayName: "Jean-Paul H.",
      initials: "JH",
      plateNumber: "RAD 412 C",
      verified: true,
      rating: 5,
    })
    expect(res.body.driver.id).toBeTruthy()

    const fetchRes = await request(app).get(
      `/api/drivers/${res.body.driver.id}`
    )
    expect(fetchRes.status).toBe(200)
    expect(fetchRes.body.driver.fullName).toBe("Jean-Paul Habimana")
  })

  it("marks driver unverified when only one document is uploaded and unlocks on PATCH", async () => {
    const createRes = await request(app)
      .post("/api/drivers")
      .send({
        ...VALID_DRIVER_PAYLOAD,
        idUploaded: true,
        licenseUploaded: false,
      })
    expect(createRes.status).toBe(201)
    expect(createRes.body.driver.verified).toBe(false)

    const patchRes = await request(app)
      .patch(`/api/drivers/${createRes.body.driver.id}`)
      .send({
        fullName: "Aline Uwimana",
        licenseUploaded: true,
      })

    expect(patchRes.status).toBe(200)
    expect(patchRes.body.driver).toMatchObject({
      fullName: "Aline Uwimana",
      displayName: "Aline U.",
      initials: "AU",
      verified: true,
    })
  })

  it("rejects invalid payloads and inconsistent capacity combinations with 400", async () => {
    const shortName = await request(app)
      .post("/api/drivers")
      .send({ ...VALID_DRIVER_PAYLOAD, fullName: "A" })
    expect(shortName.status).toBe(400)

    const zeroSeats = await request(app)
      .post("/api/drivers")
      .send({ ...VALID_DRIVER_PAYLOAD, carryMode: "people", defaultSeats: 0 })
    expect(zeroSeats.status).toBe(400)
    expect(zeroSeats.body.error).toContain("at least 1 seat")
  })

  it("returns 404 for unknown or malformed driver IDs", async () => {
    const malformed = await request(app).get("/api/drivers/not-an-object-id")
    expect(malformed.status).toBe(404)

    const missing = await request(app).get(
      "/api/drivers/656f1234567890abcdef1234"
    )
    expect(missing.status).toBe(404)
  })
})
