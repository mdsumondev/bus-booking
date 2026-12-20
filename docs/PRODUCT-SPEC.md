# Bus Ticket Booking Platform — Product Specification

## 1. Document Control
- **Product:** Bus Ticket Booking Platform (Bangladesh, multi-operator)
- **Version:** 0.1 (MVP specification)
- **Date:** 2026-12-19
- **Status:** Draft for implementation planning
- **Currency:** BDT (৳)
- **Timezone:** Asia/Dhaka (all schedules, cutoffs, and reports use this timezone unless stated otherwise)

## 2. Product Overview
The platform is a web-based marketplace and operations system that allows passengers in Bangladesh to search, book, and pay for intercity bus tickets across multiple bus operators. It provides operators with tools to manage routes, schedules, seat inventory, and bookings, and gives platform administrators control over onboarding, governance, settlements support, and dispute handling.

The MVP focuses on reliable end-to-end booking: discover a trip, select seats, pay securely, receive a confirmed ticket, and support controlled cancellation/refund workflows.

## 3. Product Goals
### 3.1 Business Goals
- Enable a single platform for multiple bus operators to sell tickets online.
- Reduce manual/phone-based booking errors and seat double-selling.
- Increase booking conversion through clear availability, transparent fares, and trusted payment confirmation.
- Provide operational visibility (bookings, sales, occupancy) for operators and the platform.

### 3.2 Product Goals (MVP)
- Deliver a trustworthy booking flow with backend-authoritative pricing and seat availability.
- Prevent double-booking under concurrent traffic.
- Support role-based workflows for Passenger, Bus Operator, and Platform Admin.
- Provide auditable records for bookings, payments, and cancellations.

### 3.3 Success Metrics (initial)
- Booking completion rate (search → confirmed booking).
- Seat double-booking incidents: **0 tolerated**.
- Payment reconciliation mismatch rate.
- Booking confirmation latency (payment verified → ticket issued).
- Operator onboarding time (approved operator ready to sell).
- Support tickets related to booking/payment status.

## 4. Target Users
### 4.1 Passenger
Individuals searching for and purchasing bus tickets for themselves or others.

**Needs:** accurate schedules, real seat availability, transparent BDT fares, secure payment, clear ticket/PNR, easy cancellation/refund visibility.

### 4.2 Bus Operator (Operator User)
Bus company staff (owner/manager/counter staff) managing their services on the platform.

**Needs:** manage buses/routes/trips, control seat inventory and fares, view bookings/manifests, handle boarding validation, manage cancellations per policy.

### 4.3 Platform Admin
Internal platform team responsible for marketplace integrity and operations.

**Needs:** onboard/verify operators, manage platform configuration, monitor transactions, resolve disputes, enforce policies, access audit logs.

## 5. Roles and Responsibilities
### 5.1 Passenger Responsibilities / Capabilities
- Register/login (phone/email as supported) and manage profile.
- Search trips by origin, destination, date, operator (optional), and departure time.
- View trip details: boarding/dropping points, bus type, amenities (if provided), seat map, fare in BDT.
- Select available seats and provide passenger/traveler details.
- Pay through supported payment methods and receive booking confirmation.
- View booking history, ticket/PNR details, and booking status.
- Request cancellation within policy and view refund status.

**Restrictions:** cannot view or modify other users’ bookings; cannot access operator/admin functions; cannot influence fare, seat status, or payment status.

### 5.2 Bus Operator Responsibilities / Capabilities
- Maintain operator profile (company name, contact, address, license info as required).
- Manage own buses (seat layout/type, capacity, active status).
- Manage own routes and boarding/dropping points.
- Create and manage trip schedules (departure/arrival in Asia/Dhaka), fares, seat availability, and status (draft/published/cancelled).
- View bookings and passenger manifests for own trips.
- Validate tickets (PNR/booking code) for boarding.
- Handle operator-side booking cancellations (e.g., trip cancellation) per policy.
- View sales/occupancy reports for own operations.

