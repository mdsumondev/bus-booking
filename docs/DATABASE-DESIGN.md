# Bus Ticket Booking Platform — Database Design (MongoDB / Mongoose)

## 1. Document Control
- **Based on:** `docs/PRODUCT-SPEC.md`, `docs/WORKFLOWS.md`
- **Date:** 2026-12-19
- **Stack:** MongoDB + Mongoose (strict TypeScript), Zod at API boundary
- **Scope:** MVP data model for multi-operator bus ticket booking (Bangladesh, BDT, Asia/Dhaka)

## 2. Design Goals
- Support **multi-operator** ownership and object-level authorization.
- Make **trip-specific seat inventory** concurrency-safe (no double booking).
- Keep **booking/payment/ticket snapshots** immutable after confirmation.
- Enable fast search, booking lookup, manifest, and reconciliation queries.
- Prefer explicit schemas, enums, and indexes over implicit application behavior.

## 3. Global Conventions

### 3.1 Common Fields
All collections include Mongoose timestamps unless noted:
- `createdAt: Date` (immutable)
- `updatedAt: Date`

Additional common fields where applicable:
- `_id: ObjectId` (primary key)
- `deletedAt?: Date` (soft delete only where safe; default is hard-disable via status flags)
- `createdBy?`, `updatedBy?`: `ObjectId` (User ref, for admin/operator auditability)

### 3.2 Data Types & Formats
- **Money:** integer minor units (`paisa`, `NumberInt`/`Long` in app as integer) to avoid floating-point errors. Example: ৳500.00 = `50000` paisa.
- **Time:** store timestamps as UTC `Date`. Store schedule instants as UTC `Date` derived from Asia/Dhaka input; also store `timezone: "Asia/Dhaka"` and local schedule strings where needed for display/debug.
- **Dates for search:** store `journeyDate` as `YYYY-MM-DD` (string) in Asia/Dhaka for deterministic day queries, plus actual departure timestamp.
- **IDs/codes:** `pnr` is a unique business code (string). Use Mongo `_id` for internal relations.
- **Phone:** normalized string (E.164 preferred, e.g. `+8801XXXXXXXXX`).

### 3.3 Ownership Rules (Authorization Basis)
- `User.role=PASSENGER`: owns own profile/bookings/payments/tickets/cancellations.
- `User.role=OPERATOR`: belongs to exactly one `operatorId`; can access/mutate only resources where `operatorId` matches.
- `User.role=ADMIN`: platform-wide access; sensitive actions audited.
- Every operator-owned resource (`Buses`, `Routes`, `Trips`, `TripSeats`, operator-facing booking views) carries `operatorId` for direct object-level checks and indexing.

### 3.4 Referential Integrity Strategy
MongoDB has no relational FK enforcement; integrity is enforced by:
- Mongoose schema refs + validation middleware/services.
- Transactions for multi-document state changes.
- Unique/compound indexes for invariants.
- Immutable snapshots for historical records.

---

