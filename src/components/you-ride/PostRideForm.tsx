import { useState } from "react"
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Minus,
  Package,
  Plus,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TripCard } from "@/components/you-ride/TripCard"
import {
  CITY_HUBS,
  computeArrivalTime,
  estimateCorridorMinutes,
  formatDuration,
  formatRwf,
  GOODS_CATEGORIES,
  RWANDA_CITIES,
  type DriverProfile,
  type TravelDay,
  type TripData,
  type TripMode,
} from "@/data/trips"
import { useCreateTripMutation } from "@/hooks/useYouRideQueries"
import { cn } from "@/lib/utils"

interface PostRideFormProps {
  driver: DriverProfile | null
  onGoToOnboarding: () => void
  onPublishTrip: (trip: TripData) => void
  onViewPublishedInFeed: (trip: TripData) => void
}

const CITY_ITEMS: Record<string, string> = Object.fromEntries(
  RWANDA_CITIES.map((city) => [city, city])
)

const DAY_ITEMS: Record<TravelDay, string> = {
  today: "Today",
  tomorrow: "Tomorrow",
}

const TIME_SLOTS = [
  "06:30",
  "07:30",
  "08:30",
  "10:00",
  "12:30",
  "14:30",
  "16:30",
]

const SEAT_FARE_PRESETS = [2000, 3000, 3500, 4000, 5500]
const PARCEL_RATE_PRESETS = [400, 500, 600]

