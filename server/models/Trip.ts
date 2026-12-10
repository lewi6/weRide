import mongoose, { Schema, type InferSchemaType } from "mongoose"

import type { TripData } from "../../src/data/trips.ts"

const tripDriverSchema = new Schema(
  {
    driverId: { type: Schema.Types.ObjectId, ref: "Driver", required: false },
    name: { type: String, required: true, trim: true },
    initials: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    verified: { type: Boolean, required: true, default: false },
    vehicle: { type: String, required: true, trim: true },
  },
  { _id: false }
)

const tripPeopleSchema = new Schema(
  {
    seatsAvailable: { type: Number, required: true, min: 0, max: 14 },
    pricePerSeat: { type: Number, required: true, min: 500 },
    currency: { type: String, required: true, default: "RWF" },
  },
  { _id: false }
)

const tripGoodsSchema = new Schema(
  {
    capacityKg: { type: Number, required: true, min: 0, max: 500 },
    pricePerKg: { type: Number, required: true, min: 100 },
    currency: { type: String, required: true, default: "RWF" },
    acceptedGoods: { type: [String], required: true, default: [] },
  },
  { _id: false }
)

const tripSchema = new Schema(
  {
    originCity: { type: String, required: true, trim: true, index: true },
    origin: { type: String, required: true, trim: true },
    destinationCity: { type: String, required: true, trim: true, index: true },
    destination: { type: String, required: true, trim: true },
    day: { type: String, enum: ["today", "tomorrow"], required: true, index: true },
    dayLabel: { type: String, required: true, trim: true },
    departureTime: { type: String, required: true, trim: true },
    arrivalTime: { type: String, required: true, trim: true },
    departureMinutes: { type: Number, required: true, min: 0, max: 1439 },
    duration: { type: String, required: true, trim: true },
    routeNote: { type: String, default: "Direct intercity", trim: true },
    driver: { type: tripDriverSchema, required: true },
    people: { type: tripPeopleSchema, default: null },
    goods: { type: tripGoodsSchema, default: null },
  },
  { timestamps: true }
)

tripSchema.index({
  originCity: 1,
  destinationCity: 1,
  day: 1,
  departureMinutes: 1,
})

export type TripDocument = InferSchemaType<typeof tripSchema> & {
  _id: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

export function toTripDTO(doc: TripDocument): TripData {
  return {
    id: doc._id.toString(),
    originCity: doc.originCity,
    origin: doc.origin,
    destinationCity: doc.destinationCity,
    destination: doc.destination,
    day: doc.day,
    dayLabel: doc.dayLabel,
    departureTime: doc.departureTime,
    arrivalTime: doc.arrivalTime,
    departureMinutes: doc.departureMinutes,
    duration: doc.duration,
    routeNote: doc.routeNote ?? undefined,
    driver: {
      name: doc.driver.name,
      initials: doc.driver.initials,
      rating: doc.driver.rating,
      verified: doc.driver.verified,
      vehicle: doc.driver.vehicle,
    },
    people: doc.people
      ? {
          seatsAvailable: doc.people.seatsAvailable,
          pricePerSeat: doc.people.pricePerSeat,
          currency: doc.people.currency,
        }
      : null,
    goods: doc.goods
      ? {
          capacityKg: doc.goods.capacityKg,
          pricePerKg: doc.goods.pricePerKg,
          currency: doc.goods.currency,
          acceptedGoods: [...doc.goods.acceptedGoods],
        }
      : null,
  }
}

export const TripModel =
  (mongoose.models.Trip as mongoose.Model<TripDocument> | undefined) ??
  mongoose.model<TripDocument>("Trip", tripSchema)
