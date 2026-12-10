export type TripMode = "both" | "people" | "goods"

export type TripActionIntent = "seat" | "goods" | "trip"

export type TravelDay = "today" | "tomorrow"

export interface TripData {
  id: string
  originCity: string
  origin: string
  destinationCity: string
  destination: string
  day: TravelDay
  dayLabel: string
  departureTime: string
  arrivalTime: string
  departureMinutes: number
  duration: string
  routeNote?: string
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
  } | null
  goods: {
    capacityKg: number
    pricePerKg: number
    currency: string
    acceptedGoods: string[]
  } | null
}

export const RWANDA_CITIES = [
  "Kigali",
  "Musanze",
  "Huye",
  "Rubavu",
  "Rwamagana",
] as const

export const GOODS_CATEGORIES = [
  "Documents",
  "Small Parcels",
  "Groceries",
  "Electronics",
  "Luggage",
] as const

export const RWANDA_TRIPS: TripData[] = [
  {
    id: "yr-kgl-msz-0830",
    originCity: "Kigali",
    origin: "Kigali (Nyabugogo)",
    destinationCity: "Musanze",
    destination: "Musanze",
    day: "today",
    dayLabel: "Today",
    departureTime: "08:30",
    arrivalTime: "10:45",
    departureMinutes: 8 * 60 + 30,
    duration: "2h 15m",
    routeNote: "Direct intercity",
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
  },
  {
    id: "yr-kgl-msz-1015",
    originCity: "Kigali",
    origin: "Kigali (Kimironko)",
    destinationCity: "Musanze",
    destination: "Musanze (Centre)",
    day: "today",
    dayLabel: "Today",
    departureTime: "10:15",
    arrivalTime: "12:40",
    departureMinutes: 10 * 60 + 15,
    duration: "2h 25m",
    routeNote: "Via Base",
    driver: {
      name: "Aline U.",
      initials: "AU",
      rating: 4.8,
      verified: true,
      vehicle: "Toyota RAV4",
    },
    people: {
      seatsAvailable: 2,
      pricePerSeat: 4000,
      currency: "RWF",
    },
    goods: {
      capacityKg: 40,
      pricePerKg: 450,
      currency: "RWF",
      acceptedGoods: ["Documents", "Small Parcels", "Electronics", "Luggage"],
    },
  },
  {
    id: "yr-kgl-msz-1300",
    originCity: "Kigali",
    origin: "Kigali (Nyabugogo)",
    destinationCity: "Musanze",
    destination: "Musanze",
    day: "today",
    dayLabel: "Today",
    departureTime: "13:00",
    arrivalTime: "15:10",
    departureMinutes: 13 * 60,
    duration: "2h 10m",
    routeNote: "Express",
    driver: {
      name: "Jean-Claude N.",
      initials: "JN",
      rating: 4.7,
      verified: false,
      vehicle: "Honda Fit",
    },
    people: {
      seatsAvailable: 3,
      pricePerSeat: 3200,
      currency: "RWF",
    },
    goods: null,
  },
  {
    id: "yr-kgl-msz-1530",
    originCity: "Kigali",
    origin: "Kigali (Remera)",
    destinationCity: "Musanze",
    destination: "Musanze (Market)",
    day: "today",
    dayLabel: "Today",
    departureTime: "15:30",
    arrivalTime: "17:50",
    departureMinutes: 15 * 60 + 30,
    duration: "2h 20m",
    routeNote: "Cargo + parcels",
    driver: {
      name: "Patrick H.",
      initials: "PH",
      rating: 4.9,
      verified: true,
      vehicle: "Toyota HiAce",
    },
    people: null,
    goods: {
      capacityKg: 80,
      pricePerKg: 400,
      currency: "RWF",
      acceptedGoods: ["Documents", "Small Parcels", "Groceries", "Luggage"],
    },
  },
  {
    id: "yr-kgl-huy-0900",
    originCity: "Kigali",
    origin: "Kigali (Nyabugogo)",
    destinationCity: "Huye",
    destination: "Huye (Campus)",
    day: "today",
    dayLabel: "Today",
    departureTime: "09:00",
    arrivalTime: "11:30",
    departureMinutes: 9 * 60,
    duration: "2h 30m",
    routeNote: "Direct intercity",
    driver: {
      name: "Grace K.",
      initials: "GK",
      rating: 5.0,
      verified: true,
      vehicle: "Mazda Demio",
    },
    people: {
      seatsAvailable: 3,
      pricePerSeat: 4000,
      currency: "RWF",
    },
    goods: {
      capacityKg: 20,
      pricePerKg: 500,
      currency: "RWF",
      acceptedGoods: ["Documents", "Small Parcels", "Electronics"],
    },
  },
  {
    id: "yr-kgl-rbv-0745",
    originCity: "Kigali",
    origin: "Kigali (Remera)",
    destinationCity: "Rubavu",
    destination: "Rubavu (Gisenyi)",
    day: "tomorrow",
    dayLabel: "Tomorrow",
    departureTime: "07:45",
    arrivalTime: "11:05",
    departureMinutes: 7 * 60 + 45,
    duration: "3h 20m",
    routeNote: "Via Musanze",
    driver: {
      name: "Divine M.",
      initials: "DM",
      rating: 4.9,
      verified: true,
      vehicle: "Toyota Vanguard",
    },
    people: {
      seatsAvailable: 4,
      pricePerSeat: 5500,
      currency: "RWF",
    },
    goods: {
      capacityKg: 35,
      pricePerKg: 600,
      currency: "RWF",
      acceptedGoods: ["Documents", "Small Parcels", "Groceries", "Luggage"],
    },
  },
  {
    id: "yr-kgl-rwm-1100",
    originCity: "Kigali",
    origin: "Kigali (Kimironko)",
    destinationCity: "Rwamagana",
    destination: "Rwamagana",
    day: "today",
    dayLabel: "Today",
    departureTime: "11:00",
    arrivalTime: "12:10",
    departureMinutes: 11 * 60,
    duration: "1h 10m",
    routeNote: "Direct intercity",
    driver: {
      name: "Samuel B.",
      initials: "SB",
      rating: 4.8,
      verified: true,
      vehicle: "Suzuki Swift",
    },
    people: {
      seatsAvailable: 2,
      pricePerSeat: 2000,
      currency: "RWF",
    },
    goods: {
      capacityKg: 15,
      pricePerKg: 400,
      currency: "RWF",
      acceptedGoods: ["Documents", "Small Parcels"],
    },
  },
  {
    id: "yr-msz-kgl-0700",
    originCity: "Musanze",
    origin: "Musanze (Centre)",
    destinationCity: "Kigali",
    destination: "Kigali (Nyabugogo)",
    day: "tomorrow",
    dayLabel: "Tomorrow",
    departureTime: "07:00",
    arrivalTime: "09:15",
    departureMinutes: 7 * 60,
    duration: "2h 15m",
    routeNote: "Morning commuter",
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
  },
  {
    id: "yr-kgl-msz-0930-tmrw",
    originCity: "Kigali",
    origin: "Kigali (Nyabugogo)",
    destinationCity: "Musanze",
    destination: "Musanze",
    day: "tomorrow",
    dayLabel: "Tomorrow",
    departureTime: "09:30",
    arrivalTime: "11:45",
    departureMinutes: 9 * 60 + 30,
    duration: "2h 15m",
    routeNote: "Direct intercity",
    driver: {
      name: "Claudine I.",
      initials: "CI",
      rating: 4.9,
      verified: true,
      vehicle: "Toyota Premio",
    },
    people: {
      seatsAvailable: 3,
      pricePerSeat: 3500,
      currency: "RWF",
    },
    goods: {
      capacityKg: 30,
      pricePerKg: 500,
      currency: "RWF",
      acceptedGoods: ["Documents", "Small Parcels", "Electronics"],
    },
  },
]

