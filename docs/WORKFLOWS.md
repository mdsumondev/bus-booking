# Bus Ticket Booking Platform — Critical Workflows

## 1. Document Control
- **Based on:** `docs/PRODUCT-SPEC.md` (v0.1, MVP)
- **Date:** 2026-12-19
- **Scope:** Critical business workflows, failure cases, and valid state transitions
- **Conventions:** BDT (৳), Asia/Dhaka for schedules/cutoffs; backend is authoritative for fares, availability, booking/payment status, and permissions.

## 2. Global Workflow Rules
- All protected actions require authentication and role-based/object-level authorization.
- All input is validated server-side (Zod); invalid input fails with clear errors.
- Frontend-provided fare/seat/payment-status values are never trusted.
- Critical state changes are audit-logged (actor, action, entity, timestamp, source/metadata).
- Payment confirmation and refund updates are idempotent (safe under retries/duplicate callbacks).
- Seat ownership is concurrency-safe: one seat on one trip cannot be actively held/confirmed by more than one active booking.

---

## 3. Registration and Operator Approval

### 3.1 Flowchart
```mermaid
flowchart TD
    A[User submits registration] --> B{Account type?}

    B -->|Passenger| C[Validate input\nname/contact/password]
    C --> D{Valid and unique?}
    D -->|No| E[Reject: validation/duplicate error]
    D -->|Yes| F[Create User\nrole=PASSENGER, status=ACTIVE]
    F --> G[Issue session/token]
    G --> H[Passenger can search/book]

    B -->|Operator| I[Validate user + operator profile\ncompany, contact, license info]
    I --> J{Valid and unique?}
    J -->|No| K[Reject: validation/duplicate error]
    J -->|Yes| L[Create User role=OPERATOR\nCreate Operator status=PENDING_APPROVAL]
    L --> M[Audit log: operator application submitted]
    M --> N[Operator can log in\nbut cannot publish/sell trips]

    N --> O[Admin reviews application]
    O --> P{Decision}
    P -->|Approve| Q[Set Operator status=ACTIVE]
    Q --> R[Audit log: approved]
    R --> S[Operator can manage buses/routes/trips]

    P -->|Reject with reason| T[Set Operator status=REJECTED]
    T --> U[Audit log: rejected + reason]
    U --> V[Operator sees rejection reason]

    P -->|Request changes| W[Keep/mark PENDING with notes]
    W --> X[Operator updates profile]
    X --> O

    S --> Y{Policy violation/fraud?}
    Y -->|Yes, Admin suspends| Z[Set Operator status=SUSPENDED]
    Z --> ZA[Block publish/sell/manage sellable trips]
    ZA --> ZB[Audit log: suspended + reason]
    ZB --> ZC[Admin may reactivate after review]
    ZC --> O

    Y -->|No| S

    %% Failure cases
    C --> C1{Rate limit/auth abuse?}
    C1 -->|Yes| C2[Reject/throttle]
    I --> I1{Unauthorized role escalation attempt?}
    I1 -->|Yes| I2[Reject: forbidden]
```

### 3.2 Failure Cases
- Invalid registration payload (missing/invalid phone/email/password/company fields).
- Duplicate account/operator identity.
- Attempt to self-assign Admin role or bypass approval.
- Operator attempts sellable actions while `PENDING_APPROVAL`, `REJECTED`, or `SUSPENDED`.
- Admin action without permission or missing audit reason where required.

---

## 4. Bus and Trip Management

