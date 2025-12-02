# Tasks: Gym Admin Mobile App

**Input**: Design documents from `/specs/001-gym-admin/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/openapi.yaml

**Tests**: Not explicitly requested in specification. Tests omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and Next.js configuration

- [x] T001 Initialize Next.js 14+ project with TypeScript in project root
- [x] T002 Install dependencies: tailwindcss, @radix-ui/react-*, recharts, lucide-react, next-auth, drizzle-orm, @neondatabase/serverless, zod, bcrypt
- [x] T003 [P] Configure Tailwind CSS with mobile-first defaults in tailwind.config.ts
- [x] T004 [P] Configure TypeScript strict mode in tsconfig.json
- [x] T005 [P] Create .env.local.example with DATABASE_URL, NEXTAUTH_URL, NEXTAUTH_SECRET
- [x] T006 Create global styles with Tailwind imports in src/app/globals.css
- [x] T007 Create root layout with providers in src/app/layout.tsx

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

### Database Setup

- [x] T008 Create Drizzle client with Neon connection in src/lib/db/index.ts
- [x] T009 Define database schema (admins, members, subscription_plans, subscriptions) in src/lib/db/schema.ts
- [ ] T010 Create initial migration with drizzle-kit in src/lib/db/migrations/
- [x] T011 Create seed script for subscription plans (Monthly, Quarterly, Yearly) in src/lib/db/seed.ts

### Shared Types & Validation

- [x] T012 [P] Define shared TypeScript types in src/types/index.ts
- [x] T013 [P] Create Zod validation schemas for members and subscriptions in src/lib/validations.ts

### Base UI Components

- [x] T014 [P] Create Button component with Radix Slot in src/components/ui/button.tsx
- [x] T015 [P] Create Input component with form field styling in src/components/ui/input.tsx
- [x] T016 [P] Create Label component in src/components/ui/label.tsx
- [x] T017 [P] Create Card component for content containers in src/components/ui/card.tsx
- [x] T018 [P] Create Dialog component with Radix Dialog in src/components/ui/dialog.tsx
- [x] T019 [P] Create Select component with Radix Select in src/components/ui/select.tsx
- [x] T020 [P] Create Table component for data display in src/components/ui/table.tsx
- [x] T021 [P] Create Badge component for status indicators in src/components/ui/badge.tsx
- [x] T022 Create utility function cn() for class merging in src/lib/utils.ts

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Admin Login (Priority: P1) MVP

**Goal**: Secure admin authentication with session management

**Independent Test**: Login with valid/invalid credentials, verify redirect to dashboard, verify protected route access

### Implementation for User Story 1

- [x] T023 [US1] Configure NextAuth.js with Credentials provider in src/lib/auth.ts
- [x] T024 [US1] Create NextAuth API route handler in src/app/api/auth/[...nextauth]/route.ts
- [x] T025 [US1] Create auth middleware for route protection in src/middleware.ts
- [x] T026 [US1] Create login page with email/password form in src/app/(auth)/login/page.tsx
- [x] T027 [US1] Create login form component with validation in src/components/forms/login-form.tsx
- [x] T028 [US1] Create dashboard layout with navigation shell in src/app/(dashboard)/layout.tsx
- [x] T029 [US1] Create navigation component with logout button in src/components/layout/nav.tsx
- [x] T030 [US1] Create header component with admin info in src/components/layout/header.tsx
- [x] T031 [US1] Create placeholder dashboard page in src/app/(dashboard)/page.tsx
- [x] T032 [US1] Create admin seed script for initial admin user in scripts/create-admin.ts

**Checkpoint**: Admin can login, access protected dashboard, and logout. MVP complete.

---

## Phase 4: User Story 2 - Add New Member (Priority: P1)

**Goal**: Register new gym members with validation

**Independent Test**: Create member with required fields, verify validation errors, verify email uniqueness

### Implementation for User Story 2

- [x] T033 [US2] Create POST /api/members route for member creation in src/app/api/members/route.ts
- [x] T034 [US2] Create member form component with Zod validation in src/components/forms/member-form.tsx
- [x] T035 [US2] Create add member page in src/app/(dashboard)/members/new/page.tsx
- [x] T036 [US2] Add navigation link to add member in src/components/layout/nav.tsx
- [x] T037 [US2] Handle email uniqueness validation in API route src/app/api/members/route.ts
- [x] T038 [US2] Add success toast/confirmation after member creation

**Checkpoint**: Admin can add new members with validation. Core registration complete.

---

## Phase 5: User Story 3 - View Member List with Pagination (Priority: P2)

**Goal**: Paginated list of members with search functionality

**Independent Test**: View members list, navigate pages, search by name/email

### Implementation for User Story 3

- [x] T039 [US3] Create GET /api/members route with pagination and search in src/app/api/members/route.ts
- [x] T040 [US3] Create member list table component in src/components/members/member-table.tsx
- [x] T041 [US3] Create pagination component in src/components/ui/pagination.tsx
- [x] T042 [US3] Create search input component in src/components/members/member-search.tsx
- [x] T043 [US3] Create members list page with table and pagination in src/app/(dashboard)/members/page.tsx
- [x] T044 [US3] Create empty state component for no members in src/components/members/empty-state.tsx
- [x] T045 [US3] Add loading state with skeleton in src/app/(dashboard)/members/loading.tsx

**Checkpoint**: Admin can browse all members with pagination and search.

---

## Phase 6: User Story 4 - View Member Details (Priority: P2)

**Goal**: Display complete member profile and subscription info

**Independent Test**: View member details page, see subscription status and history

### Implementation for User Story 4

- [x] T046 [US4] Create GET /api/members/[id] route for member details in src/app/api/members/[id]/route.ts
- [x] T047 [US4] Create member profile card component in src/components/members/member-profile.tsx
- [x] T048 [US4] Create subscription status component in src/components/members/subscription-status.tsx
- [x] T049 [US4] Create subscription history list component in src/components/members/subscription-history.tsx
- [x] T050 [US4] Create member detail page in src/app/(dashboard)/members/[id]/page.tsx
- [x] T051 [US4] Create PUT /api/members/[id] route for member updates in src/app/api/members/[id]/route.ts
- [x] T052 [US4] Add edit member functionality to detail page
- [x] T053 [US4] Create not found page for invalid member ID in src/app/(dashboard)/members/[id]/not-found.tsx

**Checkpoint**: Admin can view and edit complete member details with subscription info.

---

## Phase 7: User Story 5 - Subscribe a Member (Priority: P2)

**Goal**: Create subscriptions with automatic end date calculation

**Independent Test**: Create subscription, verify end date calculation, verify one-active limit

### Implementation for User Story 5

- [x] T054 [US5] Create GET /api/subscription-plans route in src/app/api/subscription-plans/route.ts
- [x] T055 [US5] Create POST /api/subscriptions route with end date calculation in src/app/api/subscriptions/route.ts
- [x] T056 [US5] Create subscription form component with plan selection in src/components/forms/subscription-form.tsx
- [x] T057 [US5] Add subscription dialog to member detail page src/app/(dashboard)/members/[id]/page.tsx
- [x] T058 [US5] Create POST /api/subscriptions/[id]/cancel route in src/app/api/subscriptions/[id]/cancel/route.ts
- [x] T059 [US5] Add cancel subscription button to subscription status component
- [x] T060 [US5] Validate one active subscription per member in API route

**Checkpoint**: Admin can create and cancel subscriptions for members.

---

## Phase 8: User Story 6 - Dashboard with Charts (Priority: P3)

**Goal**: Visual analytics with membership trends and subscription distribution

**Independent Test**: View dashboard with charts, verify data accuracy

### Implementation for User Story 6

- [x] T061 [US6] Create GET /api/dashboard/stats route in src/app/api/dashboard/stats/route.ts
- [x] T062 [US6] Create GET /api/dashboard/membership-trend route in src/app/api/dashboard/membership-trend/route.ts
- [x] T063 [US6] Create GET /api/dashboard/subscription-distribution route in src/app/api/dashboard/subscription-distribution/route.ts
- [x] T064 [US6] Create stats cards component in src/components/dashboard/stats-cards.tsx
- [x] T065 [US6] Create membership trend chart with Recharts in src/components/charts/membership-trend.tsx
- [x] T066 [US6] Create subscription distribution chart with Recharts in src/components/charts/subscription-distribution.tsx
- [x] T067 [US6] Update dashboard page with stats and charts in src/app/(dashboard)/page.tsx
- [x] T068 [US6] Add responsive container for mobile charts
- [x] T069 [US6] Create loading state for dashboard in src/app/(dashboard)/loading.tsx

**Checkpoint**: Dashboard displays accurate analytics and charts.

---

## Phase 9: User Story 7 - Subscription Expiry Notifications (Priority: P3)

**Goal**: Alert admin about subscriptions expiring within 7 days

**Independent Test**: View notifications for expiring subscriptions, click to navigate to member

### Implementation for User Story 7

- [x] T070 [US7] Create GET /api/notifications/expiring route in src/app/api/notifications/expiring/route.ts
- [x] T071 [US7] Create notification bell component in src/components/layout/notification-bell.tsx
- [x] T072 [US7] Create notifications dropdown/panel in src/components/layout/notification-panel.tsx
- [x] T073 [US7] Add notification bell to header component src/components/layout/header.tsx
- [x] T074 [US7] Create notifications page for full list in src/app/(dashboard)/notifications/page.tsx
- [x] T075 [US7] Create expiring subscription card component in src/components/notifications/expiring-subscription-card.tsx
- [x] T076 [US7] Add expiring count widget to dashboard stats

**Checkpoint**: Admin receives and can view all expiring subscription notifications.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Final improvements and mobile optimization

- [x] T077 [P] Verify 44px minimum tap targets on all interactive elements
- [x] T078 [P] Test and fix responsive layout on 320px viewport
- [x] T079 [P] Add error boundary component in src/app/error.tsx
- [x] T080 [P] Add global error handling for API routes
- [x] T081 Verify session timeout after 30 minutes inactivity
- [x] T082 [P] Add loading states for all async operations
- [x] T083 Review and optimize mobile navigation (hamburger menu if needed)
- [x] T084 Run quickstart.md validation steps
- [x] T085 Final mobile testing on multiple viewport sizes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 - BLOCKS all user stories
- **User Stories (Phase 3-9)**: All depend on Phase 2 completion
  - US1 (Login) should complete first as MVP
  - US2-US7 can proceed after US1 in priority order
- **Polish (Phase 10)**: Depends on all user stories complete

### User Story Dependencies

| Story | Priority | Depends On | Independent? |
|-------|----------|------------|--------------|
| US1 - Login | P1 | Phase 2 only | Yes - MVP |
| US2 - Add Member | P1 | Phase 2 only | Yes |
| US3 - Member List | P2 | Phase 2 only | Yes (needs US2 data to display) |
| US4 - Member Details | P2 | Phase 2 only | Yes (needs US2 data to display) |
| US5 - Subscriptions | P2 | Phase 2 only | Yes (needs US2 data to display) |
| US6 - Dashboard Charts | P3 | Phase 2 only | Yes (needs data from US2/US5) |
| US7 - Notifications | P3 | Phase 2 only | Yes (needs data from US5) |

**Note**: While stories are technically independent, stories 3-7 are more useful with member/subscription data from stories 2 and 5.

### Within Each User Story

1. API routes before UI components
2. Components before pages
3. Core functionality before edge cases

### Parallel Opportunities

**Phase 2 (All [P] tasks can run in parallel)**:
- T012-T022 (types, validation, UI components)

**Per User Story**:
- Tasks marked [P] within each story can run together

---

## Parallel Example: Phase 2 Foundation

```bash
# Launch all base UI components in parallel:
Task: "Create Button component in src/components/ui/button.tsx"
Task: "Create Input component in src/components/ui/input.tsx"
Task: "Create Label component in src/components/ui/label.tsx"
Task: "Create Card component in src/components/ui/card.tsx"
Task: "Create Dialog component in src/components/ui/dialog.tsx"
Task: "Create Select component in src/components/ui/select.tsx"
Task: "Create Table component in src/components/ui/table.tsx"
Task: "Create Badge component in src/components/ui/badge.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (Admin Login)
4. **STOP and VALIDATE**: Test login/logout flow on mobile
5. Deploy MVP with secure admin access

