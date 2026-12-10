import mongoose, { Schema, type InferSchemaType } from "mongoose"

const bookingSchema = new Schema(
  {
    tripId: {
      type: Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
      index: true,
    },
    intent: {
      type: String,
      enum: ["seat", "goods"],
      required: true,
    },
    seatCount: { type: Number, min: 1, max: 14 },
    parcelKg: { type: Number, min: 1, max: 500 },
    parcelCategory: { type: String, trim: true },
    totalPriceRwf: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "RWF" },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
)

export type BookingDocument = InferSchemaType<typeof bookingSchema> & {
  _id: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

export interface BookingDTO {
  id: string
  tripId: string
  intent: "seat" | "goods"
  seatCount?: number
  parcelKg?: number
  parcelCategory?: string
  totalPriceRwf: number
  currency: string
  status: "pending" | "confirmed" | "cancelled"
  createdAt: string
}

export function toBookingDTO(doc: BookingDocument): BookingDTO {
  return {
    id: doc._id.toString(),
    tripId: doc.tripId.toString(),
    intent: doc.intent,
    seatCount: doc.seatCount ?? undefined,
    parcelKg: doc.parcelKg ?? undefined,
    parcelCategory: doc.parcelCategory ?? undefined,
    totalPriceRwf: doc.totalPriceRwf,
    currency: doc.currency,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
  }
}

export const BookingModel =
  (mongoose.models.Booking as mongoose.Model<BookingDocument> | undefined) ??
  mongoose.model<BookingDocument>("Booking", bookingSchema)
