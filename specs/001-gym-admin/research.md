# Research: Gym Admin Mobile App

**Branch**: `001-gym-admin` | **Date**: 2025-12-01

## Research Summary

This document consolidates technology decisions and best practices research for implementing the Gym Admin Mobile App feature.

---

## Technology Decisions

### 1. Frontend Framework: Next.js 14+ with App Router

**Decision**: Use Next.js 14+ with App Router

**Rationale**:
- App Router provides React Server Components for better performance
- Built-in API routes eliminate need for separate backend
- File-based routing simplifies navigation structure
- Excellent TypeScript support out of the box
- Route groups enable clean separation of auth and dashboard layouts

**Alternatives Considered**:
- Vite + React: Would require separate API server setup
- Remix: Less ecosystem support for Radix UI integration
- Plain React: Would need additional routing/SSR setup

**Best Practices**:
- Use Server Components by default, Client Components only when needed
- Leverage route groups `(auth)` and `(dashboard)` for layout separation
- Use `loading.tsx` and `error.tsx` for loading states and error handling
- Implement middleware for route protection

---

### 2. Styling: Tailwind CSS + Radix UI

**Decision**: Use Tailwind CSS for styling with Radix UI for accessible components

**Rationale**:
- Tailwind provides utility-first CSS for rapid mobile-responsive development
- Radix UI provides unstyled, accessible primitives (dialogs, dropdowns, etc.)
- Combined approach gives full design control with accessibility built-in
- Both are widely adopted with strong community support

**Alternatives Considered**:
- MUI/Material UI: Opinionated styling, harder to customize
- Chakra UI: Good but less flexible than Radix + Tailwind
- CSS Modules: More boilerplate, less utility-class efficiency

**Best Practices**:
- Use `@radix-ui/react-*` individual packages (not full bundle)
- Create reusable UI components wrapping Radix primitives with Tailwind classes
- Mobile-first responsive design: base styles for mobile, `md:` and `lg:` for larger screens
- Ensure 44px minimum tap targets for touch accessibility

---

### 3. Data Visualization: Recharts

**Decision**: Use Recharts for dashboard charts

**Rationale**:
- React-native library (no DOM manipulation issues with SSR)
- Declarative API matches React patterns
- Good mobile responsiveness with `ResponsiveContainer`
- Supports line charts, bar charts, pie charts needed for dashboard

**Alternatives Considered**:
- Chart.js/react-chartjs-2: More setup required, imperative API
- Nivo: More complex, larger bundle size
- Victory: Less documentation, smaller community

**Best Practices**:
- Wrap charts in `ResponsiveContainer` for mobile responsiveness
- Use `LineChart` for membership trends over time
- Use `PieChart` or `BarChart` for subscription distribution
- Lazy load chart components to reduce initial bundle size

---

### 4. Icons: Lucide React

**Decision**: Use Lucide React for icons

**Rationale**:
- Fork of Feather icons with more icons and active maintenance
- Tree-shakeable (only import what you use)
- Consistent design language
- TypeScript support

**Alternatives Considered**:
- Heroicons: Good but fewer icons
- React Icons: Larger bundle, inconsistent styling across icon sets
- Font Awesome: Requires additional setup, subscription for full access

**Best Practices**:
- Import icons individually: `import { User } from 'lucide-react'`
- Use consistent sizing (match Tailwind spacing scale)
- Apply `aria-hidden="true"` when icon is decorative

---

### 5. Database: Neon (Serverless PostgreSQL)

**Decision**: Use Neon as the database backend

**Rationale**:
- Serverless PostgreSQL scales automatically
- Excellent cold start times for serverless environments (Next.js API routes)
- Standard PostgreSQL syntax and features
- Built-in connection pooling
- Free tier available for development

**Alternatives Considered**:
- Supabase: More features than needed, adds complexity
- PlanetScale (MySQL): Different SQL dialect
- Local PostgreSQL: Requires infrastructure management

**Best Practices**:
- Use connection pooling endpoint for serverless functions
- Keep connection timeout reasonable (5-10 seconds)
- Use parameterized queries (Drizzle ORM handles this)
- Index frequently queried columns (member email, subscription status)

---

### 6. ORM: Drizzle ORM

**Decision**: Use Drizzle ORM for database access

**Rationale**:
- Type-safe queries with excellent TypeScript inference
- SQL-like syntax (familiar for PostgreSQL developers)
- Lightweight compared to Prisma
- Built-in migration tooling
- Excellent Neon support

