# Gym Admin App Constitution

## Core Principles

### I. Mobile-First Design (NON-NEGOTIABLE)

All UI components and layouts MUST be designed for mobile screens first, then enhanced for larger viewports. Requirements:
- Base styles target 320px minimum viewport width
- Touch targets minimum 44px × 44px for accessibility
- Use Tailwind responsive prefixes (`md:`, `lg:`) to enhance for larger screens
- Test all features on mobile viewport before desktop

### II. Type Safety

TypeScript strict mode is mandatory across the entire codebase. Requirements:
- No `any` types unless explicitly justified with a comment
- Zod schemas for all API request/response validation
- Drizzle ORM for type-safe database queries
- Shared types between frontend and API routes

### III. Security-First Authentication

Admin-only access is fundamental to the application. Requirements:
- All dashboard routes protected by NextAuth.js middleware
- Session-based authentication with HTTP-only cookies
- Passwords hashed with bcrypt (minimum 10 rounds)
- 30-minute session timeout for inactivity
- Zero tolerance for unauthenticated access to member data

### IV. Component Architecture

UI components follow a consistent, maintainable structure. Requirements:
- Radix UI primitives for accessible interactive components
- Tailwind CSS for all styling (no inline styles, no CSS modules)
- Lucide React for icons (consistent icon library)
- Recharts for all data visualizations
- Components organized by type: `ui/`, `forms/`, `charts/`, `layout/`

### V. Data Integrity

Member and subscription data must maintain consistency. Requirements:
- Email uniqueness enforced at database level
- Subscription status transitions validated (active → expired/cancelled only)
- One active subscription per member at any time
- Cascade delete for member → subscriptions relationship
- All dates stored in UTC, displayed in configured timezone

## Technology Stack

The following technologies are mandated for this project:

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js (App Router) | 14+ |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 3.x |
| Components | Radix UI | Latest |
| Charts | Recharts | 2.x |
| Icons | Lucide React | Latest |
| Database | Neon (PostgreSQL) | Serverless |
| ORM | Drizzle ORM | Latest |
| Auth | NextAuth.js | 5.x |
| Validation | Zod | 3.x |
| Unit Tests | Vitest | 1.x |
| E2E Tests | Playwright | Latest |

**No alternative technologies** without documented justification and constitution amendment.

## Quality Gates

All code must pass these gates before merge:

| Gate | Requirement |
|------|-------------|
| Type Check | `tsc --noEmit` passes with zero errors |
| Lint | ESLint passes with zero errors |
| Unit Tests | All Vitest tests pass |
| E2E Tests | Critical paths pass in Playwright |
| Mobile Test | Manual verification on 320px viewport |
| Build | `next build` completes without errors |

### Performance Standards

| Metric | Target |
|--------|--------|
| Page Load | < 3 seconds |
| API Response (p95) | < 500ms |
| Chart Render | < 5 seconds |
| Lighthouse Mobile Score | > 80 |

## Governance

1. This constitution supersedes all other development practices
2. All PRs must verify compliance with core principles
3. Complexity beyond standard patterns must be justified in PR description
4. Amendments require:
   - Documented rationale
   - Team review
   - Updated version number

**Version**: 1.0.0 | **Ratified**: 2025-12-01 | **Last Amended**: 2025-12-01
