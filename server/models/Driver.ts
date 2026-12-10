import mongoose, { Schema, type InferSchemaType } from "mongoose"

import type { DriverProfile } from "../../src/data/trips.ts"

const driverSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    displayName: { type: String, required: true, trim: true },
    initials: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    baseCity: { type: String, required: true, trim: true },
    vehicle: { type: String, required: true, trim: true },
    plateNumber: { type: String, required: true, trim: true, uppercase: true },
    vehicleColor: { type: String, default: "Silver", trim: true },
    defaultSeats: { type: Number, required: true, min: 0, max: 7 },
    defaultGoodsKg: { type: Number, required: true, min: 0, max: 100 },
    carryMode: {
      type: String,
      enum: ["both", "people", "goods"],
      required: true,
    },
    acceptedGoods: { type: [String], default: [] },
    payoutMethod: {
      type: String,
      enum: ["mtn-momo", "airtel-money"],
      required: true,
    },
    idUploaded: { type: Boolean, default: false },
    licenseUploaded: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
    rating: { type: Number, default: 5.0, min: 1, max: 5 },
  },
  { timestamps: true }
)

export type DriverDocument = InferSchemaType<typeof driverSchema> & {
  _id: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

export interface DriverDTO extends DriverProfile {
  id: string
}

export function toDriverDTO(doc: DriverDocument): DriverDTO {
  return {
    id: doc._id.toString(),
    fullName: doc.fullName,
    displayName: doc.displayName,
    initials: doc.initials,
    phone: doc.phone,
    baseCity: doc.baseCity,
    vehicle: doc.vehicle,
    plateNumber: doc.plateNumber,
    vehicleColor: doc.vehicleColor,
    defaultSeats: doc.defaultSeats,
    defaultGoodsKg: doc.defaultGoodsKg,
    carryMode: doc.carryMode,
    acceptedGoods: doc.acceptedGoods,
    payoutMethod: doc.payoutMethod,
    idUploaded: doc.idUploaded,
    licenseUploaded: doc.licenseUploaded,
    verified: doc.verified,
    rating: doc.rating,
  }
}

export const DriverModel =
  (mongoose.models.Driver as mongoose.Model<DriverDocument> | undefined) ??
  mongoose.model<DriverDocument>("Driver", driverSchema)