### 4.1 Flowchart
```mermaid
flowchart TD
    A[Approved Operator logs in] --> B{Operator status ACTIVE?}
    B -->|No| B1[Reject: operator not approved/suspended]
    B -->|Yes| C[Manage own resources]

    C --> D[Create/Update Bus]
    D --> D1[Validate seat layout/capacity/active flag]
    D1 --> D2{Valid?}
    D2 -->|No| D3[Reject: validation error]
    D2 -->|Yes| D4[Save Bus owned by operator]
    D4 --> D5[Audit log if critical change]

    C --> E[Create/Update Route & Points]
    E --> E1[Validate origin/destination/boarding-dropping points]
    E1 --> E2{Valid?}
    E2 -->|No| E3[Reject: validation error]
    E2 -->|Yes| E4[Save Route owned by operator]

    C --> F[Create Trip]
    F --> F1[Validate bus, route, schedule Asia/Dhaka,\nfare BDT, seat inventory, status]
    F1 --> F2{Valid?}
    F2 -->|No| F3[Reject: validation error]
    F2 -->|Yes| F4{Bus belongs to operator?}
    F4 -->|No| F5[Reject: forbidden/object ownership]
    F4 -->|Yes| F6{Schedule conflict for same bus?}
    F6 -->|Yes| F7[Reject: bus schedule conflict]
    F6 -->|No| F8[Save Trip as DRAFT]

    F8 --> G[Publish Trip]
    G --> G1{Trip publishable?\nvalid data, not departed/cancelled}
    G1 -->|No| G2[Reject: cannot publish]
    G1 -->|Yes| G3[Set Trip status=PUBLISHED]
    G3 --> G4[Trip searchable by passengers]
    G4 --> G5[Audit log: trip published]

    G4 --> H{Operator action}
    H -->|Unpublish| H1{Any confirmed bookings?}
    H1 -->|Yes| H2[Reject or restrict per policy\nuse cancel flow instead]
    H1 -->|No| H3[Set status=UNPUBLISHED]
    H -->|Cancel trip| H4[Go to Trip Cancellation workflow]
    H -->|Update fare/schedule| H5[Allowed only per policy;\nexisting confirmed bookings keep fare snapshot]
```

### 4.2 Failure Cases
- Operator not approved/suspended.
- Attempt to manage another operator’s bus/route/trip (object-level authorization failure).
- Invalid schedule (arrival before departure, missing timezone-normalized fields, past departure publish).
- Bus schedule conflict (same bus overlapping trip window).
- Publish attempt with missing bus/route/fare/seat inventory.
- Unpublish/cancel action conflicts with existing confirmed bookings (must follow controlled cancellation/refund path).

---

## 5. Bus Search and Seat Selection

### 5.1 Flowchart
```mermaid
flowchart TD
    A[Passenger opens search] --> B[Enter origin, destination, journey date]
    B --> C[Submit search]
    C --> D{Input valid?}
    D -->|No| E[Show validation errors]
    D -->|Yes| F[Backend queries PUBLISHED trips\nfor date in Asia/Dhaka]
    F --> G{Trips found?}
    G -->|No| H[Show empty state]
    G -->|Yes| I[Show results: operator, times, fare BDT,\nseat availability summary]

    I --> J[Passenger selects trip]
    J --> K[Backend loads trip details + seat map]
    K --> L{Trip still sellable?}
    L -->|No| M[Show unavailable/cancelled/departed message]
    L -->|Yes| N[Render seat map\nAVAILABLE / HELD / BOOKED / UNAVAILABLE]

    N --> O[Passenger selects seats + boarding/dropping]
    O --> P{Selection valid?\nseats exist, selectable, limit ok}
    P -->|No| Q[Show selection error]
    P -->|Yes| R[Passenger proceeds to checkout]
    R --> S[Backend revalidates trip + seats + fare]
    S --> T{Seats still available?}
    T -->|No| U[Show conflict: seats no longer available\nask to reselect]
    T -->|Yes| V[Proceed to Seat Hold/Booking workflow]

    %% Failure/concurrency cases
    K --> K1{Trip not found/deleted?}
    K1 -->|Yes| K2[Show not found]
    N --> N1{Seat map load fails?}
    N1 -->|Yes| N2[Show retry/error state]
```

### 5.2 Failure Cases
- Invalid search input (missing origin/destination/date, invalid date).
- No matching published trips.
- Trip became unavailable/cancelled/departed between search and detail view.
- Seat already held/booked by another user.
- Seat selection exceeds per-booking limit or includes invalid seat IDs.
- Stale frontend seat map; backend revalidation rejects checkout.

---

## 6. Seat Hold, Booking, and Payment

