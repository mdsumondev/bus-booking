# Bus Ticket Booking Platform — Architecture

## 1. Document Control
- **Based on:** `docs/PRODUCT-SPEC.md`, `docs/WORKFLOWS.md`, `docs/DATABASE-DESIGN.md`
- **Date:** 2026-12-19
- **Stack (fixed):** Next.js App Router + TypeScript + Tailwind CSS; Node.js + Express.js + TypeScript; MongoDB + Mongoose; Zod; REST
- **Architecture style:** Modular monolith (single deployable backend, clear internal module boundaries)
- **Market context:** Bangladesh, BDT (৳), Asia/Dhaka

## 2. Architecture Goals
- Deliver MVP safely: reliable search → seat hold → payment verification → confirmed ticket.
- Enforce backend authority for fares, seat availability, booking/payment status, and permissions.
- Keep modules cohesive and independently testable inside one codebase.
- Support concurrency-safe seat reservations and idempotent payment handling.
- Avoid unnecessary services/dependencies; scale by optimization before splitting.

## 3. System Architecture

```mermaid
flowchart LR
    subgraph Client[Client]
        P[Passenger Web\nNext.js App Router]
        O[Operator Web\nNext.js App Router]
        A[Admin Web\nNext.js App Router]
    end

    subgraph Backend[Backend Modular Monolith]
        API[Express API\n/api/v1]
        MW[Middleware\nAuth, RBAC, Validation,\nError, Rate Limit, Logging]
        MOD[Domain Modules\nAuth/Users/Operators/Buses/Routes\nTrips/Bookings/Payments/Tickets/Cancellations/Admin]
        JOBS[Background Jobs\nHold expiry, reconciliation]
    end

    subgraph Data[Data & External]
        DB[(MongoDB Replica Set)]
        PAY[Payment Gateway\nBangladesh provider]
        NOTIF[Email/SMS Provider\noptional MVP]
    end

    P -->|HTTPS REST JSON| API
    O -->|HTTPS REST JSON| API
    A -->|HTTPS REST JSON| API
    API --> MW --> MOD
    MOD --> DB
    MOD --> PAY
    MOD --> NOTIF
    PAY -->|Webhook/Callback| API
    JOBS --> DB
    JOBS --> MOD
```

### 3.1 Component Responsibilities
- **Next.js frontend (single app):** role-aware UI (public/passenger/operator/admin areas), server/client components as appropriate, form validation for UX only, no business authority.
- **Express API (single service):** REST endpoints, auth, RBAC, Zod validation, business rules, transactions, payment verification, audit logging.
- **MongoDB:** primary data store; replica set required for multi-document transactions.
- **Payment gateway:** payment intent/checkout + server-side verification; source of truth for payment capture status (verified by backend).
- **Background jobs:** expire seat holds, reconcile pending payments/bookings, retry notifications (idempotent).

## 4. Proposed Repository Structure (MVP)

```text
bus-trickets/
  docs/
  frontend/                  # Next.js App Router (TS, Tailwind)
    src/
      app/                   # routes/layouts (public, auth, passenger, operator, admin)
      components/
      features/              # UI features by domain
      lib/                   # api client, auth helpers, formatters
      types/
  backend/                   # Express (TS)
    src/
      app.ts
      server.ts
      config/
      modules/
        auth/
        users/
        operators/
        buses/
        routes/
        trips/
        bookings/
        payments/
        tickets/
        cancellations/
        admin/
      shared/
        middleware/
        errors/
        utils/
        constants/
        db/
        types/
      jobs/
  package.json (optional workspace) / separate package.json per app
```

**Rule:** Each backend module owns its `routes`, `controller`, `service`, `model`, `schemas` (Zod), and `types` where needed. Controllers are thin; services contain business rules; models contain persistence schema/indexes.

## 5. Backend Module Design

| Module | Responsibility | Key Rules |
|---|---|---|
| `auth` | Register/login/logout/refresh, password hashing, token issuance | No role self-escalation; operator registration creates pending operator |
| `users` | Profile, user status management | Users access own profile; admin manages status |
| `operators` | Operator profile, approval lifecycle | Only Admin approves/suspends; operator edits limited own profile |
| `buses` | Bus CRUD, seat layout templates | Operator-owned; seat layout normalized/validated |
| `routes` | Routes + boarding/dropping points | Operator-owned; bounded embedded points |
| `trips` | Trip scheduling/publish/cancel/search details | Operator-owned; schedule conflict checks; publish validation; search reads published trips |
| `bookings` | Seat hold, booking creation, history, manifest access | Atomic seat reservation; backend fare/availability authority; state transitions enforced |
| `payments` | Payment intent, webhook/verify, reconciliation | Backend verification only; idempotent callbacks; amount/currency match required |
| `tickets` | Ticket issuance/lookup/boarding validation | PNR issued only after confirmed+verified payment; operator scope enforced |
| `cancellations` | Cancellation requests, refund tracking | Cutoff/policy checks; operator trip cancellation cascades to affected bookings |
| `admin` | Operator approvals, oversight, config, support actions | Audited sensitive actions; config validation |