**Restrictions:** cannot access other operators’ data; cannot modify platform-wide settings, commissions, or other operators’ users; cannot mark payments as successful without verified gateway confirmation.

### 5.3 Platform Admin Responsibilities / Capabilities
- Review and approve/suspend operator accounts.
- Manage platform users and role assignments (admin-side).
- Configure platform settings (service fees/tax rules display, booking/cancellation windows, supported payment providers) within approved scope.
- Monitor bookings, payments, refunds, and anomalies.
- Handle disputes/support escalations (payment captured but booking not confirmed, refund delays, etc.).
- View audit logs and system health indicators.
- Manage master/reference data where applicable (cities/locations) for consistency.

**Restrictions:** admin actions must be auditable; admin cannot bypass payment verification rules; sensitive actions require proper authorization.

## 6. Scope
### 6.1 MVP (In Scope)
**Passenger**
- Account registration/login/logout, basic profile.
- Trip search and trip details.
- Seat map view with real-time available/held/booked status.
- Seat selection with temporary seat hold during checkout.
- Booking creation with passenger details and fare breakdown in BDT.
- Online payment initiation and backend payment verification.
- Booking confirmation with unique PNR/booking code and ticket summary.
- Booking history and ticket detail view.
- Passenger-initiated cancellation before allowed cutoff; refund status tracking.

**Operator**
- Operator onboarding request/profile management.
- Bus management (including seat layout template/capacity).
- Route and boarding/dropping point management.
- Trip/schedule management with publish/unpublish/cancel.
- Booking list/manifest for own trips.
- Ticket/PNR validation for boarding.
- Basic sales/occupancy summary.

**Admin**
- Operator approval/suspension.
- User/operator/trip/booking oversight (read and controlled actions).
- Platform configuration for MVP policies (e.g., hold duration, cancellation cutoff defaults).
- Transaction/refund monitoring and manual support resolution workflow.
- Audit logging for critical actions.

**Platform/System**
- REST API backend, MongoDB persistence, Zod validation.
- Role-based access control (Passenger/Operator/Admin).
- Concurrency-safe seat reservation.
- Idempotent payment/booking confirmation handling.
- Basic notifications (at least in-app/recorded status; email/SMS optional if configured).

### 6.2 Future Features (Out of Scope for MVP)
- Dynamic pricing, coupons, loyalty/wallet.
- Multi-currency or multi-language beyond Bangla/English readiness considerations.
- Real-time bus GPS tracking.
- Complex seat types (sleeper/berth decks), multi-seat-class pricing per seat.
- Agent/counter POS module.
- Automated settlement/payout engine to operators.
- Advanced fraud engine, chargeback automation.
- Mobile apps (native).
- Chat/support chatbot.
- Split payments, partial seat holds across multiple trips, round-trip bundles.
- Recommendation/personalization.

## 7. Functional Requirements
### 7.1 Authentication and Access Control
- **FR-AUTH-01:** System shall allow users to register and authenticate securely.
- **FR-AUTH-02:** System shall issue and validate authenticated sessions/tokens securely.
- **FR-AUTH-03:** System shall enforce role-based authorization for Passenger, Operator, and Admin actions.
- **FR-AUTH-04:** System shall prevent access to resources not owned by the operator/user (object-level authorization).
- **FR-AUTH-05:** System shall support account deactivation/suspension by Admin (and operator-user deactivation by Operator where applicable).

