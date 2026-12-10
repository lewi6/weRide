import { useState, type ChangeEvent } from "react"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Car,
  Check,
  CheckCircle2,
  FileCheck2,
  IdCard,
  Layers,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  Smartphone,
  Upload,
  Users,
  Wallet,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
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
import {
  formatDriverName,
  GOODS_CATEGORIES,
  RWANDA_CITIES,
  type DriverProfile,
  type PayoutMethod,
  type TripMode,
} from "@/data/trips"
import { useSaveDriverMutation } from "@/hooks/useYouRideQueries"
import { cn } from "@/lib/utils"

interface DriverOnboardingProps {
  existingDriver: DriverProfile | null
  onComplete: (profile: DriverProfile) => void
  onGoToPostRide: () => void
}

const STEP_ITEMS = [
  { id: 1, title: "Identity & ID", icon: IdCard },
  { id: 2, title: "Vehicle & Cargo", icon: Car },
  { id: 3, title: "MoMo & Review", icon: Wallet },
] as const

const CITY_ITEMS: Record<string, string> = Object.fromEntries(
  RWANDA_CITIES.map((c) => [c, c])
)

const VEHICLE_PRESETS = [
  "Toyota Corolla",
  "Toyota RAV4",
  "Toyota Premio",
  "Honda Fit",
  "Toyota HiAce",
]