### 6.1 Flowchart
```mermaid
flowchart TD
    A[Passenger requests checkout with selected seats] --> B[Backend validates auth/input\ntrip sellable, seats selectable]
    B --> C{Valid request?}
    C -->|No| D[Reject: validation/unauthorized/not sellable]

    C -->|Yes| E[Start transaction / atomic reservation]
    E --> F[Recalculate fare in BDT from backend data]
    F --> G[Attempt to create hold for seats\nwith expiry = now + hold window]
    G --> H{All seats reserved?}
    H -->|No| I[Rollback/release partial hold]
    I --> J[Return conflict: seat no longer available]

    H -->|Yes| K[Create Booking status=HELD\nstore fare snapshot draft/total, hold expiry]
    K --> L[Audit log: seats held]
    L --> M[Create Payment intent/order with provider]
    M --> N{Provider intent created?}
    N -->|No| O[Mark booking FAILED/EXPIRED per rule\nrelease seats]
    O --> P[Return payment init error]

    N -->|Yes| Q[Return checkout details to client\nbooking + payment session]
    Q --> R[Passenger completes payment on provider UI]
    R --> S[Provider sends callback/webhook\nand/or client returns]
    S --> T[Backend receives verification trigger]

    T --> U[Idempotency check\nby provider ref/event/booking]
    U --> V{Already processed?}
    V -->|Yes| W[Return current final state\nno duplicate confirmation/refund]

    V -->|No| X[Verify payment server-side with provider]
    X --> Y{Verified successful AND amount matches?}
    Y -->|Yes| Z[Confirm booking atomically]
    Z --> ZA[Set Payment status=VERIFIED/CAPTURED]
    ZA --> ZB[Set Booking status=CONFIRMED]
    ZB --> ZC[Generate unique PNR]
    ZC --> ZD[Issue ticket record + confirmation record]
    ZD --> ZE[Audit log: payment verified + booking confirmed]
    ZE --> ZF[Show ticket/confirmation to passenger]

    Y -->|No| ZG{Failure reason}
    ZG -->|Amount mismatch| ZH[Mark payment MISMATCH/FAILED\nDo NOT confirm booking]
    ZH --> ZI[Release/expire hold, mark booking FAILED]
    ZI --> ZJ[Audit + support flag for investigation]

    ZG -->|Provider failed/declined| ZK[Mark payment FAILED]
    ZK --> ZL[Release seats, mark booking FAILED]

    ZG -->|Pending/timeout/unknown| ZM[Keep booking HELD/PENDING_PAYMENT\nuntil verified or hold expires]
    ZM --> ZN[Requery provider / await webhook]
    ZN --> X

    %% Expiry path
    K --> EX1[Hold expiry job/scheduler]
    EX1 --> EX2{Payment verified before expiry?}
    EX2 -->|Yes| Z
    EX2 -->|No| EX3[Mark booking EXPIRED]
    EX3 --> EX4[Release seats]
    EX4 --> EX5[Audit log: hold expired]
```

### 6.2 Failure Cases
- Invalid/tampered seat IDs, trip ID, fare, or passenger details.
- Trip not sellable (unpublished, cancelled, departed, operator suspended).
- Seat conflict during atomic reservation (concurrent checkout).
- Payment provider unavailable / intent creation fails.
- User abandons payment; hold expires.
- Callback/webhook arrives before/after client redirect, duplicated, or out of order.
- Payment verified but amount/currency mismatch.
- Payment succeeded at provider but local confirmation fails transiently (must be recoverable/reconcilable; no double confirmation).
- Payment failed/declined.

---

## 7. Ticket Generation and Verification

