import request from "supertest"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createApp } from "../../server/app.ts"
import { startTestDatabase, stopTestDatabase } from "../helpers/mongo.ts"

const app = createApp()

describe("GET /api/health & 404 handling", () => {
  beforeAll(async () => {
    await startTestDatabase()
  })

  afterAll(async () => {
    await stopTestDatabase()
  })

  it("reports ok status when MongoDB is connected", async () => {
    const res = await request(app).get("/api/health")
    expect(res.status).toBe(200)
    expect(res.body.status).toBe("ok")
    expect(res.body.database).toBe("connected")
    expect(typeof res.body.timestamp).toBe("string")
  })

  it("returns JSON 404 for unknown API paths", async () => {
    const res = await request(app).get("/api/nonexistent-endpoint")
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: "API route not found" })
  })
})