**Alternatives Considered**:
- Prisma: Larger bundle, query engine overhead
- Kysely: Less feature-complete
- Raw SQL: Loses type safety benefits

**Best Practices**:
- Define schema in TypeScript (`schema.ts`)
- Use Drizzle Kit for migrations
- Leverage `$inferSelect` and `$inferInsert` for type inference
- Use transactions for multi-table operations

---

### 7. Authentication: NextAuth.js (Auth.js)

**Decision**: Use NextAuth.js v5 (Auth.js) for authentication

**Rationale**:
- Built specifically for Next.js
- Session-based auth with secure HTTP-only cookies
- Easy to configure credential-based login
- Middleware integration for route protection

**Alternatives Considered**:
- Clerk: External dependency, monthly limits
- Auth0: Complex setup, external dependency
- Custom JWT: More code to maintain, security risks

**Best Practices**:
- Use Credentials provider for email/password login
- Store hashed passwords (bcrypt)
- Implement 30-minute session timeout via maxAge
- Use middleware to protect dashboard routes
- Never expose session tokens to client JavaScript

---

### 8. Validation: Zod

**Decision**: Use Zod for runtime validation

**Rationale**:
- TypeScript-first schema validation
- Excellent integration with React Hook Form
- Works on both client and server
- Produces helpful error messages

**Alternatives Considered**:
- Yup: Less TypeScript-native
- io-ts: More complex API
- Manual validation: Error-prone, inconsistent

**Best Practices**:
- Define schemas alongside API routes
- Use `.safeParse()` for graceful error handling
- Share schemas between client forms and server validation
- Create reusable schemas for entities (memberSchema, subscriptionSchema)

---

### 9. Testing Strategy

**Decision**: Vitest for unit tests, Playwright for E2E tests

**Rationale**:
- Vitest: Fast, Vite-native, Jest-compatible API
- Playwright: Cross-browser E2E testing, excellent async handling
- Both have strong TypeScript support

**Alternatives Considered**:
- Jest: Slower, more configuration
- Cypress: Heavier, Chrome-focused historically
- Testing Library only: Missing E2E coverage

**Best Practices**:
- Unit test business logic (validation, calculations)
- E2E test critical user flows (login, add member, create subscription)
- Use MSW for API mocking in unit tests
- Test mobile viewport sizes in Playwright

---

## Implementation Patterns

### Mobile-First Responsive Design

```
Pattern: Start with mobile layout, enhance for larger screens
- Base styles target 320px minimum width
- Use `md:` prefix for tablet (768px+)
- Use `lg:` prefix for desktop (1024px+)
- Tap targets minimum 44px x 44px
```

### Authentication Flow

```
Pattern: Server-side session validation
1. Login page submits credentials to NextAuth API
2. NextAuth validates against database, creates session
3. Session stored in HTTP-only cookie
4. Middleware checks session on protected routes
5. Redirect to login if session invalid/expired
```

### Data Fetching

```
Pattern: Server Components with client interactivity
- Use Server Components for initial data fetch
- Use React Query or SWR for client-side mutations and real-time updates
- API routes handle CRUD operations with validation
```

### Pagination

```
Pattern: Cursor-based or offset pagination
- Use offset pagination for simplicity (page, limit params)
- Return total count for UI pagination controls
- Default 20 items per page
- Support search filters in query params
```

---

## Open Questions Resolved

| Question | Resolution |
|----------|------------|
| How to handle session timeout? | NextAuth maxAge: 1800 (30 minutes) |
| Database connection in serverless? | Neon connection pooling endpoint |
| Mobile responsiveness approach? | Tailwind mobile-first utilities |
| Chart library for React? | Recharts with ResponsiveContainer |
| Password hashing? | bcrypt via NextAuth Credentials provider |

---

## Dependencies Summary

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@radix-ui/react-dialog": "^1.0.0",
    "@radix-ui/react-dropdown-menu": "^2.0.0",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-slot": "^1.0.0",
    "recharts": "^2.10.0",
    "lucide-react": "^0.300.0",
    "next-auth": "^5.0.0-beta",
    "drizzle-orm": "^0.29.0",
    "@neondatabase/serverless": "^0.6.0",
    "zod": "^3.22.0",
    "bcrypt": "^5.1.0",
    "tailwindcss": "^3.4.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "drizzle-kit": "^0.20.0",
    "vitest": "^1.0.0",
    "@playwright/test": "^1.40.0",
    "@types/bcrypt": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/react": "^18.2.0"
  }
}
```

---

**Status**: RESEARCH COMPLETE - Ready for Phase 1 Design
