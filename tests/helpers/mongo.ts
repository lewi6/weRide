import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"

import {
  connectToDatabase,
  disconnectFromDatabase,
} from "../../server/db/connect.ts"

let mongoServer: MongoMemoryServer | null = null

export async function startTestDatabase(): Promise<void> {
  mongoServer = await MongoMemoryServer.create()
  await connectToDatabase(mongoServer.getUri())
}

export async function clearTestDatabase(): Promise<void> {
  const collections = mongoose.connection.collections
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({})
  }
}

export async function stopTestDatabase(): Promise<void> {
  await disconnectFromDatabase()
  if (mongoServer) {
    await mongoServer.stop()
    mongoServer = null
  }
}
