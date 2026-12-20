# Agile Scrum Development Roadmap — Bus Ticket Booking Platform

## 1. Document Control
| Field | Value |
|---|---|
| Document | `docs/AGILE-SCRUM-ROADMAP.md` |
| Date | 2026-12-19 |
| Prepared as | Senior Scrum Master / Product Owner / Software Project Manager |
| Project | Bus Ticket Booking Platform (Bangladesh, multi-operator) |
| Stack | Next.js + TypeScript, Node.js + Express.js + TypeScript, MongoDB + Mongoose, Zod, REST |
| Architecture | Modular Monolith |
| Currency / Timezone | BDT (৳) / Asia/Dhaka |
| Team assumption | 1 solo developer using OpenCode |

**Sources reviewed (no requirements invented):** `docs/PRODUCT-SPEC.md`, `docs/WORKFLOWS.md`, `docs/DATABASE-DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/openapi.yaml`, `docs/DEPLOYMENT.md`, `docs/FINAL-ENGINEERING-REPORT.md`.

---

## 2. Project Planning Summary

### 2.1 Product Goals (from docs)
- Deliver a trustworthy multi-operator bus ticket booking MVP for Bangladesh.
- Enable passengers to search, reserve seats, pay, and receive confirmed tickets (PNR).
- Enable operators to manage buses/routes/trips and validate boarding.
- Enable admins to approve operators, oversee transactions, and handle support actions.
- Ensure backend authority for fares, seat availability, booking/payment status, and permissions.
- Prevent double-booking under concurrency; verify payments server-side.

### 2.2 MVP Scope (in)
- Passenger: register/login, search trips, seat map, seat hold/booking, payment, ticket/PNR, booking history, cancellation request/refund status.
- Operator: onboarding/profile, buses, routes, trips/schedules, manifest, ticket validation, basic reports.
- Admin: operator approval/suspension, oversight, config, support/refund tracking, audit logs.
- System: REST API, MongoDB persistence, Zod validation, RBAC, concurrency-safe holds, idempotent payment handling.

### 2.3 Out of Scope (MVP)
- Dynamic pricing, coupons/wallet/loyalty, GPS tracking, native apps, chatbot, POS/agent module, automated settlement engine, advanced fraud engine, multi-currency, complex sleeper/berth layouts.

### 2.4 User Roles
| Role | Primary responsibility |
|---|---|
| Passenger | Search/book/pay/cancel own tickets |
| Bus Operator | Manage own inventory/trips and validate tickets |
| Platform Admin | Approve operators, configure/monitor platform, resolve support issues |

### 2.5 Major Features / Epics
| Epic ID | Epic | Priority |
|---|---|---|
| E-01 | Repo foundation, tooling, CI, environments | High |
| E-02 | Auth, RBAC, user/operator identity | High |
| E-03 | Operator/bus/route/trip management | High |
| E-04 | Trip-specific seat inventory & search APIs | High |
| E-05 | Booking engine (holds, concurrency, expiry) | High |
| E-06 | Payments, webhooks, idempotency | High |
| E-07 | Ticketing, PNR, QR verification | High |
| E-08 | Next.js passenger booking journey | High |
| E-09 | Dashboards (Passenger/Operator/Admin) | Medium |
| E-10 | Cancellation/refunds/notifications | Medium |
| E-11 | QA hardening, security, deployment readiness | High |

### 2.6 Technical Dependencies
- MongoDB **replica set** required for multi-document transactions (booking/payment confirmation).
- Backend foundation must exist before domain modules.
- Auth/RBAC must exist before protected operator/admin/passenger flows.
- Trips + `TripSeats` must exist before search seat map and booking.
- Booking hold engine must exist before payment confirmation.
- Payment verification must exist before ticket issuance.
- Stable APIs must exist before real frontend integration.
- Payment gateway sandbox credentials/selection affect real gateway integration (**external dependency**).

### 2.7 Critical Engineering Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Seat double-booking under concurrency | Critical | `TripSeats` unique `{tripId,seatNumber}`, conditional atomic claim, transactions, concurrency tests |
| Payment/webhook inconsistency (duplicate/delayed/late) | Critical | Server-side verification only, idempotency keys, reconciled states, no frontend trust |
| Hold expiry race with payment confirmation | High | Transactional state checks, expiry job idempotency, clear state machine |
| Privilege escalation/data leakage across operators/users | Critical | RBAC + object-level ownership checks, integration tests |
| Schedule/timezone errors (Asia/Dhaka) | High | Store UTC instants + Asia/Dhaka journeyDate rules, validation/tests |
| Scope creep for solo developer | High | MVP-only backlog, strict DoD, phase gates |
| External payment provider uncertainty | Medium | Provider abstraction + sandbox/mock adapter first; real provider behind config |

