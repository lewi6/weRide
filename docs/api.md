# YouRide REST API Reference

Base URL (dev): `http://localhost:4000/api` (proxied via Vite at `/api`)

## Health

### `GET /api/health`
Returns server and MongoDB readiness state.

```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-12-02T14:00:00.000Z"
}
```

---

## Drivers

### `POST /api/drivers`
Create a new YouRide driver profile.

**Body:**
- `fullName` (string, required, min 2 chars)
- `phone` (string, required, min 8 chars)
- `baseCity` (`Kigali | Musanze | Huye | Rubavu | Rwamagana`)
- `vehicle` (string, required)
- `plateNumber` (string, required)
- `vehicleColor` (string, optional)
- `carryMode` (`both | people | goods`)
- `defaultSeats` (number 0–7)
- `defaultGoodsKg` (number 0–100)
- `acceptedGoods` (string[])
- `payoutMethod` (`mtn-momo | airtel-money`)
- `idUploaded` (boolean)
- `licenseUploaded` (boolean)

**Responses:** `201 Created` with persisted driver document, `400 Bad Request` on validation failure.

### `GET /api/drivers/:id`
Fetch a driver profile by MongoDB `_id`. Returns `200 OK` or `404 Not Found`.

### `PATCH /api/drivers/:id`
Update an existing driver profile. Recomputes `displayName`, `initials`, and `verified` automatically.

---

## Trips

### `GET /api/trips`
Query Rwanda intercity trips with optional filters:

- `from` — origin city or `all`
- `to` — destination city or `all`
- `day` — `today | tomorrow | all`
- `mode` — `both | people | goods`
- `verifiedOnly` — `true | false`
- `minSeats` — integer (`1`–`7`)
- `goods` — comma-separated accepted goods (e.g. `Documents,Groceries`)
- `sort` — `earliest | seat-price | parcel-price | rating`

Returns `{ trips: TripData[], total: number }`.

### `GET /api/trips/:id`
Fetch a single trip by ID. Returns `200 OK` or `404 Not Found`.

### `POST /api/trips`
Publish a new ride or parcel run.

- Rejects `originCity === destinationCity` (`400 Bad Request`).
- Requires at least one of `people` or `goods` capacity (`400 Bad Request`).
- Auto-computes `duration`, `arrivalTime`, and `departureMinutes` if omitted.
- Returns `201 Created` with the saved trip.

---

## Bookings

### `POST /api/bookings`
Request passenger seats or parcel delivery on an active trip.

**Body (seat):**
```json
{
  "tripId": "<tripId>",
  "intent": "seat",
  "seatCount": 2
}
```

**Body (parcel):**
```json
{
  "tripId": "<tripId>",
  "intent": "goods",
  "parcelKg": 5,
  "parcelCategory": "Groceries"
}
```

**Behavior:**
- Validates trip existence (`404 Not Found`).
- Validates capacity & parcel category (`409 Conflict` when insufficient seats/kg, `400 Bad Request` for invalid category or missing capacity type).
- Atomically decrements remaining `people.seatsAvailable` or `goods.capacityKg` on the trip in MongoDB.
- Computes authoritative `totalPriceRwf` server-side.
- Returns `201 Created` with `{ booking, trip }`.

### `GET /api/bookings`
List bookings (optionally filtered by `?tripId=<id>`), newest first.
