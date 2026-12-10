import fs from "node:fs"
import path from "node:path"
import cors from "cors"
import express, { type NextFunction, type Request, type Response } from "express"

import { bookingsRouter } from "./routes/bookings.ts"
import { driversRouter } from "./routes/drivers.ts"
import { healthRouter } from "./routes/health.ts"
import { tripsRouter } from "./routes/trips.ts"

export function createApp() {
  const app = express()

  const allowedOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173"
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || origin === allowedOrigin) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
      credentials: true,
    })
  )
  app.use(express.json({ limit: "1mb" }))

  app.use("/api/health", healthRouter)
  app.use("/api/drivers", driversRouter)
  app.use("/api/trips", tripsRouter)
  app.use("/api/bookings", bookingsRouter)

  // Return clean JSON 404 for unknown API routes
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found" })
  })

  // Serve built Vite SPA in production when dist/ exists
  const distDir = path.resolve(import.meta.dirname, "../dist")
  if (process.env.NODE_ENV === "production" && fs.existsSync(distDir)) {
    app.use(express.static(distDir))
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"))
    })
  }

  // Global error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message =
      err instanceof Error ? err.message : "Internal server error"
    const status =
      typeof err === "object" &&
      err !== null &&
      "status" in err &&
      typeof (err as { status: unknown }).status === "number"
        ? (err as { status: number }).status
        : 500
    res.status(status).json({ error: message })
  })

  return app
}