### 2.8 Assumptions (clearly marked)
- **A1:** Solo developer, ~6 productive hrs/day, 5 days/week = ~30 hrs/week (60 hrs/sprint), with ~20% buffer included in estimates.
- **A2:** 2-week sprints; roadmap starts from current state (docs exist, no app code).
- **A3:** MVP uses login-required checkout (guest checkout deferred) unless product decides otherwise.
- **A4:** SMS/email notifications are optional/configurable in MVP; in-app/status records are mandatory.
- **A5:** Payment gateway sandbox credentials may be unavailable initially; a local sandbox/mock provider will be used for end-to-end tests.
- **A6:** Refund execution may be manual-tracked in MVP, but refund status/workflow is implemented in-system.
- **A7:** Admin bootstrap is done via secure seed/env script (no public admin registration).
- **A8:** Estimates are planning estimates; actuals may shift and future estimates must be adjusted.

---

## 3. Scrum Management Framework

### 3.1 Product Backlog (high-level)
| PB ID | Backlog Item | Epic | Priority | Phase |
|---|---|---|---|---|
| PB-01 | Workspace scaffold (Next.js/Express/TS/docs/config) | E-01 | High | P1 |
| PB-02 | CI/lint/typecheck/test scripts | E-01 | High | P1 |
| PB-03 | Backend foundation (env, DB, errors, logging, health) | E-01 | High | P1 |
| PB-04 | Auth (register/login/refresh/logout) | E-02 | High | P2 |
| PB-05 | RBAC + object-level authorization | E-02 | High | P2 |
| PB-06 | Operator onboarding/approval | E-02/E-03 | High | P2/P3 |
| PB-07 | Bus/route CRUD | E-03 | High | P3 |
| PB-08 | Trip scheduling/publish/cancel + seat inventory generation | E-03/E-04 | High | P3 |
| PB-09 | Trip search/detail/seat map APIs | E-04 | High | P4 |
| PB-10 | Booking hold engine + expiry + history | E-05 | High | P4 |
| PB-11 | Payment initiation/verification/webhook/idempotency | E-06 | High | P5 |
| PB-12 | Ticket issuance/PNR/QR verification | E-07 | High | P5 |
| PB-13 | Passenger Next.js journey | E-08 | High | P6 |
| PB-14 | Role dashboards | E-09 | Medium | P7 |
| PB-15 | Cancellation/refund workflows/notifications | E-10 | Medium | P7 |
| PB-16 | Security hardening, E2E, deployment readiness | E-11 | High | P8 |

### 3.2 Definition of Ready (DoR)
A backlog item is Ready when:
- [ ] User story/problem is clear and mapped to existing docs/scope.
- [ ] Acceptance criteria are written.
- [ ] Dependencies identified (API/DB/auth/env/external).
- [ ] Data model/API impact known.
- [ ] Test approach identified (unit/integration/E2E).
- [ ] Estimate agreed (solo-dev realistic).
- [ ] No unresolved blocker for starting implementation.

### 3.3 Definition of Done (DoD)
A task/story is Done when:
- [ ] Code/docs implemented within scope (no unnecessary deps).
- [ ] Zod validation and backend authority rules applied where relevant.
- [ ] RBAC/object-level authorization enforced where relevant.
- [ ] Unit/integration tests added/updated and passing.
- [ ] Lint and TypeScript checks pass.
- [ ] Relevant manual smoke test completed.
- [ ] Docs updated (API/architecture/README/env notes) if behavior changed.
- [ ] No secrets/PII leakage in logs.
- [ ] Known limitations documented.

### 3.4 Scrum Events (2-week sprint cadence)
| Event | Cadence | Timebox (solo-dev) | Output |
|---|---|---:|---|
| Sprint Planning | Day 1 | 1.5 hrs | Sprint goal, selected backlog, task estimates |
| Daily Scrum (self-check) | Daily | 10 min | Progress, next step, blockers |
| Backlog Refinement | Mid-sprint | 45 min | Ready stories for next sprint |
| Sprint Review | Last day | 45 min | Demo/checklist against acceptance criteria |
| Sprint Retrospective | Last day | 30 min | Improve/keep/stop actions |

### 3.5 Daily Scrum Checklist
- [ ] What did I complete since the last check?
- [ ] What will I complete next?
- [ ] Is there any blocker (tech, env, dependency, decision)?
- [ ] Is current work still within sprint goal/scope?
- [ ] Do tests/lint/typecheck still pass for completed work?
- [ ] Do I need to update estimates or flag risk?

---

## 4. Phase & Sprint Roadmap

### Phase Dependency Diagram
```mermaid
flowchart LR
    P1[P1 Foundation] --> P2[P2 Auth & RBAC]
    P2 --> P3[P3 Operator/Bus/Route/Trip]
    P3 --> P4[P4 Search & Booking Engine]
    P4 --> P5[P5 Payment & Ticketing]
    P5 --> P6[P6 Passenger Web Journey]
    P6 --> P7[P7 Dashboards/Cancel/Refund]
    P7 --> P8[P8 QA Hardening & Deployment Readiness]
```

