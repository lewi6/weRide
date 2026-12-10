import { Router } from "express"
import mongoose from "mongoose"
import { z } from "zod"

import {
  formatDriverName,
  GOODS_CATEGORIES,
  RWANDA_CITIES,
} from "../../src/data/trips.ts"
import { DriverModel, toDriverDTO } from "../models/Driver.ts"

export const driversRouter = Router()

const baseDriverFields = {
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  phone: z
    .string()
    .trim()
    .min(8, "Enter a valid Rwanda mobile number (at least 8 characters)"),
  baseCity: z.enum(RWANDA_CITIES),
  vehicle: z
    .string()
    .trim()
    .min(2, "Vehicle make and model must be at least 2 characters"),
  plateNumber: z
    .string()
    .trim()
    .min(4, "Plate number must be at least 4 characters"),
  vehicleColor: z.string().trim(),
  carryMode: z.enum(["both", "people", "goods"]),
  defaultSeats: z.number().int().min(0).max(7),
  defaultGoodsKg: z.number().int().min(0).max(100),
  acceptedGoods: z.array(z.enum(GOODS_CATEGORIES)),
  payoutMethod: z.enum(["mtn-momo", "airtel-money"]),
  idUploaded: z.boolean(),
  licenseUploaded: z.boolean(),
}

const createDriverSchema = z.object({
  ...baseDriverFields,
  vehicleColor: baseDriverFields.vehicleColor.optional().default("Silver"),
  acceptedGoods: baseDriverFields.acceptedGoods.default([]),
  idUploaded: baseDriverFields.idUploaded.default(false),
  licenseUploaded: baseDriverFields.licenseUploaded.default(false),
})

const updateDriverSchema = z.object(baseDriverFields).partial()

driversRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createDriverSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid driver profile data",
        details: parsed.error.flatten().fieldErrors,
      })
      return
    }

    const input = parsed.data
    const { displayName, initials } = formatDriverName(input.fullName)
    const defaultSeats = input.carryMode === "goods" ? 0 : input.defaultSeats
    const defaultGoodsKg =
      input.carryMode === "people" ? 0 : input.defaultGoodsKg

    if (input.carryMode !== "goods" && defaultSeats < 1) {
      res.status(400).json({
        error: "Drivers carrying passengers must offer at least 1 seat",
      })
      return
    }
    if (input.carryMode !== "people" && defaultGoodsKg < 5) {
      res.status(400).json({
        error: "Drivers carrying parcels must offer at least 5 kg capacity",
      })
      return
    }

    const created = await DriverModel.create({
      ...input,
      displayName,
      initials,
      plateNumber: input.plateNumber.toUpperCase(),
      defaultSeats,
      defaultGoodsKg,
      verified: Boolean(input.idUploaded && input.licenseUploaded),
      rating: 5.0,
    })

    res.status(201).json({ driver: toDriverDTO(created) })
  } catch (err) {
    next(err)
  }
})

driversRouter.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      res.status(404).json({ error: "Driver not found" })
      return
    }

    const driver = await DriverModel.findById(id)
    if (!driver) {
      res.status(404).json({ error: "Driver not found" })
      return
    }

    res.json({ driver: toDriverDTO(driver) })
  } catch (err) {
    next(err)
  }
})

driversRouter.patch("/:id", async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      res.status(404).json({ error: "Driver not found" })
      return
    }

    const parsed = updateDriverSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid driver update data",
        details: parsed.error.flatten().fieldErrors,
      })
      return
    }

    const existing = await DriverModel.findById(id)
    if (!existing) {
      res.status(404).json({ error: "Driver not found" })
      return
    }

    const updates = parsed.data
    if (updates.fullName !== undefined) {
      const { displayName, initials } = formatDriverName(updates.fullName)
      existing.fullName = updates.fullName
      existing.displayName = displayName
      existing.initials = initials
    }
    if (updates.phone !== undefined) existing.phone = updates.phone
    if (updates.baseCity !== undefined) existing.baseCity = updates.baseCity
    if (updates.vehicle !== undefined) existing.vehicle = updates.vehicle
    if (updates.plateNumber !== undefined) {
      existing.plateNumber = updates.plateNumber.toUpperCase()
    }
    if (updates.vehicleColor !== undefined) {
      existing.vehicleColor = updates.vehicleColor
    }
    if (updates.carryMode !== undefined) existing.carryMode = updates.carryMode
    if (updates.defaultSeats !== undefined) {
      existing.defaultSeats = updates.defaultSeats
    }
    if (updates.defaultGoodsKg !== undefined) {
      existing.defaultGoodsKg = updates.defaultGoodsKg
    }
    if (updates.acceptedGoods !== undefined) {
      existing.acceptedGoods = updates.acceptedGoods
    }
    if (updates.payoutMethod !== undefined) {
      existing.payoutMethod = updates.payoutMethod
    }
    if (updates.idUploaded !== undefined) {
      existing.idUploaded = updates.idUploaded
    }
    if (updates.licenseUploaded !== undefined) {
      existing.licenseUploaded = updates.licenseUploaded
    }

    existing.verified = Boolean(existing.idUploaded && existing.licenseUploaded)
    await existing.save()

    res.json({ driver: toDriverDTO(existing) })
  } catch (err) {
    next(err)
  }
})
