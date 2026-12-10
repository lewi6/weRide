import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import type { DriverProfile, TripData } from "@/data/trips"
import {
  ApiError,
  createBooking,
  createDriver,
  createTrip,
  fetchDriver,
  fetchTrips,
  updateDriver,
  type CreateBookingPayload,
  type CreateTripPayload,
  type SaveDriverPayload,
  type TripQueryParams,
} from "@/lib/api"
import { bookingKeys, driverKeys, tripKeys } from "@/lib/query-keys"

export function useTripsQuery(params: TripQueryParams) {
  return useQuery({
    queryKey: tripKeys.list(params),
    queryFn: () => fetchTrips(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

export function useDriverQuery(driverId: string | null) {
  return useQuery({
    queryKey: driverKeys.detail(driverId ?? "anonymous"),
    queryFn: async () => {
      if (!driverId) return null
      try {
        const { driver } = await fetchDriver(driverId)
        return driver
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          return null
        }
        throw err
      }
    },
    enabled: Boolean(driverId),
    staleTime: 5 * 60_000,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) return false
      return failureCount < 1
    },
  })
}

export function useSaveDriverMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id?: string
      payload: SaveDriverPayload
    }): Promise<DriverProfile & { id: string }> => {
      const { driver } = id
        ? await updateDriver(id, payload)
        : await createDriver(payload)
      return driver
    },
    onSuccess: (driver) => {
      queryClient.setQueryData(driverKeys.detail(driver.id), driver)
    },
  })
}

export function useCreateTripMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateTripPayload): Promise<TripData> => {
      const { trip } = await createTrip(payload)
      return trip
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: tripKeys.all })
    },
  })
}

export function useCreateBookingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => createBooking(payload),
    onSuccess: ({ trip, booking }) => {
      // Immediately patch remaining seats / parcel kg across every cached trip feed
      queryClient.setQueriesData<{ trips: TripData[]; total: number }>(
        { queryKey: tripKeys.lists() },
        (current) => {
          if (!current) return current
          return {
            ...current,
            trips: current.trips.map((item) =>
              item.id === trip.id ? trip : item
            ),
          }
        }
      )
      queryClient.setQueryData(tripKeys.detail(trip.id), { trip })
      void queryClient.invalidateQueries({ queryKey: tripKeys.all })
      void queryClient.invalidateQueries({
        queryKey: bookingKeys.byTrip(booking.tripId),
      })
    },
  })
}