### Delivery Timeline (estimate)
```mermaid
gantt
    title Bus Ticket Booking Platform MVP Roadmap (Estimated)
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d
    section Phases
    P1 Foundation             :p1, 2026-12-21, 14d
    P2 Auth & RBAC            :p2, after p1, 14d
    P3 Operator/Inventory     :p3, after p2, 14d
    P4 Search & Booking       :p4, after p3, 28d
    P5 Payment & Ticketing    :p5, after p4, 14d
    P6 Passenger Web          :p6, after p5, 14d
    P7 Dashboards/Refunds     :p7, after p6, 14d
    P8 QA & Deployment Prep   :p8, after p7, 14d
```

> **Assumption A2:** Dates are indicative planning dates. Actual dates shift based on start date and real velocity.

---

## Phase P1 — Project Foundation & Engineering Setup
**Objective:** Create a runnable, testable monorepo foundation aligned with approved architecture.

**Expected deliverables**
- npm workspace with `apps/web` and `apps/api`
- Strict TS/ESLint/Prettier/configs/env examples
- Backend app skeleton (health endpoint, error handling baseline)
- Frontend Next.js skeleton
- CI baseline (lint/typecheck/test/build)

**Estimated total duration:** 2 weeks (1 sprint, 60 hrs + buffer included)

**Dependencies:** Existing docs; approval to scaffold/install dependencies.

**Entry criteria**
- [ ] Explicit approval to create scaffold and install dependencies.
- [ ] Architecture/docs reviewed.

**Exit criteria**
- [ ] Both apps start locally.
- [ ] Lint/typecheck/build scripts run.
- [ ] CI workflow passes on PR/main config.
- [ ] Phase completion report prepared.

### Sprint S1 (P1-S1) — Foundation Sprint
**Sprint goal:** Establish a working repo skeleton and quality gates.

**Selected backlog items:** PB-01, PB-02, PB-03

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S1-US-01 | As a developer, I want a workspace scaffold so frontend/backend can evolve consistently. | High | 1.5d | Approval |
| S1-US-02 | As a developer, I want backend foundation middleware so APIs are safe and consistent. | High | 2d | S1-US-01 |
| S1-US-03 | As a developer, I want quality gates/CI so regressions are caught early. | High | 1.5d | S1-US-01 |

**Development tasks (checkboxes)**
- [ ] Create npm workspace root, `apps/web`, `apps/api`, shared configs (`.gitignore`, TS base, ESLint, Prettier) — 6h
- [ ] Scaffold Next.js TS Tailwind App Router minimal app — 4h
- [ ] Scaffold Express TS app with `server/app/config/routes` structure — 4h
- [ ] Add env validation (Zod), config module, `.env.example` files — 4h
- [ ] Add health endpoint, centralized error handler, request ID/logging baseline — 6h
- [ ] Add MongoDB connection module (no business features) — 3h
- [ ] Add scripts: dev/build/lint/typecheck/test/format — 3h
- [ ] Add CI workflow (lint/typecheck/test/build) — 4h
- [ ] Write/update README and AGENTS/project runbook — 3h
- [ ] Smoke test: web starts, api starts, health responds — 2h
- [ ] Buffer/rework — 5h

**Testing/documentation tasks**
- [ ] Add basic health-route integration test scaffold — 3h
- [ ] Document local setup and env vars — 2h

**Acceptance criteria**
- [ ] `npm install` succeeds; workspace scripts run.
- [ ] `apps/web` and `apps/api` start locally.
- [ ] `GET /api/v1/health` returns success response.
- [ ] Lint/typecheck pass for both apps.
- [ ] CI config is present and runnable.

**Expected deliverables:** Running scaffold, baseline middleware, CI config, setup docs.

### Phase P1 Progress Tracking
| Item | Status | Notes |
|---|---|---|
| Sprint S1 planned | - [x] |  |
| Sprint S1 completed | - [ ] |  |
| Phase tests/review done | - [ ] |  |
| Phase completion report | - [ ] |  |
| Explicit approval to start P2 | - [ ] | Required gate |

---

## Phase P2 — Authentication, RBAC & Identity
**Objective:** Implement secure identity and authorization foundation for all roles.

**Expected deliverables**
- Passenger register/login/refresh/logout/me
- Operator registration (pending approval)
- Admin bootstrap + operator approval/reject/suspend
- JWT/session handling, password hashing, RBAC/object-level guards
- Auth tests

**Estimated total duration:** 2 weeks (60 hrs)

**Dependencies:** P1 complete.

**Entry criteria**
- [ ] P1 exit criteria met and approved.
- [ ] DB connection working.

