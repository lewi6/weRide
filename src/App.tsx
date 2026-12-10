import { useEffect, useState } from "react"
import {
  ArrowLeftRight,
  ArrowUpDown,
  BadgeCheck,
  Calendar,
  Car,
  Layers,
  Loader2,
  MapPin,
  Package,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DriverOnboarding } from "@/components/you-ride/DriverOnboarding"
import { PostRideForm } from "@/components/you-ride/PostRideForm"
import { TripBookingModal } from "@/components/you-ride/TripBookingModal"
import { TripCard } from "@/components/you-ride/TripCard"
import {
  GOODS_CATEGORIES,
  RWANDA_CITIES,
  type DriverProfile,
  type TravelDay,
  type TripActionIntent,
  type TripData,
  type TripMode,
} from "@/data/trips"
import { useDriverQuery, useTripsQuery } from "@/hooks/useYouRideQueries"
import { cn } from "@/lib/utils"

type AppView = "find" | "post" | "driver"
type SortOption = "earliest" | "seat-price" | "parcel-price" | "rating"
type DayFilter = "all" | TravelDay

const CITY_HINTS: Record<string, string> = {
  Kigali: "Nyabugogo · Remera · Kimironko",
  Musanze: "Centre · Market",
  Huye: "Campus · Town",
  Rubavu: "Gisenyi",
  Rwamagana: "Eastern corridor",
}

const FROM_ITEMS: Record<string, string> = {
  all: "All cities",
  ...Object.fromEntries(RWANDA_CITIES.map((city) => [city, city])),
}

const TO_ITEMS: Record<string, string> = {
  all: "All destinations",
  ...Object.fromEntries(RWANDA_CITIES.map((city) => [city, city])),
}

const DAY_ITEMS: Record<DayFilter, string> = {
  all: "Today & Tomorrow",
  today: "Today",
  tomorrow: "Tomorrow",
}

const SORT_ITEMS: Record<SortOption, string> = {
  earliest: "Earliest departure",
  "seat-price": "Lowest seat fare",
  "parcel-price": "Lowest parcel rate",
  rating: "Highest rated driver",
}

const POPULAR_ROUTES: { label: string; from: string; to: string }[] = [
  { label: "Kigali → Musanze", from: "Kigali", to: "Musanze" },
  { label: "Kigali → Huye", from: "Kigali", to: "Huye" },
  { label: "Kigali → Rubavu", from: "Kigali", to: "Rubavu" },
  { label: "Kigali → Rwamagana", from: "Kigali", to: "Rwamagana" },
  { label: "All Rwanda routes", from: "all", to: "all" },
]

const DRIVER_STORAGE_KEY = "youride_driver_id"

