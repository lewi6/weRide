import { useState } from "react"
import {
  ArrowRight,
  BadgeCheck,
  Car,
  ChevronRight,
  Clock,
  Package,
  PackageCheck,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

export type TripMode = "both" | "people" | "goods"

export type TripActionIntent = "seat" | "goods" | "trip"

export interface TripData {
  id: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  duration: string
  driver: {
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
  }
  goods: {
    capacityKg: number
    pricePerKg: number
    currency: string
    acceptedGoods: string[]
  }
}

export interface TripCardProps {
  trip: TripData
  mode: TripMode
  onAction?: (intent: TripActionIntent, trip: TripData) => void
  className?: string
}

export const SAMPLE_RWANDA_TRIP: TripData = {
  id: "yr-kgl-msz-0830",
  origin: "Kigali (Nyabugogo)",
  destination: "Musanze",
  departureTime: "08:30",
  arrivalTime: "10:45",
  duration: "2h 15m",
  driver: {
    name: "Eric M.",
    initials: "EM",
    rating: 4.9,
    verified: true,
    vehicle: "Toyota Corolla",
  },
  people: {
    seatsAvailable: 3,
    pricePerSeat: 3500,
    currency: "RWF",
  },
  goods: {
    capacityKg: 25,
    pricePerKg: 500,
    currency: "RWF",
    acceptedGoods: ["Documents", "Small Parcels", "Groceries"],
  },
}

function formatPrice(amount: number, currency: string) {
  return `${amount.toLocaleString("en-US")} ${currency}`
}

/* -------------------------------------------------------------------------- */
/* Option 1 — Classic Timeline (BlaBlaCar style)                              */
/* -------------------------------------------------------------------------- */
export function ClassicTimelineTripCard({
  trip,
  mode,
  onAction,
  className,
}: TripCardProps) {
  const showPeople = mode === "both" || mode === "people"
  const showGoods = mode === "both" || mode === "goods"

  const ctaIntent: TripActionIntent =
    mode === "goods" ? "goods" : mode === "people" ? "seat" : "trip"
  const ctaLabel =
    mode === "goods"
      ? "Send parcel"
      : mode === "people"
        ? "Book seat"
        : "Select trip"

  return (
    <Card
      className={cn(
        "yr-card gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0",
        className
      )}
    >
      {/* Top capacity badges */}
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {showPeople && (
            <Badge
              variant="secondary"
              className="h-6 gap-1 rounded-full bg-sage px-2.5 text-xs font-medium text-forest"
            >
              <Users className="size-3" />
              {trip.people.seatsAvailable} seats
            </Badge>
          )}
          {showGoods && (
            <Badge
              variant="secondary"
              className="h-6 gap-1 rounded-full bg-terracotta-soft px-2.5 text-xs font-medium text-terracotta"
            >
              <Package className="size-3" />
              {trip.goods.capacityKg} kg
            </Badge>
          )}
        </div>
        <span className="text-xs font-medium text-muted-text">
          Direct intercity
        </span>
      </CardHeader>

      {/* Main Timeline + Right-Aligned Pricing Stack */}
      <CardContent className="flex flex-col gap-4 px-5 pb-4">
        <div className="flex items-stretch justify-between gap-4">
          {/* Vertical dotted timeline */}
          <div className="flex min-w-0 flex-1 items-stretch gap-3">
            {/* Times column */}
            <div className="tabular-nums-tight flex flex-col justify-between py-0.5 text-sm font-semibold text-ink">
              <span>{trip.departureTime}</span>
              <span className="text-xs font-normal text-muted-text">
                {trip.duration}
              </span>
              <span className="text-muted-text">{trip.arrivalTime}</span>
            </div>

            {/* Dotted line track */}
            <div className="flex flex-col items-center py-1.5" aria-hidden="true">
              <span className="size-2.5 shrink-0 rounded-full border-2 border-forest bg-card" />
              <span className="my-1 w-0 flex-1 border-l-2 border-dotted border-forest/35" />
              <span className="size-2.5 shrink-0 rounded-full bg-forest" />
            </div>

            {/* Locations column */}
            <div className="flex min-w-0 flex-col justify-between py-0.5">
              <div className="truncate font-heading text-[15px] font-semibold text-ink">
                {trip.origin}
              </div>
              <div className="truncate font-heading text-[15px] font-semibold text-ink">
                {trip.destination}
              </div>
            </div>
          </div>

          {/* Right-aligned RWF pricing stack */}
          <div className="tabular-nums-tight flex shrink-0 flex-col items-end justify-center gap-2 text-right">
            {showPeople && (
              <div className="flex flex-col items-end">
                <span className="font-heading text-lg leading-none font-bold text-forest">
                  {formatPrice(trip.people.pricePerSeat, trip.people.currency)}
                </span>
                <span className="mt-1 text-xs font-medium text-muted-text">
                  per seat
                </span>
              </div>
            )}

            {showPeople && showGoods && (
              <Separator className="w-16 bg-border" />
            )}

            {showGoods && (
              <div className="flex flex-col items-end">
                <span
                  className={cn(
                    "font-heading leading-none font-bold text-terracotta",
                    mode === "goods" ? "text-lg" : "text-sm"
                  )}
                >
                  {formatPrice(trip.goods.pricePerKg, trip.goods.currency)}
                </span>
                <span className="mt-0.5 text-xs font-medium text-muted-text">
                  per kg
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Accepted goods tags */}
        {showGoods && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-cream/85 px-3 py-2">
            <span className="mr-0.5 inline-flex items-center gap-1 text-xs font-medium text-muted-text">
              <PackageCheck className="size-3.5 text-terracotta" />
              Accepts:
            </span>
            {trip.goods.acceptedGoods.map((item) => (
              <Badge
                key={item}
                variant="outline"
                className="h-5 rounded-md border-terracotta-border/80 bg-card px-2 text-xs font-normal text-ink"
              >
                {item}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      <Separator />

      {/* Driver Row + CTA */}
      <CardFooter className="flex items-center justify-between gap-3 rounded-b-2xl border-t-0 bg-transparent px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar className="size-9 border border-border">
            <AvatarFallback className="bg-sage font-heading text-xs font-semibold text-forest">
              {trip.driver.initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold text-ink">
                {trip.driver.name}
              </span>
              {trip.driver.verified && (
                <BadgeCheck
                  className="size-4 shrink-0 text-forest"
                  aria-label="Verified driver"
                />
              )}
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-ink">
                <Star className="size-3 fill-terracotta text-terracotta" />
                {trip.driver.rating.toFixed(1)}
              </span>
            </div>
            <span className="truncate text-xs text-muted-text">
              {trip.driver.vehicle}
            </span>
          </div>
        </div>

        <Button
          size="sm"
          onClick={() => onAction?.(ctaIntent, trip)}
          className={cn(
            "yr-btn h-10 shrink-0 rounded-xl px-4 text-xs font-semibold sm:h-9",
            mode === "goods"
              ? "bg-terracotta text-goods-foreground hover:bg-terracotta-hover"
              : "bg-forest text-primary-foreground hover:bg-forest-hover"
          )}
        >
          {ctaLabel}
          <ChevronRight data-icon="inline-end" className="yr-arrow" />
        </Button>
      </CardFooter>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Option 2 — Split-Capacity Ticket (Boarding-pass aesthetic)                 */
/* -------------------------------------------------------------------------- */
export function SplitCapacityTicketCard({
  trip,
  mode,
  onAction,
  className,
}: TripCardProps) {
  const showPeople = mode === "both" || mode === "people"
  const showGoods = mode === "both" || mode === "goods"

  return (
    <Card
      className={cn(
        "yr-card relative gap-0 overflow-visible rounded-2xl border border-border bg-card py-0 shadow-none ring-0",
        className
      )}
    >
      {/* Upper Boarding Pass Header */}
      <CardHeader className="flex flex-col gap-3 px-5 pt-5 pb-4">
        <div className="flex items-baseline justify-between gap-3">
          <div className="tabular-nums-tight flex items-baseline gap-2">
            <span className="font-heading text-3xl leading-none font-extrabold tracking-tight text-ink">
              {trip.departureTime}
            </span>
            <span className="text-xs font-medium text-muted-text">
              → {trip.arrivalTime}
            </span>
          </div>
          <Badge
            variant="outline"
            className="h-6 rounded-full border-border bg-cream px-2.5 text-xs font-semibold text-ink"
          >
            <Clock className="size-3 text-muted-text" />
            {trip.duration}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span className="truncate font-heading text-[15px]">
            {trip.origin}
          </span>
          <ArrowRight className="size-4 shrink-0 text-muted-text" />
          <span className="truncate font-heading text-[15px]">
            {trip.destination}
          </span>
        </div>

        {/* Slim driver identity strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-muted-text">
          <div className="flex items-center gap-2">
            <Avatar size="sm" className="border border-border">
              <AvatarFallback className="bg-sage font-heading text-[10px] font-bold text-forest">
                {trip.driver.initials}
              </AvatarFallback>
            </Avatar>
            <span className="font-semibold text-ink">{trip.driver.name}</span>
            {trip.driver.verified && (
              <BadgeCheck
                className="size-3.5 text-forest"
                aria-label="Verified driver"
              />
            )}
            <span className="inline-flex items-center gap-0.5 font-medium text-ink">
              <Star className="size-3 fill-terracotta text-terracotta" />
              {trip.driver.rating.toFixed(1)}
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <Car className="size-3.5 text-muted-text" />
            {trip.driver.vehicle}
          </span>
        </div>
      </CardHeader>

      {/* Perforated ticket divider with side notches */}
      <div className="relative flex items-center px-5" aria-hidden="true">
        <span className="absolute -left-2.5 size-5 rounded-full border-r border-border bg-[var(--ticket-notch-bg,var(--cream))]" />
        <div className="w-full border-t border-dashed border-border" />
        <span className="absolute -right-2.5 size-5 rounded-full border-l border-border bg-[var(--ticket-notch-bg,var(--cream))]" />
      </div>

      {/* Lower Split Capacity Panel */}
      <CardContent className="p-4 pt-4">
        <div
          className={cn(
            "grid gap-3",
            mode === "both" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
          )}
        >
          {showPeople && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-sage bg-sage-muted/80 p-3.5">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-forest uppercase">
                    <Users className="size-3.5" />
                    Passengers
                  </span>
                  <Badge className="h-5 rounded-full bg-sage px-2 text-xs font-semibold text-forest">
                    {trip.people.seatsAvailable} seats
                  </Badge>
                </div>
                <div className="tabular-nums-tight pt-1">
                  <span className="font-heading text-xl font-bold text-ink">
                    {formatPrice(
                      trip.people.pricePerSeat,
                      trip.people.currency
                    )}
                  </span>
                  <span className="ml-1 text-xs text-muted-text">/ seat</span>
                </div>
              </div>

              <Button
                size="sm"
                onClick={() => onAction?.("seat", trip)}
                className="yr-btn h-10 w-full rounded-lg bg-forest text-xs font-semibold text-primary-foreground hover:bg-forest-hover sm:h-9"
              >
                Book seat
              </Button>
            </div>
          )}

          {showGoods && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-terracotta-border/80 bg-terracotta-tint p-3.5">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-terracotta uppercase">
                    <Package className="size-3.5" />
                    Parcels
                  </span>
                  <Badge className="h-5 rounded-full bg-terracotta-soft px-2 text-xs font-semibold text-terracotta">
                    {trip.goods.capacityKg} kg
                  </Badge>
                </div>
                <div className="tabular-nums-tight pt-1">
                  <span className="font-heading text-xl font-bold text-ink">
                    {formatPrice(trip.goods.pricePerKg, trip.goods.currency)}
                  </span>
                  <span className="ml-1 text-xs text-muted-text">/ kg</span>
                </div>
                <p className="text-xs leading-snug text-muted-text">
                  {trip.goods.acceptedGoods.join(" · ")}
                </p>
              </div>

              <Button
                size="sm"
                onClick={() => onAction?.("goods", trip)}
                className="yr-btn h-10 w-full rounded-lg bg-terracotta text-xs font-semibold text-goods-foreground hover:bg-terracotta-hover sm:h-9"
              >
                Send goods
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Option 3 — Compact High-Density List (Mobile search list optimized)        */
/* -------------------------------------------------------------------------- */
export function CompactListTripCard({
  trip,
  mode,
  onAction,
  className,
}: TripCardProps) {
  const showPeople = mode === "both" || mode === "people"
  const showGoods = mode === "both" || mode === "goods"

  const ctaIntent: TripActionIntent =
    mode === "goods" ? "goods" : mode === "people" ? "seat" : "trip"
  const ctaLabel =
    mode === "goods"
      ? "Send parcel"
      : mode === "people"
        ? "Book seat"
        : "View trip"

  return (
    <Card
      className={cn(
        "yr-card gap-0 rounded-xl border border-border bg-card py-0 shadow-none ring-0",
        className
      )}
    >
      <CardContent className="flex flex-col gap-2.5 px-4 py-3.5">
        {/* Inline route + departure row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="tabular-nums-tight shrink-0 rounded-md bg-cream px-2 py-0.5 font-heading text-sm font-bold text-ink ring-1 ring-border">
              {trip.departureTime}
            </span>
            <div className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-ink">
              <span className="truncate">{trip.origin}</span>
              <ArrowRight className="size-3.5 shrink-0 text-muted-text" />
              <span className="truncate">{trip.destination}</span>
            </div>
          </div>
          <span className="shrink-0 text-xs font-medium text-muted-text">
            {trip.duration}
          </span>
        </div>

        {/* Compact pill metrics for seats & kg */}
        <div className="flex flex-wrap items-center gap-1.5">
          {showPeople && (
            <Badge
              variant="secondary"
              className="tabular-nums-tight h-6 gap-1.5 rounded-full bg-sage px-2.5 text-xs font-semibold text-forest"
            >
              <Users className="size-3" />
              <span>{trip.people.seatsAvailable} seats</span>
              <span className="text-forest/40">·</span>
              <span>
                {formatPrice(trip.people.pricePerSeat, trip.people.currency)}
              </span>
            </Badge>
          )}

          {showGoods && (
            <Badge
              variant="secondary"
              className="tabular-nums-tight h-6 gap-1.5 rounded-full bg-terracotta-soft px-2.5 text-xs font-semibold text-terracotta"
            >
              <Package className="size-3" />
              <span>{trip.goods.capacityKg} kg</span>
              <span className="text-terracotta/40">·</span>
              <span>
                {formatPrice(trip.goods.pricePerKg, trip.goods.currency)}/kg
              </span>
            </Badge>
          )}
        </div>

        {/* Inline accepted goods micro-strip */}
        {showGoods && (
          <div className="flex items-center gap-1.5 text-xs text-muted-text">
            <PackageCheck className="size-3.5 shrink-0 text-terracotta" />
            <span className="truncate">
              {trip.goods.acceptedGoods.join(", ")}
            </span>
          </div>
        )}
      </CardContent>

      <Separator />

      {/* Slim driver + action footer */}
      <CardFooter className="flex items-center justify-between gap-2 rounded-b-xl border-t-0 bg-cream/40 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <Avatar size="sm" className="border border-border">
            <AvatarFallback className="bg-sage font-heading text-[10px] font-bold text-forest">
              {trip.driver.initials}
            </AvatarFallback>
          </Avatar>
          <span className="truncate font-semibold text-ink">
            {trip.driver.name}
          </span>
          {trip.driver.verified && (
            <BadgeCheck
              className="size-3.5 shrink-0 text-forest"
              aria-label="Verified driver"
            />
          )}
          <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-ink">
            <Star className="size-3 fill-terracotta text-terracotta" />
            {trip.driver.rating.toFixed(1)}
          </span>
          <span className="hidden truncate text-muted-text sm:inline">
            · {trip.driver.vehicle}
          </span>
        </div>

        <Button
          size="xs"
          onClick={() => onAction?.(ctaIntent, trip)}
          className={cn(
            "yr-btn h-9 shrink-0 rounded-lg px-3 text-xs font-semibold sm:h-8",
            mode === "goods"
              ? "bg-terracotta text-goods-foreground hover:bg-terracotta-hover"
              : "bg-forest text-primary-foreground hover:bg-forest-hover"
          )}
        >
          {ctaLabel}
          <ChevronRight data-icon="inline-end" className="yr-arrow" />
        </Button>
      </CardFooter>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Option 4 — Driver-First Trust Card                                         */
/* -------------------------------------------------------------------------- */
export function DriverFirstTrustCard({
  trip,
  mode,
  onAction,
  className,
}: TripCardProps) {
  const showPeople = mode === "both" || mode === "people"
  const showGoods = mode === "both" || mode === "goods"

  return (
    <Card
      className={cn(
        "yr-card gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0",
        className
      )}
    >
      {/* Prominent Driver Header */}
      <CardHeader className="flex flex-row items-center justify-between gap-3 px-5 pt-5 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative shrink-0">
            <Avatar size="lg" className="size-12 border-2 border-sage">
              <AvatarFallback className="bg-forest font-heading text-sm font-bold text-primary-foreground">
                {trip.driver.initials}
              </AvatarFallback>
            </Avatar>
            {trip.driver.verified && (
              <span
                className="absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full bg-sage ring-2 ring-card"
                title="Verified Driver"
              >
                <ShieldCheck className="size-3.5 text-forest" />
              </span>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate font-heading text-base font-bold text-ink">
                {trip.driver.name}
              </span>
              {trip.driver.verified && (
                <Badge
                  variant="secondary"
                  className="h-5 gap-1 rounded-full bg-sage px-2 text-xs font-semibold text-forest"
                >
                  <ShieldCheck className="size-3" />
                  Verified
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-text">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star className="size-3.5 fill-terracotta text-terracotta" />
                {trip.driver.rating.toFixed(1)} rating
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Car className="size-3.5" />
                {trip.driver.vehicle}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      {/* Tinted Route & Capacity Summary Box */}
      <CardContent className="flex flex-col gap-4 px-5 pb-5">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-cream/90 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="tabular-nums-tight flex items-center gap-2">
              <span className="font-heading text-lg font-bold text-ink">
                {trip.departureTime}
              </span>
              <span className="text-xs text-muted-text">
                ({trip.duration})
              </span>
            </div>
            <span className="tabular-nums-tight text-xs font-medium text-muted-text">
              Arrives {trip.arrivalTime}
            </span>
          </div>

          <div className="flex items-center gap-2 font-heading text-sm font-semibold text-ink">
            <span className="truncate">{trip.origin}</span>
            <ArrowRight className="size-4 shrink-0 text-forest" />
            <span className="truncate">{trip.destination}</span>
          </div>

          <Separator className="bg-border/90" />

          <div className="flex flex-col gap-2">
            {showPeople && (
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-forest">
                  <Users className="size-3.5" />
                  {trip.people.seatsAvailable} seats available
                </span>
                <span className="tabular-nums-tight font-semibold text-ink">
                  {formatPrice(trip.people.pricePerSeat, trip.people.currency)}{" "}
                  <span className="font-normal text-muted-text">/ seat</span>
                </span>
              </div>
            )}

            {showGoods && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-terracotta">
                    <Package className="size-3.5" />
                    {trip.goods.capacityKg} kg parcel space
                  </span>
                  <span className="tabular-nums-tight font-semibold text-ink">
                    {formatPrice(trip.goods.pricePerKg, trip.goods.currency)}{" "}
                    <span className="font-normal text-muted-text">/ kg</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {trip.goods.acceptedGoods.map((item) => (
                    <Badge
                      key={item}
                      variant="outline"
                      className="h-5 rounded-md border-border bg-card px-2 text-xs font-normal text-ink"
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dual Action Buttons */}
        <div
          className={cn(
            "grid gap-2.5",
            mode === "both" ? "grid-cols-2" : "grid-cols-1"
          )}
        >
          {showPeople && (
            <Button
              onClick={() => onAction?.("seat", trip)}
              className="yr-btn h-11 rounded-xl bg-forest text-xs font-semibold text-primary-foreground hover:bg-forest-hover sm:h-10"
            >
              <Users data-icon="inline-start" />
              Book seat
            </Button>
          )}

          {showGoods && (
            <Button
              variant={mode === "both" ? "outline" : "default"}
              onClick={() => onAction?.("goods", trip)}
              className={cn(
                "yr-btn h-11 rounded-xl text-xs font-semibold sm:h-10",
                mode === "both"
                  ? "border-terracotta/40 bg-terracotta-tint text-terracotta hover:bg-terracotta-soft hover:text-terracotta"
                  : "bg-terracotta text-goods-foreground hover:bg-terracotta-hover"
              )}
            >
              <Package data-icon="inline-start" />
              Send parcel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Option 5 — Editorial Minimal (Airbnb style)                                */
/* -------------------------------------------------------------------------- */
export function EditorialMinimalTripCard({
  trip,
  mode,
  onAction,
  className,
}: TripCardProps) {
  const showPeople = mode === "both" || mode === "people"
  const showGoods = mode === "both" || mode === "goods"

  const ctaIntent: TripActionIntent =
    mode === "goods" ? "goods" : mode === "people" ? "seat" : "trip"
  const ctaLabel =
    mode === "goods"
      ? "Send parcel"
      : mode === "people"
        ? "Reserve seat"
        : "View trip"

  return (
    <Card
      className={cn(
        "yr-card gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0",
        className
      )}
    >
      <CardContent className="flex flex-col gap-5 p-6">
        {/* Quiet top editorial eyebrow */}
        <div className="flex items-center justify-between gap-2 text-xs text-muted-text">
          <span className="tabular-nums-tight font-medium tracking-wide uppercase">
            {trip.departureTime} · {trip.duration}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink">
            <Star className="size-3.5 fill-ink text-ink" />
            {trip.driver.rating.toFixed(1)}
            {trip.driver.verified && (
              <span className="text-muted-text">· Verified</span>
            )}
          </span>
        </div>

        {/* Clean horizontal Origin -> Destination row */}
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2.5 font-heading text-xl leading-tight font-semibold tracking-tight text-ink">
            <span>{trip.origin}</span>
            <ArrowRight className="size-4 shrink-0 text-muted-text" />
            <span>{trip.destination}</span>
          </div>
          {showGoods && (
            <p className="text-xs text-muted-text">
              Accepts {trip.goods.acceptedGoods.join(", ")}
            </p>
          )}
        </div>

        {/* Understated pricing & capacity hairline ledger */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
          {showPeople && (
            <div className="flex items-baseline gap-2">
              <span className="size-2 shrink-0 rounded-full bg-forest" />
              <span className="tabular-nums-tight font-heading text-base font-semibold text-ink">
                {formatPrice(trip.people.pricePerSeat, trip.people.currency)}
              </span>
              <span className="text-xs text-muted-text">
                / seat · {trip.people.seatsAvailable} left
              </span>
            </div>
          )}

          {showGoods && (
            <div className="flex items-baseline gap-2">
              <span className="size-2 shrink-0 rounded-full bg-terracotta" />
              <span className="tabular-nums-tight font-heading text-base font-semibold text-ink">
                {formatPrice(trip.goods.pricePerKg, trip.goods.currency)}
              </span>
              <span className="text-xs text-muted-text">
                / kg · {trip.goods.capacityKg} kg max
              </span>
            </div>
          )}
        </div>

        <Separator />

        {/* Airy minimal driver + CTA row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar className="size-8 border border-border">
              <AvatarFallback className="bg-cream font-heading text-xs font-semibold text-ink">
                {trip.driver.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="truncate font-medium text-ink">
                {trip.driver.name}
              </span>
              <span className="text-muted-text">·</span>
              <span className="truncate text-xs text-muted-text">
                {trip.driver.vehicle}
              </span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onAction?.(ctaIntent, trip)}
            className={cn(
              "yr-btn h-10 shrink-0 rounded-full px-4 text-xs font-semibold sm:h-9",
              mode === "goods"
                ? "border-terracotta/50 text-terracotta hover:bg-terracotta hover:text-goods-foreground"
                : "border-ink/20 text-ink hover:border-forest hover:bg-forest hover:text-primary-foreground"
            )}
          >
            {ctaLabel}
            <ArrowRight data-icon="inline-end" className="yr-arrow" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Option 6 — Dual-Track Interactive (Embedded Mini-Toggle)                   */
/* -------------------------------------------------------------------------- */
export function DualTrackInteractiveCard({
  trip,
  mode,
  onAction,
  className,
}: TripCardProps) {
  const [selectedTrack, setSelectedTrack] = useState<"seat" | "goods">("seat")

  const activeTrack: "seat" | "goods" =
    mode === "both"
      ? selectedTrack
      : mode === "goods"
        ? "goods"
        : "seat"

  const isGoods = activeTrack === "goods"

  return (
    <Card
      className={cn(
        "yr-card gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0",
        className
      )}
    >
      {/* Header: Route + Driver quick context */}
      <CardHeader className="flex flex-col gap-3 px-5 pt-5 pb-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center gap-2 font-heading text-base font-bold text-ink">
              <span className="truncate">{trip.origin}</span>
              <ArrowRight className="size-4 shrink-0 text-muted-text" />
              <span className="truncate">{trip.destination}</span>
            </div>
            <div className="tabular-nums-tight flex items-center gap-2 text-xs text-muted-text">
              <span className="font-semibold text-ink">
                {trip.departureTime}
              </span>
              <span>→ {trip.arrivalTime}</span>
              <span>·</span>
              <span>{trip.duration}</span>
            </div>
          </div>

          {mode !== "both" && (
            <Badge
              variant="secondary"
              className={cn(
                "h-6 shrink-0 rounded-full px-2.5 text-xs font-semibold",
                isGoods
                  ? "bg-terracotta-soft text-terracotta"
                  : "bg-sage text-forest"
              )}
            >
              {isGoods ? "Goods only" : "Seats only"}
            </Badge>
          )}
        </div>

        {/* Embedded Mini-Toggle when mode === "both" */}
        {mode === "both" && (
          <Tabs
            value={activeTrack}
            onValueChange={(value) => {
              if (value === "seat" || value === "goods") {
                setSelectedTrack(value)
              }
            }}
            className="w-full"
          >
            <TabsList className="grid h-10 w-full grid-cols-2 rounded-xl bg-cream p-1 ring-1 ring-border">
              <TabsTrigger
                value="seat"
                className="h-8 gap-1.5 rounded-lg text-xs font-semibold text-muted-text hover:text-ink data-active:bg-forest data-active:text-primary-foreground! data-active:shadow-xs data-active:hover:text-primary-foreground!"
              >
                <Users className="size-3.5" />
                Book Seat
              </TabsTrigger>
              <TabsTrigger
                value="goods"
                className="h-8 gap-1.5 rounded-lg text-xs font-semibold text-muted-text hover:text-ink data-active:bg-terracotta data-active:text-goods-foreground! data-active:shadow-xs data-active:hover:text-goods-foreground!"
              >
                <Package className="size-3.5" />
                Send Goods
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}
      </CardHeader>

      {/* Dynamic Highlighted Track Surface */}
      <CardContent className="flex flex-col gap-3.5 px-5 pb-4">
        <div
          className={cn(
            "flex flex-col gap-3 rounded-xl border p-4 transition-colors duration-200",
            isGoods
              ? "border-terracotta-border bg-terracotta-tint"
              : "border-sage bg-sage-muted"
          )}
        >
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span
                className={cn(
                  "text-xs font-semibold tracking-wider uppercase",
                  isGoods ? "text-terracotta" : "text-forest"
                )}
              >
                {isGoods ? "Parcel rate" : "Seat fare"}
              </span>
              <div className="tabular-nums-tight flex items-baseline gap-1.5">
                <span
                  className={cn(
                    "font-heading text-2xl leading-none font-extrabold",
                    isGoods ? "text-terracotta" : "text-forest"
                  )}
                >
                  {isGoods
                    ? formatPrice(trip.goods.pricePerKg, trip.goods.currency)
                    : formatPrice(
                        trip.people.pricePerSeat,
                        trip.people.currency
                      )}
                </span>
                <span className="text-xs font-medium text-muted-text">
                  {isGoods ? "/ kg" : "/ seat"}
                </span>
              </div>
            </div>

            <Badge
              className={cn(
                "h-6 rounded-full px-2.5 text-xs font-semibold",
                isGoods
                  ? "bg-terracotta-soft text-terracotta"
                  : "bg-sage text-forest"
              )}
            >
              {isGoods
                ? `${trip.goods.capacityKg} kg free`
                : `${trip.people.seatsAvailable} seats left`}
            </Badge>
          </div>

          {isGoods ? (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {trip.goods.acceptedGoods.map((item) => (
                <Badge
                  key={item}
                  variant="outline"
                  className="h-5 rounded-md border-terracotta-border bg-card px-2 text-xs font-medium text-ink"
                >
                  {item}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-text">
              {trip.driver.vehicle} · Direct Nyabugogo departure
            </p>
          )}
        </div>

        {/* Driver row + Dynamic Primary CTA */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar size="sm" className="border border-border">
              <AvatarFallback className="bg-sage font-heading text-[10px] font-bold text-forest">
                {trip.driver.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-1 text-xs font-semibold text-ink">
                <span className="truncate">{trip.driver.name}</span>
                {trip.driver.verified && (
                  <BadgeCheck
                    className="size-3.5 shrink-0 text-forest"
                    aria-label="Verified driver"
                  />
                )}
                <span className="inline-flex items-center gap-0.5 font-medium">
                  <Star className="size-3 fill-terracotta text-terracotta" />
                  {trip.driver.rating.toFixed(1)}
                </span>
              </div>
              <span className="truncate text-xs text-muted-text">
                {trip.driver.vehicle}
              </span>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => onAction?.(activeTrack, trip)}
            className={cn(
              "yr-btn h-10 shrink-0 rounded-xl px-4 text-xs font-semibold sm:h-9",
              isGoods
                ? "bg-terracotta text-goods-foreground hover:bg-terracotta-hover"
                : "bg-forest text-primary-foreground hover:bg-forest-hover"
            )}
          >
            {isGoods ? (
              <>
                <Package data-icon="inline-start" />
                Send goods
              </>
            ) : (
              <>
                <Users data-icon="inline-start" />
                Book seat
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