export function PostRideForm({
  driver,
  onGoToOnboarding,
  onPublishTrip,
  onViewPublishedInFeed,
}: PostRideFormProps) {
  const [originCity, setOriginCity] = useState<string>(
    driver?.baseCity ?? "Kigali"
  )
  const [originHub, setOriginHub] = useState<string>(
    CITY_HUBS[driver?.baseCity ?? "Kigali"]?.[0] ?? "Nyabugogo"
  )
  const [destinationCity, setDestinationCity] = useState<string>(
    driver?.baseCity === "Musanze" ? "Kigali" : "Musanze"
  )
  const [destinationHub, setDestinationHub] = useState<string>(
    CITY_HUBS[driver?.baseCity === "Musanze" ? "Kigali" : "Musanze"]?.[0] ??
      "Centre"
  )
  const [day, setDay] = useState<TravelDay>("today")
  const [departureTime, setDepartureTime] = useState("09:00")
  const [routeNote, setRouteNote] = useState("Direct intercity")

  const [carryMode, setCarryMode] = useState<TripMode>(
    driver?.carryMode ?? "both"
  )
  const [seatsAvailable, setSeatsAvailable] = useState(
    driver && driver.defaultSeats > 0 ? driver.defaultSeats : 3
  )
  const [pricePerSeat, setPricePerSeat] = useState(3500)

  const [capacityKg, setCapacityKg] = useState(
    driver && driver.defaultGoodsKg > 0 ? driver.defaultGoodsKg : 25
  )
  const [pricePerKg, setPricePerKg] = useState(500)
  const [acceptedGoods, setAcceptedGoods] = useState<string[]>(
    driver?.acceptedGoods ?? ["Documents", "Small Parcels", "Groceries"]
  )

  const [formError, setFormError] = useState<string | null>(null)
  const [publishedTrip, setPublishedTrip] = useState<TripData | null>(null)
  const createTripMutation = useCreateTripMutation()

  const durationMinutes = estimateCorridorMinutes(originCity, destinationCity)
  const { arrivalTime, departureMinutes } = computeArrivalTime(
    departureTime,
    durationMinutes
  )

  const originFormatted = originHub.trim()
    ? `${originCity} (${originHub.trim()})`
    : originCity
  const destinationFormatted = destinationHub.trim()
    ? `${destinationCity} (${destinationHub.trim()})`
    : destinationCity

  const previewTrip: TripData = {
    id: "preview-trip",
    originCity,
    origin: originFormatted,
    destinationCity,
    destination: destinationFormatted,
    day,
    dayLabel: day === "today" ? "Today" : "Tomorrow",
    departureTime,
    arrivalTime,
    departureMinutes,
    duration: formatDuration(durationMinutes),
    routeNote: routeNote.trim() || "Direct intercity",
    driver: driver
      ? {
          name: driver.displayName,
          initials: driver.initials,
          rating: driver.rating,
          verified: driver.verified,
          vehicle: driver.vehicle,
        }
      : {
          name: "Eric M.",
          initials: "EM",
          rating: 4.9,
          verified: true,
          vehicle: "Toyota Corolla",
        },
    people:
      carryMode !== "goods"
        ? {
            seatsAvailable,
            pricePerSeat: Math.max(500, pricePerSeat),
            currency: "RWF",
          }
        : null,
    goods:
      carryMode !== "people"
        ? {
            capacityKg,
            pricePerKg: Math.max(100, pricePerKg),
            currency: "RWF",
            acceptedGoods:
              acceptedGoods.length > 0 ? acceptedGoods : ["Small Parcels"],
          }
        : null,
  }

  const maxSeatEarnings =
    carryMode !== "goods" ? seatsAvailable * Math.max(0, pricePerSeat) : 0
  const maxParcelEarnings =
    carryMode !== "people" ? capacityKg * Math.max(0, pricePerKg) : 0
  const totalPotentialEarnings = maxSeatEarnings + maxParcelEarnings

  function handleOriginCityChange(city: string) {
    setOriginCity(city)
    setOriginHub(CITY_HUBS[city]?.[0] ?? "")
    setFormError(null)
  }

  function handleDestinationCityChange(city: string) {
    setDestinationCity(city)
    setDestinationHub(CITY_HUBS[city]?.[0] ?? "")
    setFormError(null)
  }

  function handleSwapRoute() {
    const nextOrigin = destinationCity
    const nextDest = originCity
    setOriginCity(nextOrigin)
    setDestinationCity(nextDest)
    setOriginHub(destinationHub)
    setDestinationHub(originHub)
    setFormError(null)
  }

  function handleToggleGoods(item: string) {
    setAcceptedGoods((prev) =>
      prev.includes(item)
        ? prev.length > 1
          ? prev.filter((x) => x !== item)
          : prev
        : [...prev, item]
    )
  }

  async function handlePublish() {
    setFormError(null)
    if (originCity === destinationCity) {
      setFormError(
        "Departure and destination cities must be different for an intercity trip."
      )
      return
    }
    if (carryMode !== "goods" && pricePerSeat < 500) {
      setFormError("Set a seat fare of at least 500 RWF.")
      return
    }
    if (carryMode !== "people" && pricePerKg < 100) {
      setFormError("Set a parcel rate of at least 100 RWF / kg.")
      return
    }

    try {
      const savedTrip = await createTripMutation.mutateAsync({
        originCity: previewTrip.originCity,
        origin: previewTrip.origin,
        destinationCity: previewTrip.destinationCity,
        destination: previewTrip.destination,
        day: previewTrip.day,
        departureTime: previewTrip.departureTime,
        routeNote: previewTrip.routeNote,
        driver: {
          driverId: driver?.id,
          ...previewTrip.driver,
        },
        people: previewTrip.people,
        goods: previewTrip.goods,
      })

      onPublishTrip(savedTrip)
      setPublishedTrip(savedTrip)
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not publish ride. Please check that the API server is running."
      )
    }
  }

  if (publishedTrip) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <Card className="gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
          <CardContent className="flex flex-col gap-5 p-6 sm:p-8">
            <div className="flex items-center gap-3.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-sage text-forest">
                <CheckCircle2 className="size-6" />
              </div>
              <div className="flex flex-col gap-0.5">
                <h1 className="font-heading text-xl font-bold text-ink">
                  Ride published live on YouRide
                </h1>
                <p className="text-sm text-muted-text">
                  Riders and parcel senders searching{" "}
                  <span className="font-semibold text-ink">
                    {publishedTrip.originCity} → {publishedTrip.destinationCity}
                  </span>{" "}
                  can now request this trip.
                </p>
              </div>
            </div>

            <TripCard trip={publishedTrip} mode="both" />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPublishedTrip(null)}
                className="yr-btn h-10 rounded-xl border-border bg-card px-4 text-xs font-semibold text-ink"
              >
                Post another ride
              </Button>
              <Button
                type="button"
                onClick={() => onViewPublishedInFeed(publishedTrip)}
                className="yr-btn h-10 rounded-xl bg-forest px-5 text-xs font-semibold text-primary-foreground hover:bg-forest-hover"
              >
                View live in trip feed
                <ArrowRight data-icon="inline-end" className="yr-arrow" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Heading + Active Driver Banner */}
      <div className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Post a ride or parcel run
          </h1>
          <p className="max-w-2xl text-sm text-muted-text">
            Set your route, departure time, seats, and trunk capacity. Your live
            trip card updates on the right before you publish.
          </p>
        </div>

        {/* Driver Identity Context */}
        {driver ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-sage bg-sage-muted px-3.5 py-2.5">
            <Avatar className="size-8 border border-border">
              <AvatarFallback className="bg-forest font-heading text-xs font-bold text-primary-foreground">
                {driver.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                Posting as {driver.displayName}
                {driver.verified && (
                  <BadgeCheck className="size-3.5 text-forest" />
                )}
              </span>
              <span className="text-muted-text">
                {driver.vehicle} · {driver.plateNumber}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs">
            <span className="text-muted-text">
              Previewing as <strong className="text-ink">Eric M.</strong>
            </span>
            <button
              type="button"
              onClick={onGoToOnboarding}
              className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
            >
              <ShieldCheck className="size-3.5" />
              Create your driver account
            </button>
          </div>
        )}
      </div>

      {/* 2-Column Studio: Form Left, Live TripCard Preview Right */}
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_410px]">
        {/* Left: Publish Form */}
        <Card className="gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
          <CardContent className="flex flex-col gap-6 p-5 sm:p-6">
            {/* Section 1: Route & Hubs */}
            <div className="flex flex-col gap-4">
              <span className="font-heading text-sm font-bold text-ink">
                1. Route &amp; pickup stops
              </span>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr]">
                {/* Origin City + Hub */}
                <div className="flex flex-col gap-2">
                  <Label className="text-xs font-semibold text-muted-text uppercase">
                    Departure city
                  </Label>
                  <Select
                    value={originCity}
                    items={CITY_ITEMS}
                    onValueChange={(value) => {
                      if (value) handleOriginCityChange(value)
                    }}
                  >
                    <SelectTrigger
                      aria-label="Ride departure city"
                      className="h-10! w-full cursor-pointer rounded-xl border border-border bg-card px-3 text-sm font-semibold text-ink shadow-none"
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 shrink-0 text-forest" />
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent
                      align="start"
                      sideOffset={6}
                      alignItemWithTrigger={false}
                      className="min-w-44 rounded-xl border border-border bg-card p-1 shadow-lg ring-0"
                    >
                      <SelectGroup>
                        <SelectLabel className="px-2.5 py-1.5 text-[11px] font-semibold text-muted-text uppercase">
                          From
                        </SelectLabel>
                        {RWANDA_CITIES.map((city) => (
                          <SelectItem
                            key={city}
                            value={city}
                            className="cursor-pointer rounded-lg px-2.5 py-2 text-sm"
                          >
                            {city}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <Input
                    aria-label="Pickup point"
                    value={originHub}
                    onChange={(e) => setOriginHub(e.target.value)}
                    placeholder="Pickup stop (e.g. Nyabugogo)"
                    className="h-9 rounded-xl border-border bg-cream/70 px-3 text-xs"
                  />
                  <div className="flex flex-wrap gap-1">
                    {(CITY_HUBS[originCity] ?? []).map((hub) => (
                      <button
                        key={hub}
                        type="button"
                        onClick={() => setOriginHub(hub)}
                        className={cn(
                          "h-6 rounded-full border px-2 text-[11px] font-medium transition-colors",
                          originHub === hub
                            ? "border-forest/30 bg-sage text-forest"
                            : "border-border bg-card text-muted-text hover:text-ink"
                        )}
                      >
                        {hub}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Swap */}
                <div className="flex items-start justify-center sm:pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleSwapRoute}
                    aria-label="Swap departure and destination"
                    className="yr-btn size-9 rounded-xl border-border bg-card text-muted-text hover:border-forest/40 hover:text-forest"
                  >
                    <ArrowLeftRight />
                  </Button>
                </div>

                {/* Destination City + Hub */}
                <div className="flex flex-col gap-2">
                  <Label className="text-xs font-semibold text-muted-text uppercase">
                    Destination city
                  </Label>
                  <Select
                    value={destinationCity}
                    items={CITY_ITEMS}
                    onValueChange={(value) => {
                      if (value) handleDestinationCityChange(value)
                    }}
                  >
                    <SelectTrigger
                      aria-label="Ride destination city"
                      className="h-10! w-full cursor-pointer rounded-xl border border-border bg-card px-3 text-sm font-semibold text-ink shadow-none"
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 shrink-0 text-terracotta" />
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent
                      align="start"
                      sideOffset={6}
                      alignItemWithTrigger={false}
                      className="min-w-44 rounded-xl border border-border bg-card p-1 shadow-lg ring-0"
                    >
                      <SelectGroup>
                        <SelectLabel className="px-2.5 py-1.5 text-[11px] font-semibold text-muted-text uppercase">
                          To
                        </SelectLabel>
                        {RWANDA_CITIES.map((city) => (
                          <SelectItem
                            key={city}
                            value={city}
                            className="cursor-pointer rounded-lg px-2.5 py-2 text-sm"
                          >
                            {city}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <Input
                    aria-label="Drop-off point"
                    value={destinationHub}
                    onChange={(e) => setDestinationHub(e.target.value)}
                    placeholder="Drop-off stop (e.g. Centre)"
                    className="h-9 rounded-xl border-border bg-cream/70 px-3 text-xs"
                  />
                  <div className="flex flex-wrap gap-1">
                    {(CITY_HUBS[destinationCity] ?? []).map((hub) => (
                      <button
                        key={hub}
                        type="button"
                        onClick={() => setDestinationHub(hub)}
                        className={cn(
                          "h-6 rounded-full border px-2 text-[11px] font-medium transition-colors",
                          destinationHub === hub
                            ? "border-terracotta/40 bg-terracotta-soft text-terracotta"
                            : "border-border bg-card text-muted-text hover:text-ink"
                        )}
                      >
                        {hub}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Section 2: Schedule */}
            <div className="flex flex-col gap-4">
              <span className="font-heading text-sm font-bold text-ink">
                2. Departure schedule
              </span>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-muted-text uppercase">
                    Day
                  </Label>
                  <Select
                    value={day}
                    items={DAY_ITEMS}
                    onValueChange={(value) => {
                      if (value === "today" || value === "tomorrow") {
                        setDay(value)
                      }
                    }}
                  >
                    <SelectTrigger
                      aria-label="Departure day"
                      className="h-10! w-full cursor-pointer rounded-xl border border-border bg-card px-3 text-sm font-semibold text-ink shadow-none"
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="size-4 shrink-0 text-muted-text" />
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent
                      align="start"
                      sideOffset={6}
                      alignItemWithTrigger={false}
                      className="min-w-40 rounded-xl border border-border bg-card p-1 shadow-lg ring-0"
                    >
                      <SelectGroup>
                        <SelectItem
                          value="today"
                          className="cursor-pointer rounded-lg px-2.5 py-2 text-sm"
                        >
                          Today
                        </SelectItem>
                        <SelectItem
                          value="tomorrow"
                          className="cursor-pointer rounded-lg px-2.5 py-2 text-sm"
                        >
                          Tomorrow
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="departure-time" className="text-xs font-semibold text-muted-text uppercase">
                    Departure time
                  </Label>
                  <div className="relative flex items-center">
                    <Clock className="pointer-events-none absolute left-3 size-4 text-muted-text" />
                    <Input
                      id="departure-time"
                      type="time"
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className="tabular-nums-tight h-10 rounded-xl border-border bg-card pl-9 text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="route-note" className="text-xs font-semibold text-muted-text uppercase">
                    Trip note
                  </Label>
                  <Input
                    id="route-note"
                    value={routeNote}
                    onChange={(e) => setRouteNote(e.target.value)}
                    placeholder="Direct intercity"
                    className="h-10 rounded-xl border-border bg-card px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-muted-text">Quick time:</span>
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setDepartureTime(slot)}
                    className={cn(
                      "tabular-nums-tight h-7 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                      departureTime === slot
                        ? "border-forest bg-sage text-forest"
                        : "border-border bg-cream text-muted-text hover:text-ink"
                    )}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Section 3: Seats & Parcels Pricing */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-heading text-sm font-bold text-ink">
                  3. Capacity &amp; RWF pricing
                </span>

                <Tabs
                  value={carryMode}
                  onValueChange={(value) => {
                    if (
                      value === "both" ||
                      value === "people" ||
                      value === "goods"
                    ) {
                      setCarryMode(value)
                    }
                  }}
                >
                  <TabsList className="h-9 rounded-xl bg-cream p-1 ring-1 ring-border">
                    <TabsTrigger
                      value="both"
                      className="h-7 gap-1 rounded-lg px-2.5 text-xs font-semibold text-muted-text hover:text-ink data-active:bg-forest data-active:text-primary-foreground! data-active:hover:text-primary-foreground!"
                    >
                      <Layers className="size-3" />
                      Both
                    </TabsTrigger>
                    <TabsTrigger
                      value="people"
                      className="h-7 gap-1 rounded-lg px-2.5 text-xs font-semibold text-muted-text hover:text-ink data-active:bg-forest data-active:text-primary-foreground! data-active:hover:text-primary-foreground!"
                    >
                      <Users className="size-3" />
                      Seats
                    </TabsTrigger>
                    <TabsTrigger
                      value="goods"
                      className="h-7 gap-1 rounded-lg px-2.5 text-xs font-semibold text-muted-text hover:text-ink data-active:bg-terracotta data-active:text-goods-foreground! data-active:hover:text-goods-foreground!"
                    >
                      <Package className="size-3" />
                      Goods
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {/* Seats Block */}
              {carryMode !== "goods" && (
                <div className="flex flex-col gap-3.5 rounded-xl border border-sage bg-sage-muted/75 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest uppercase">
                        <Users className="size-3.5" />
                        Passenger seats
                      </span>
                      <span className="text-xs text-muted-text">
                        Seats open for this departure
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        disabled={seatsAvailable <= 1}
                        onClick={() =>
                          setSeatsAvailable((n) => Math.max(1, n - 1))
                        }
                        aria-label="Decrease seats"
                        className="size-8 rounded-lg bg-card"
                      >
                        <Minus />
                      </Button>
                      <span className="tabular-nums-tight w-10 text-center font-heading text-sm font-bold text-ink">
                        {seatsAvailable}
                      </span>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        disabled={seatsAvailable >= 7}
                        onClick={() =>
                          setSeatsAvailable((n) => Math.min(7, n + 1))
                        }
                        aria-label="Increase seats"
                        className="size-8 rounded-lg bg-card"
                      >
                        <Plus />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <Label htmlFor="seat-fare" className="text-xs font-semibold text-ink">
                        Fare per seat (RWF)
                      </Label>
                      <div className="relative w-36">
                        <Input
                          id="seat-fare"
                          type="number"
                          min={500}
                          step={100}
                          value={pricePerSeat}
                          onChange={(e) =>
                            setPricePerSeat(Number(e.target.value) || 0)
                          }
                          className="tabular-nums-tight h-9 rounded-lg border-border bg-card pr-11 text-right text-sm font-bold"
                        />
                        <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs font-semibold text-muted-text">
                          RWF
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SEAT_FARE_PRESETS.map((fare) => (
                        <button
                          key={fare}
                          type="button"
                          onClick={() => setPricePerSeat(fare)}
                          className={cn(
                            "tabular-nums-tight h-6 rounded-full border px-2.5 text-xs font-medium transition-colors",
                            pricePerSeat === fare
                              ? "border-forest bg-forest text-primary-foreground"
                              : "border-border bg-card text-muted-text hover:text-ink"
                          )}
                        >
                          {fare.toLocaleString("en-US")} RWF
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Parcels Block */}
              {carryMode !== "people" && (
                <div className="flex flex-col gap-3.5 rounded-xl border border-terracotta-border bg-terracotta-tint p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta uppercase">
                        <Package className="size-3.5" />
                        Parcel &amp; cargo space
                      </span>
                      <span className="text-xs text-muted-text">
                        Available trunk weight
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        disabled={capacityKg <= 5}
                        onClick={() =>
                          setCapacityKg((kg) => Math.max(5, kg - 5))
                        }
                        aria-label="Decrease parcel capacity"
                        className="size-8 rounded-lg bg-card"
                      >
                        <Minus />
                      </Button>
                      <span className="tabular-nums-tight w-14 text-center font-heading text-sm font-bold text-ink">
                        {capacityKg} kg
                      </span>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        disabled={capacityKg >= 100}
                        onClick={() =>
                          setCapacityKg((kg) => Math.min(100, kg + 5))
                        }
                        aria-label="Increase parcel capacity"
                        className="size-8 rounded-lg bg-card"
                      >
                        <Plus />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <Label htmlFor="parcel-rate" className="text-xs font-semibold text-ink">
                        Rate per kg (RWF)
                      </Label>
                      <div className="relative w-36">
                        <Input
                          id="parcel-rate"
                          type="number"
                          min={100}
                          step={50}
                          value={pricePerKg}
                          onChange={(e) =>
                            setPricePerKg(Number(e.target.value) || 0)
                          }
                          className="tabular-nums-tight h-9 rounded-lg border-border bg-card pr-11 text-right text-sm font-bold"
                        />
                        <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs font-semibold text-muted-text">
                          RWF
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PARCEL_RATE_PRESETS.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setPricePerKg(rate)}
                          className={cn(
                            "tabular-nums-tight h-6 rounded-full border px-2.5 text-xs font-medium transition-colors",
                            pricePerKg === rate
                              ? "border-terracotta bg-terracotta text-goods-foreground"
                              : "border-border bg-card text-muted-text hover:text-ink"
                          )}
                        >
                          {rate} RWF / kg
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink">
                      Accepted goods
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {GOODS_CATEGORIES.map((item) => {
                        const active = acceptedGoods.includes(item)
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handleToggleGoods(item)}
                            aria-pressed={active}
                            className={cn(
                              "h-7 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                              active
                                ? "border-terracotta bg-terracotta-soft text-terracotta"
                                : "border-border bg-card text-muted-text hover:text-ink"
                            )}
                          >
                            {item}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs font-medium text-destructive"
              >
                {formError}
              </p>
            )}

            <Button
              type="button"
              disabled={createTripMutation.isPending}
              onClick={handlePublish}
              className="yr-btn h-11 w-full rounded-xl bg-forest text-sm font-semibold text-primary-foreground hover:bg-forest-hover"
            >
              <Send data-icon="inline-start" />
              {createTripMutation.isPending
                ? "Publishing ride..."
                : "Publish ride to YouRide"}
            </Button>
          </CardContent>
        </Card>

        {/* Right: Sticky Live TripCard Preview + Earnings Estimate */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-muted-text uppercase">
                Live TripCard preview
              </span>
              <span className="text-xs text-muted-text">
                Updates as you type
              </span>
            </div>

            <TripCard trip={previewTrip} mode="both" />
          </div>

          {/* Estimated Earnings Card */}
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
            <span className="font-heading text-sm font-bold text-ink">
              Potential trip earnings
            </span>

            <div className="tabular-nums-tight flex flex-col gap-2 text-xs">
              {carryMode !== "goods" && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-text">
                    {seatsAvailable} {seatsAvailable === 1 ? "seat" : "seats"} ×{" "}
                    {formatRwf(pricePerSeat)}
                  </span>
                  <span className="font-semibold text-forest">
                    {formatRwf(maxSeatEarnings)}
                  </span>
                </div>
              )}
              {carryMode !== "people" && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-text">
                    Up to {capacityKg} kg × {formatRwf(pricePerKg)}
                  </span>
                  <span className="font-semibold text-terracotta">
                    {formatRwf(maxParcelEarnings)}
                  </span>
                </div>
              )}
            </div>

            <Separator />

            <div className="tabular-nums-tight flex items-baseline justify-between">
              <span className="text-xs font-medium text-muted-text">
                Up to per trip
              </span>
              <span className="font-heading text-lg font-extrabold text-ink">
                {formatRwf(totalPotentialEarnings)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