**Exit criteria**
- [ ] Auth endpoints work end-to-end.
- [ ] RBAC and object-level access tests pass.
- [ ] No privilege-escalation path in tested scenarios.
- [ ] Phase completion report prepared.

### Sprint S2 (P2-S1) — Auth & Authorization Sprint
**Sprint goal:** Securely onboard users/operators and enforce role boundaries.

**Selected backlog items:** PB-04, PB-05, PB-06

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S2-US-01 | As a passenger, I want to register/login so I can manage my bookings. | High | 2d | P1 |
| S2-US-02 | As an operator, I want to apply for an account so I can sell tickets after approval. | High | 1.5d | S2-US-01 |
| S2-US-03 | As an admin, I want to approve/suspend operators so only legitimate operators sell. | High | 1.5d | S2-US-02 |

**Development tasks**
- [ ] Create `User` and `Operator` Mongoose models + indexes + enums — 5h
- [ ] Implement password hashing (bcrypt/argon2) and auth service — 4h
- [ ] Implement JWT access/refresh, cookie/token handling, logout/refresh rotation — 6h
- [ ] Implement register passenger/operator, login, me endpoints — 6h
- [ ] Implement RBAC middleware and object-level ownership helpers — 5h
- [ ] Implement operator approve/reject/suspend (admin-only) + audit fields — 5h
- [ ] Add admin bootstrap seed/script (env-driven, no public admin reg) — 3h
- [ ] Add Zod schemas and standard error mapping — 3h
- [ ] Integration tests: auth happy path, invalid creds, duplicate, RBAC/forbidden, escalation attempts — 8h
- [ ] Docs update (API/env/README) — 2h
- [ ] Buffer/rework — 5h

**Acceptance criteria**
- [ ] Passenger can register/login/refresh/logout.
- [ ] Operator registration creates `PENDING_APPROVAL` operator.
- [ ] Admin can approve/reject/suspend operator; non-admin cannot.
- [ ] Operator cannot access other operator resources; passenger cannot access admin routes.
- [ ] Auth tests pass in CI/local.

**Expected deliverables:** Auth module, RBAC guards, operator approval flow, tests.

### Phase P2 Progress Tracking
| Item | Status | Notes |
|---|---|---|
| Sprint S2 planned | - [x] |  |
| Sprint S2 completed | - [ ] |  |
| Phase tests/review done | - [ ] |  |
| Phase completion report | - [ ] |  |
| Explicit approval to start P3 | - [ ] | Required gate |

---

## Phase P3 — Operator, Bus, Route & Trip Management
**Objective:** Enable approved operators to set up sellable inventory.

**Expected deliverables**
- Bus CRUD with seat layout
- Route CRUD with boarding/dropping points
- Trip CRUD/schedule/publish/cancel
- Trip-seat inventory generation
- Ownership/schedule validation

**Estimated total duration:** 2 weeks (60 hrs)

**Dependencies:** P2 complete.

**Entry criteria**
- [ ] Auth/RBAC stable.
- [ ] Operator approval flow working.

**Exit criteria**
- [ ] Approved operator can create bus/route/trip.
- [ ] Trip-seat inventory generated correctly.
- [ ] Schedule conflict and ownership rules enforced.
- [ ] Phase completion report prepared.

### Sprint S3 (P3-S1) — Inventory Management Sprint
**Sprint goal:** Build operator-managed inventory and publishable trips.

**Selected backlog items:** PB-07, PB-08

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S3-US-01 | As an operator, I want to manage buses and seat layouts so trips have accurate capacity. | High | 2d | P2 |
| S3-US-02 | As an operator, I want to manage routes and points so trips are bookable. | High | 1.5d | S3-US-01 |
| S3-US-03 | As an operator, I want to schedule/publish trips so passengers can find them. | High | 2d | S3-US-02 |

**Development tasks**
- [ ] Implement Bus model/schema/routes/service/controller (owner-scoped) — 5h
- [ ] Implement seat-layout validation and server-side `seatCount` derivation — 4h
- [ ] Implement Route model/schema/routes/service/controller — 5h
- [ ] Implement Trip model/schema/routes/service/controller — 6h
- [ ] Add schedule validation (Asia/Dhaka), bus/route ownership checks, conflict checks — 6h
- [ ] Generate `TripSeats` on trip publish/creation (unique `{tripId,seatNumber}`) — 5h
- [ ] Enforce “only approved operator can publish trips” — 2h
- [ ] Add indexes (search/conflict/ownership) — 2h
- [ ] Integration tests: CRUD, ownership, invalid layout, conflict, unapproved publish blocked — 8h
- [ ] Docs update (API examples) — 2h
- [ ] Buffer/rework — 5h

**Acceptance criteria**
- [ ] Operator can CRUD own buses/routes/trips only.
- [ ] Invalid seat layout/schedule/conflict is rejected.
- [ ] Publishing creates trip-specific `TripSeats` without duplicates.
- [ ] Unapproved/suspended operator cannot publish sellable trips.

