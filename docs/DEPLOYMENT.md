# Deployment & Operations Guide (MVP)

## 1. Document Control
- **Date:** 2026-12-19
- **Scope:** Deployment/readiness guidance for Bus Ticket Booking Platform (Next.js + Express + MongoDB/Mongoose)
- **Status:** Planning document (no production deployment performed)
- **Constraint:** Do not deploy or perform destructive production operations without explicit approval.

## 2. Current Workspace Reality (Pre-Deployment Review)
This repository currently contains documentation only (`docs/`). No application code, workspace config, tests, CI pipelines, or deployable services are present yet.

**Implication:** Unit/integration/E2E tests, lint/typecheck/build verification, runtime health checks, and production deployment cannot be executed until the apps are scaffolded and implemented.

## 3. Target Runtime Topology (MVP)
- **Frontend:** Next.js App Router app (`apps/web`) deployed as a Node/web app (Vercel or container/platform equivalent).
- **Backend:** Express TypeScript API (`apps/api`) deployed as a Node service/container.
- **Database:** MongoDB Atlas replica set (required for transactions).
- **External services:** Payment gateway (sandbox first), optional email/SMS provider.

```mermaid
flowchart LR
    U[Users] --> W[Next.js Web]
    W -->|HTTPS /api/v1| A[Express API]
    A --> M[(MongoDB Atlas Replica Set)]
    A --> P[Payment Gateway]
    P -->|Webhook| A
    A --> N[Email/SMS Provider - optional]
```

## 4. Environment Configuration

### 4.1 Principles
- Validate all env vars at startup with Zod; fail fast on missing/invalid config.
- Never hardcode secrets. Use platform secret managers/CI secrets.
- Use separate env files/values per environment: `development`, `test`, `staging`, `production`.
- Keep frontend secrets out of `NEXT_PUBLIC_*` (public vars are browser-visible).

### 4.2 Backend (`apps/api`) Environment Variables (planned)
| Variable | Required | Example / Notes |
|---|---:|---|
| `NODE_ENV` | yes | `development` / `test` / `production` |
| `PORT` | yes | `4000` |
| `API_BASE_URL` | yes | public API URL |
| `WEB_APP_URL` | yes | frontend origin for CORS |
| `MONGODB_URI` | yes | MongoDB Atlas SRV connection string |
| `MONGODB_DB_NAME` | yes | e.g. `bus_booking` |
| `JWT_ACCESS_SECRET` | yes | strong random secret |
| `JWT_REFRESH_SECRET` | yes | strong random secret |
| `JWT_ACCESS_TTL` | yes | e.g. `15m` |
| `JWT_REFRESH_TTL` | yes | e.g. `7d` |
| `BCRYPT_SALT_ROUNDS` | yes | e.g. `12` |
| `SEAT_HOLD_MINUTES_DEFAULT` | yes | e.g. `10` |
| `CANCELLATION_CUTOFF_MINUTES_DEFAULT` | yes | e.g. `120` |
| `PAYMENT_PROVIDER` | yes | `sandbox` / provider name |
| `PAYMENT_WEBHOOK_SECRET` | conditional | provider webhook signature secret |
| `PAYMENT_SANDBOX_*` | conditional | provider sandbox credentials |
| `LOG_LEVEL` | yes | `info` in prod |
| `RATE_LIMIT_WINDOW_MS` | yes | auth/rate-limit config |
| `RATE_LIMIT_MAX` | yes | auth/rate-limit config |

### 4.3 Frontend (`apps/web`) Environment Variables (planned)
| Variable | Required | Example / Notes |
|---|---:|---|
| `NEXT_PUBLIC_API_BASE_URL` | yes | `https://api.example.com/api/v1` |
| `NEXT_PUBLIC_APP_NAME` | no | display name |
| `NODE_ENV` | yes | runtime environment |

### 4.4 Env File Policy
- Commit: `.env.example` files only (no secrets).
- Do not commit: `.env`, `.env.local`, `.env.production`, credentials, tokens.
- Rotate secrets immediately if exposed.

## 5. MongoDB Atlas Preparation (No destructive actions)

### 5.1 Cluster Setup
1. Create Atlas project and cluster (staging/prod separated).
2. Use a replica-set-capable tier (transactions required for booking/payment flows).
3. Create DB user with least privilege (app user: readWrite on app DB only).
4. Restrict network access (IP allowlist / VPC peering / private endpoint). Avoid `0.0.0.0/0` in production.
5. Enable TLS (default) and SCRAM auth.

### 5.2 Database Safety
- Create indexes from `docs/DATABASE-DESIGN.md` during migration/startup script (idempotent).
- Required invariants: unique `{ tripId, seatNumber }` on `TripSeats`; unique `pnr` (partial) on bookings/tickets; unique payment provider refs.
- Do **not** run destructive index drops or collection resets in production without approval + backup verification.

### 5.3 Backup Strategy
- Enable Atlas continuous/cloud backups (or scheduled snapshots) for production.
- Define RPO/RTO targets (recommended MVP: RPO <= 15 min, RTO <= 1 hour; confirm with business).
- Test restore procedure in staging quarterly (or before launch).
- Before any risky migration: take/confirm snapshot and restore test.
- Retain audit/payment/booking records per dispute policy; prefer soft-state transitions over hard deletes.

