import {
  BadgeCheck,
  ChevronRight,
  Package,
  PackageCheck,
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
import {
  formatRwf,
  type TripActionIntent,
  type TripData,
  type TripMode,
} from "@/data/trips"
import { cn } from "@/lib/utils"

export interface TripCardProps {
  trip: TripData
  mode: TripMode
  onSelect?: (intent: TripActionIntent, trip: TripData) => void
  className?: string
}

/**
 * YouRide Primary TripCard — Option 1 (Classic Timeline)
 * Locked to the Emerald + Amber palette with dynamic People / Goods adaptation.
 */
export function TripCard({
  trip,
  mode,
  onSelect,
  className,
}: TripCardProps) {
  const hasPeople = trip.people !== null && trip.people.seatsAvailable > 0
  const hasGoods = trip.goods !== null && trip.goods.capacityKg > 0

  const showPeople = hasPeople && (mode === "both" || mode === "people")
  const showGoods = hasGoods && (mode === "both" || mode === "goods")

  const goodsOnlyDisplay = showGoods && !showPeople
  const peopleOnlyDisplay = showPeople && !showGoods

  const ctaIntent: TripActionIntent = goodsOnlyDisplay
    ? "goods"
    : peopleOnlyDisplay
      ? "seat"
      : "trip"

  const ctaLabel = goodsOnlyDisplay
    ? "Send parcel"
    : peopleOnlyDisplay
      ? "Book seat"
      : "Select trip"

  return (
    <Card
      className={cn(
        "yr-card gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0",
        className
      )}
    >
      {/* Top capacity badges & route note */}
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {showPeople && trip.people && (
            <Badge
              variant="secondary"
              className="h-6 gap-1 rounded-full bg-sage px-2.5 text-xs font-medium text-forest"
            >
              <Users className="size-3" />
              {trip.people.seatsAvailable}{" "}
              {trip.people.seatsAvailable === 1 ? "seat" : "seats"}
            </Badge>
          )}
          {showGoods && trip.goods && (
            <Badge
              variant="secondary"
              className="h-6 gap-1 rounded-full bg-terracotta-soft px-2.5 text-xs font-medium text-terracotta"
            >
              <Package className="size-3" />
              {trip.goods.capacityKg} kg
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-text">
          <span>{trip.dayLabel}</span>
          {trip.routeNote && (
            <>
              <span aria-hidden="true">·</span>
              <span>{trip.routeNote}</span>
            </>
          )}
        </div>
      </CardHeader>

      {/* Main Timeline + Right-Aligned RWF Pricing Stack */}
      <CardContent className="flex flex-col gap-4 px-5 pb-4">
        <div className="flex items-stretch justify-between gap-4">
          {/* Vertical dotted timeline */}
          <div className="flex min-w-0 flex-1 items-stretch gap-3">
            <div className="tabular-nums-tight flex flex-col justify-between py-0.5 text-sm font-semibold text-ink">
              <span>{trip.departureTime}</span>
              <span className="text-xs font-normal text-muted-text">
                {trip.duration}
              </span>
              <span className="text-muted-text">{trip.arrivalTime}</span>
            </div>

            <div className="flex flex-col items-center py-1.5" aria-hidden="true">
              <span
                className={cn(
                  "size-2.5 shrink-0 rounded-full border-2 bg-card",
                  goodsOnlyDisplay ? "border-terracotta" : "border-forest"
                )}
              />
              <span
                className={cn(
                  "my-1 w-0 flex-1 border-l-2 border-dotted",
                  goodsOnlyDisplay
                    ? "border-terracotta/40"
                    : "border-forest/35"
                )}
              />
              <span
                className={cn(
                  "size-2.5 shrink-0 rounded-full",
                  goodsOnlyDisplay ? "bg-terracotta" : "bg-forest"
                )}
              />
            </div>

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
            {showPeople && trip.people && (
              <div className="flex flex-col items-end">
                <span className="font-heading text-lg leading-none font-bold text-forest">
                  {formatRwf(trip.people.pricePerSeat, trip.people.currency)}
                </span>
                <span className="mt-1 text-xs font-medium text-muted-text">
                  per seat
                </span>
              </div>
            )}

            {showPeople && showGoods && (
              <Separator className="w-16 bg-border" />
            )}

            {showGoods && trip.goods && (
              <div className="flex flex-col items-end">
                <span
                  className={cn(
                    "font-heading leading-none font-bold text-terracotta",
                    goodsOnlyDisplay ? "text-lg" : "text-sm"
                  )}
                >
                  {formatRwf(trip.goods.pricePerKg, trip.goods.currency)}
                </span>
                <span className="mt-0.5 text-xs font-medium text-muted-text">
                  per kg
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Accepted goods tags */}
        {showGoods && trip.goods && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-cream/90 px-3 py-2">
            <span className="mr-0.5 inline-flex items-center gap-1 text-xs font-medium text-muted-text">
              <PackageCheck className="size-3.5 text-terracotta" />
              Accepts:
            </span>
            {trip.goods.acceptedGoods.map((item) => (
              <Badge
                key={item}
                variant="outline"
                className="h-5 rounded-md border-terracotta-border/90 bg-card px-2 text-xs font-normal text-ink"
              >
                {item}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      <Separator />

      {/* Driver Row + Primary CTA */}
      <CardFooter className="flex items-center justify-between gap-3 rounded-b-2xl border-t-0 bg-transparent px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar className="size-9 border border-border">
            <AvatarFallback
              className={cn(
                "font-heading text-xs font-semibold",
                goodsOnlyDisplay
                  ? "bg-terracotta-soft text-terracotta"
                  : "bg-sage text-forest"
              )}
            >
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
          onClick={() => onSelect?.(ctaIntent, trip)}
          className={cn(
            "yr-btn h-10 shrink-0 rounded-xl px-4 text-xs font-semibold sm:h-9",
            goodsOnlyDisplay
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