export type PayoutMethod = "mtn-momo" | "airtel-money"

export interface DriverProfile {
  id?: string
  fullName: string
  displayName: string
  initials: string
  phone: string
  baseCity: string
  vehicle: string
  plateNumber: string
  vehicleColor: string
  defaultSeats: number
  defaultGoodsKg: number
  carryMode: TripMode
  acceptedGoods: string[]
  payoutMethod: PayoutMethod
  idUploaded: boolean
  licenseUploaded: boolean
  verified: boolean
  rating: number
}

export const CITY_HUBS: Record<string, string[]> = {
  Kigali: ["Nyabugogo", "Remera", "Kimironko", "Downtown"],
  Musanze: ["Centre", "Market", "Bus Park"],
  Huye: ["Campus", "Town", "Bus Park"],
  Rubavu: ["Gisenyi", "Lakefront", "Petite Barrière"],
  Rwamagana: ["Town", "Highway Stop"],
}

const CORRIDOR_MINUTES: Record<string, number> = {
  "Kigali-Musanze": 135,
  "Kigali-Huye": 150,
  "Kigali-Rubavu": 200,
  "Kigali-Rwamagana": 70,
  "Musanze-Rubavu": 75,
  "Musanze-Huye": 240,
  "Musanze-Rwamagana": 190,
  "Huye-Rubavu": 250,
  "Huye-Rwamagana": 185,
  "Rubavu-Rwamagana": 250,
}

export function estimateCorridorMinutes(fromCity: string, toCity: string): number {
  if (fromCity === toCity) return 60
  return (
    CORRIDOR_MINUTES[`${fromCity}-${toCity}`] ??
    CORRIDOR_MINUTES[`${toCity}-${fromCity}`] ??
    120
  )
}

export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) return `${minutes}m`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}m`
}

export function computeArrivalTime(
  departureTime: string,
  durationMinutes: number
): { arrivalTime: string; departureMinutes: number } {
  const [hStr, mStr] = departureTime.split(":")
  const parsedH = Number.parseInt(hStr ?? "", 10)
  const parsedM = Number.parseInt(mStr ?? "", 10)
  const hours = Number.isNaN(parsedH) ? 8 : parsedH
  const minutes = Number.isNaN(parsedM) ? 0 : parsedM
  const departureMinutes = hours * 60 + minutes
  const arrivalTotal = (departureMinutes + durationMinutes) % (24 * 60)
  const arrH = String(Math.floor(arrivalTotal / 60)).padStart(2, "0")
  const arrM = String(arrivalTotal % 60).padStart(2, "0")
  return { arrivalTime: `${arrH}:${arrM}`, departureMinutes }
}

export function formatDriverName(fullName: string): {
  displayName: string
  initials: string
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { displayName: "Driver", initials: "DR" }
  if (parts.length === 1) {
    return {
      displayName: parts[0],
      initials: parts[0].slice(0, 2).toUpperCase(),
    }
  }
  const first = parts[0]
  const lastInitial = parts[parts.length - 1][0].toUpperCase()
  return {
    displayName: `${first} ${lastInitial}.`,
    initials: `${first[0]}${lastInitial}`.toUpperCase(),
  }
}

export function formatRwf(amount: number, currency = "RWF") {
  return `${amount.toLocaleString("en-US")} ${currency}`
}