**Expected deliverables:** Operator/bus/route/trip APIs, seat inventory generation, tests.

### Phase P3 Progress Tracking
| Item | Status | Notes |
|---|---|---|
| Sprint S3 planned | - [x] |  |
| Sprint S3 completed | - [ ] |  |
| Phase tests/review done | - [ ] |  |
| Phase completion report | - [ ] |  |
| Explicit approval to start P4 | - [ ] | Required gate |

---

## Phase P4 — Search APIs & Booking Engine
**Objective:** Deliver safe seat discovery and concurrency-safe booking holds.

**Expected deliverables**
- Public trip search/detail/seat map APIs
- Multi-seat booking hold creation
- Configurable hold expiry and safe release
- Booking history/details
- Concurrency/integration tests

**Estimated total duration:** 4 weeks (2 sprints, 120 hrs)

**Dependencies:** P3 complete; Mongo replica set for transactions.

**Entry criteria**
- [ ] Trip and TripSeat inventory working.
- [ ] Auth for passenger actions working.

**Exit criteria**
- [ ] Search APIs return backend-authoritative data.
- [ ] No double-booking in concurrency tests.
- [ ] Expired holds release seats without deleting `TripSeat` docs.
- [ ] Phase completion report prepared.

### Sprint S4 (P4-S1) — Search & Seat Map
**Sprint goal:** Expose reliable passenger-facing search and seat availability.

**Selected backlog items:** PB-09

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S4-US-01 | As a passenger, I want to search trips by route/date so I can find options. | High | 2d | P3 |
| S4-US-02 | As a passenger, I want to filter/sort results so I can choose suitable trips. | High | 1.5d | S4-US-01 |
| S4-US-03 | As a passenger, I want trip details and seat map so I can select seats confidently. | High | 2d | S4-US-01 |

**Development tasks**
- [ ] Implement `GET /trips/search` with Zod query validation — 5h
- [ ] Add filters (operator/fare range) and allowlisted sort (departure/price) — 4h
- [ ] Add pagination/meta and index-backed query optimization — 4h
- [ ] Implement trip detail endpoint (published/sellable rules) — 3h
- [ ] Implement seat map endpoint from `TripSeats` (backend-authoritative) — 5h
- [ ] Add projection/lean responses for list performance — 2h
- [ ] Integration tests: search/filter/sort/pagination/seat map/invalid params — 8h
- [ ] Docs/OpenAPI alignment updates — 2h
- [ ] Buffer/rework — 5h

**Acceptance criteria**
- [ ] Search requires valid origin/destination/journeyDate; invalid input rejected.
- [ ] Only published sellable trips appear.
- [ ] Seat map reflects real `TripSeats` statuses.
- [ ] Pagination/filter/sort work and are allowlisted.

### Sprint S5 (P4-S2) — Booking Hold Engine
**Sprint goal:** Implement safe multi-seat holds with expiry and history.

**Selected backlog items:** PB-10

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S5-US-01 | As a passenger, I want to hold selected seats so I can proceed to payment. | High | 2.5d | S4 |
| S5-US-02 | As a passenger, I want my holds to expire safely so seats return fairly. | High | 1.5d | S5-US-01 |
| S5-US-03 | As a passenger, I want booking history/details so I can track my bookings. | High | 1d | S5-US-01 |

**Development tasks**
- [ ] Implement Booking/BookingSeat models and status transitions — 5h
- [ ] Implement create-booking hold service (transaction + conditional atomic seat claim) — 8h
- [ ] Implement idempotency key handling for duplicate create requests — 4h
- [ ] Implement hold expiry worker/job (idempotent, no TripSeat deletion) — 5h
- [ ] Implement booking history/detail endpoints (owner-scoped, paginated) — 4h
- [ ] Concurrency/integration tests: same-seat race, all-or-none multi-seat, expiry release, retries — 10h
- [ ] Logging/audit events for hold lifecycle — 2h
- [ ] Buffer/rework — 6h

**Acceptance criteria**
- [ ] Multi-seat booking reserves all seats or none.
- [ ] Concurrent requests cannot double-book a seat.
- [ ] Expired holds release seats; `TripSeat` docs remain.
- [ ] Duplicate/retry requests do not create duplicate active holds.
- [ ] Booking history/details are owner-only.

**Expected deliverables:** Search APIs, booking engine, expiry job, concurrency tests.

### Phase P4 Progress Tracking
| Item | Status | Notes |
|---|---|---|
| Sprint S4 planned | - [x] |  |
| Sprint S4 completed | - [ ] |  |
| Sprint S5 planned | - [x] |  |
| Sprint S5 completed | - [ ] |  |
| Phase tests/review done | - [ ] |  |
| Phase completion report | - [ ] |  |
| Explicit approval to start P5 | - [ ] | Required gate |

