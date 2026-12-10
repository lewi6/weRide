import express from "express"

import { createApp } from "../server/app.ts"
import { connectToDatabase } from "../server/db/connect.ts"
import { seedTripsIfEmpty } from "../server/db/seed.ts"

const apiApp = express()
const coreApp = createApp()

let initPromise: Promise<void> | null = null

async function ensureInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await connectToDatabase()
      await seedTripsIfEmpty()
    })().catch((err) => {
      initPromise = null
      throw err
    })
  }
  await initPromise
}

apiApp.use(async (_req, res, next) => {
  try {
    await ensureInitialized()
    next()
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Database initialization failed"
    res.status(503).json({ error: message })
  }
})

apiApp.use(coreApp)

export default apiApp