## 4. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| OPERATORS : "manages (operator user)"
    OPERATORS ||--o{ USERS : "has operator staff"
    OPERATORS ||--o{ BUSES : owns
    OPERATORS ||--o{ ROUTES : owns
    OPERATORS ||--o{ TRIPS : owns
    BUSES ||--o{ TRIPS : assigned_to
    ROUTES ||--o{ TRIPS : used_by
    TRIPS ||--o{ TRIP_SEATS : has
    USERS ||--o{ BOOKINGS : makes
    TRIPS ||--o{ BOOKINGS : booked_for
    BOOKINGS ||--o{ BOOKING_SEATS : contains
    TRIP_SEATS ||--o| BOOKING_SEATS : reserved_as
    BOOKINGS ||--o{ PAYMENTS : has_attempts
    BOOKINGS ||--o| TICKETS : issues
    BOOKINGS ||--o| CANCELLATIONS : may_have
    PAYMENTS ||--o| CANCELLATIONS : refund_for

    USERS {
        ObjectId _id
        string role
        string status
        string phone
        string email
        string passwordHash
        ObjectId operatorId
    }
    OPERATORS {
        ObjectId _id
        string name
        string status
        string contactPhone
    }
    BUSES {
        ObjectId _id
        ObjectId operatorId
        string registrationNo
        string type
        int seatCount
    }
    ROUTES {
        ObjectId _id
        ObjectId operatorId
        string origin
        string destination
        bool isActive
    }
    TRIPS {
        ObjectId _id
        ObjectId operatorId
        ObjectId busId
        ObjectId routeId
        date departureAt
        string journeyDate
        string status
        int farePerSeatPaisa
    }
    TRIP_SEATS {
        ObjectId _id
        ObjectId tripId
        ObjectId operatorId
        string seatNumber
        string status
        ObjectId bookingId
        date holdExpiresAt
    }
    BOOKINGS {
        ObjectId _id
        string pnr
        ObjectId userId
        ObjectId tripId
        ObjectId operatorId
        string status
        int totalAmountPaisa
        date holdExpiresAt
    }
    BOOKING_SEATS {
        ObjectId _id
        ObjectId bookingId
        ObjectId tripSeatId
        ObjectId tripId
        string seatNumber
        int farePaisa
    }
    PAYMENTS {
        ObjectId _id
        ObjectId bookingId
        string provider
        string providerPaymentRef
        string status
        int amountPaisa
    }
    TICKETS {
        ObjectId _id
        ObjectId bookingId
        string pnr
        ObjectId tripId
        string status
    }
    CANCELLATIONS {
        ObjectId _id
        ObjectId bookingId
        ObjectId tripId
        string source
        string refundStatus
        int refundAmountPaisa
    }
```

---

## 5. Collection Designs

## 5.1 Users
**Purpose:** Authentication identity and role for Passenger/Operator/Admin.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `role` | string enum | yes | `PASSENGER`, `OPERATOR`, `ADMIN` |
| `status` | string enum | yes | `ACTIVE`, `PENDING`, `SUSPENDED`, `DELETED` |
| `name` | string | yes | 2-100 chars, trimmed |
| `phone` | string | conditional | required for passenger/operator login flows used in BD; normalized |
| `email` | string | conditional | lowercase, trimmed |
| `passwordHash` | string | yes | bcrypt/argon2 hash; never plain text |
| `operatorId` | ObjectId ref `Operators` | conditional | required when `role=OPERATOR`; null otherwise |
| `lastLoginAt` | Date | no | audit/UX |
| `tokenVersion` | number | yes | default 0; invalidate sessions on security events |
| `profile` | embedded object | no | `{ gender?, dateOfBirth? }` (minimal) |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- At least one of `phone` or `email` must be present.
- `role=OPERATOR` => `operatorId` required. Other roles => `operatorId` must be null/absent.
- `status` transitions controlled by service layer.

**Indexes**
- `{ phone: 1 }` unique, partial where `phone` exists.
- `{ email: 1 }` unique, partial where `email` exists.
- `{ role: 1, status: 1 }`.
- `{ operatorId: 1, role: 1 }` (operator staff lookup).

**Ownership**
- Passenger owns own user record; Admin can manage.

---

## 5.2 Operators
**Purpose:** Bus company/merchant profile and approval state.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `name` | string | yes | company display name |
| `slug` | string | yes | URL-safe unique identifier |
| `status` | string enum | yes | `PENDING_APPROVAL`, `ACTIVE`, `REJECTED`, `SUSPENDED` |
| `contactPhone` | string | yes | normalized |
| `contactEmail` | string | no | lowercase |
| `address` | embedded object | yes | `{ line1, line2?, city, district?, postalCode? }` |
| `license` | embedded object | no/conditional | `{ number?, documentUrl?, verifiedAt? }` (MVP fields configurable) |
| `approvedAt` | Date | no | set by admin |
| `approvedBy` | ObjectId ref `Users` | no | admin |
| `rejectionReason` | string | no | required when rejected |
| `suspensionReason` | string | no | required when suspended |
| `settings` | embedded object | no | operator defaults (e.g., support phone) |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `status=REJECTED` => `rejectionReason` required.
- `status=SUSPENDED` => `suspensionReason` required.
- Only Admin can set approval/suspension fields.

**Indexes**
- `{ slug: 1 }` unique.
- `{ status: 1, createdAt: -1 }`.
- `{ name: "text" }` (optional admin search).

**Ownership**
- Owned by platform; managed by Admin. Operator users may edit limited profile fields via service rules.

---

## 5.3 Buses
**Purpose:** Operator-owned physical bus and seat layout template.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `operatorId` | ObjectId ref `Operators` | yes | owner |
| `name` | string | yes | internal/fleet name |
| `registrationNo` | string | yes | vehicle reg no |
| `type` | string enum | yes | `AC`, `NON_AC`, `COACH`, `MINIBUS`, other MVP values |
| `seatLayout` | embedded object | yes | template used when creating trips |
| `seatLayout.rows` | number | no | layout metadata |
| `seatLayout.columns` | number | no | layout metadata |
| `seatLayout.seats` | array of embedded | yes | bounded list |
| `seatLayout.seats[].seatNumber` | string | yes | e.g. `A1` |
| `seatLayout.seats[].type` | string enum | yes | `SEAT` (MVP) |
| `seatLayout.seats[].isBookable` | boolean | yes | allows driver/staff/unusable seats |
| `seatCount` | number | yes | derived from bookable seats; stored for quick checks |
| `amenities` | array<string> | no | bounded list |
| `isActive` | boolean | yes | default true |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `seatLayout.seats` non-empty; unique `seatNumber` within bus.
- `seatCount` must equal number of `isBookable=true` seats.
- `operatorId` must reference active/valid operator.

**Indexes**
- `{ operatorId: 1, registrationNo: 1 }` unique (same operator cannot duplicate reg no).
- `{ operatorId: 1, isActive: 1 }`.
- `{ operatorId: 1, createdAt: -1 }`.

**Ownership**
- Mutable only by owning operator (or admin support action).

---

## 5.4 Routes
**Purpose:** Operator-defined route with boarding/dropping points.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `operatorId` | ObjectId ref `Operators` | yes | owner |
| `name` | string | yes | e.g. `Dhaka-Chattogram` |
| `origin` | embedded object | yes | `{ city, locationName, code? }` |
| `destination` | embedded object | yes | `{ city, locationName, code? }` |
| `stops` | array embedded | no | optional intermediate stops |
| `boardingPoints` | array embedded | yes | bounded list |
| `droppingPoints` | array embedded | yes | bounded list |
| `boardingPoints[].pointId` | string/ObjectId-like string | yes | stable ID within route |
| `boardingPoints[].name` | string | yes | e.g. `Kallyanpur` |
| `boardingPoints[].address` | string | no |  |
| `boardingPoints[].scheduleOffsetMinutes` | number | no | optional offset from departure |
| `isActive` | boolean | yes | default true |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `origin.city` != `destination.city` (or at least origin != destination location).
- Boarding/dropping point IDs unique within their arrays.
- At least one boarding and one dropping point.

**Indexes**
- `{ operatorId: 1, isActive: 1 }`.
- `{ "origin.city": 1, "destination.city": 1, isActive: 1 }` (search support).
- `{ operatorId: 1, name: 1 }`.

**Ownership**
- Mutable only by owning operator.

**Embedded vs referenced**
- Boarding/dropping points embedded because they are bounded, route-specific, and read with route/trip.

---

## 5.5 Trips
**Purpose:** Sellable scheduled trip instance (operator + bus + route + time + fare).

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `operatorId` | ObjectId ref `Operators` | yes | denormalized owner |
| `busId` | ObjectId ref `Buses` | yes | assigned bus |
| `routeId` | ObjectId ref `Routes` | yes | route |
| `routeSnapshot` | embedded object | yes | immutable snapshot at publish/create |
| `routeSnapshot.originCity` | string | yes | search/index |
| `routeSnapshot.destinationCity` | string | yes | search/index |
| `routeSnapshot.boardingPoints` | array embedded | yes | snapshot |
| `routeSnapshot.droppingPoints` | array embedded | yes | snapshot |
| `busSnapshot` | embedded object | yes | `{ name, registrationNo?, type, seatCount }` |
| `departureAt` | Date (UTC) | yes | canonical instant |
| `arrivalAt` | Date (UTC) | yes | canonical instant |
| `journeyDate` | string | yes | `YYYY-MM-DD` in Asia/Dhaka |
| `timezone` | string | yes | constant `Asia/Dhaka` for MVP |
| `farePerSeatPaisa` | integer | yes | base fare in paisa (BDT) |
| `currency` | string | yes | `BDT` |
| `status` | string enum | yes | `DRAFT`, `PUBLISHED`, `UNPUBLISHED`, `CANCELLED`, `COMPLETED` |
| `salesOpen` | boolean | yes | derived/managed by rules |
| `totalSeats` | number | yes | from bus/bookable seats |
| `availableSeatsCount` | number | yes | denormalized counter (maintained transactionally) |
| `holdCount` | number | no | optional denormalized metric |
| `bookingCutoffMinutes` | number | no | optional override; else platform default |
| `publishedAt` | Date | no |  |
| `cancelledAt` | Date | no |  |
| `cancellationReason` | string | no | required when cancelled |
| `createdBy` | ObjectId ref `Users` | yes | operator user |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `arrivalAt > departureAt`.
- `farePerSeatPaisa > 0` integer.
- `operatorId` must match `bus.operatorId` and `route.operatorId`.
- `status=CANCELLED` => `cancellationReason`, `cancelledAt`.
- `totalSeats >= 0`, `availableSeatsCount` between 0 and `totalSeats`.
- Publish allowed only when required snapshots/fare/schedule valid and operator active.

**Indexes**
- `{ status: 1, journeyDate: 1, "routeSnapshot.originCity": 1, "routeSnapshot.destinationCity": 1, departureAt: 1 }` (primary search).
- `{ operatorId: 1, departureAt: -1 }`.
- `{ busId: 1, departureAt: 1, arrivalAt: 1, status: 1 }` (schedule conflict checks).
- `{ operatorId: 1, status: 1, journeyDate: 1 }`.
- `{ routeId: 1, departureAt: 1 }`.

**Ownership**
- Owned by operator (`operatorId`). Admin can view/cancel per policy.

**Embedded vs referenced**
- References `busId`/`routeId` for management; embeds route/bus snapshots for ticket/search stability.

---

## 5.6 TripSeats
**Purpose:** **Trip-specific seat inventory** and concurrency control unit.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `tripId` | ObjectId ref `Trips` | yes | trip |
| `operatorId` | ObjectId ref `Operators` | yes | denormalized for auth/reporting |
| `seatNumber` | string | yes | e.g. `A1`; from bus layout |
| `seatType` | string enum | yes | `SEAT` (MVP) |
| `status` | string enum | yes | `AVAILABLE`, `HELD`, `BOOKED`, `BLOCKED` |
| `bookingId` | ObjectId ref `Bookings` | no | current owner booking when held/booked |
| `holdExpiresAt` | Date | no | required for HELD |
| `bookedAt` | Date | no | set on confirmation |
| `farePaisa` | integer | yes | seat fare snapshot for trip (supports future seat-class pricing) |
| `version` | number | yes | optional optimistic concurrency aid |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `status=AVAILABLE` => `bookingId` null, `holdExpiresAt` null.
- `status=HELD` => `bookingId` required, `holdExpiresAt` required and future at creation.
- `status=BOOKED` => `bookingId` required, `holdExpiresAt` null.
- `status=BLOCKED` => no active passenger booking.
- `seatNumber` must match trip bus layout.

**Indexes (critical)**
- `{ tripId: 1, seatNumber: 1 }` **unique** (required invariant).
- `{ tripId: 1, status: 1 }` (seat map / availability).
- `{ tripId: 1, bookingId: 1 }`.
- `{ status: 1, holdExpiresAt: 1 }` (expiry sweeper).
- `{ operatorId: 1, tripId: 1 }`.

**Ownership**
- System-managed inventory owned by operator trip context.

**Concurrency note**
This collection is the source of truth for seat sellability. Never rely on client state or only `Trips.availableSeatsCount`.

---

## 5.7 Bookings
**Purpose:** Booking header/state, traveler details, fare snapshot, PNR.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `pnr` | string | conditional | unique; required when `CONFIRMED` (or at confirmation) |
| `userId` | ObjectId ref `Users` | yes | passenger owner |
| `operatorId` | ObjectId ref `Operators` | yes | denormalized |
| `tripId` | ObjectId ref `Trips` | yes | trip |
| `status` | string enum | yes | `PENDING`, `HELD`, `CONFIRMED`, `CANCELLED`, `CANCELLED_BY_OPERATOR`, `EXPIRED`, `FAILED`, `COMPLETED` |
| `passenger` | embedded object | yes | `{ name, phone, email?, gender? }` contact snapshot |
| `boardingPoint` | embedded object | yes | snapshot `{ pointId, name, address? }` |
| `droppingPoint` | embedded object | yes | snapshot |
| `seatNumbers` | array<string> | yes | denormalized quick view; authoritative seats in BookingSeats/TripSeats |
| `seatCount` | number | yes | matches seats length |
| `fare` | embedded object | yes | immutable snapshot on confirmation |
| `fare.currency` | string | yes | `BDT` |
| `fare.perSeatPaisa` | integer | yes |  |
| `fare.baseAmountPaisa` | integer | yes |  |
| `fare.feeAmountPaisa` | integer | yes | default 0 |
| `fare.taxAmountPaisa` | integer | yes | default 0 |
| `fare.discountAmountPaisa` | integer | yes | default 0 |
| `fare.totalAmountPaisa` | integer | yes | backend-calculated |
| `holdExpiresAt` | Date | conditional | required for HELD |
| `confirmedAt` | Date | no |  |
| `cancelledAt` | Date | no |  |
| `expiredAt` | Date | no |  |
| `paymentStatus` | string enum | yes | denormalized: `NOT_INITIATED`, `PENDING`, `VERIFIED`, `FAILED`, `MISMATCH`, `REFUND_PENDING`, `REFUNDED` |
| `tripSnapshot` | embedded object | yes | immutable snapshot for ticket/history |
| `tripSnapshot.operatorName` | string | yes |  |
| `tripSnapshot.routeName` | string | yes |  |
| `tripSnapshot.originCity` | string | yes |  |
| `tripSnapshot.destinationCity` | string | yes |  |
| `tripSnapshot.departureAt` | Date | yes |  |
| `tripSnapshot.arrivalAt` | Date | yes |  |
| `tripSnapshot.busType` | string | yes |  |
| `idempotencyKey` | string | no | client checkout idempotency (scoped to user) |
| `source` | string enum | yes | `WEB` (MVP) |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `seatCount === seatNumbers.length`.
- `fare.totalAmountPaisa = base + fee + tax - discount` and equals sum of booking seat fares + fees/taxes/discount rules.
- `status=CONFIRMED` => `pnr`, `confirmedAt`, verified payment.
- `status=HELD` => `holdExpiresAt`.
- Status transitions enforced by service layer (see Section 8).

**Indexes**
- `{ pnr: 1 }` unique, partial where `pnr` exists.
- `{ userId: 1, createdAt: -1 }` (booking history).
- `{ tripId: 1, status: 1, createdAt: -1 }` (manifest).
- `{ operatorId: 1, createdAt: -1 }`.
- `{ status: 1, holdExpiresAt: 1 }` (expiry sweeper).
- `{ userId: 1, idempotencyKey: 1 }` unique, partial where `idempotencyKey` exists.

**Ownership**
- Passenger owns read access to own bookings; operator can read bookings for own trips; admin can read/support.

---

## 5.8 BookingSeats
**Purpose:** Per-seat booking line items / seat-to-booking mapping.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `bookingId` | ObjectId ref `Bookings` | yes | parent booking |
| `tripId` | ObjectId ref `Trips` | yes | denormalized |
| `tripSeatId` | ObjectId ref `TripSeats` | yes | reserved seat |
| `operatorId` | ObjectId ref `Operators` | yes | denormalized |
| `seatNumber` | string | yes | snapshot |
| `passengerName` | string | no | MVP optional (usually same as booking passenger) |
| `farePaisa` | integer | yes | per-seat fare snapshot |
| `status` | string enum | yes | `HELD`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED` |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `tripSeatId` must belong to same `tripId`.
- One active booking-seat mapping per trip seat enforced via `TripSeats` state + transaction.
- Sum of `farePaisa` aligns with booking base fare.

**Indexes**
- `{ bookingId: 1, seatNumber: 1 }` unique.
- `{ tripId: 1, seatNumber: 1, status: 1 }`.
- `{ tripSeatId: 1 }`.
- `{ tripId: 1, bookingId: 1 }`.

**Embedded vs referenced**
- Separate collection (not only embedded) for manifest queries, reconciliation, and seat-level auditing. Booking also keeps denormalized `seatNumbers` snapshot for fast reads.

---

## 5.9 Payments
**Purpose:** Payment attempts and backend verification records.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `bookingId` | ObjectId ref `Bookings` | yes | booking |
| `userId` | ObjectId ref `Users` | yes | payer/booking owner |
| `operatorId` | ObjectId ref `Operators` | yes | denormalized |
| `provider` | string enum | yes | e.g. `SSLCOMMERZ`, `BKASH`, `NAGAD` (configurable) |
| `providerPaymentRef` | string | no/conditional | gateway tran ID/session ID; unique when present |
| `providerInvoiceId` | string | no | merchant invoice |
| `idempotencyKey` | string | yes | internal idempotency for verify/confirm |
| `status` | string enum | yes | `INITIATED`, `PENDING`, `VERIFIED`, `FAILED`, `MISMATCH`, `CANCELLED`, `EXPIRED` |
| `amountPaisa` | integer | yes | expected amount |
| `paidAmountPaisa` | integer | no | provider-reported amount |
| `currency` | string | yes | `BDT` |
| `method` | string | no | card/mobile banking/etc. |
| `gatewayResponse` | embedded object | no | sanitized/raw metadata subset (no secrets) |
| `verification` | embedded object | no | `{ verifiedAt, verifiedBy: SYSTEM, providerStatus, valId?, rawHash? }` |
| `failureReason` | string | no |  |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `amountPaisa > 0`.
- `status=VERIFIED` requires server-side verification record and amount/currency match.
- Never mark booking confirmed based on client redirect alone.

**Indexes**
- `{ provider: 1, providerPaymentRef: 1 }` unique, partial where `providerPaymentRef` exists.
- `{ bookingId: 1, createdAt: -1 }`.
- `{ idempotencyKey: 1 }` unique.
- `{ status: 1, createdAt: -1 }` (ops/reconciliation).

**Ownership**
- Passenger can read own; operator/admin can read for owned/platform scope.

---

## 5.10 Tickets
**Purpose:** Confirmed ticket record for display and boarding validation.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `bookingId` | ObjectId ref `Bookings` | yes | 1:1 with confirmed booking |
| `pnr` | string | yes | unique ticket/booking code |
| `userId` | ObjectId ref `Users` | yes | passenger |
| `operatorId` | ObjectId ref `Operators` | yes | owner operator |
| `tripId` | ObjectId ref `Trips` | yes | trip |
| `status` | string enum | yes | `ISSUED`, `CANCELLED`, `USED`, `VOID` |
| `issuedAt` | Date | yes | confirmation time |
| `passengerSnapshot` | embedded object | yes | name/phone/email |
| `tripSnapshot` | embedded object | yes | operator/route/times/boarding/dropping |
| `seatNumbers` | array<string> | yes | confirmed seats |
| `fareSnapshot` | embedded object | yes | total BDT/paisa breakdown |
| `qrCodeToken` | string | no | signed token/payload reference (optional MVP) |
| `boardingStatus` | string enum | yes | `NOT_BOARDED`, `BOARDED` |
| `boardedAt` | Date | no |  |
| `boardedByUserId` | ObjectId ref `Users` | no | operator staff |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- Created only after booking is `CONFIRMED` and payment verified.
- `bookingId` unique (one ticket per booking).
- `pnr` must match booking PNR.

**Indexes**
- `{ pnr: 1 }` unique.
- `{ bookingId: 1 }` unique.
- `{ tripId: 1, boardingStatus: 1 }` (manifest/boarding).
- `{ operatorId: 1, issuedAt: -1 }`.
- `{ userId: 1, issuedAt: -1 }`.

**Ownership**
- Passenger read own; operator validate/read for own trips; admin read/support.

---

## 5.11 Cancellations
**Purpose:** Cancellation request/outcome and refund tracking.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | PK |
| `bookingId` | ObjectId ref `Bookings` | yes | cancelled booking |
| `tripId` | ObjectId ref `Trips` | yes | denormalized |
| `operatorId` | ObjectId ref `Operators` | yes | denormalized |
| `userId` | ObjectId ref `Users` | yes | passenger owner |
| `source` | string enum | yes | `PASSENGER`, `OPERATOR`, `ADMIN`, `SYSTEM` |
| `requestedBy` | ObjectId ref `Users` | yes | actor |
| `reason` | string | yes | required |
| `status` | string enum | yes | `REQUESTED`, `APPROVED`, `REJECTED`, `COMPLETED` |
| `refundStatus` | string enum | yes | `NOT_REQUIRED`, `PENDING`, `PROCESSING`, `SUCCEEDED`, `FAILED` |
| `eligibleAmountPaisa` | integer | yes | calculated by policy |
| `refundAmountPaisa` | integer | yes | actual refund amount |
| `currency` | string | yes | `BDT` |
| `policySnapshot` | embedded object | yes | cutoff/rule used at decision time |
| `paymentId` | ObjectId ref `Payments` | no | original payment |
| `providerRefundRef` | string | no | gateway refund ref |
| `processedAt` | Date | no |  |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Validation rules**
- `refundAmountPaisa <= eligibleAmountPaisa` and <= original paid amount.
- `source=PASSENGER` requires ownership and cutoff eligibility.
- Operator trip cancellation creates cancellations/refund records for affected confirmed bookings.

**Indexes**
- `{ bookingId: 1 }` unique (MVP one active cancellation record per booking).
- `{ tripId: 1, createdAt: -1 }`.
- `{ operatorId: 1, refundStatus: 1, createdAt: -1 }`.
- `{ refundStatus: 1, createdAt: -1 }` (admin processing queue).

**Ownership**
- Passenger reads own; operator/admin manage per scope.

---

## 6. Embedded vs Referenced Decisions

| Data | Decision | Rationale |
|---|---|---|
| User -> Operator | Reference (`operatorId`) | operator is independent entity; many users/resources belong to operator |
| Bus seat layout | Embed in Bus | bounded, read together, template for trip seat generation |
| Route points (boarding/dropping) | Embed in Route/Trip snapshot | bounded, trip-specific display data |
| Trip -> Bus/Route | Reference + snapshot | keep relation for management, snapshot for historical correctness |
| Trip seat inventory | Separate `TripSeats` collection | required for atomic concurrency and unique `{tripId, seatNumber}` |
| Booking -> seats | Separate `BookingSeats` + denormalized `seatNumbers` | line-item integrity and fast ticket/manifest reads |
| Booking fare/trip/passenger | Embed snapshot in Booking/Ticket | immutable after confirmation; avoids future lookup drift |
| Payment attempts | Separate `Payments` collection | multiple attempts, reconciliation, provider refs |
| Ticket | Separate `Tickets` collection | 1:1 confirmed artifact, PNR lookup/boarding workflow |
| Cancellation | Separate `Cancellations` collection | lifecycle/refund tracking and admin queue |

---

## 7. Transaction & Concurrency Requirements

### 7.1 Required MongoDB Setup
- Run MongoDB as replica set (required for multi-document transactions).
- Use Mongoose sessions/transactions for multi-collection atomic operations.
- Use idempotency keys for retry-safe payment/callback handlers.

### 7.2 Seat Hold / Booking Creation (Critical)
**Goal:** prevent double booking under concurrency.

**Transaction (recommended):**
1. Read Trip (must be `PUBLISHED`, sellable, not cancelled/departed).
2. Recalculate fare from backend (`Trip.farePerSeatPaisa`, fees/policy).
3. Atomically claim seats in `TripSeats`:
   - filter: `{ tripId, seatNumber: { $in: [...] }, status: "AVAILABLE" }` (or expired hold reclaim rule)
   - update: `status="HELD"`, `bookingId=<new>`, `holdExpiresAt=<now+holdWindow>`
   - require matched count == requested seat count.
4. Create `Booking` (`HELD`) with fare snapshot draft/total and hold expiry.
5. Create `BookingSeats` rows (`HELD`).
6. Decrement/update `Trips.availableSeatsCount` (and hold count) consistently.
7. Commit.

**Failure handling:** any conflict/partial match => abort transaction, return seat-conflict error. No partial seat ownership.

**Equivalent safeguard:** unique `{ tripId, seatNumber }` in `TripSeats` prevents duplicate seat rows; atomic conditional updates prevent dual ownership.

### 7.3 Hold Expiry
- Background job finds `TripSeats` with `status=HELD` and `holdExpiresAt < now` (or held bookings expired).
- Transaction per booking: set booking `EXPIRED` (if not confirmed), set seats `AVAILABLE` and clear `bookingId/holdExpiresAt`, mark booking seats `EXPIRED`, restore trip availability count.
- Job must be idempotent.

### 7.4 Payment Verification + Confirmation (Critical)
**Transaction / idempotent flow:**
1. Lock/process by payment idempotency key (`provider + providerPaymentRef` / event ID).
2. Server-side verify with provider.
3. If already confirmed for same verified payment, return success (idempotent no-op).
4. Validate amount/currency/booking ownership/trip/hold validity.
5. On success:
   - update Payment `VERIFIED` with verification metadata.
   - update Booking `CONFIRMED`, set `confirmedAt`, generate unique `pnr`.
   - update TripSeats `HELD -> BOOKED`, set `bookedAt`, clear hold expiry.
   - update BookingSeats `CONFIRMED`.
   - create Ticket (`ISSUED`, unique `pnr`, snapshots).
6. On failure/mismatch: mark Payment failed/mismatch, mark Booking failed/expired as applicable, release seats.

### 7.5 Trip Cancellation / Refund
- Transaction for trip status change + affected confirmed booking marking.
- Create cancellation/refund records per affected booking (idempotent by bookingId+source).
- Refund provider calls may be async; refund status updates must be idempotent.

---

## 8. State Machines (Data-Level)

### 8.1 Booking Status
Allowed transitions:
- `PENDING -> HELD | FAILED`
- `HELD -> CONFIRMED | EXPIRED | FAILED`
- `CONFIRMED -> CANCELLED | CANCELLED_BY_OPERATOR | COMPLETED`
- `CANCELLED/CANCELLED_BY_OPERATOR -> (refund tracked in Cancellation/Payment; booking status remains cancelled)`

Blocked examples:
- `EXPIRED -> CONFIRMED`
- `FAILED -> CONFIRMED` (without new checkout)
- `CANCELLED -> CONFIRMED`

### 8.2 TripSeat Status
- `AVAILABLE -> HELD` (atomic reserve)
- `HELD -> BOOKED` (payment verified)
- `HELD -> AVAILABLE` (expiry/failure/cancel before confirm)
- `BOOKED -> AVAILABLE` only via controlled cancellation/refund policy flow (normally seat remains blocked from resale until cancellation processed; then released)
- `AVAILABLE <-> BLOCKED` (operator/admin maintenance)

### 8.3 Payment Status
- `INITIATED -> PENDING -> VERIFIED`
- `INITIATED/PENDING -> FAILED | MISMATCH | EXPIRED | CANCELLED`

### 8.4 Ticket Status
- `ISSUED -> USED` (boarded)
- `ISSUED -> CANCELLED | VOID` (policy/admin actions)

---

## 9. Index & Constraint Summary (MVP Must-Haves)

| Collection | Index / Constraint | Purpose |
|---|---|---|
| Users | unique `phone` (partial), unique `email` (partial) | prevent duplicate accounts |
| Operators | unique `slug`, `status+createdAt` | admin review/onboarding |
| Buses | unique `{operatorId, registrationNo}` | operator fleet integrity |
| Routes | `{origin.city,destination.city,isActive}` | route discovery |
| Trips | search index `{status,journeyDate,routeSnapshot.originCity,routeSnapshot.destinationCity,departureAt}` | passenger search |
| Trips | `{busId,departureAt,arrivalAt,status}` | bus schedule conflict checks |
| TripSeats | **unique `{tripId, seatNumber}`** | trip-specific seat identity/invariant |
| TripSeats | `{status,holdExpiresAt}` | hold expiry sweeper |
| Bookings | unique `pnr` partial | ticket lookup |
| Bookings | `{userId,createdAt:-1}` | booking history |
| Bookings | `{tripId,status,createdAt:-1}` | operator manifest |
| BookingSeats | unique `{bookingId,seatNumber}` | no duplicate seat in booking |
| Payments | unique `{provider,providerPaymentRef}` partial | gateway reconciliation/idempotency |
| Payments | unique `idempotencyKey` | safe retries |
| Tickets | unique `pnr`, unique `bookingId` | one ticket per confirmed booking |
| Cancellations | unique `bookingId` (MVP) | single cancellation record per booking |

---

## 10. Snapshot & Audit Notes
- **Booking snapshot (immutable after confirmation):** passenger contact, route/origin/destination, boarding/dropping points, departure/arrival, operator name, seat numbers, fare breakdown, currency BDT, total paid.
- **Ticket snapshot:** copied from confirmed booking/trip at issuance; ticket remains valid historical record even if trip/fare later changes.
- **Cancellation policy snapshot:** store cutoff, refund percent/amount rule, and calculation time.
- **Audit logs (recommended companion collection):** `AuditLogs` for admin/operator critical actions; not requested as core domain model but required by spec.

## 11. Risks / Implementation Notes
- Do not model seat availability only as a counter on `Trips`; counters are denormalized and must be reconciled from `TripSeats`.
- Avoid unbounded arrays for bookings/payments on Trip/User documents; use separate collections.
- Ensure all money arithmetic uses integer paisa.
- Enforce status transitions in services (and optionally Mongoose middleware) to prevent invalid writes.
- For PNR generation, use unique index + retry on collision.
- Consider a periodic reconciliation job for stale holds and payment/booking mismatches.