### 7.1 Flowchart
```mermaid
flowchart TD
    A[Booking confirmed after verified payment] --> B[Generate unique PNR/booking code]
    B --> C{PNR unique?}
    C -->|No| D[Retry with safe uniqueness constraint]
    D --> B
    C -->|Yes| E[Persist Ticket/Booking confirmation record]
    E --> F[Store fare snapshot, seats, traveler, trip, operator,\namount paid BDT, timestamp]
    F --> G[Make ticket visible in passenger booking history]
    G --> H[Optional: send SMS/email if configured]

    H --> I[Passenger presents PNR/ticket]
    I --> J[Operator enters PNR for validation]
    J --> K[Backend authenticates operator\nand loads booking by PNR]
    K --> L{Booking found?}
    L -->|No| M[Reject: invalid PNR]

    L -->|Yes| N{Booking belongs to operator's trip?}
    N -->|No| O[Reject: forbidden/wrong operator]

    N -->|Yes| P{Booking status CONFIRMED?}
    P -->|No| Q[Reject with reason\nCANCELLED/EXPIRED/FAILED/PENDING]
    P -->|Yes| R[Show ticket details\npassenger, seats, boarding point, trip]
    R --> S{Already boarded?}
    S -->|Yes| T[Show already-boarded status\nno duplicate boarding]
    S -->|No| U[Mark/check-in as BOARDED]
    U --> V[Audit log: ticket validated/boarded]
    V --> W[Allow passenger boarding]
```

### 7.2 Failure Cases
- PNR collision (must be prevented/retried safely).
- Ticket lookup for non-existent PNR.
- Operator attempts to validate ticket for another operator’s trip.
- Booking not confirmed (pending/expired/cancelled/failed).
- Duplicate boarding validation attempt (should be idempotent/safely reported).
- Notification delivery failure (SMS/email) after confirmation: ticket remains valid in system; delivery status recorded.

---

## 8. Cancellation and Refunds

### 8.1 Flowchart
```mermaid
flowchart TD
    A[Cancellation request] --> B{Initiated by?}

    B -->|Passenger| C[Load booking owned by passenger]
    C --> D{Booking exists and owned?}
    D -->|No| E[Reject: not found/forbidden]
    D -->|Yes| F{Booking confirmed and cancellable?}
    F -->|No| G[Reject: invalid state]
    F -->|Yes| H{Before cutoff in Asia/Dhaka?}
    H -->|No| I[Reject: cutoff passed / not eligible]
    H -->|Yes| J[Calculate refund eligibility/amount by policy]
    J --> K[Mark booking CANCELLED_REQUESTED/CANCELLED]
    K --> L[Create Refund record status=PENDING/INITIATED]
    L --> M[Audit log: passenger cancellation]

    B -->|Operator/Admin trip cancellation| N[Load trip and verify authority]
    N --> O{Authorized and trip cancellable?}
    O -->|No| P[Reject: forbidden/invalid state]
    O -->|Yes| Q[Set Trip status=CANCELLED with reason]
    Q --> R[Block new bookings]
    R --> S[Find affected confirmed bookings]
    S --> T[Mark each affected booking CANCELLED_BY_OPERATOR]
    T --> U[Create refund records per policy]
    U --> V[Audit log: trip cancelled + affected bookings]

    M --> W[Refund processing]
    V --> W
    W --> X{Refund provider/action available?}
    X -->|No| Y[Keep refund PENDING_MANUAL\nvisible to admin/support]
    X -->|Yes| Z[Initiate refund via provider/manual workflow]
    Z --> ZA{Refund result}
    ZA -->|Success| ZB[Refund status=SUCCEEDED]
    ZA -->|Failed| ZC[Refund status=FAILED\nsupport follow-up]
    ZA -->|Pending| ZD[Refund status=PROCESSING]
    ZD --> Z
    ZB --> ZE[Notify/record status update]
    ZC --> ZE
    Y --> ZE
    ZE --> ZF[Admin can inspect/audit all actions]
```

### 8.2 Failure Cases
- Passenger cancels non-owned, non-confirmed, or already-cancelled booking.
- Cancellation requested after cutoff (Asia/Dhaka).
- Operator tries to cancel another operator’s trip.
- Trip already departed/completed (requires policy-defined handling/admin exception).
- Refund provider unavailable or refund API not supported (manual tracking required).
- Duplicate refund callback/update (must be idempotent).
- Refund amount exceeds paid amount or mismatches policy calculation (must be blocked).

---

## 9. Booking State Diagram