### 5.1 Module Dependency Rules
- Modules may depend on `shared/*` but not on frontend code.
- Cross-module calls go through service interfaces (not direct model imports across unrelated modules where avoidable).
- `bookings` orchestrates seat hold + booking creation; `payments` confirms payment and triggers booking confirmation/ticket issuance via service call/transactional workflow.
- Avoid circular dependencies: `tickets` and `cancellations` consume booking/payment/trip data; they do not own booking core state.

## 6. Authentication and Authorization

### 6.1 Authentication
- **Method:** JWT access token + refresh token (MVP).
- **Access token:** short-lived (e.g., 15 min), sent via `Authorization: Bearer <token>`.
- **Refresh token:** longer-lived (e.g., 7-30 days), stored as httpOnly secure cookie (preferred) or secure storage strategy; rotated on refresh; server stores token version/hash metadata for revocation.
- **Passwords:** hashed with bcrypt/argon2 (one-way). Never logged or returned.
- **Login identifiers (MVP):** phone or email + password (as configured by product decision).

### 6.2 Authorization (RBAC + Object-Level)
- **Roles:** `PASSENGER`, `OPERATOR`, `ADMIN`.
- **RBAC middleware:** checks authenticated user and allowed roles per route.
- **Object-level checks (service layer, mandatory):**
  - Passenger can access only own bookings/payments/tickets/cancellations/profile.
  - Operator can access only resources where `resource.operatorId === user.operatorId`.
  - Admin can access platform-wide resources but cannot bypass payment verification or invalid state transitions.

### 6.3 Auth/Permission Matrix (MVP Summary)

| Area | Passenger | Operator | Admin |
|---|---|---|---|
| Auth/profile | self | self | self + manage users |
| Operator onboarding/approval | apply/view own (if operator user) | manage own profile | approve/reject/suspend |
| Buses/Routes/Trips CRUD | no | own only | read/override support actions |
| Trip search/seat map | yes (public read allowed for search/details) | yes | yes |
| Booking/checkout/history | own only | manifests for own trips | all (support/oversight) |
| Payment verify/webhook | no direct trust; status read own | read own-trip related | read/reconcile |
| Ticket validate/boarding | view own ticket | own trips only | support read |
| Cancellation/refund | own eligible bookings | own trip cancellation + view | manage/support |
| Config/audit | no | no | yes |

## 7. API Conventions

### 7.1 Base
- **Base URL:** `/api/v1`
- **Format:** JSON (`Content-Type: application/json; charset=utf-8`)
- **Time:** ISO 8601 UTC timestamps in API (`2026-12-19T10:00:00Z`); schedule semantics are Asia/Dhaka.
- **Money:** integer `*Paisa` fields in internal/domain models; API may return both `amountPaisa` (integer) and `amountBdt` (string/decimal display) for clarity. Server calculates all amounts.

### 7.2 Naming & Methods
- Resource-oriented plural nouns: `/trips`, `/bookings`, `/operators`.
- Methods: `GET` read, `POST` create/action, `PATCH` partial update, `DELETE` only for safe hard-delete (rare; prefer status changes).
- Action endpoints used only where resource state transition is clearer:
  - `POST /bookings/:id/cancel`
  - `POST /operators/:id/approve`
  - `POST /trips/:id/publish`
  - `POST /payments/webhook/:provider`

### 7.3 Request/Response Envelope
**Success (single):**
```json
{
  "success": true,
  "data": { },
  "meta": { "requestId": "..." }
}
```
**Success (list):**
```json
{
  "success": true,
  "data": [ ],
  "meta": {
    "requestId": "...",
    "pagination": { "page": 1, "limit": 20, "total": 120, "totalPages": 6 }
  }
}
```

