import { Router } from "express"
import mongoose from "mongoose"
import { z } from "zod"

import { BookingModel, toBookingDTO } from "../models/Booking.ts"
import { TripModel, toTripDTO } from "../models/Trip.ts"

export const bookingsRouter = Router()

const seatBookingSchema = z.object({
  tripId: z.string().min(1, "tripId is required"),
  intent: z.literal("seat"),
  seatCount: z.number().int().min(1, "Must request at least 1 seat").max(14),
})

const goodsBookingSchema = z.object({
  tripId: z.string().min(1, "tripId is required"),
  intent: z.literal("goods"),
  parcelKg: z.number().int().min(1, "Parcel weight must be at least 1 kg").max(500),
  parcelCategory: z.string().trim().min(1, "Select a parcel category"),
})

const createBookingSchema = z.discriminatedUnion("intent", [
  seatBookingSchema,
  goodsBookingSchema,
])

bookingsRouter.get("/", async (req, res, next) => {
  try {
    const tripId =
      typeof req.query.tripId === "string" ? req.query.tripId : undefined

    const filter: Record<string, unknown> = {}
    if (tripId) {
      if (!mongoose.isValidObjectId(tripId)) {
        res.status(400).json({ error: "Invalid tripId filter" })
        return
      }
      filter.tripId = new mongoose.Types.ObjectId(tripId)
    }

    const docs = await BookingModel.find(filter).sort({ createdAt: -1 })
    res.json({ bookings: docs.map(toBookingDTO), total: docs.length })
  } catch (err) {
    next(err)
  }
})

bookingsRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createBookingSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid booking request",
        details: parsed.error.flatten().fieldErrors,
      })
      return
    }

    const input = parsed.data
    if (!mongoose.isValidObjectId(input.tripId)) {
      res.status(404).json({ error: "Trip not found" })
      return
    }

    const existingTrip = await TripModel.findById(input.tripId)
    if (!existingTrip) {
      res.status(404).json({ error: "Trip not found" })
      return
    }

    if (input.intent === "seat") {
      if (!existingTrip.people) {
        res.status(400).json({
          error: "This trip only accepts parcels and does not offer seats",
        })
        return
      }

      const updatedTrip = await TripModel.findOneAndUpdate(
        {
          _id: existingTrip._id,
          "people.seatsAvailable": { $gte: input.seatCount },
        },
        {
          $inc: { "people.seatsAvailable": -input.seatCount },
        },
        { returnDocument: "after" }
      )

      if (!updatedTrip) {
        res.status(409).json({
          error: `Only ${existingTrip.people.seatsAvailable} seats remain on this trip`,
        })
        return
      }

      const totalPriceRwf = input.seatCount * existingTrip.people.pricePerSeat
      const booking = await BookingModel.create({
        tripId: existingTrip._id,
        intent: "seat",
        seatCount: input.seatCount,
        totalPriceRwf,
        currency: existingTrip.people.currency,
        status: "pending",
      })

      res.status(201).json({
        booking: toBookingDTO(booking),
        trip: toTripDTO(updatedTrip),
      })
      return
    }

    // Parcel / Goods booking
    if (!existingTrip.goods) {
      res.status(400).json({
        error: "This trip only carries passengers and does not accept parcels",
      })
      return
    }

    if (!existingTrip.goods.acceptedGoods.includes(input.parcelCategory)) {
      res.status(400).json({
        error: `Parcel category "${input.parcelCategory}" is not accepted on this trip`,
      })
      return
    }

    const updatedTrip = await TripModel.findOneAndUpdate(
      {
        _id: existingTrip._id,
        "goods.capacityKg": { $gte: input.parcelKg },
      },
      {
        $inc: { "goods.capacityKg": -input.parcelKg },
      },
      { returnDocument: "after" }
    )

    if (!updatedTrip) {
      res.status(409).json({
        error: `Only ${existingTrip.goods.capacityKg} kg of parcel capacity remains on this trip`,
      })
      return
    }

    const totalPriceRwf = input.parcelKg * existingTrip.goods.pricePerKg
    const booking = await BookingModel.create({
      tripId: existingTrip._id,
      intent: "goods",
      parcelKg: input.parcelKg,
      parcelCategory: input.parcelCategory,
      totalPriceRwf,
      currency: existingTrip.goods.currency,
      status: "pending",
    })

    res.status(201).json({
      booking: toBookingDTO(booking),
      trip: toTripDTO(updatedTrip),
    })
  } catch (err) {
    next(err)
  }
})
