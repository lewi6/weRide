import type { TripQueryParams } from "./api.ts"

export const tripKeys = {
  all: ["trips"] as const,
  lists: () => [...tripKeys.all, "list"] as const,
  list: (filters: TripQueryParams) => [...tripKeys.lists(), filters] as const,
  details: () => [...tripKeys.all, "detail"] as const,
  detail: (id: string) => [...tripKeys.details(), id] as const,
}

export const driverKeys = {
  all: ["drivers"] as const,
  detail: (id: string) => [...driverKeys.all, "detail", id] as const,
}

export const bookingKeys = {
  all: ["bookings"] as const,
  byTrip: (tripId: string) => [...bookingKeys.all, "trip", tripId] as const,
}
