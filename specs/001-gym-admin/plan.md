# Implementation Plan: Gym Admin Mobile App

**Branch**: `001-gym-admin` | **Date**: 2025-12-01 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-gym-admin/spec.md`

## Summary

Build a mobile-friendly gym administration web application enabling admins to manage gym members, subscriptions, and view business analytics. The app uses Next.js with App Router for the frontend, Tailwind CSS with Radix UI for responsive mobile-first design, Recharts for dashboard visualizations, and Neon (serverless Postgres) for persistent data storage. Authentication is session-based with admin-only access control.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20.x
**Framework**: Next.js 14+ (App Router)
**Primary Dependencies**:
- Next.js 14+ (React framework with App Router)
- Tailwind CSS 3.x (utility-first CSS)
- Radix UI (accessible component primitives)
- Recharts (charting library)
- Lucide React (icon library)
- NextAuth.js (authentication)
- Drizzle ORM (type-safe database access)
- Zod (validation)

**Storage**: Neon (serverless PostgreSQL)
**Testing**: Vitest (unit), Playwright (e2e)
**Target Platform**: Web (mobile-first responsive, minimum 320px width)
**Project Type**: Web application (Next.js full-stack)
**Performance Goals**:
- Page load < 3 seconds
- Dashboard charts render < 5 seconds
- API responses < 500ms p95
**Constraints**:
- Mobile-first design (320px minimum)
- Touch-friendly (44px minimum tap targets)
- Session timeout after 30 minutes inactivity
**Scale/Scope**: Single-tenant gym admin, ~1000 members, 1 admin user initially

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Note**: The project constitution is currently a template. For this implementation, the following default quality gates apply:

| Gate | Status | Notes |
|------|--------|-------|
| Type Safety | PASS | TypeScript with strict mode, Zod validation |
| Testing | PASS | Unit tests (Vitest), E2E tests (Playwright) |
| Security | PASS | NextAuth.js for authentication, server-side session validation |
| Documentation | PASS | This plan + data-model + contracts + quickstart |
| Simplicity | PASS | Standard Next.js patterns, no over-engineering |

## Project Structure

### Documentation (this feature)

```text
specs/001-gym-admin/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (API schemas)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── app/                      # Next.js App Router
│   ├── (auth)/               # Auth route group
│   │   └── login/
│   │       └── page.tsx
│   ├── (dashboard)/          # Protected route group
│   │   ├── layout.tsx        # Dashboard layout with nav
│   │   ├── page.tsx          # Dashboard home (charts)
│   │   ├── members/
│   │   │   ├── page.tsx      # Member list with pagination
│   │   │   ├── new/
│   │   │   │   └── page.tsx  # Add member form
│   │   │   └── [id]/
│   │   │       └── page.tsx  # Member details
│   │   └── notifications/
│   │       └── page.tsx      # Expiring subscriptions
│   ├── api/                  # API routes
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   ├── members/
│   │   │   ├── route.ts      # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       └── route.ts  # GET, PUT, DELETE
│   │   ├── subscriptions/
│   │   │   └── route.ts      # POST (create subscription)
│   │   └── dashboard/
│   │       └── stats/
│   │           └── route.ts  # GET dashboard stats
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Tailwind imports
├── components/
│   ├── ui/                   # Radix UI based primitives
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   ├── table.tsx
│   │   └── ...
│   ├── forms/
│   │   ├── member-form.tsx
│   │   └── subscription-form.tsx
│   ├── charts/
│   │   ├── membership-trend.tsx
│   │   └── subscription-distribution.tsx
│   └── layout/
│       ├── nav.tsx
│       ├── header.tsx
│       └── notification-bell.tsx
├── lib/
│   ├── db/
│   │   ├── index.ts          # Drizzle client
│   │   ├── schema.ts         # Database schema
│   │   └── migrations/       # SQL migrations
│   ├── auth.ts               # NextAuth config
│   └── utils.ts              # Utility functions
├── types/
│   └── index.ts              # Shared TypeScript types
└── middleware.ts             # Auth middleware

tests/
├── unit/                     # Vitest unit tests
│   ├── components/
│   └── lib/
└── e2e/                      # Playwright E2E tests
    ├── auth.spec.ts
    ├── members.spec.ts
    └── dashboard.spec.ts
```

**Structure Decision**: Next.js App Router structure with colocated API routes. Route groups `(auth)` and `(dashboard)` separate public and protected pages. Components are organized by type (ui, forms, charts, layout). Database access via Drizzle ORM in `lib/db`.

## Complexity Tracking

No constitution violations requiring justification. The implementation follows standard Next.js patterns with well-established libraries.
