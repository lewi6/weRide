import "dotenv/config"

import { createApp } from "./app.ts"
import { connectToDatabase, disconnectFromDatabase } from "./db/connect.ts"
import { seedTripsIfEmpty } from "./db/seed.ts"

const port = Number.parseInt(process.env.PORT ?? "4000", 10)

async function start() {
  let memoryServer: { stop: () => Promise<boolean> } | null = null

  if (
    process.env.USE_IN_MEMORY_DB === "true" &&
    process.env.NODE_ENV !== "production"
  ) {
    const { MongoMemoryServer } = await import("mongodb-memory-server")
    const instance = await MongoMemoryServer.create()
    memoryServer = instance
    console.log(
      `[YouRide API] Started dev in-memory MongoDB at ${instance.getUri()}`
    )
    await connectToDatabase(instance.getUri())
  } else {
    await connectToDatabase()
  }

  const seeded = await seedTripsIfEmpty()
  if (seeded > 0) {
    console.log(
      `[YouRide API] Seeded ${seeded} Rwanda intercity trips into MongoDB.`
    )
  }

  const app = createApp()
  const server = app.listen(port, () => {
    console.log(`[YouRide API] Listening on http://localhost:${port}`)
  })

  const shutdown = async () => {
    console.log("\n[YouRide API] Shutting down...")
    server.close(async () => {
      await disconnectFromDatabase()
      if (memoryServer) {
        await memoryServer.stop()
      }
      process.exit(0)
    })
  }

  process.on("SIGINT", shutdown)
  process.on("SIGTERM", shutdown)
}

start().catch((err) => {
  console.error("[YouRide API] Failed to start:", err)
  process.exit(1)
})