## 6. Deployment Plan

### 6.1 Pre-Deploy Checklist
- [ ] All env vars configured in target environment (no missing secrets).
- [ ] MongoDB Atlas connectivity verified from app environment.
- [ ] Migrations/index creation applied safely (idempotent).
- [ ] Lint/typecheck/tests/build pass in CI.
- [ ] Health endpoint returns OK.
- [ ] Payment sandbox webhook URL configured and signature verification tested.
- [ ] CORS set to exact frontend origin(s).
- [ ] Logging and error monitoring enabled.

### 6.2 Backend Deployment (Express)
- Build: `npm run build --workspace apps/api` (planned).
- Start: `npm run start --workspace apps/api` (planned).
- Run behind HTTPS/load balancer; trust proxy configured only when needed.
- Health checks:
  - Liveness: `GET /api/v1/health` (process up)
  - Readiness: health includes DB connectivity check (or separate `/ready` endpoint)
- Ensure single-instance-safe job handling for hold expiry/reconciliation (leader lock/cron strategy) before scaling horizontally.

### 6.3 Frontend Deployment (Next.js)
- Build: `npm run build --workspace apps/web`.
- Configure `NEXT_PUBLIC_API_BASE_URL` per environment.
- Verify auth cookies/CORS/HTTPS behavior across domains.
- Smoke test passenger journey against staging API.

### 6.4 Rollback
- Keep previous release artifact/image available.
- Rollback app code first; avoid destructive DB rollbacks.
- If schema/data migration was applied, use forward-compatible migrations and restore-from-backup only as last resort with approval.

## 7. Logging, Monitoring, and Health Checks

### 7.1 Logging
- Structured JSON logs (pino) with `requestId`, timestamp, level, route, statusCode, latency.
- Include domain IDs where safe: `userId`, `operatorId`, `bookingId`, `paymentId`, provider ref.
- Redact secrets: passwords, tokens, cookies, Authorization headers, gateway secrets.
- Do not log full sensitive payment payloads.

### 7.2 Health Checks
- `GET /api/v1/health` returns service status and UTC time.
- Readiness check should verify MongoDB ping/connection state.
- Payment provider dependency should be surfaced as degraded status (not hard-fail liveness unless intended).

### 7.3 Monitoring/Alerts (recommended)
- API 5xx rate, latency p95, error rate by endpoint.
- Booking hold failures, seat-conflict rate, payment verification failures, webhook signature failures.
- DB connection errors, transaction aborts, job failures (hold expiry/reconciliation).
- Alerts for health-check failures and high payment/booking mismatch counts.

## 8. CI/CD (Proposed)

### 8.1 CI Pipeline (on PR/main)
1. Checkout + Node setup (LTS).
2. `npm ci`
3. Lint (`npm run lint`)
4. Typecheck (`npm run typecheck`)
5. Unit/integration tests (`npm run test`)
6. Build web + api (`npm run build`)
7. (Optional) E2E smoke tests against test environment
8. Upload test/build artifacts

### 8.2 CD Pipeline (staged)
- **Staging:** auto-deploy on main after green CI.
- **Production:** manual approval gate; deploy same artifact.
- Post-deploy smoke tests: health, login, trip search, seat hold, sandbox payment webhook, ticket lookup.
- No destructive DB operations in pipeline without manual approval.

### 8.3 Quality Gates (must pass before deploy)
- No lint/type errors.
- All critical auth/booking/payment/concurrency tests pass.
- Production build succeeds for web and api.
- Secrets scan passes (no committed env/keys).

## 9. QA / Release Readiness Checklist (to execute when code exists)

### 9.1 Automated
- Unit tests (services/validators/state transitions/policy logic).
- Integration tests (API + MongoDB replica set): auth, RBAC/object access, booking concurrency, payment verification, duplicate webhooks, cancellation/refunds, data isolation.
- E2E tests: passenger booking journey and role dashboards.
- Lint + TypeScript strict checks + production builds.

### 9.2 Critical Manual/Exploratory (staging)
- Auth: register/login/refresh/logout; invalid credentials; role escalation attempts blocked.
- Authorization/data isolation: passenger cannot access others' bookings; operator cannot access other operator resources; admin-only routes protected.
- Booking concurrency: two users race for same seat -> one succeeds, other gets conflict; no double booking.
- Payment: backend verification only; frontend success spoof does not confirm booking.
- Webhooks: duplicate/delayed/late notifications are idempotent and do not double-confirm/double-issue tickets.
- Cancellation/refunds: cutoff enforced; operator trip cancellation marks affected bookings for refund; refund status tracked.
- Observability: health checks, logs redact secrets, request IDs present.

## 10. Known Gaps (Current State)
- Application code, dependencies, and test suites are not yet implemented in this workspace.
- CI/CD workflows are not configured.
- No staging/production environment has been provisioned by this agent.
- Real payment gateway sandbox credentials and SMS/email provider selection are pending.

## 11. Safe Next Actions (Recommended)
1. Approve repo scaffolding and implementation (no deploy).
2. Implement backend foundation/auth + booking/payment modules with tests.
3. Configure CI (lint/typecheck/test/build).
4. Provision staging Atlas + env secrets.
5. Run full QA checklist and produce final engineering report with evidence.
6. Request explicit approval before any production deployment or destructive operation.
