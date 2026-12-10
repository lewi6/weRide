import { Router } from "express"
import mongoose from "mongoose"
import { z } from "zod"

import {
  computeArrivalTime,
  estimateCorridorMinutes,
  formatDuration,
  GOODS_CATEGORIES,
  RWANDA_CITIES,
} from "../../src/data/trips.ts"
import { TripModel, toTripDTO } from "../models/Trip.ts"

export const tripsRouter = Router()

const createTripSchema = z
  .object({
    originCity: z.enum(RWANDA_CITIES),
    origin: z.string().trim().min(2),
    destinationCity: z.enum(RWANDA_CITIES),
    destination: z.string().trim().min(2),
    day: z.enum(["today", "tomorrow"]),
    departureTime: z
      .string()
      .regex(/^\d{2}:\d{2}$/, "Departure time must use HH:MM format"),
    routeNote: z.string().trim().max(80).optional().default("Direct intercity"),
    driver: z.object({
      driverId: z.string().optional(),
      name: z.string().trim().min(2),
      initials: z.string().trim().min(1).max(4),
      rating: z.number().min(1).max(5).default(5.0),
      verified: z.boolean().default(false),
      vehicle: z.string().trim().min(2),
    }),
    people: z
      .object({
        seatsAvailable: z.number().int().min(1).max(14),
        pricePerSeat: z.number().int().min(500),
        currency: z.string().default("RWF"),
      })
      .nullable()
      .default(null),
    goods: z
      .object({
        capacityKg: z.number().int().min(1).max(500),
        pricePerKg: z.number().int().min(100),
        currency: z.string().default("RWF"),
        acceptedGoods: z
          .array(z.enum(GOODS_CATEGORIES))
          .min(1, "Select at least one accepted parcel category"),
      })
      .nullable()
      .default(null),
  })
  .superRefine((data, ctx) => {
    if (data.originCity === data.destinationCity) {
      ctx.addIssue({
        code: "custom",
        path: ["destinationCity"],
        message:
          "Departure and destination cities must be different for an intercity trip",
      })
    }
    if (!data.people && !data.goods) {
      ctx.addIssue({
        code: "custom",
        path: ["people"],
        message: "Trip must offer passenger seats, parcel space, or both",
      })
    }
  })

tripsRouter.get("/", async (req, res, next) => {
  try {
    const from = typeof req.query.from === "string" ? req.query.from : "all"
    const to = typeof req.query.to === "string" ? req.query.to : "all"
    const day = typeof req.query.day === "string" ? req.query.day : "all"
    const mode = typeof req.query.mode === "string" ? req.query.mode : "both"
    const verifiedOnly = req.query.verifiedOnly === "true"
    const minSeatsRaw =
      typeof req.query.minSeats === "string"
        ? Number.parseInt(req.query.minSeats, 10)
        : 1
    const minSeats = Number.isNaN(minSeatsRaw) ? 1 : Math.max(1, minSeatsRaw)
    const goodsParam =
      typeof req.query.goods === "string" ? req.query.goods : ""
    const goodsTags = goodsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    const sort =
      typeof req.query.sort === "string" ? req.query.sort : "earliest"

    const filter: Record<string, unknown> = {}
    if (from !== "all") filter.originCity = from
    if (to !== "all") filter.destinationCity = to
    if (day === "today" || day === "tomorrow") filter.day = day
    if (verifiedOnly) filter["driver.verified"] = true

    if (mode === "people") {
      filter["people.seatsAvailable"] = { $gte: minSeats }
    } else if (mode === "goods") {
      filter["goods.capacityKg"] = { $gt: 0 }
    } else if (minSeats > 1) {
      filter["people.seatsAvailable"] = { $gte: minSeats }
    }

    if (goodsTags.length > 0 && mode !== "people") {
      filter["goods.acceptedGoods"] = { $all: goodsTags }
    }

    const docs = await TripModel.find(filter)
    const trips = docs.map(toTripDTO)

    trips.sort((a, b) => {
      if (sort === "seat-price") {
        const aPrice = a.people?.pricePerSeat ?? Number.MAX_SAFE_INTEGER
        const bPrice = b.people?.pricePerSeat ?? Number.MAX_SAFE_INTEGER
        return aPrice - bPrice
      }
      if (sort === "parcel-price") {
        const aPrice = a.goods?.pricePerKg ?? Number.MAX_SAFE_INTEGER
        const bPrice = b.goods?.pricePerKg ?? Number.MAX_SAFE_INTEGER
        return aPrice - bPrice
      }
      if (sort === "rating") {
        return b.driver.rating - a.driver.rating
      }
      if (a.day !== b.day) return a.day === "today" ? -1 : 1
      return a.departureMinutes - b.departureMinutes
    })

    res.json({ trips, total: trips.length })
  } catch (err) {
    next(err)
  }
})

tripsRouter.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      res.status(404).json({ error: "Trip not found" })
      return
    }

    const trip = await TripModel.findById(id)
    if (!trip) {
      res.status(404).json({ error: "Trip not found" })
      return
    }

    res.json({ trip: toTripDTO(trip) })
  } catch (err) {
    next(err)
  }
})

tripsRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createTripSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid trip payload",
        details: parsed.error.flatten().fieldErrors,
      })
      return
    }

    const input = parsed.data
    const durationMinutes = estimateCorridorMinutes(
      input.originCity,
      input.destinationCity
    )
    const { arrivalTime, departureMinutes } = computeArrivalTime(
      input.departureTime,
      durationMinutes
    )

    const driverObj: Record<string, unknown> = {
      name: input.driver.name,
      initials: input.driver.initials,
      rating: input.driver.rating,
      verified: input.driver.verified,
      vehicle: input.driver.vehicle,
    }
    if (
      input.driver.driverId &&
      mongoose.isValidObjectId(input.driver.driverId)
    ) {
      driverObj.driverId = new mongoose.Types.ObjectId(input.driver.driverId)
    }

    const created = await TripModel.create({
      originCity: input.originCity,
      origin: input.origin,
      destinationCity: input.destinationCity,
      destination: input.destination,
      day: input.day,
      dayLabel: input.day === "today" ? "Today" : "Tomorrow",
      departureTime: input.departureTime,
      arrivalTime,
      departureMinutes,
      duration: formatDuration(durationMinutes),
      routeNote: input.routeNote || "Direct intercity",
      driver: driverObj,
      people: input.people,
      goods: input.goods,
    })

    res.status(201).json({ trip: toTripDTO(created) })
  } catch (err) {
    next(err)
  }
})