---

## Phase P5 — Payments, Tickets & Verification
**Objective:** Complete trusted payment-to-ticket flow.

**Expected deliverables**
- Payment initiation/provider abstraction/sandbox adapter
- Server-side verification + webhook idempotency
- Payment history
- Ticket issuance with unique PNR and QR verification
- End-to-end payment-to-ticket tests

**Estimated total duration:** 2 weeks (60 hrs)

**Dependencies:** P4 complete; sandbox provider config (mock acceptable).

**Entry criteria**
- [ ] Booking holds stable.
- [ ] Transaction-capable MongoDB test/runtime available.

**Exit criteria**
- [ ] Verified payment confirms booking and issues ticket.
- [ ] Duplicate/delayed/late webhooks handled idempotently.
- [ ] Frontend-success spoof cannot confirm booking.
- [ ] Phase completion report prepared.

### Sprint S6 (P5-S1) — Payment & Ticket Sprint
**Sprint goal:** Make booking confirmation trustworthy and ticket issuance verifiable.

**Selected backlog items:** PB-11, PB-12

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S6-US-01 | As a passenger, I want to pay for a held booking so my seat is confirmed. | High | 2.5d | P4 |
| S6-US-02 | As the platform, I need verified/idempotent payment handling so money and booking state match. | High | 2d | S6-US-01 |
| S6-US-03 | As a passenger/operator, I want a verifiable ticket/PNR/QR so boarding is trustworthy. | High | 1.5d | S6-US-02 |

**Development tasks**
- [ ] Implement Payment model/service/controller and provider abstraction — 5h
- [ ] Implement sandbox/mock provider adapter (initiate/verify/webhook parse) — 5h
- [ ] Implement payment initiation for owned held bookings (amount from booking snapshot) — 4h
- [ ] Implement webhook endpoint with signature verification + idempotency — 6h
- [ ] Implement transactional confirm flow (payment verified -> booking confirmed -> seats booked -> ticket issued) — 8h
- [ ] Implement ticket model/service with unique PNR and QR signed payload — 5h
- [ ] Implement ticket lookup/validate/board endpoints with scope checks — 4h
- [ ] Integration tests: success, failure, mismatch, duplicate webhook, delayed/late webhook, full payment-to-ticket — 10h
- [ ] Docs/env updates for payment config — 2h
- [ ] Buffer/rework — 5h

**Acceptance criteria**
- [ ] Only server-verified payments confirm bookings.
- [ ] Amount/currency mismatch never confirms booking.
- [ ] Duplicate webhook does not double-confirm or double-issue ticket.
- [ ] Confirmed booking gets unique PNR/ticket; QR/PNR validation works.

**Expected deliverables:** Payment + ticket modules, sandbox flow, integration tests.

### Phase P5 Progress Tracking
| Item | Status | Notes |
|---|---|---|
| Sprint S6 planned | - [x] |  |
| Sprint S6 completed | - [ ] |  |
| Phase tests/review done | - [ ] |  |
| Phase completion report | - [ ] |  |
| Explicit approval to start P6 | - [ ] | Required gate |

---

## Phase P6 — Passenger Web Journey (Next.js)
**Objective:** Deliver complete passenger booking journey using real APIs.

**Expected deliverables**
- Homepage/search, trip details/seat selection
- Passenger info/checkout
- Booking confirmation and ticket details
- Login/registration
- Responsive UI, loading/error/empty states

**Estimated total duration:** 2 weeks (60 hrs)

**Dependencies:** P4-P5 APIs stable.

**Entry criteria**
- [ ] Required backend APIs available and tested.
- [ ] API contract aligned.

**Exit criteria**
- [ ] Passenger can complete end-to-end journey in local/staging.
- [ ] Frontend uses real API and does not duplicate backend business logic.
- [ ] Phase completion report prepared.

### Sprint S7 (P6-S1) — Passenger Journey Sprint
**Sprint goal:** Ship the complete passenger-facing MVP flow.

**Selected backlog items:** PB-13

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S7-US-01 | As a passenger, I want to search and view trips/seats so I can choose a journey. | High | 2d | P4 APIs |
| S7-US-02 | As a passenger, I want to book and pay so I can confirm my ticket. | High | 2.5d | P5 APIs |
| S7-US-03 | As a passenger, I want login/registration and ticket/confirmation views so I can manage my trip. | High | 1.5d | S2/P5 APIs |

**Development tasks**
- [ ] Setup API client, typed responses, auth/session handling, error normalization — 5h
- [ ] Build reusable UI components (layout, forms, cards, seat map, badges, skeletons) — 6h
- [ ] Implement homepage/search results with filters/sort/pagination — 6h
- [ ] Implement trip details + seat selection page (backend availability only) — 6h
- [ ] Implement passenger info/checkout flow (hold + payment initiation) — 6h
- [ ] Implement booking confirmation (backend status polling/read) + ticket details page — 5h
- [ ] Implement login/registration pages — 4h
- [ ] Responsive/accessibility pass + loading/empty/error states — 4h
- [ ] Frontend integration smoke tests/manual E2E checklist — 4h
- [ ] Buffer/rework — 6h

