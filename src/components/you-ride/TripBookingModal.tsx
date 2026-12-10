import { useEffect, useState } from "react"
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  Star,
  Users,
  X,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  formatRwf,
  type TripActionIntent,
  type TripData,
} from "@/data/trips"
import { useCreateBookingMutation } from "@/hooks/useYouRideQueries"
import { cn } from "@/lib/utils"

interface TripBookingModalProps {
  trip: TripData | null
  initialIntent: TripActionIntent
  onClose: () => void
}

export function TripBookingModal({
  trip,
  initialIntent,
  onClose,
}: TripBookingModalProps) {
  const canBookSeat = trip !== null && trip.people !== null && trip.people.seatsAvailable > 0
  const canSendGoods = trip !== null && trip.goods !== null && trip.goods.capacityKg > 0

  const defaultTrack: "seat" | "goods" =
    initialIntent === "goods" && canSendGoods
      ? "goods"
      : canBookSeat
        ? "seat"
        : "goods"

  const [track, setTrack] = useState<"seat" | "goods">(defaultTrack)
  const [seatCount, setSeatCount] = useState(1)
  const [parcelKg, setParcelKg] = useState(5)
  const [selectedCategory, setSelectedCategory] = useState<string>(
    trip?.goods?.acceptedGoods[0] ?? "Small Parcels"
  )
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [confirmedTotal, setConfirmedTotal] = useState<number | null>(null)
  const createBookingMutation = useCreateBookingMutation()

  useEffect(() => {
    if (!trip) return
    const nextTrack: "seat" | "goods" =
      initialIntent === "goods" && trip.goods
        ? "goods"
        : trip.people
          ? "seat"
          : "goods"
    setTrack(nextTrack)
    setSeatCount(1)
    setParcelKg(Math.min(5, trip.goods?.capacityKg ?? 5))
    setSelectedCategory(trip.goods?.acceptedGoods[0] ?? "Small Parcels")
    setSubmitted(false)
    setSubmitError(null)
    setConfirmedTotal(null)
  }, [trip, initialIntent])

  useEffect(() => {
    if (!trip) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [trip, onClose])

  if (!trip) return null

  const isGoods = track === "goods" && canSendGoods
  const maxSeats = trip.people?.seatsAvailable ?? 1
  const maxKg = trip.goods?.capacityKg ?? 1

  const totalPrice = isGoods
    ? parcelKg * (trip.goods?.pricePerKg ?? 0)
    : seatCount * (trip.people?.pricePerSeat ?? 0)

  const currency = isGoods
    ? (trip.goods?.currency ?? "RWF")
    : (trip.people?.currency ?? "RWF")

  async function handleConfirmBooking() {
    if (!trip) return
    setSubmitError(null)
    try {
      const result = isGoods
        ? await createBookingMutation.mutateAsync({
            tripId: trip.id,
            intent: "goods",
            parcelKg,
            parcelCategory: selectedCategory,
          })
        : await createBookingMutation.mutateAsync({
            tripId: trip.id,
            intent: "seat",
            seatCount,
          })

      setConfirmedTotal(result.booking.totalPriceRwf)
      setSubmitted(true)
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not submit booking request. Please try again."
      )
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-xl sm:rounded-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="tabular-nums-tight text-xs font-semibold text-muted-text">
              {trip.dayLabel} · {trip.departureTime} → {trip.arrivalTime} (
              {trip.duration})
            </span>
            <h2
              id="booking-modal-title"
              className="flex flex-wrap items-center gap-1.5 font-heading text-lg font-bold text-ink"
            >
              <span>{trip.origin}</span>
              <ArrowRight className="size-4 shrink-0 text-muted-text" />
              <span>{trip.destination}</span>
            </h2>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="shrink-0 rounded-lg text-muted-text hover:text-ink"
          >
            <X />
          </Button>
        </div>

        <Separator />

        {submitted ? (
          <div className="flex flex-col items-center gap-4 px-5 py-7 text-center">
            <div
              className={cn(
                "flex size-12 items-center justify-center rounded-full",
                isGoods
                  ? "bg-terracotta-soft text-terracotta"
                  : "bg-sage text-forest"
              )}
            >
              <CheckCircle2 className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-heading text-base font-bold text-ink">
                {isGoods
                  ? `Parcel request sent to ${trip.driver.name}`
                  : `Seat request sent to ${trip.driver.name}`}
              </h3>
              <p className="text-sm text-muted-text">
                {isGoods
                  ? `${parcelKg} kg (${selectedCategory}) from ${trip.origin} at ${trip.departureTime}.`
                  : `${seatCount} ${seatCount === 1 ? "seat" : "seats"} departing ${trip.origin} at ${trip.departureTime}.`}
              </p>
            </div>
            <div className="tabular-nums-tight flex w-full items-center justify-between rounded-xl bg-cream px-4 py-3 text-sm">
              <span className="text-muted-text">Estimated total</span>
              <span className="font-heading font-bold text-ink">
                {formatRwf(confirmedTotal ?? totalPrice, currency)}
              </span>
            </div>
            <Button
              type="button"
              onClick={onClose}
              className="yr-btn h-10 w-full rounded-xl bg-forest text-sm font-semibold text-primary-foreground hover:bg-forest-hover"
            >
              Back to search results
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 px-5 py-4">
            {/* Driver trust strip */}
            <div className="flex items-center justify-between gap-3 rounded-xl bg-cream px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar className="size-9 border border-border">
                  <AvatarFallback className="bg-sage font-heading text-xs font-semibold text-forest">
                    {trip.driver.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                    <span className="truncate">{trip.driver.name}</span>
                    {trip.driver.verified && (
                      <BadgeCheck className="size-4 shrink-0 text-forest" />
                    )}
                  </div>
                  <span className="truncate text-xs text-muted-text">
                    {trip.driver.vehicle}
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                <Star className="size-3.5 fill-terracotta text-terracotta" />
                {trip.driver.rating.toFixed(1)}
              </span>
            </div>

            {/* Track switcher when trip supports both */}
            {canBookSeat && canSendGoods && (
              <Tabs
                value={track}
                onValueChange={(value) => {
                  if (value === "seat" || value === "goods") setTrack(value)
                }}
                className="w-full"
              >
                <TabsList className="grid h-10 w-full grid-cols-2 rounded-xl bg-cream p-1 ring-1 ring-border">
                  <TabsTrigger
                    value="seat"
                    className="h-8 gap-1.5 rounded-lg text-xs font-semibold text-muted-text hover:text-ink data-active:bg-forest data-active:text-primary-foreground! data-active:shadow-xs data-active:hover:text-primary-foreground!"
                  >
                    <Users className="size-3.5" />
                    Book seat
                  </TabsTrigger>
                  <TabsTrigger
                    value="goods"
                    className="h-8 gap-1.5 rounded-lg text-xs font-semibold text-muted-text hover:text-ink data-active:bg-terracotta data-active:text-goods-foreground! data-active:shadow-xs data-active:hover:text-goods-foreground!"
                  >
                    <Package className="size-3.5" />
                    Send parcel
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            {/* Quantity / Weight Selector */}
            {isGoods && trip.goods ? (
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-terracotta-border bg-terracotta-tint px-4 py-3">
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-terracotta">
                      Parcel weight
                    </span>
                    <span className="text-xs text-muted-text">
                      Up to {maxKg} kg available ·{" "}
                      {formatRwf(trip.goods.pricePerKg)} / kg
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      disabled={parcelKg <= 1}
                      onClick={() => setParcelKg((kg) => Math.max(1, kg - 1))}
                      aria-label="Decrease weight"
                      className="size-8 rounded-lg bg-card"
                    >
                      <Minus />
                    </Button>
                    <span className="tabular-nums-tight w-12 text-center font-heading text-sm font-bold text-ink">
                      {parcelKg} kg
                    </span>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      disabled={parcelKg >= maxKg}
                      onClick={() =>
                        setParcelKg((kg) => Math.min(maxKg, kg + 1))
                      }
                      aria-label="Increase weight"
                      className="size-8 rounded-lg bg-card"
                    >
                      <Plus />
                    </Button>
                  </div>
                </div>

                {/* Parcel category chips */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-ink">
                    Parcel category
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {trip.goods.acceptedGoods.map((category) => {
                      const active = selectedCategory === category
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setSelectedCategory(category)}
                          aria-pressed={active}
                          className={cn(
                            "h-8 rounded-lg border px-3 text-xs font-medium transition-colors",
                            active
                              ? "border-terracotta bg-terracotta-soft text-terracotta"
                              : "border-border bg-card text-muted-text hover:text-ink"
                          )}
                        >
                          {category}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : (
              trip.people && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-sage bg-sage-muted px-4 py-3.5">
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-forest">
                      Seats to reserve
                    </span>
                    <span className="text-xs text-muted-text">
                      {maxSeats} available ·{" "}
                      {formatRwf(trip.people.pricePerSeat)} / seat
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      disabled={seatCount <= 1}
                      onClick={() => setSeatCount((n) => Math.max(1, n - 1))}
                      aria-label="Decrease seats"
                      className="size-8 rounded-lg bg-card"
                    >
                      <Minus />
                    </Button>
                    <span className="tabular-nums-tight w-8 text-center font-heading text-sm font-bold text-ink">
                      {seatCount}
                    </span>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      disabled={seatCount >= maxSeats}
                      onClick={() =>
                        setSeatCount((n) => Math.min(maxSeats, n + 1))
                      }
                      aria-label="Increase seats"
                      className="size-8 rounded-lg bg-card"
                    >
                      <Plus />
                    </Button>
                  </div>
                </div>
              )
            )}

            <Separator />

            {/* Fare Summary + Submit */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-xs text-muted-text">Total fare</span>
                <span className="tabular-nums-tight font-heading text-xl font-bold text-ink">
                  {formatRwf(totalPrice, currency)}
                </span>
              </div>
              <Badge
                variant="secondary"
                className="h-6 rounded-full bg-cream px-2.5 text-xs font-medium text-muted-text"
              >
                Pay on pickup
              </Badge>
            </div>

            {submitError && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs font-medium text-destructive"
              >
                {submitError}
              </p>
            )}

            <Button
              type="button"
              disabled={createBookingMutation.isPending}
              onClick={handleConfirmBooking}
              className={cn(
                "yr-btn h-11 w-full rounded-xl text-sm font-semibold",
                isGoods
                  ? "bg-terracotta text-goods-foreground hover:bg-terracotta-hover"
                  : "bg-forest text-primary-foreground hover:bg-forest-hover"
              )}
            >
              {createBookingMutation.isPending
                ? "Submitting request..."
                : isGoods
                  ? `Request parcel delivery (${parcelKg} kg)`
                  : `Request ${seatCount} ${seatCount === 1 ? "seat" : "seats"}`}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