### 7.4 Pagination, Filtering, Sorting
- Pagination query params: `page` (default 1), `limit` (default 20, max 100).
- Sorting: `sortBy`, `sortOrder=asc|desc` (allowlisted per endpoint).
- Filtering: explicit allowlisted query params only (e.g., `status`, `journeyDate`, `originCity`, `destinationCity`, `operatorId`).
- Search endpoints must use indexes from DB design.

### 7.5 Idempotency
- **Payment webhook/verify:** idempotent by provider event/reference + internal idempotency key.
- **Checkout:** supports `Idempotency-Key` header (optional MVP, recommended) scoped to user+route to prevent duplicate holds/bookings on retry.
- **State transitions:** reject invalid transitions; repeating same completed transition returns current state safely where appropriate.

### 7.6 Error Response Standard
```json
{
  "success": false,
  "error": {
    "code": "SEAT_NOT_AVAILABLE",
    "message": "One or more selected seats are no longer available.",
    "details": [
      { "field": "seatNumbers", "message": "Seat A2 is not available" }
    ],
    "requestId": "..."
  }
}
```

**Error codes (MVP):**
- `VALIDATION_ERROR` (400)
- `UNAUTHENTICATED` (401)
- `FORBIDDEN` (403)
- `NOT_FOUND` (404)
- `CONFLICT` (409) - duplicate/state conflict/seat conflict
- `SEAT_NOT_AVAILABLE` (409)
- `BOOKING_HOLD_EXPIRED` (409/410 depending handling; prefer 409 with code)
- `PAYMENT_VERIFICATION_FAILED` (402/409; prefer 409 with code)
- `RATE_LIMITED` (429)
- `INTERNAL_ERROR` (500)

### 7.7 Validation & Security Middleware
- Zod schemas for `params`, `query`, `body` on every endpoint.
- Central error handler maps Zod/Mongoose/domain errors to standard responses.
- Rate limiting on auth and payment endpoints.
- CORS allowlist for frontend origin(s).
- Helmet/security headers, JSON size limits, request ID, structured logs (no secrets/PII overexposure).

## 8. Critical Backend Flows (Architecture)

### 8.1 Seat Hold + Booking
1. Client sends selected `tripId`, seats, boarding/dropping points, passenger contact.
2. Service validates auth/input/trip sellability.
3. Mongo transaction atomically claims `TripSeats` (`AVAILABLE -> HELD`) and creates `Booking` + `BookingSeats`.
4. Returns hold expiry and backend-calculated total in BDT.

### 8.2 Payment Confirm
1. Backend creates provider payment intent.
2. Provider webhook/callback hits backend.
3. Backend verifies server-to-server with provider (idempotent).
4. On verified+amount match: transaction sets payment verified, booking confirmed, seats booked, issues ticket/PNR.
5. On mismatch/failure: payment marked accordingly; hold released/booking failed per rules.

### 8.3 Trip Cancellation
1. Operator/Admin cancels trip (authorized).
2. Trip marked cancelled; new sales blocked.
3. Confirmed bookings marked for operator cancellation and cancellation/refund records created.
4. Audit log written.

## 9. Observability, Testing, and Ops (MVP)

### 9.1 Observability
- Structured JSON logs with `requestId`, `userId`, `operatorId`, `bookingId`, `paymentRef` where relevant.
- Audit log collection/service for critical state changes.
- Health endpoint: `GET /api/v1/health`.

### 9.2 Testing Strategy
- **Unit tests:** services (fare calc, state transitions, policy checks), validators, auth guards.
- **Integration tests:** API + MongoDB (replica set test env) for auth, trip publish, seat hold conflict, payment verification idempotency, cancellation/refund flow.
- **Concurrency test:** parallel seat-hold attempts prove no double booking.

### 9.3 Deployment/Config
- Separate frontend/backend deployables (same repo).
- Env vars for DB URI, JWT secrets, payment gateway keys, frontend URL, hold/cutoff defaults.
- MongoDB replica set required in all non-local test/prod environments.

## 10. Key Tradeoffs / MVP Constraints
- Modular monolith chosen over microservices for speed and simplicity.
- `TripSeats` collection chosen for correctness under concurrency (not counter-only inventory).
- Payment/refund provider specifics abstracted behind provider interface; manual refund tracking supported in MVP.
- Notifications are secondary to in-app/recorded status.
- No advanced features (dynamic pricing, GPS, wallets, native apps). 

## 11. Related Documents
- `docs/PRODUCT-SPEC.md` — product scope and rules
- `docs/WORKFLOWS.md` — workflow and state diagrams
- `docs/DATABASE-DESIGN.md` — MongoDB/Mongoose model
- `docs/openapi.yaml` — REST API contract