**Acceptance criteria**
- [ ] All listed pages exist and are responsive.
- [ ] Real API integration used for search/seat/booking/payment/ticket/auth.
- [ ] UI shows loading/error/empty states.
- [ ] No frontend fare/seat/payment authority logic.

**Expected deliverables:** Passenger web MVP flow.

### Phase P6 Progress Tracking
| Item | Status | Notes |
|---|---|---|
| Sprint S7 planned | - [x] |  |
| Sprint S7 completed | - [ ] |  |
| Phase tests/review done | - [ ] |  |
| Phase completion report | - [ ] |  |
| Explicit approval to start P7 | - [ ] | Required gate |

---

## Phase P7 — Dashboards, Cancellation & Refunds
**Objective:** Complete role operations and post-booking lifecycle.

**Expected deliverables**
- Passenger/operator/admin dashboards
- Cancellation policy enforcement
- Refund workflow/status tracking
- Essential notifications (in-app/status; optional email/SMS)

**Estimated total duration:** 2 weeks (60 hrs)

**Dependencies:** P6 complete.

**Entry criteria**
- [ ] Core booking/payment/ticket flows stable.

**Exit criteria**
- [ ] Role dashboards show authorized data only.
- [ ] Cancellation/refund rules enforced and tracked.
- [ ] Essential notifications/status updates recorded.
- [ ] Phase completion report prepared.

### Sprint S8 (P7-S1) — Operations & Post-Booking Sprint
**Sprint goal:** Enable operational management and controlled cancellations/refunds.

**Selected backlog items:** PB-14, PB-15

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S8-US-01 | As a passenger, I want profile/history/tickets/cancellation requests in one place. | Medium | 1.5d | P6 |
| S8-US-02 | As an operator/admin, I want dashboards to manage operations and oversight. | High | 2d | P3/P5 |
| S8-US-03 | As a user/admin, I want policy-based cancellation/refund tracking and notifications. | High | 2d | P5 |

**Development tasks**
- [ ] Passenger dashboard pages (profile, history, tickets, cancellations) — 5h
- [ ] Operator dashboard (profile, buses, routes, schedules/trips, bookings/manifests) — 7h
- [ ] Admin dashboard (users/operators/approvals/trips/bookings/payments) — 7h
- [ ] Cancellation APIs/UI: passenger cancel, operator trip cancel effects — 6h
- [ ] Refund workflow/status tracking (manual-support compatible) — 5h
- [ ] Essential notifications: in-app/status records + optional provider abstraction — 4h
- [ ] Authorization/data-isolation tests for dashboards and actions — 6h
- [ ] Buffer/rework — 6h

**Acceptance criteria**
- [ ] Each role sees only authorized data/actions.
- [ ] Cancellation cutoff/policy enforced by backend.
- [ ] Trip cancellation marks affected confirmed bookings for refund handling.
- [ ] Refund statuses are visible and auditable.

**Expected deliverables:** Dashboards, cancellation/refund flows, notification records.

### Phase P7 Progress Tracking
| Item | Status | Notes |
|---|---|---|
| Sprint S8 planned | - [x] |  |
| Sprint S8 completed | - [ ] |  |
| Phase tests/review done | - [ ] |  |
| Phase completion report | - [ ] |  |
| Explicit approval to start P8 | - [ ] | Required gate |

---

## Phase P8 — QA Hardening, Security & Deployment Readiness
**Objective:** Verify MVP quality and prepare safe release.

**Expected deliverables**
- Full test pass (unit/integration/E2E)
- Security/data isolation review fixes
- Production build readiness
- CI/CD and deployment runbook validation
- Final engineering/release report

**Estimated total duration:** 2 weeks (60 hrs)

**Dependencies:** P1-P7 complete.

**Entry criteria**
- [ ] All MVP features implemented.
- [ ] Test environments available.

**Exit criteria**
- [ ] Critical tests pass (auth/RBAC/concurrency/payment/webhooks/cancel/refund/isolation).
- [ ] Lint/typecheck/build pass.
- [ ] Deployment docs/runbook verified.
- [ ] Final report and known limitations documented.

### Sprint S9 (P8-S1) — Hardening & Release Readiness
**Sprint goal:** Make MVP verifiably safe to deploy.

**Selected backlog items:** PB-16

| ID | User story / Backlog item | Priority | Est. | Dependencies |
|---|---|---|---:|---|
| S9-US-01 | As a team, we need confidence that critical flows are correct and secure. | High | 3d | P1-P7 |
| S9-US-02 | As a team, we need deployable builds and operational readiness. | High | 2d | S9-US-01 |

