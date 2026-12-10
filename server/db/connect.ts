import mongoose from "mongoose"

const READY_STATE_LABELS: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
}

let pendingConnection: Promise<typeof mongoose> | null = null

export function getDatabaseState(): string {
  return READY_STATE_LABELS[mongoose.connection.readyState] ?? "unknown"
}

export async function connectToDatabase(uri?: string): Promise<typeof mongoose> {
  const connectionUri = uri ?? process.env.MONGODB_URI
  if (!connectionUri) {
    throw new Error(
      "MONGODB_URI environment variable is not set. Copy .env.example to .env and configure MONGODB_URI."
    )
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose
  }

  if (!pendingConnection) {
    pendingConnection = mongoose
      .connect(connectionUri, {
        serverSelectionTimeoutMS: 5000,
      })
      .finally(() => {
        pendingConnection = null
      })
  }

  return pendingConnection
}

export async function disconnectFromDatabase(): Promise<void> {
  pendingConnection = null
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
}