### 7.2 Passenger Experience
- **FR-PAX-01:** System shall allow trip search by origin, destination, and journey date (Asia/Dhaka).
- **FR-PAX-02:** System shall display trip results with operator name, departure/arrival times, duration, bus type, starting fare, and available seats.
- **FR-PAX-03:** System shall show a seat map with seat states: available, held, booked, unavailable.
- **FR-PAX-04:** System shall allow selection of one or more available seats subject to per-booking limits.
- **FR-PAX-05:** System shall calculate and display a fare breakdown in BDT (base fare, fees/taxes/discounts if any, total) from backend data.
- **FR-PAX-06:** System shall collect traveler contact details required for ticketing.
- **FR-PAX-07:** System shall create a booking in a pending/held state before payment confirmation.
- **FR-PAX-08:** System shall show booking history and ticket details including PNR, trip, seats, amount, and status.
- **FR-PAX-09:** System shall allow cancellation requests only when policy permits and show refund outcome/status.

### 7.3 Operator Management
- **FR-OP-01:** System shall allow an operator to apply/register and maintain profile details.
- **FR-OP-02:** System shall allow approved operators to create/manage buses with seat layouts and capacities.
- **FR-OP-03:** System shall allow operators to create/manage routes and boarding/dropping points.
- **FR-OP-04:** System shall allow operators to create/manage trips (bus, route, schedule, fare, seat inventory, status).
- **FR-OP-05:** System shall prevent operators from publishing invalid trips (missing bus/route/time/fare or conflicting schedule for the same bus).
- **FR-OP-06:** System shall allow operators to view bookings/manifests for their trips.
- **FR-OP-07:** System shall allow operators to validate a PNR for boarding and mark boarding status.
- **FR-OP-08:** System shall allow operators to cancel a trip with a reason; affected bookings must be marked for refund handling.
- **FR-OP-09:** System shall provide basic operator reports (sales, bookings count, occupancy) for a date range.

### 7.4 Admin Management
- **FR-ADM-01:** System shall allow admins to review, approve, reject, suspend, or reactivate operators.
- **FR-ADM-02:** System shall allow admins to view/search users, operators, trips, bookings, and payments.
- **FR-ADM-03:** System shall allow admins to manage platform configuration values used by the MVP (e.g., seat hold minutes, cancellation cutoff).
- **FR-ADM-04:** System shall allow admins to record/track support actions for disputed bookings/payments.
- **FR-ADM-05:** System shall record audit logs for critical admin/operator actions.

