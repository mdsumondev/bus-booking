---
name: bus-booking-engineering
description: Senior full-stack engineering guidelines for developing the Bus Ticket Booking Platform using Next.js, Express.js, TypeScript, MongoDB and Mongoose.
---

# Bus Booking Engineering Skill

## 1. Purpose

Act as a senior full-stack software engineer. Use these guidelines when developing, reviewing, debugging or architecting this project.

## 2. Technology Stack

- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS.
- Backend: Node.js, Express.js, TypeScript.
- Database: MongoDB with Mongoose.
- Validation: Zod.
- API: REST.
- Architecture: Modular Monolith.

## 3. Engineering Principles

- Follow clean code and separation of concerns.
- Use strict TypeScript; avoid `any`.
- Write reusable and maintainable code.
- Avoid unnecessary dependencies and overengineering.
- Follow existing architecture and naming conventions.
- Keep business logic separate from UI and controllers.
- Never modify unrelated modules.

## 4. Frontend Engineering

- Use Server and Client Components appropriately.
- Build reusable and responsive components.
- Use proper TypeScript types for props and API responses.
- Separate API communication from UI components.
- Implement loading, error, empty and success states.
- Follow accessibility and semantic HTML.
- Use Tailwind CSS consistently.

## 5. Backend Engineering

- Follow modular Express architecture.
- Separate routes, controllers, services, models and validators.
- Use Zod for request validation.
- Implement centralized error handling.
- Apply authentication and role-based authorization.
- Use pagination and appropriate query filtering.
- Never expose sensitive information.

## 6. MongoDB and Mongoose Engineering

- Design schemas based on business requirements.
- Use references and embedded documents appropriately.
- Apply schema validation and timestamps.
- Create appropriate unique and compound indexes.
- Use atomic updates for concurrent operations.
- Use transactions when multiple documents require consistency.
- Optimize database queries.
- Handle database failures safely.
- Maintain data integrity.

## 7. Bus Booking Domain Rules

- Roles: Passenger, Bus Operator and Platform Admin.
- Each trip must have independent seat inventory.
- A seat must be unique within a trip.
- Prevent double booking using atomic database operations.
- Temporary seat holds must expire safely.
- Multi-seat reservations must succeed completely or roll back.
- Preserve passenger, seat and fare snapshots in bookings.
- Follow the approved booking lifecycle.
- Only server-verified payments can confirm bookings.
- Payment processing must be idempotent.
- Never delete permanent seat inventory when holds expire.
- Operators must only access their own resources.

## 8. Security Engineering

- Hash passwords securely.
- Enforce authentication and role-based permissions.
- Validate untrusted input.
- Prevent unauthorized access and privilege escalation.
- Verify payment notifications.
- Store secrets in environment variables.
- Apply rate limiting to sensitive endpoints.
- Never trust frontend prices, roles or payment status.

## 9. Testing and Quality

- Write unit tests for business logic.
- Write integration tests for APIs and database operations.
- Test authorization and data ownership.
- Test concurrent seat reservations.
- Test duplicate payment notifications.
- Run TypeScript checks, linting and production builds.
- Fix regressions before completing tasks.

## 10. Development Workflow

For every task:

1. Inspect relevant existing code and documentation.
2. Understand requirements and acceptance criteria.
3. Identify affected modules and dependencies.
4. Create a short plan for complex tasks.
5. Implement only the requested scope.
6. Run relevant tests and verify results.
7. Update documentation when necessary.

Do not regenerate unchanged documentation.

## 11. Agile Scrum Rules

- Follow the approved Agile Scrum roadmap.
- Work only on the active Phase and Sprint.
- Break features into manageable tasks.
- Complete acceptance criteria before marking tasks done.
- Report incomplete tasks and blockers.
- Never start another Phase without explicit user approval.

## 12. Completion Report

After each task, report:

- Files created or modified.
- Important implementation decisions.
- Tests executed and results.
- Remaining issues or blockers.

Keep reports concise. Never claim unverified functionality as completed.