### Incremental Delivery

1. Setup + Foundation → Ready
2. Add US1 (Login) → Deploy MVP
3. Add US2 (Add Member) → Members can be registered
4. Add US3 (List) + US4 (Details) → Full member management
5. Add US5 (Subscriptions) → Subscription tracking live
6. Add US6 (Dashboard) + US7 (Notifications) → Business insights

### Recommended Order

```
Phase 1 → Phase 2 → US1 (MVP) → US2 → US3 → US4 → US5 → US6 → US7 → Phase 10
```

---

## Summary

| Phase | Tasks | Parallel Tasks |
|-------|-------|----------------|
| Setup | 7 | 3 |
| Foundation | 15 | 10 |
| US1 - Login | 10 | 0 |
| US2 - Add Member | 6 | 0 |
| US3 - Member List | 7 | 0 |
| US4 - Member Details | 8 | 0 |
| US5 - Subscriptions | 7 | 0 |
| US6 - Dashboard | 9 | 0 |
| US7 - Notifications | 7 | 0 |
| Polish | 9 | 5 |
| **Total** | **85** | **18** |

**MVP Scope**: Phases 1-3 (US1 only) = 32 tasks
**Full Feature**: 85 tasks across 10 phases

---

## Notes

- Mobile-first: All UI must work on 320px viewport
- 44px tap targets: All interactive elements must be touch-friendly
- Each [US#] task maps to a specific user story for traceability
- Commit after each task or logical group
- Test on mobile viewport before marking story complete