export function App() {
  const [view, setView] = useState<AppView>("find")
  const [savedDriverId, setSavedDriverId] = useState<string | null>(() =>
    window.localStorage.getItem(DRIVER_STORAGE_KEY)
  )
  const [newlyPostedTripId, setNewlyPostedTripId] = useState<string | null>(
    null
  )

  const [fromCity, setFromCity] = useState<string>("Kigali")
  const [toCity, setToCity] = useState<string>("Musanze")
  const [dayFilter, setDayFilter] = useState<DayFilter>("all")
  const [mode, setMode] = useState<TripMode>("both")
  const [sortBy, setSortBy] = useState<SortOption>("earliest")
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [minSeats, setMinSeats] = useState<number>(1)
  const [selectedGoods, setSelectedGoods] = useState<string[]>([])

  const [activeBooking, setActiveBooking] = useState<{
    trip: TripData
    intent: TripActionIntent
  } | null>(null)

  const tripsQuery = useTripsQuery({
    from: fromCity,
    to: toCity,
    day: dayFilter,
    mode,
    verifiedOnly,
    minSeats,
    goods: selectedGoods,
    sort: sortBy,
  })

  const driverQuery = useDriverQuery(savedDriverId)
  const driverProfile: DriverProfile | null = driverQuery.data ?? null

  useEffect(() => {
    if (savedDriverId && driverQuery.isFetched && driverQuery.data === null) {
      window.localStorage.removeItem(DRIVER_STORAGE_KEY)
      setSavedDriverId(null)
    }
  }, [savedDriverId, driverQuery.isFetched, driverQuery.data])

  function handleSaveDriverProfile(profile: DriverProfile) {
    if (profile.id) {
      window.localStorage.setItem(DRIVER_STORAGE_KEY, profile.id)
      setSavedDriverId(profile.id)
    }
  }

  function handleSwapCities() {
    setFromCity(toCity)
    setToCity(fromCity)
  }

  function handleToggleGoodsTag(tag: string) {
    setSelectedGoods((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    )
  }

  function handleResetFilters() {
    setFromCity("all")
    setToCity("all")
    setDayFilter("all")
    setMode("both")
    setSortBy("earliest")
    setVerifiedOnly(false)
    setMinSeats(1)
    setSelectedGoods([])
  }

  function handlePublishTrip(newTrip: TripData) {
    setNewlyPostedTripId(newTrip.id)
  }

  function handleViewPublishedInFeed(trip: TripData) {
    setFromCity(trip.originCity)
    setToCity(trip.destinationCity)
    setDayFilter("all")
    setMode("both")
    setVerifiedOnly(false)
    setMinSeats(1)
    setSelectedGoods([])
    setView("find")
  }

  const filteredTrips = tripsQuery.data?.trips ?? []
  const isInitialTripsLoad = tripsQuery.isPending
  const tripsError =
    tripsQuery.error instanceof Error
      ? tripsQuery.error.message
      : tripsQuery.isError
        ? "Could not reach the YouRide API server."
        : null

  const activeFilterCount =
    (verifiedOnly ? 1 : 0) +
    (minSeats > 1 && mode !== "goods" ? 1 : 0) +
    (mode !== "people" ? selectedGoods.length : 0) +
    (dayFilter !== "all" ? 1 : 0)

  const routeHeading =
    fromCity === "all" && toCity === "all"
      ? "All Rwanda intercity trips"
      : `${fromCity === "all" ? "Any city" : fromCity} → ${toCity === "all" ? "Any destination" : toCity}`

  return (
    <div className="min-h-svh bg-cream text-ink">
      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      {/* Persistent Brand & Primary Navigation Bar */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Brand Lockup */}
            <button
              type="button"
              onClick={() => setView("find")}
              className="flex cursor-pointer items-center gap-2.5 text-left"
            >
              <span className="inline-flex size-8 items-center justify-center rounded-xl bg-forest font-heading text-xs font-extrabold tracking-tight text-primary-foreground">
                YR
              </span>
              <div className="flex flex-col">
                <span className="font-heading text-base leading-none font-bold tracking-tight text-ink">
                  YouRide
                </span>
                <span className="mt-0.5 text-xs text-muted-text">
                  Rwanda intercity rides &amp; parcels
                </span>
              </div>
            </button>

            {/* Primary Navigation */}
            <nav
              aria-label="Primary navigation"
              className="flex flex-wrap items-center gap-1.5"
            >
              <Button
                type="button"
                variant={view === "find" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("find")}
                aria-current={view === "find" ? "page" : undefined}
                className={cn(
                  "h-9 rounded-xl px-3.5 text-xs font-semibold",
                  view === "find"
                    ? "bg-forest text-primary-foreground hover:bg-forest-hover"
                    : "text-muted-text hover:bg-cream hover:text-ink"
                )}
              >
                <Search data-icon="inline-start" />
                Find a trip
              </Button>

              <Button
                type="button"
                variant={view === "post" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("post")}
                aria-current={view === "post" ? "page" : undefined}
                className={cn(
                  "h-9 rounded-xl px-3.5 text-xs font-semibold",
                  view === "post"
                    ? "bg-forest text-primary-foreground hover:bg-forest-hover"
                    : "text-muted-text hover:bg-cream hover:text-ink"
                )}
              >
                <PlusCircle data-icon="inline-start" />
                Post a ride
              </Button>

              <Button
                type="button"
                variant={view === "driver" ? "default" : "outline"}
                size="sm"
                onClick={() => setView("driver")}
                aria-current={view === "driver" ? "page" : undefined}
                className={cn(
                  "h-9 rounded-xl px-3.5 text-xs font-semibold",
                  view === "driver"
                    ? "bg-forest text-primary-foreground hover:bg-forest-hover"
                    : driverProfile
                      ? "border-forest/30 bg-sage-muted text-forest hover:bg-sage"
                      : "border-border bg-card text-ink hover:border-forest/40 hover:bg-sage-muted hover:text-forest"
                )}
              >
                {driverProfile ? (
                  <>
                    <BadgeCheck data-icon="inline-start" />
                    {driverProfile.displayName} · Driver
                  </>
                ) : (
                  <>
                    <Car data-icon="inline-start" />
                    Become a driver
                  </>
                )}
              </Button>
            </nav>
          </div>

          {/* Route Search Bar (Shown on Find a Trip view) */}
          {view === "find" && (
            <>
              <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-border bg-cream p-2.5 md:grid-cols-[1fr_auto_1fr_minmax(190px,auto)]">
                {/* From city */}
                <Select
                  value={fromCity}
                  items={FROM_ITEMS}
                  onValueChange={(value) => {
                    if (value) setFromCity(value)
                  }}
                >
                  <SelectTrigger
                    aria-label="Departure city"
                    className="h-auto! min-h-14 w-full cursor-pointer rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-none transition-colors hover:border-ink/25 data-popup-open:border-forest data-popup-open:ring-2 data-popup-open:ring-forest/15"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <MapPin className="size-4 shrink-0 text-forest" />
                      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                        <span className="text-[11px] leading-none font-semibold tracking-wider text-muted-text uppercase">
                          From
                        </span>
                        <SelectValue className="font-heading text-sm font-semibold text-ink" />
                      </div>
                    </div>
                  </SelectTrigger>
                  <SelectContent
                    align="start"
                    sideOffset={6}
                    alignItemWithTrigger={false}
                    className="min-w-60 rounded-xl border border-border bg-card p-1 shadow-lg ring-0"
                  >
                    <SelectGroup>
                      <SelectLabel className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-muted-text uppercase">
                        Departure city
                      </SelectLabel>
                      <SelectItem
                        value="all"
                        className="cursor-pointer rounded-lg px-2.5 py-2"
                      >
                        <div className="flex flex-col">
                          <span className="font-heading text-sm font-semibold text-ink">
                            All cities
                          </span>
                          <span className="text-xs text-muted-text">
                            Every Rwanda departure point
                          </span>
                        </div>
                      </SelectItem>
                    </SelectGroup>
                    <SelectSeparator />
                    <SelectGroup>
                      {RWANDA_CITIES.map((city) => (
                        <SelectItem
                          key={city}
                          value={city}
                          className="cursor-pointer rounded-lg px-2.5 py-2"
                        >
                          <div className="flex flex-col">
                            <span className="font-heading text-sm font-semibold text-ink">
                              {city}
                            </span>
                            <span className="text-xs text-muted-text">
                              {CITY_HINTS[city]}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>

                {/* Swap button */}
                <div className="flex items-center justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleSwapCities}
                    aria-label="Swap departure and destination cities"
                    className="yr-btn size-10 rounded-xl border-border bg-card text-muted-text hover:border-forest/40 hover:text-forest"
                  >
                    <ArrowLeftRight />
                  </Button>
                </div>

                {/* To city */}
                <Select
                  value={toCity}
                  items={TO_ITEMS}
                  onValueChange={(value) => {
                    if (value) setToCity(value)
                  }}
                >
                  <SelectTrigger
                    aria-label="Destination city"
                    className="h-auto! min-h-14 w-full cursor-pointer rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-none transition-colors hover:border-ink/25 data-popup-open:border-terracotta data-popup-open:ring-2 data-popup-open:ring-terracotta/15"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <MapPin className="size-4 shrink-0 text-terracotta" />
                      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                        <span className="text-[11px] leading-none font-semibold tracking-wider text-muted-text uppercase">
                          To
                        </span>
                        <SelectValue className="font-heading text-sm font-semibold text-ink" />
                      </div>
                    </div>
                  </SelectTrigger>
                  <SelectContent
                    align="start"
                    sideOffset={6}
                    alignItemWithTrigger={false}
                    className="min-w-60 rounded-xl border border-border bg-card p-1 shadow-lg ring-0"
                  >
                    <SelectGroup>
                      <SelectLabel className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-muted-text uppercase">
                        Destination city
                      </SelectLabel>
                      <SelectItem
                        value="all"
                        className="cursor-pointer rounded-lg px-2.5 py-2"
                      >
                        <div className="flex flex-col">
                          <span className="font-heading text-sm font-semibold text-ink">
                            All destinations
                          </span>
                          <span className="text-xs text-muted-text">
                            Every intercity arrival stop
                          </span>
                        </div>
                      </SelectItem>
                    </SelectGroup>
                    <SelectSeparator />
                    <SelectGroup>
                      {RWANDA_CITIES.map((city) => (
                        <SelectItem
                          key={city}
                          value={city}
                          className="cursor-pointer rounded-lg px-2.5 py-2"
                        >
                          <div className="flex flex-col">
                            <span className="font-heading text-sm font-semibold text-ink">
                              {city}
                            </span>
                            <span className="text-xs text-muted-text">
                              {CITY_HINTS[city]}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>

                {/* Day selector */}
                <Select
                  value={dayFilter}
                  items={DAY_ITEMS}
                  onValueChange={(value) => {
                    if (
                      value === "all" ||
                      value === "today" ||
                      value === "tomorrow"
                    ) {
                      setDayFilter(value)
                    }
                  }}
                >
                  <SelectTrigger
                    aria-label="Travel day"
                    className="h-auto! min-h-14 w-full cursor-pointer rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-none transition-colors hover:border-ink/25 data-popup-open:border-forest data-popup-open:ring-2 data-popup-open:ring-forest/15"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <Calendar className="size-4 shrink-0 text-muted-text" />
                      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                        <span className="text-[11px] leading-none font-semibold tracking-wider text-muted-text uppercase">
                          When
                        </span>
                        <SelectValue className="font-heading text-sm font-semibold text-ink" />
                      </div>
                    </div>
                  </SelectTrigger>
                  <SelectContent
                    align="end"
                    sideOffset={6}
                    alignItemWithTrigger={false}
                    className="min-w-48 rounded-xl border border-border bg-card p-1 shadow-lg ring-0"
                  >
                    <SelectGroup>
                      <SelectLabel className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-muted-text uppercase">
                        Departure day
                      </SelectLabel>
                      <SelectItem
                        value="all"
                        className="cursor-pointer rounded-lg px-2.5 py-2 font-medium"
                      >
                        Today &amp; Tomorrow
                      </SelectItem>
                      <SelectItem
                        value="today"
                        className="cursor-pointer rounded-lg px-2.5 py-2 font-medium"
                      >
                        Today
                      </SelectItem>
                      <SelectItem
                        value="tomorrow"
                        className="cursor-pointer rounded-lg px-2.5 py-2 font-medium"
                      >
                        Tomorrow
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Quick Popular Corridor Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pb-1">
                <span className="mr-1 text-xs font-medium text-muted-text">
                  Popular:
                </span>
                {POPULAR_ROUTES.map((route) => {
                  const active =
                    fromCity === route.from && toCity === route.to
                  return (
                    <button
                      key={route.label}
                      type="button"
                      onClick={() => {
                        setFromCity(route.from)
                        setToCity(route.to)
                      }}
                      aria-pressed={active}
                      className={cn(
                        "h-7 rounded-full border px-3 text-xs font-medium transition-colors",
                        active
                          ? "border-forest/30 bg-sage text-forest"
                          : "border-border bg-cream text-muted-text hover:border-ink/25 hover:text-ink"
                      )}
                    >
                      {route.label}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Active View */}
      <div id="main-content">
        {view === "driver" && (
          <DriverOnboarding
            existingDriver={driverProfile}
            onComplete={handleSaveDriverProfile}
            onGoToPostRide={() => setView("post")}
          />
        )}

        {view === "post" && (
          <PostRideForm
            driver={driverProfile}
            onGoToOnboarding={() => setView("driver")}
            onPublishTrip={handlePublishTrip}
            onViewPublishedInFeed={handleViewPublishedInFeed}
          />
        )}

        {view === "find" && (
          <>
            {/* Sticky Travel Mode & Sort Control Bar */}
            <div className="sticky top-0 z-20 border-b border-border bg-cream/92 backdrop-blur-md">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
                <Tabs
                  value={mode}
                  onValueChange={(value) => {
                    if (
                      value === "both" ||
                      value === "people" ||
                      value === "goods"
                    ) {
                      setMode(value)
                    }
                  }}
                  className="w-full sm:w-auto"
                >
                  <TabsList className="flex h-11 w-full rounded-xl bg-card p-1 ring-1 ring-border sm:inline-flex sm:h-10 sm:w-auto">
                    <TabsTrigger
                      value="both"
                      className="h-9 flex-1 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-text hover:text-ink data-active:bg-forest data-active:text-primary-foreground! data-active:shadow-xs data-active:hover:text-primary-foreground! sm:h-8 sm:flex-initial sm:px-3.5"
                    >
                      <Layers className="hidden size-3.5 sm:block" />
                      <span className="sm:hidden">Both</span>
                      <span className="hidden sm:inline">
                        Both (Seats + Goods)
                      </span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="people"
                      className="h-9 flex-1 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-text hover:text-ink data-active:bg-forest data-active:text-primary-foreground! data-active:shadow-xs data-active:hover:text-primary-foreground! sm:h-8 sm:flex-initial sm:px-3.5"
                    >
                      <Users className="hidden size-3.5 sm:block" />
                      <span>People Only</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="goods"
                      className="h-9 flex-1 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-text hover:text-ink data-active:bg-terracotta data-active:text-goods-foreground! data-active:shadow-xs data-active:hover:text-goods-foreground! sm:h-8 sm:flex-initial sm:px-3.5"
                    >
                      <Package className="hidden size-3.5 sm:block" />
                      <span>Goods Only</span>
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                {/* Custom shadcn Sort Dropdown */}
                <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
                  <span className="text-xs font-medium text-muted-text sm:hidden">
                    {filteredTrips.length}{" "}
                    {filteredTrips.length === 1 ? "trip" : "trips"}
                  </span>
                  <Select
                    value={sortBy}
                    items={SORT_ITEMS}
                    onValueChange={(value) => {
                      if (
                        value === "earliest" ||
                        value === "seat-price" ||
                        value === "parcel-price" ||
                        value === "rating"
                      ) {
                        setSortBy(value)
                      }
                    }}
                  >
                    <SelectTrigger
                      aria-label="Sort trips by"
                      className="h-10! min-w-48 cursor-pointer rounded-xl border border-border bg-card px-3 text-xs font-semibold text-ink shadow-none transition-colors hover:border-ink/25 data-popup-open:border-forest data-popup-open:ring-2 data-popup-open:ring-forest/15 sm:h-9!"
                    >
                      <div className="flex items-center gap-2">
                        <ArrowUpDown className="size-3.5 shrink-0 text-muted-text" />
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent
                      align="end"
                      sideOffset={6}
                      alignItemWithTrigger={false}
                      className="min-w-52 rounded-xl border border-border bg-card p-1 shadow-lg ring-0"
                    >
                      <SelectGroup>
                        <SelectLabel className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-muted-text uppercase">
                          Sort results
                        </SelectLabel>
                        <SelectItem
                          value="earliest"
                          className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium"
                        >
                          Earliest departure
                        </SelectItem>
                        <SelectItem
                          value="seat-price"
                          className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium"
                        >
                          Lowest seat fare
                        </SelectItem>
                        <SelectItem
                          value="parcel-price"
                          className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium"
                        >
                          Lowest parcel rate
                        </SelectItem>
                        <SelectItem
                          value="rating"
                          className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium"
                        >
                          Highest rated driver
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Main Search Layout: Filter Sidebar + Classic Timeline Trip Feed */}
            <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[264px_minmax(0,1fr)]">
                {/* Left Filter Sidebar */}
                <aside
                  aria-label="Trip filters"
                  className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="size-4 text-forest" />
                      <h2 className="font-heading text-sm font-bold text-ink">
                        Filters
                      </h2>
                      {activeFilterCount > 0 && (
                        <Badge className="h-5 rounded-full bg-sage px-2 text-xs font-semibold text-forest">
                          {activeFilterCount}
                        </Badge>
                      )}
                    </div>
                    {(activeFilterCount > 0 ||
                      fromCity !== "all" ||
                      toCity !== "all") && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-muted-text hover:text-ink"
                      >
                        <RotateCcw className="size-3" />
                        Reset
                      </button>
                    )}
                  </div>

                  <Separator />

                  {/* Verified Driver Toggle */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                        <ShieldCheck className="size-3.5 text-forest" />
                        Verified drivers only
                      </span>
                      <span className="text-xs text-muted-text">
                        ID &amp; vehicle checked
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={verifiedOnly}
                      aria-label="Filter by verified drivers only"
                      onClick={() => setVerifiedOnly((prev) => !prev)}
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                        verifiedOnly ? "bg-forest" : "bg-border"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block size-4 rounded-full bg-card shadow-xs transition-transform",
                          verifiedOnly ? "translate-x-6" : "translate-x-1"
                        )}
                      />
                    </button>
                  </div>

                  {/* Minimum Seats Filter */}
                  {mode !== "goods" && (
                    <>
                      <Separator />
                      <div className="flex flex-col gap-2.5">
                        <span className="text-xs font-semibold text-ink">
                          Minimum seats needed
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((count) => {
                            const active = minSeats === count
                            return (
                              <button
                                key={count}
                                type="button"
                                onClick={() => setMinSeats(count)}
                                aria-pressed={active}
                                className={cn(
                                  "h-9 rounded-lg border text-xs font-semibold transition-colors",
                                  active
                                    ? "border-forest bg-sage text-forest"
                                    : "border-border bg-cream text-muted-text hover:text-ink"
                                )}
                              >
                                {count}+
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Accepted Goods Filter */}
                  {mode !== "people" && (
                    <>
                      <Separator />
                      <div className="flex flex-col gap-2.5">
                        <span className="text-xs font-semibold text-ink">
                          Parcel types accepted
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {GOODS_CATEGORIES.map((category) => {
                            const active = selectedGoods.includes(category)
                            return (
                              <button
                                key={category}
                                type="button"
                                onClick={() => handleToggleGoodsTag(category)}
                                aria-pressed={active}
                                className={cn(
                                  "h-8 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                                  active
                                    ? "border-terracotta bg-terracotta-soft text-terracotta"
                                    : "border-border bg-cream text-muted-text hover:text-ink"
                                )}
                              >
                                {category}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </aside>

                {/* Right Feed Column */}
                <section
                  aria-label="Available trips"
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <h1 className="font-heading text-xl font-bold tracking-tight text-ink">
                        {routeHeading}
                      </h1>
                      <p className="text-xs text-muted-text">
                        Showing {filteredTrips.length}{" "}
                        {filteredTrips.length === 1
                          ? "available trip"
                          : "available trips"}
                        {mode === "people"
                          ? " with passenger seats"
                          : mode === "goods"
                            ? " accepting parcels"
                            : " for seats and parcels"}
                      </p>
                    </div>
                  </div>

                  {tripsError ? (
                    <div
                      role="alert"
                      className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-card px-6 py-10 text-center"
                    >
                      <h2 className="font-heading text-base font-bold text-ink">
                        Could not load trips from server
                      </h2>
                      <p className="max-w-sm text-sm text-muted-text">
                        {tripsError}
                      </p>
                      <Button
                        type="button"
                        onClick={() => void tripsQuery.refetch()}
                        className="yr-btn h-10 rounded-xl bg-forest px-5 text-xs font-semibold text-primary-foreground hover:bg-forest-hover"
                      >
                        Retry connection
                      </Button>
                    </div>
                  ) : isInitialTripsLoad ? (
                    <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-border bg-card px-6 py-12 text-sm text-muted-text">
                      <Loader2 className="size-4 animate-spin text-forest" />
                      Loading Rwanda intercity departures...
                    </div>
                  ) : filteredTrips.length > 0 ? (
                    <div
                      className={cn(
                        "flex flex-col gap-4 transition-opacity",
                        tripsQuery.isPlaceholderData && "opacity-70"
                      )}
                    >
                      {filteredTrips.map((trip) => {
                        const isJustPosted = trip.id === newlyPostedTripId
                        return (
                          <div key={trip.id} className="flex flex-col gap-1.5">
                            {isJustPosted && (
                              <div className="flex items-center gap-1.5 px-1">
                                <Badge className="h-5 rounded-full bg-forest px-2 text-[11px] font-semibold text-primary-foreground">
                                  Just posted by you
                                </Badge>
                              </div>
                            )}
                            <TripCard
                              trip={trip}
                              mode={mode}
                              className={
                                isJustPosted
                                  ? "border-forest/50 ring-2 ring-forest/15"
                                  : undefined
                              }
                              onSelect={(intent, selectedTrip) =>
                                setActiveBooking({
                                  trip: selectedTrip,
                                  intent,
                                })
                              }
                            />
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-6 py-12 text-center">
                      <div className="flex size-11 items-center justify-center rounded-full bg-cream text-muted-text">
                        <MapPin className="size-5" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h2 className="font-heading text-base font-bold text-ink">
                          No matching trips found
                        </h2>
                        <p className="max-w-sm text-sm text-muted-text">
                          Try clearing one of your filters, or post your own
                          ride on this route.
                        </p>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleResetFilters}
                          className="yr-btn h-10 rounded-xl border-border bg-card px-4 text-xs font-semibold text-ink"
                        >
                          <RotateCcw data-icon="inline-start" />
                          Show all trips
                        </Button>
                        <Button
                          type="button"
                          onClick={() => setView("post")}
                          className="yr-btn h-10 rounded-xl bg-forest px-4 text-xs font-semibold text-primary-foreground hover:bg-forest-hover"
                        >
                          <PlusCircle data-icon="inline-start" />
                          Post a ride
                        </Button>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </main>
          </>
        )}
      </div>

      {/* Interactive Seat / Parcel Booking Modal */}
      <TripBookingModal
        trip={activeBooking?.trip ?? null}
        initialIntent={activeBooking?.intent ?? "trip"}
        onClose={() => setActiveBooking(null)}
      />
    </div>
  )
}

export default App