**Development tasks**
- [ ] Expand integration tests: auth, RBAC, data isolation, booking concurrency — 8h
- [ ] Expand payment tests: verification, mismatch, duplicate/delayed/late webhooks, idempotency — 6h
- [ ] Expand cancellation/refund and ticket verification tests — 4h
- [ ] Add E2E smoke tests for passenger journey + key dashboards — 8h
- [ ] Run lint/typecheck/unit/integration/E2E/build and fix verified defects — 8h
- [ ] Security review: secrets, logs redaction, rate limits, CORS, input validation — 4h
- [ ] Prepare MongoDB Atlas/env/CI-CD/deployment checklist validation (no prod deploy) — 4h
- [ ] Produce final engineering report + release notes/known limitations — 3h
- [ ] Buffer/rework — 5h

**Acceptance criteria**
- [ ] All critical automated tests pass.
- [ ] No unresolved critical security/data-isolation defect.
- [ ] Web and API production builds succeed.
- [ ] Deployment runbook and rollback/backup strategy documented.

**Expected deliverables:** Hardened MVP, test evidence, deployment readiness.

### Phase P8 Progress Tracking
| Item | Status | Notes |
|---|---|---|
| Sprint S9 planned | - [x] |  |
| Sprint S9 completed | - [ ] |  |
| Phase tests/review done | - [ ] |  |
| Phase completion report | - [ ] |  |
| Explicit approval for release/deploy | - [ ] | Required gate |

---

## 5. Phase Execution Rules (Mandatory)
- [ ] Only **ONE phase** is active at a time.
- [ ] Do not start next phase before all active-phase sprint tasks and acceptance criteria are complete.
- [ ] Run testing and review at the end of every phase.
- [ ] Prepare a phase completion report at phase end.
- [ ] List incomplete tasks and blockers in the report.
- [ ] Do **not** automatically start next phase.
- [ ] Wait for explicit user approval before activating next phase.
- [ ] Re-estimate future phases/sprints when actuals exceed estimates.

### Phase Completion Report Template
```md
## Phase <ID> Completion Report
- Phase:
- Dates (planned/actual):
- Completed deliverables:
- Tests run and results:
- Acceptance criteria status:
- Incomplete tasks:
- Blockers/risks:
- Estimate variance (planned vs actual):
- Recommendation:
- Approval needed to start next phase: YES
```

---

## 6. Overall Progress Tracking
| Phase | Title | Sprints | Estimate | Status | Approval to Start Next |
|---|---|---|---:|---|---|
| P1 | Foundation & Engineering Setup | S1 | 2 weeks | - [ ] Not started | - [ ] |
| P2 | Authentication, RBAC & Identity | S2 | 2 weeks | - [ ] Not started | - [ ] |
| P3 | Operator/Bus/Route/Trip Management | S3 | 2 weeks | - [ ] Not started | - [ ] |
| P4 | Search APIs & Booking Engine | S4-S5 | 4 weeks | - [ ] Not started | - [ ] |
| P5 | Payments, Tickets & Verification | S6 | 2 weeks | - [ ] Not started | - [ ] |
| P6 | Passenger Web Journey | S7 | 2 weeks | - [ ] Not started | - [ ] |
| P7 | Dashboards, Cancellation & Refunds | S8 | 2 weeks | - [ ] Not started | - [ ] |
| P8 | QA Hardening & Deployment Readiness | S9 | 2 weeks | - [ ] Not started | - [ ] |

**Total estimated duration:** 18 weeks (9 sprints / ~540 planned hours) for solo developer MVP delivery, including buffer.

---

## 7. Suggested Sprint Calendar (Indicative)
| Sprint | Phase | Calendar (indicative) | Focus |
|---|---|---|---|
| S1 | P1 | Week 1-2 | Scaffold, tooling, CI, foundation |
| S2 | P2 | Week 3-4 | Auth/RBAC/operator approval |
| S3 | P3 | Week 5-6 | Inventory + trip scheduling + seat generation |
| S4 | P4 | Week 7-8 | Search/detail/seat map APIs |
| S5 | P4 | Week 9-10 | Booking holds/expiry/concurrency |
| S6 | P5 | Week 11-12 | Payment verification + tickets/QR |
| S7 | P6 | Week 13-14 | Passenger Next.js journey |
| S8 | P7 | Week 15-16 | Dashboards + cancellation/refunds |
| S9 | P8 | Week 17-18 | Hardening + deployment readiness |

---

## 8. Notes for Solo Developer Execution
- Keep PR/commit slices small (one story/task group at a time).
- Run tests/lint/typecheck after each meaningful change.
- Prefer mock/sandbox payment adapter until real provider credentials are approved.
- Use feature flags/config for optional SMS/email providers.
- Do not start next phase without explicit approval.
