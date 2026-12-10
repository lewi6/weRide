import { RWANDA_TRIPS } from "../../src/data/trips.ts"
import { TripModel } from "../models/Trip.ts"

export async function seedTripsIfEmpty(): Promise<number> {
  const existingCount = await TripModel.countDocuments()
  if (existingCount > 0) {
    return 0
  }

  const docs = RWANDA_TRIPS.map(({ id: _ignoredId, ...trip }) => trip)
  const inserted = await TripModel.insertMany(docs)
  return inserted.length
}
