import type {
  DriverProfile,
  TravelDay,
  TripData,
  TripMode,
} from "@/data/trips"

export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.details = details
  }
}

async function requestJson<T>(
  input: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  })

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string
    details?: unknown
  } & T

  if (!response.ok) {
    throw new ApiError(
      payload.error ?? `Request failed (${response.status})`,
      response.status,
      payload.details
    )
  }

  return payload
}

export interface TripQueryParams {
  from?: string
  to?: string
  day?: "all" | TravelDay
  mode?: TripMode
  verifiedOnly?: boolean
  minSeats?: number
  goods?: string[]
  sort?: "earliest" | "seat-price" | "parcel-price" | "rating"
}

export async function fetchTrips(
  params: TripQueryParams = {}
): Promise<{ trips: TripData[]; total: number }> {
  const search = new URLSearchParams()
  if (params.from && params.from !== "all") search.set("from", params.from)
  if (params.to && params.to !== "all") search.set("to", params.to)
  if (params.day && params.day !== "all") search.set("day", params.day)
  if (params.mode) search.set("mode", params.mode)
  if (params.verifiedOnly) search.set("verifiedOnly", "true")
  if (params.minSeats && params.minSeats > 1) {
    search.set("minSeats", String(params.minSeats))
  }
  if (params.goods && params.goods.length > 0) {
    search.set("goods", params.goods.join(","))
  }
  if (params.sort) search.set("sort", params.sort)

  const qs = search.toString()
  return requestJson<{ trips: TripData[]; total: number }>(
    `/api/trips${qs ? `?${qs}` : ""}`
  )
}

export interface CreateTripPayload {
  originCity: string
  origin: string
  destinationCity: string
  destination: string
  day: TravelDay
  departureTime: string
  routeNote?: string
  driver: {
    driverId?: string
    name: string
    initials: string
    rating: number
    verified: boolean
    vehicle: string
  }
  people: {
    seatsAvailable: number
    pricePerSeat: number
    currency: string
  } | null
  goods: {
    capacityKg: number
    pricePerKg: number
    currency: string
    acceptedGoods: string[]
  } | null
}

export async function createTrip(
  payload: CreateTripPayload
): Promise<{ trip: TripData }> {
  return requestJson<{ trip: TripData }>("/api/trips", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export type SaveDriverPayload = Omit<
  DriverProfile,
  "id" | "displayName" | "initials" | "verified" | "rating"
>

export async function createDriver(
  payload: SaveDriverPayload
): Promise<{ driver: DriverProfile & { id: string } }> {
  return requestJson<{ driver: DriverProfile & { id: string } }>(
    "/api/drivers",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  )
}

export async function updateDriver(
  id: string,
  payload: Partial<SaveDriverPayload>
): Promise<{ driver: DriverProfile & { id: string } }> {
  return requestJson<{ driver: DriverProfile & { id: string } }>(
    `/api/drivers/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  )
}

export async function fetchDriver(
  id: string
): Promise<{ driver: DriverProfile & { id: string } }> {
  return requestJson<{ driver: DriverProfile & { id: string } }>(
    `/api/drivers/${id}`
  )
}

export type CreateBookingPayload =
  | {
      tripId: string
      intent: "seat"
      seatCount: number
    }
  | {
      tripId: string
      intent: "goods"
      parcelKg: number
      parcelCategory: string
    }

export interface BookingRecord {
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

export async function createBooking(
  payload: CreateBookingPayload
): Promise<{ booking: BookingRecord; trip: TripData }> {
  return requestJson<{ booking: BookingRecord; trip: TripData }>(
    "/api/bookings",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  )
}