### 7.5 Booking, Seat Inventory, and Ticketing
- **FR-BKG-01:** System shall treat seat availability as backend-authoritative.
- **FR-BKG-02:** System shall place selected seats on a temporary hold for a configured duration (e.g., 5–10 minutes) during checkout.
- **FR-BKG-03:** System shall release expired holds automatically and make seats available again.
- **FR-BKG-04:** System shall prevent the same seat on the same trip from being confirmed for more than one active booking.
- **FR-BKG-05:** System shall generate a unique PNR/booking code only after successful payment confirmation.
- **FR-BKG-06:** System shall support booking statuses: `PENDING`, `HELD`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED` (exact names may be finalized in design).
- **FR-BKG-07:** System shall store an immutable fare snapshot on the booking at confirmation time.
- **FR-BKG-08:** System shall issue a ticket record/view containing PNR, passenger, operator, trip, seats, boarding/dropping, total paid (BDT), and status.

### 7.6 Payments and Refunds
- **FR-PAY-01:** System shall initiate payments through supported payment provider(s) using backend-created payment intents/orders.
- **FR-PAY-02:** System shall verify payment success/failure via backend verification (gateway callback/webhook and/or server-side query) before confirming booking.
- **FR-PAY-03:** System shall treat gateway/client-side success messages as untrusted until backend verification completes.
- **FR-PAY-04:** System shall handle duplicate payment callbacks/webhooks idempotently.
- **FR-PAY-05:** System shall record payment attempts, provider reference IDs, amounts (BDT), and verification results.
- **FR-PAY-06:** System shall support refund initiation/status tracking for eligible cancellations (passenger or operator-initiated trip cancellation).
- **FR-PAY-07:** System shall prevent confirming a booking when paid amount does not match the backend-calculated booking total.

### 7.7 Notifications and Communication
- **FR-NTF-01:** System shall present booking/payment status clearly in the UI.
- **FR-NTF-02:** System shall generate a confirmation record (and send SMS/email when configured) after booking confirmation.
- **FR-NTF-03:** System shall notify/record status changes for cancellations and refunds.

### 7.8 Reporting and Audit
- **FR-RPT-01:** System shall provide operator-facing booking/sales/occupancy summaries.
- **FR-RPT-02:** System shall provide admin-facing transaction and booking oversight views.
- **FR-RPT-03:** System shall maintain audit logs for critical actions (operator approval, trip cancellation, booking status override/support action, refund action).

## 8. Non-Functional Requirements
### 8.1 Security
- **NFR-SEC-01:** Passwords/credentials must be stored using strong one-way hashing; secrets never stored in plain text.
- **NFR-SEC-02:** All protected APIs must enforce authentication and role/object-level authorization.
- **NFR-SEC-03:** All input must be validated server-side (Zod) with clear error responses.
- **NFR-SEC-04:** Sensitive operations (payment verification, booking confirmation, refunds, role changes) must be auditable.
- **NFR-SEC-05:** System must protect against common web/API risks (injection, broken access control, CSRF where applicable, brute-force/rate abuse).
- **NFR-SEC-06:** PII and payment-related data exposure must be minimized (least privilege, masked where appropriate).

### 8.2 Reliability and Data Integrity
- **NFR-REL-01:** No double-booking of a seat for the same trip.
- **NFR-REL-02:** Booking/payment state transitions must be atomic or safely recoverable.
- **NFR-REL-03:** Payment confirmation must be idempotent and safe under retries/duplicate callbacks.
- **NFR-REL-04:** System must handle partial failures (e.g., payment succeeded but confirmation pending) with reconcilable states.

### 8.3 Performance and Scalability (MVP targets)
- **NFR-PERF-01:** Trip search results should return within 2 seconds for typical queries under normal load.
- **NFR-PERF-02:** Seat map/availability response should return within 2 seconds.
- **NFR-PERF-03:** System should support concurrent booking attempts on popular trips without data corruption.
- **NFR-PERF-04:** Database indexes must support search (origin, destination, date, operator, status) and booking lookup (PNR, user, trip).

### 8.4 Usability and Accessibility
- **NFR-UX-01:** Booking flow must be mobile-responsive (common Bangladesh usage pattern).
- **NFR-UX-02:** Fare, time, and status information must be explicit and unambiguous (BDT, Asia/Dhaka).
- **NFR-UX-03:** Errors must be user-friendly and actionable (e.g., seat no longer available).

### 8.5 Maintainability and Observability
- **NFR-MAINT-01:** Modular monolith with clear module boundaries (auth, operators, catalog/trips, bookings, payments, admin).
- **NFR-MAINT-02:** Strict TypeScript and consistent validation/response patterns.
- **NFR-MAINT-03:** Structured logs for booking/payment lifecycle events; no secrets in logs.
- **NFR-MAINT-04:** Meaningful unit and integration tests for critical flows (auth, seat hold/conflict, payment verification).

### 8.6 Compliance and Operational Constraints
- **NFR-OPS-01:** Store timestamps in a consistent canonical format (UTC internally) while displaying Asia/Dhaka.
- **NFR-OPS-02:** Data retention and access must support dispute investigation (bookings/payments/audit logs).
- **NFR-OPS-03:** Configuration must be environment-driven (no hardcoded secrets).

## 9. Core Business Rules
1. **Backend authority:** Fare calculation, seat availability, booking status, payment status, and permissions are determined by the backend only.
2. **Currency:** All customer-facing charges are in BDT (৳); store money values in a safe canonical form (e.g., integer paisa/minor units) to avoid floating-point errors.
3. **Timezone:** Trip schedules and booking cutoffs are interpreted in Asia/Dhaka.
4. **Operator ownership:** Operators can create/manage only their own buses, routes, trips, and view/manage only their own bookings.
5. **Trip publish rules:** A trip can be sold only when it is published, has a valid bus/route/schedule/fare, and is not cancelled/departed (per cutoff rule).
6. **Seat hold:** Selected seats are reserved temporarily for a configured hold window. Holds expire automatically if payment is not completed/verified in time.
7. **No double booking:** A seat on a trip may have at most one active confirmed/held owner at a time. Conflicts must fail safely with a clear message.
8. **Booking confirmation:** A booking becomes `CONFIRMED` only after backend payment verification confirms the correct amount and successful status.
9. **PNR issuance:** A unique PNR/booking code is issued only for confirmed bookings.
10. **Fare snapshot:** The booking stores the fare/fee breakdown used at confirmation; later fare changes do not affect existing confirmed bookings.
11. **Cancellation cutoff:** Passenger cancellation is allowed only before the configured cutoff (e.g., X hours before departure, Asia/Dhaka). After cutoff, cancellation may be disallowed or marked ineligible for refund (policy-configured).
12. **Operator trip cancellation:** If an operator/admin cancels a trip, all affected confirmed bookings become cancellation/refund-eligible per policy and must be traceable.
13. **Refunds:** Refund eligibility/amount is policy-driven; refund status is tracked separately from booking status.
14. **Idempotency:** Payment callbacks, confirmation actions, and refund updates must be idempotent to prevent duplicate confirmations/refunds.
15. **Auditability:** Critical state changes (booking/payment/refund/approval) must record who/when/what/source.

## 10. Key Domain Entities (Conceptual)
- **User:** identity, role (Passenger/Operator/Admin), status.
- **Operator:** business profile, verification/approval status.
- **Bus:** operator-owned vehicle, seat layout, capacity, active flag.
- **Route:** origin, destination, optional stops.
- **Boarding/Dropping Point:** named pickup/drop-off locations with times/metadata.
- **Trip (Schedule):** bus + route + departure/arrival + fare + status + seat inventory.
- **Seat Hold/Reservation:** temporary seat lock tied to a booking attempt and expiry.
- **Booking:** passenger/traveler details, trip, seats, fare snapshot, PNR, status.
- **Payment:** provider reference, amount (BDT), status, verification payload metadata.
- **Refund:** booking/payment reference, amount, reason, status.
- **Audit Log:** actor, action, entity, timestamp, metadata.

## 11. Assumptions
- MVP is web-first and mobile-responsive; native apps are not required.
- Operators provide accurate bus, route, and schedule data; platform verifies operator legitimacy via admin approval.
- At least one Bangladesh-compatible online payment provider will be integrated; exact provider selection is an implementation decision.
- SMS/email delivery may be phased; the system must still show authoritative in-app status and store confirmation records.
- One seat layout per bus is sufficient for MVP; complex berth/deck layouts are deferred.
- Taxes/service fees (if any) are simple and configurable; complex tax regimes are deferred.
- Customer support/refund execution may include manual operational steps in MVP, but status must be tracked in-system.

## 12. Constraints
- **Technology:** Next.js App Router + TypeScript + Tailwind; Node.js + Express.js + TypeScript; MongoDB + Mongoose; Zod; REST.
- **Architecture:** Modular monolith; strict separation of routes/controllers/services/models/validation.
- **Market:** Bangladesh only for MVP (BDT, Asia/Dhaka, local operator model).
- **Security/compliance:** No trusting frontend data; backend-verified payments; RBAC enforced server-side.
- **Data:** Must support concurrent seat reservations safely and use deliberate indexes/constraints.
- **Scope:** MVP only; avoid unnecessary advanced features and dependencies.

## 13. User Stories and Acceptance Criteria

### 13.1 Passenger

#### US-PAX-01: Search trips
**As a** passenger, **I want** to search buses by route and date **so that** I can find suitable travel options.

**Acceptance Criteria**
- **Given** I am on the search page, **when** I select origin, destination, and journey date and submit, **then** I see matching published trips for that date (Asia/Dhaka).
- **Given** no trips match, **when** I search, **then** I see a clear empty-state message.
- **Given** I enter invalid/missing search inputs, **when** I submit, **then** I see validation errors and no query is executed with invalid data.

#### US-PAX-02: View seat availability
**As a** passenger, **I want** to see a seat map with current availability **so that** I can choose seats confidently.

**Acceptance Criteria**
- **Given** I open a trip, **when** the seat map loads, **then** each seat shows an accurate state (available/held/booked/unavailable) from the backend.
- **Given** a seat is held or booked by another user, **when** I refresh/view the map, **then** I cannot select it.
- **Given** availability changes during checkout, **when** I attempt to continue, **then** the system informs me and asks me to reselect seats.

#### US-PAX-03: Book and pay for seats
**As a** passenger, **I want** to reserve seats and pay online **so that** I receive a confirmed ticket.

**Acceptance Criteria**
- **Given** I selected available seats, **when** I proceed to checkout, **then** the system creates a seat hold and shows total fare in BDT.
- **Given** my payment is completed, **when** the backend verifies the payment as successful for the correct amount, **then** the booking is confirmed and a unique PNR is issued.
- **Given** payment fails or is not verified, **when** verification completes, **then** the booking is not confirmed and held seats are released or marked per failure/expiry rules.
- **Given** I submit a tampered fare/seat payload, **when** the server processes it, **then** the server rejects it and uses backend-calculated data.

#### US-PAX-04: View ticket and booking history
**As a** passenger, **I want** to view my bookings and ticket details **so that** I can board and manage my travel.

**Acceptance Criteria**
- **Given** I am logged in, **when** I open booking history, **then** I see my own bookings with status, date, route, and amount in BDT.
- **Given** I open a confirmed booking, **when** the ticket loads, **then** I see PNR, trip details, seats, boarding/dropping point, and payment/booking status.
- **Given** I attempt to access another user's booking, **when** I request it, **then** access is denied.

#### US-PAX-05: Cancel a booking
**As a** passenger, **I want** to cancel an eligible booking **so that** I can receive a refund according to policy.

**Acceptance Criteria**
- **Given** a confirmed booking is before the cancellation cutoff, **when** I request cancellation, **then** the system accepts the request and records cancellation/refund status.
- **Given** a booking is after cutoff or ineligible, **when** I request cancellation, **then** the system rejects it with a clear reason.
- **Given** a cancellation is accepted, **when** refund processing is initiated/updated, **then** I can see the current refund status.

### 13.2 Bus Operator

#### US-OP-01: Operator onboarding
**As a** bus operator, **I want** to register my company on the platform **so that** I can sell tickets online.

**Acceptance Criteria**
- **Given** I submit operator registration details, **when** required fields are valid, **then** my operator account is created in a pending-approval state.
- **Given** my account is pending or suspended, **when** I attempt to publish trips, **then** the action is blocked with a clear status message.
- **Given** an admin approves my account, **when** I log in, **then** I can access operator management features.

#### US-OP-02: Manage buses and routes
**As an** operator, **I want** to manage my buses and routes **so that** I can create accurate trips.

**Acceptance Criteria**
- **Given** I am an approved operator, **when** I create/update a bus with a valid seat layout and capacity, **then** the bus is saved for my operator only.
- **Given** I create a route and boarding/dropping points, **when** the data is valid, **then** they are available for trip creation.
- **Given** I try to edit another operator's bus/route, **when** I submit the request, **then** access is denied.

#### US-OP-03: Create and publish trips
**As an** operator, **I want** to create and publish trip schedules **so that** passengers can book seats.

**Acceptance Criteria**
- **Given** valid bus, route, schedule, and fare (BDT), **when** I publish a trip, **then** the trip becomes searchable for passengers.
- **Given** required trip data is missing or invalid (e.g., arrival before departure), **when** I save/publish, **then** the system rejects it with validation errors.
- **Given** the same bus is already assigned to a conflicting schedule, **when** I attempt to publish, **then** the system prevents the conflict.

#### US-OP-04: View manifest and validate tickets
**As an** operator, **I want** to view manifests and validate PNRs **so that** I can board passengers correctly.

**Acceptance Criteria**
- **Given** a trip belongs to my operator, **when** I open its manifest, **then** I see confirmed bookings, seats, passenger names/contact (as permitted), and boarding status.
- **Given** a valid confirmed PNR for my trip, **when** I validate it, **then** the system shows ticket details and allows boarding confirmation.
- **Given** an invalid/cancelled/other-operator PNR, **when** I validate it, **then** the system rejects it with a clear reason.

#### US-OP-05: Cancel a trip
**As an** operator, **I want** to cancel a trip when necessary **so that** passengers and admins can handle downstream actions.

**Acceptance Criteria**
- **Given** I cancel my own upcoming trip with a reason, **when** I confirm the action, **then** the trip status becomes cancelled and new bookings are blocked.
- **Given** confirmed bookings exist on the cancelled trip, **when** cancellation is processed, **then** affected bookings are marked for refund handling and recorded in audit logs.
- **Given** the trip has already departed/completed (per rule), **when** I attempt cancellation, **then** the system blocks or requires admin-handled exception.

### 13.3 Platform Admin

#### US-ADM-01: Approve or suspend operators
**As a** platform admin, **I want** to review operator applications **so that** only legitimate operators sell on the platform.

**Acceptance Criteria**
- **Given** an operator application is pending, **when** I approve it, **then** the operator status becomes active and the action is audit-logged.
- **Given** an operator violates policy, **when** I suspend the operator, **then** the operator cannot publish/manage sellable trips and the action is audit-logged.
- **Given** I reject an application, **when** I submit a reason, **then** the operator sees a rejected status and reason.

#### US-ADM-02: Monitor bookings and payments
**As a** platform admin, **I want** to monitor transactions **so that** I can resolve issues and ensure integrity.

**Acceptance Criteria**
- **Given** I open the admin dashboard, **when** I filter by date/operator/status, **then** I see matching bookings/payments with key identifiers (PNR, operator, amount BDT, status).
- **Given** a payment/booking mismatch is reported, **when** I inspect the record, **then** I can see verification status, provider reference, and audit/support notes.
- **Given** I take a support action, **when** I save it, **then** the action is recorded with actor and timestamp.

#### US-ADM-03: Manage platform configuration
**As a** platform admin, **I want** to manage core booking policies **so that** the platform operates consistently.

**Acceptance Criteria**
- **Given** I update an allowed configuration value (e.g., seat hold duration), **when** I save it, **then** the new value is validated and applied to subsequent bookings.
- **Given** I enter an invalid configuration value, **when** I save, **then** the system rejects it with validation feedback.
- **Given** a configuration changes, **when** I view audit logs, **then** I can see the previous/new value and who changed it.

## 14. MVP Release Criteria (Product)
The MVP is considered ready when:
- A passenger can search, select seats, pay, and receive a confirmed ticket (PNR) for a published trip.
- No double-booking occurs in concurrent seat selection/confirmation scenarios.
- Payments are confirmed only through backend verification.
- Operators can onboard (admin-approved), manage own inventory, and view manifests.
- Admins can approve/suspend operators and inspect bookings/payments.
- Critical flows have passing automated tests and documented known limitations.

## 15. Open Questions (to resolve during design/implementation)
- Which Bangladesh payment provider(s) will be used for MVP (and which refund APIs are available)?
- What is the default seat hold duration and passenger cancellation cutoff?
- Is guest checkout allowed in MVP, or is login required before booking?
- Will SMS be mandatory at launch, or will in-app/email confirmation be sufficient initially?
- What commission/service-fee model (if any) applies in MVP displays and reports?
- What identity/license fields are required for operator verification?