export function DriverOnboarding({
  existingDriver,
  onComplete,
  onGoToPostRide,
}: DriverOnboardingProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [isCreated, setIsCreated] = useState<boolean>(existingDriver !== null)

  // Step 1: Identity & Verification
  const [fullName, setFullName] = useState(
    existingDriver?.fullName ?? "Jean-Paul Habimana"
  )
  const [phone, setPhone] = useState(existingDriver?.phone ?? "078 000 0000")
  const [baseCity, setBaseCity] = useState(existingDriver?.baseCity ?? "Kigali")
  const [idFileName, setIdFileName] = useState<string | null>(
    existingDriver?.idUploaded ? "indangamuntu-verified.jpg" : null
  )
  const [licenseFileName, setLicenseFileName] = useState<string | null>(
    existingDriver?.licenseUploaded ? "rwanda-license-cat-b.jpg" : null
  )

  // Step 2: Vehicle & Carrying Capacity
  const [vehicle, setVehicle] = useState(
    existingDriver?.vehicle ?? "Toyota Corolla"
  )
  const [plateNumber, setPlateNumber] = useState(
    existingDriver?.plateNumber ?? "RAD 412 C"
  )
  const [vehicleColor, setVehicleColor] = useState(
    existingDriver?.vehicleColor ?? "Silver"
  )
  const [carryMode, setCarryMode] = useState<TripMode>(
    existingDriver?.carryMode ?? "both"
  )
  const [defaultSeats, setDefaultSeats] = useState(
    existingDriver?.defaultSeats ?? 3
  )
  const [defaultGoodsKg, setDefaultGoodsKg] = useState(
    existingDriver?.defaultGoodsKg ?? 25
  )
  const [acceptedGoods, setAcceptedGoods] = useState<string[]>(
    existingDriver?.acceptedGoods ?? ["Documents", "Small Parcels", "Groceries"]
  )

  // Step 3: Payout
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>(
    existingDriver?.payoutMethod ?? "mtn-momo"
  )

  const [stepError, setStepError] = useState<string | null>(null)
  const saveDriverMutation = useSaveDriverMutation()

  const { displayName, initials } = formatDriverName(fullName)

  function handleFileAttach(
    event: ChangeEvent<HTMLInputElement>,
    target: "id" | "license"
  ) {
    const file = event.target.files?.[0]
    if (!file) return
    if (target === "id") setIdFileName(file.name)
    else setLicenseFileName(file.name)
    setStepError(null)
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

  function handleNextStep() {
    setStepError(null)
    if (step === 1) {
      if (fullName.trim().length < 2) {
        setStepError("Enter your full name as shown on your National ID.")
        return
      }
      if (phone.trim().length < 8) {
        setStepError("Enter a valid Rwanda mobile number for MoMo & rider updates.")
        return
      }
      setStep(2)
      return
    }
    if (step === 2) {
      if (vehicle.trim().length < 2) {
        setStepError("Enter your vehicle make and model.")
        return
      }
      if (plateNumber.trim().length < 4) {
        setStepError("Enter your vehicle plate number.")
        return
      }
      setStep(3)
    }
  }

  async function handleSubmitDriverAccount() {
    setStepError(null)
    try {
      const payload = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        baseCity,
        vehicle: vehicle.trim(),
        plateNumber: plateNumber.trim().toUpperCase(),
        vehicleColor: vehicleColor.trim() || "Silver",
        defaultSeats: carryMode === "goods" ? 0 : defaultSeats,
        defaultGoodsKg: carryMode === "people" ? 0 : defaultGoodsKg,
        carryMode,
        acceptedGoods,
        payoutMethod,
        idUploaded: Boolean(idFileName),
        licenseUploaded: Boolean(licenseFileName),
      }

      const driver = await saveDriverMutation.mutateAsync({
        id: existingDriver?.id,
        payload,
      })

      onComplete(driver)
      setIsCreated(true)
    } catch (err) {
      setStepError(
        err instanceof Error
          ? err.message
          : "Could not save driver account. Please check that the API server is running."
      )
    }
  }

  if (isCreated && existingDriver) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <Card className="gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
          <CardContent className="flex flex-col gap-6 p-6 sm:p-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex size-12 items-center justify-center rounded-full bg-sage text-forest">
                  <CheckCircle2 className="size-6" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <h1 className="font-heading text-xl font-bold text-ink">
                      Driver account ready
                    </h1>
                    {existingDriver.verified && (
                      <Badge className="h-5 gap-1 rounded-full bg-sage px-2 text-xs font-semibold text-forest">
                        <ShieldCheck className="size-3" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-text">
                    Publish intercity rides and accept parcels as{" "}
                    <span className="font-semibold whitespace-nowrap text-ink">
                      {existingDriver.displayName}
                    </span>
                    {existingDriver.displayName.endsWith(".") ? "" : "."}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsCreated(false)
                  setStep(1)
                }}
                className="yr-btn h-9 rounded-xl border-border bg-card px-3.5 text-xs font-semibold text-ink"
              >
                Edit profile
              </Button>
            </div>

            <Separator />

            {/* Saved Driver Summary Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1 rounded-xl border border-border bg-cream p-3.5">
                <span className="text-xs font-medium text-muted-text">
                  Driver &amp; Base
                </span>
                <span className="font-heading text-sm font-bold text-ink">
                  {existingDriver.fullName}
                </span>
                <span className="text-xs text-muted-text">
                  {existingDriver.baseCity} · {existingDriver.phone}
                </span>
              </div>

              <div className="flex flex-col gap-1 rounded-xl border border-border bg-cream p-3.5">
                <span className="text-xs font-medium text-muted-text">
                  Vehicle
                </span>
                <span className="font-heading text-sm font-bold text-ink">
                  {existingDriver.vehicle}
                </span>
                <span className="text-xs text-muted-text">
                  {existingDriver.plateNumber} · {existingDriver.vehicleColor}
                </span>
              </div>

              <div className="flex flex-col gap-1 rounded-xl border border-border bg-cream p-3.5">
                <span className="text-xs font-medium text-muted-text">
                  Payout &amp; Capacity
                </span>
                <span className="font-heading text-sm font-bold text-ink">
                  {existingDriver.payoutMethod === "mtn-momo"
                    ? "MTN MoMo"
                    : "Airtel Money"}
                </span>
                <span className="text-xs text-muted-text">
                  {existingDriver.defaultSeats > 0
                    ? `${existingDriver.defaultSeats} seats`
                    : "Cargo only"}
                  {existingDriver.defaultGoodsKg > 0
                    ? ` · ${existingDriver.defaultGoodsKg} kg`
                    : ""}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <Button
                type="button"
                onClick={onGoToPostRide}
                className="yr-btn h-11 rounded-xl bg-forest px-5 text-sm font-semibold text-primary-foreground hover:bg-forest-hover"
              >
                Post your first ride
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
      <div className="flex flex-col gap-2 pb-6">
        <Badge
          variant="secondary"
          className="h-6 w-fit gap-1.5 rounded-full bg-sage px-2.5 text-xs font-semibold text-forest"
        >
          <ShieldCheck className="size-3.5" />
          Driver onboarding · 3 quick steps
        </Badge>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Create your YouRide driver account
        </h1>
        <p className="max-w-2xl text-sm text-muted-text">
          Share empty seats and trunk space on your regular Rwanda intercity
          routes. Verify your ID and vehicle once, then publish rides in seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left: Multi-Step Driver Form */}
        <Card className="gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
          {/* Stepper Header */}
          <CardHeader className="border-b border-border px-5 py-4 sm:px-6">
            <nav aria-label="Driver registration steps" className="grid grid-cols-3 gap-2">
              {STEP_ITEMS.map((item) => {
                const Icon = item.icon
                const isCurrent = step === item.id
                const isDone = step > item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id < step) {
                        setStep(item.id)
                        setStepError(null)
                      }
                    }}
                    disabled={item.id > step}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors",
                      isCurrent
                        ? "border-forest bg-sage-muted text-forest"
                        : isDone
                          ? "cursor-pointer border-border bg-cream text-ink hover:border-forest/40"
                          : "cursor-not-allowed border-border bg-card text-muted-text opacity-65"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                        isCurrent
                          ? "bg-forest text-primary-foreground"
                          : isDone
                            ? "bg-sage text-forest"
                            : "bg-cream text-muted-text"
                      )}
                    >
                      {isDone ? <Check className="size-3.5" /> : item.id}
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-xs font-semibold">
                        {item.title}
                      </span>
                    </div>
                    <Icon className="ml-auto hidden size-3.5 shrink-0 sm:block" />
                  </button>
                )
              })}
            </nav>
          </CardHeader>

          <CardContent className="flex flex-col gap-5 p-5 sm:p-6">
            {/* Step 1: Identity & Documents */}
            {step === 1 && (
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="driver-name" className="text-xs font-semibold text-ink">
                      Full name (as on National ID)
                    </Label>
                    <Input
                      id="driver-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Jean-Paul Habimana"
                      className="h-10 rounded-xl border-border bg-card px-3 text-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="driver-phone" className="text-xs font-semibold text-ink">
                      Rwanda mobile number (MoMo / SMS)
                    </Label>
                    <Input
                      id="driver-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="078 000 0000"
                      className="h-10 rounded-xl border-border bg-card px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 sm:max-w-xs">
                  <Label className="text-xs font-semibold text-ink">
                    Home base city
                  </Label>
                  <Select
                    value={baseCity}
                    items={CITY_ITEMS}
                    onValueChange={(value) => {
                      if (value) setBaseCity(value)
                    }}
                  >
                    <SelectTrigger
                      aria-label="Home base city"
                      className="h-10! w-full cursor-pointer rounded-xl border border-border bg-card px-3 text-sm font-medium text-ink shadow-none"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      align="start"
                      sideOffset={6}
                      alignItemWithTrigger={false}
                      className="min-w-48 rounded-xl border border-border bg-card p-1 shadow-lg ring-0"
                    >
                      <SelectGroup>
                        <SelectLabel className="px-2.5 py-1.5 text-[11px] font-semibold text-muted-text uppercase">
                          Base city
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
                </div>

                <Separator />

                {/* Identity Document Uploads */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-ink">
                      Verification documents (earns the Verified badge)
                    </span>
                    <span className="text-xs text-muted-text">
                      Attach photos of your National ID and Driver&apos;s License
                      to appear with the green shield on every trip card.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* National ID slot */}
                    <div
                      className={cn(
                        "flex flex-col justify-between gap-3 rounded-xl border border-dashed p-3.5 transition-colors",
                        idFileName
                          ? "border-forest/50 bg-sage-muted/70"
                          : "border-border bg-cream"
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        {idFileName ? (
                          <FileCheck2 className="mt-0.5 size-4 shrink-0 text-forest" />
                        ) : (
                          <Upload className="mt-0.5 size-4 shrink-0 text-muted-text" />
                        )}
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-xs font-semibold text-ink">
                            National ID (Indangamuntu)
                          </span>
                          <span className="truncate text-xs text-muted-text">
                            {idFileName ?? "JPG, PNG or PDF"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-ink hover:border-forest/40">
                          Choose file
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => handleFileAttach(e, "id")}
                            className="sr-only"
                          />
                        </label>
                        {!idFileName && (
                          <button
                            type="button"
                            onClick={() =>
                              setIdFileName("indangamuntu-front.jpg")
                            }
                            className="text-xs font-semibold text-forest hover:underline"
                          >
                            Use demo scan
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Driver License slot */}
                    <div
                      className={cn(
                        "flex flex-col justify-between gap-3 rounded-xl border border-dashed p-3.5 transition-colors",
                        licenseFileName
                          ? "border-forest/50 bg-sage-muted/70"
                          : "border-border bg-cream"
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        {licenseFileName ? (
                          <FileCheck2 className="mt-0.5 size-4 shrink-0 text-forest" />
                        ) : (
                          <Upload className="mt-0.5 size-4 shrink-0 text-muted-text" />
                        )}
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-xs font-semibold text-ink">
                            Rwanda Driver&apos;s License
                          </span>
                          <span className="truncate text-xs text-muted-text">
                            {licenseFileName ?? "Category B or above"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-ink hover:border-forest/40">
                          Choose file
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => handleFileAttach(e, "license")}
                            className="sr-only"
                          />
                        </label>
                        {!licenseFileName && (
                          <button
                            type="button"
                            onClick={() =>
                              setLicenseFileName("rnp-license-cat-b.jpg")
                            }
                            className="text-xs font-semibold text-forest hover:underline"
                          >
                            Use demo scan
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Vehicle & Carrying Capacity */}
            {step === 2 && (
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <Label htmlFor="vehicle-model" className="text-xs font-semibold text-ink">
                      Vehicle make &amp; model
                    </Label>
                    <Input
                      id="vehicle-model"
                      value={vehicle}
                      onChange={(e) => setVehicle(e.target.value)}
                      placeholder="e.g. Toyota Corolla"
                      className="h-10 rounded-xl border-border bg-card px-3 text-sm"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {VEHICLE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setVehicle(preset)}
                          className={cn(
                            "h-6 rounded-full border px-2.5 text-xs font-medium transition-colors",
                            vehicle === preset
                              ? "border-forest/30 bg-sage text-forest"
                              : "border-border bg-cream text-muted-text hover:text-ink"
                          )}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="vehicle-plate" className="text-xs font-semibold text-ink">
                      Plate number
                    </Label>
                    <Input
                      id="vehicle-plate"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      placeholder="RAD 412 C"
                      className="h-10 rounded-xl border-border bg-card px-3 font-mono text-sm uppercase"
                    />
                    <Input
                      aria-label="Vehicle color"
                      value={vehicleColor}
                      onChange={(e) => setVehicleColor(e.target.value)}
                      placeholder="Color (e.g. Silver)"
                      className="h-9 rounded-xl border-border bg-card px-3 text-xs"
                    />
                  </div>
                </div>

                <Separator />

                {/* Carry Mode Selector */}
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-semibold text-ink">
                    What will you carry on YouRide?
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {(
                      [
                        {
                          id: "both",
                          label: "Seats + Parcels",
                          hint: "Earn from both",
                          icon: Layers,
                        },
                        {
                          id: "people",
                          label: "Passengers only",
                          hint: "Shared seats only",
                          icon: Users,
                        },
                        {
                          id: "goods",
                          label: "Parcels only",
                          hint: "Courier / cargo runs",
                          icon: Package,
                        },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon
                      const active = carryMode === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCarryMode(opt.id)}
                          aria-pressed={active}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors",
                            active
                              ? opt.id === "goods"
                                ? "border-terracotta bg-terracotta-tint text-terracotta"
                                : "border-forest bg-sage-muted text-forest"
                              : "border-border bg-card text-ink hover:border-ink/25"
                          )}
                        >
                          <Icon className="size-4 shrink-0" />
                          <div className="flex flex-col">
                            <span className="text-xs font-semibold">
                              {opt.label}
                            </span>
                            <span className="text-[11px] text-muted-text">
                              {opt.hint}
                            </span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Default Capacities */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {carryMode !== "goods" && (
                    <div className="flex items-center justify-between rounded-xl border border-sage bg-sage-muted px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-forest">
                          Default seats
                        </span>
                        <span className="text-xs text-muted-text">
                          Passenger seats available
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          disabled={defaultSeats <= 1}
                          onClick={() =>
                            setDefaultSeats((n) => Math.max(1, n - 1))
                          }
                          aria-label="Decrease default seats"
                          className="size-8 rounded-lg bg-card"
                        >
                          <Minus />
                        </Button>
                        <span className="tabular-nums-tight w-7 text-center font-heading text-sm font-bold text-ink">
                          {defaultSeats}
                        </span>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          disabled={defaultSeats >= 7}
                          onClick={() =>
                            setDefaultSeats((n) => Math.min(7, n + 1))
                          }
                          aria-label="Increase default seats"
                          className="size-8 rounded-lg bg-card"
                        >
                          <Plus />
                        </Button>
                      </div>
                    </div>
                  )}

                  {carryMode !== "people" && (
                    <div className="flex items-center justify-between rounded-xl border border-terracotta-border bg-terracotta-tint px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-terracotta">
                          Trunk capacity
                        </span>
                        <span className="text-xs text-muted-text">
                          Max parcel weight (kg)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          disabled={defaultGoodsKg <= 5}
                          onClick={() =>
                            setDefaultGoodsKg((kg) => Math.max(5, kg - 5))
                          }
                          aria-label="Decrease parcel capacity"
                          className="size-8 rounded-lg bg-card"
                        >
                          <Minus />
                        </Button>
                        <span className="tabular-nums-tight w-12 text-center font-heading text-sm font-bold text-ink">
                          {defaultGoodsKg} kg
                        </span>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          disabled={defaultGoodsKg >= 100}
                          onClick={() =>
                            setDefaultGoodsKg((kg) => Math.min(100, kg + 5))
                          }
                          aria-label="Increase parcel capacity"
                          className="size-8 rounded-lg bg-card"
                        >
                          <Plus />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {carryMode !== "people" && (
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-ink">
                      Default accepted parcel types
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
                              "h-8 rounded-lg border px-3 text-xs font-medium transition-colors",
                              active
                                ? "border-terracotta bg-terracotta-soft text-terracotta"
                                : "border-border bg-cream text-muted-text hover:text-ink"
                            )}
                          >
                            {item}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: MoMo Payout & Final Review */}
            {step === 3 && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-semibold text-ink">
                    Where should rider &amp; parcel payouts go?
                  </span>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPayoutMethod("mtn-momo")}
                      aria-pressed={payoutMethod === "mtn-momo"}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors",
                        payoutMethod === "mtn-momo"
                          ? "border-forest bg-sage-muted"
                          : "border-border bg-card hover:border-ink/25"
                      )}
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-terracotta-soft text-terracotta">
                        <Smartphone className="size-5" />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-heading text-sm font-bold text-ink">
                          MTN MoMo
                        </span>
                        <span className="text-xs text-muted-text">
                          Instant payout to {phone}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPayoutMethod("airtel-money")}
                      aria-pressed={payoutMethod === "airtel-money"}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors",
                        payoutMethod === "airtel-money"
                          ? "border-forest bg-sage-muted"
                          : "border-border bg-card hover:border-ink/25"
                      )}
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cream text-ink">
                        <Wallet className="size-5" />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-heading text-sm font-bold text-ink">
                          Airtel Money
                        </span>
                        <span className="text-xs text-muted-text">
                          Instant payout to {phone}
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                <Separator />

                <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-cream p-4 text-xs">
                  <span className="font-heading text-sm font-bold text-ink">
                    Account summary
                  </span>
                  <div className="grid grid-cols-2 gap-y-2">
                    <span className="text-muted-text">Driver</span>
                    <span className="font-semibold text-ink">
                      {fullName} ({baseCity})
                    </span>
                    <span className="text-muted-text">Vehicle</span>
                    <span className="font-semibold text-ink">
                      {vehicle} · {plateNumber.toUpperCase()}
                    </span>
                    <span className="text-muted-text">Verification</span>
                    <span className="font-semibold text-forest">
                      {idFileName && licenseFileName
                        ? "ID + License attached (Verified)"
                        : "Pending document upload"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {stepError && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs font-medium text-destructive"
              >
                {stepError}
              </p>
            )}

            <Separator />

            {/* Footer Navigation */}
            <div className="flex items-center justify-between gap-3">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep((s) => (s === 3 ? 2 : 1))
                    setStepError(null)
                  }}
                  className="yr-btn h-10 rounded-xl border-border bg-card px-4 text-xs font-semibold text-ink"
                >
                  <ArrowLeft data-icon="inline-start" />
                  Back
                </Button>
              ) : (
                <span className="text-xs text-muted-text">
                  Step {step} of 3
                </span>
              )}

              {step < 3 ? (
                <Button
                  type="button"
                  onClick={handleNextStep}
                  className="yr-btn h-10 rounded-xl bg-forest px-5 text-xs font-semibold text-primary-foreground hover:bg-forest-hover"
                >
                  Continue to {step === 1 ? "Vehicle" : "Payout"}
                  <ArrowRight data-icon="inline-end" className="yr-arrow" />
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={saveDriverMutation.isPending}
                  onClick={handleSubmitDriverAccount}
                  className="yr-btn h-10 rounded-xl bg-forest px-5 text-xs font-semibold text-primary-foreground hover:bg-forest-hover"
                >
                  <ShieldCheck data-icon="inline-start" />
                  {saveDriverMutation.isPending
                    ? "Saving profile..."
                    : existingDriver?.id
                      ? "Save driver profile"
                      : "Create driver account"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right: Live Driver Card Preview */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
            <span className="text-xs font-semibold tracking-wider text-muted-text uppercase">
              Rider-facing profile preview
            </span>

            <div className="flex items-center gap-3">
              <Avatar className="size-12 border-2 border-sage">
                <AvatarFallback className="bg-forest font-heading text-sm font-bold text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="truncate font-heading text-base font-bold text-ink">
                    {displayName}
                  </span>
                  {idFileName && licenseFileName && (
                    <BadgeCheck className="size-4 shrink-0 text-forest" />
                  )}
                </div>
                <span className="truncate text-xs text-muted-text">
                  {vehicle || "Your vehicle"} · {baseCity}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {idFileName && licenseFileName ? (
                <Badge className="h-6 gap-1 rounded-full bg-sage px-2.5 text-xs font-semibold text-forest">
                  <ShieldCheck className="size-3" />
                  Verified Driver
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="h-6 rounded-full border-border bg-cream px-2.5 text-xs font-medium text-muted-text"
                >
                  Attach ID + License to verify
                </Badge>
              )}
              {carryMode !== "goods" && (
                <Badge className="h-6 gap-1 rounded-full bg-sage px-2.5 text-xs font-medium text-forest">
                  <Users className="size-3" />
                  {defaultSeats} seats
                </Badge>
              )}
              {carryMode !== "people" && (
                <Badge className="h-6 gap-1 rounded-full bg-terracotta-soft px-2.5 text-xs font-medium text-terracotta">
                  <Package className="size-3" />
                  {defaultGoodsKg} kg
                </Badge>
              )}
            </div>

            <Separator />

            <ul className="flex flex-col gap-2 text-xs text-muted-text">
              <li className="flex items-center gap-2">
                <Check className="size-3.5 shrink-0 text-forest" />
                Zero subscription fee — set your own RWF fares
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-3.5 shrink-0 text-forest" />
                Accept passengers, parcels, or both on one trip
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-3.5 shrink-0 text-forest" />
                Receive payouts via MTN MoMo or Airtel Money
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