### 9.1 Booking Lifecycle (Valid Transitions)
```mermaid
stateDiagram-v2
    [*] --> PENDING: Booking initiated

    PENDING --> HELD: Seats reserved atomically\nhold expiry set
    PENDING --> FAILED: Validation/reservation error

    HELD --> CONFIRMED: Payment verified\namount matches\nPNR issued
    HELD --> EXPIRED: Hold window elapsed\nno verified payment
    HELD --> FAILED: Payment failed/declined\nor verification mismatch

    CONFIRMED --> CANCELLED: Passenger cancellation accepted\n(before cutoff)
    CONFIRMED --> CANCELLED_BY_OPERATOR: Operator/Admin cancels trip
    CONFIRMED --> COMPLETED: Trip completed / travel fulfilled

    CANCELLED --> REFUND_PENDING: Refund required
    CANCELLED_BY_OPERATOR --> REFUND_PENDING: Refund required

    REFUND_PENDING --> REFUND_PROCESSING: Refund initiated
    REFUND_PROCESSING --> REFUNDED: Refund succeeded
    REFUND_PROCESSING --> REFUND_FAILED: Refund failed

    REFUND_FAILED --> REFUND_PROCESSING: Retry/manual re-initiation

    EXPIRED --> [*]
    FAILED --> [*]
    COMPLETED --> [*]
    REFUNDED --> [*]
```

### 9.2 Invalid/Blocked Transitions (Must Be Rejected)
- `EXPIRED -> CONFIRMED` (cannot confirm after hold expiry unless a new hold/booking is created).
- `FAILED -> CONFIRMED` without a fresh, verified successful payment for a valid hold.
- `CANCELLED/CANCELLED_BY_OPERATOR -> CONFIRMED`.
- `CONFIRMED -> HELD/PENDING`.
- Any transition that confirms booking without backend payment verification and amount match.
- Any transition caused by unauthorized actor or cross-operator access.

### 9.3 Payment State (Supporting)
```mermaid
stateDiagram-v2
    [*] --> INITIATED: Payment intent/order created
    INITIATED --> PENDING: Redirected/awaiting provider result
    PENDING --> VERIFIED: Server-side verification success\namount+currency match
    PENDING --> FAILED: Verification failed/declined
    PENDING --> MISMATCH: Amount/currency mismatch
    PENDING --> EXPIRED: Hold/intent expired before verification
    VERIFIED --> [*]
    FAILED --> [*]
    MISMATCH --> [*]
    EXPIRED --> [*]
```

### 9.4 Refund State (Supporting)
```mermaid
stateDiagram-v2
    [*] --> NOT_REQUIRED: Not eligible/no refund
    [*] --> PENDING: Eligible refund recorded
    PENDING --> PROCESSING: Initiated with provider/manual flow
    PROCESSING --> SUCCEEDED: Refund completed
    PROCESSING --> FAILED: Refund failed
    FAILED --> PROCESSING: Retry/re-initiate
    SUCCEEDED --> [*]
    NOT_REQUIRED --> [*]
```

---

## 10. Operational Failure & Recovery Notes
- **Payment succeeded but booking not confirmed:** keep reconcilable records (`Payment=VERIFIED`, booking confirmation pending/failed) and run idempotent confirmation/recovery; never double-confirm or double-issue PNR.
- **Duplicate webhooks/callbacks:** idempotency key/event ID must return the same final outcome.
- **Hold expiry race:** confirmation wins only if verification completes within valid hold/transaction rules; otherwise expire and refund/reconcile per policy.
- **Trip cancellation after payment capture:** prioritize booking cancellation + refund tracking; audit every affected booking.
- **Notification failure:** does not invalidate booking/ticket state; retry notification separately.

## 11. Implementation Handoff Notes
- Model booking, payment, and refund states explicitly; enforce allowed transitions in service layer.
- Use atomic DB operations/transactions for seat hold and confirmation.
- Index for trip search, seat/booking lookup by trip+seat, booking by PNR/user, and payment by provider reference.
- Log structured lifecycle events for search-to-confirmation funnel and payment reconciliation.
