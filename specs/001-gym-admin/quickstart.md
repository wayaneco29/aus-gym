# Quickstart: Gym Admin Mobile App

**Branch**: `001-gym-admin` | **Date**: 2025-12-01

This guide covers setting up the development environment for the Gym Admin Mobile App.

---

## Prerequisites

- Node.js 20.x or later
- npm 10.x or later (or pnpm/yarn)
- Git
- A Neon account (free tier: https://neon.tech)

---

## Initial Setup

### 1. Clone and Install

```bash
# Navigate to project
cd test-project

# Install dependencies
npm install
```

### 2. Environment Variables

Create `.env.local` in the project root:

```env
# Database (Neon)
DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-min-32-chars-here"

# Optional: Timezone
TZ="UTC"
```

**Getting Neon Database URL**:
1. Sign up at https://neon.tech
2. Create a new project
3. Copy the connection string from the dashboard
4. Use the **pooled connection** endpoint for serverless

**Generating NEXTAUTH_SECRET**:
```bash
openssl rand -base64 32
```

### 3. Database Setup

```bash
# Generate migrations from schema
npx drizzle-kit generate:pg

# Run migrations
npx drizzle-kit push:pg

# Seed subscription plans (run once)
npm run db:seed
```

### 4. Create Admin User

```bash
# Interactive admin creation
npm run create-admin
# Follow prompts for email and password

# Or via script
npm run create-admin -- --email admin@gym.com --password YourSecurePassword123
```

---

## Development

### Start Development Server

```bash
npm run dev
```

Opens at http://localhost:3000

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run unit tests (Vitest) |
| `npm run test:e2e` | Run E2E tests (Playwright) |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:push` | Push schema changes to database |
| `npm run db:studio` | Open Drizzle Studio (DB browser) |

---

## Project Structure Overview

```
src/
├── app/                  # Next.js App Router pages
│   ├── (auth)/          # Public auth pages (login)
│   ├── (dashboard)/     # Protected dashboard pages
│   └── api/             # API route handlers
├── components/          # React components
│   ├── ui/              # Base UI components (Radix + Tailwind)
│   ├── forms/           # Form components
│   ├── charts/          # Recharts components
│   └── layout/          # Layout components
├── lib/                 # Shared utilities
│   ├── db/              # Database client and schema
│   └── auth.ts          # NextAuth configuration
└── middleware.ts        # Route protection
```

---

## Key Features by Route

| Route | Feature |
|-------|---------|
| `/login` | Admin authentication |
| `/` | Dashboard with charts |
| `/members` | Member list with pagination and search |
| `/members/new` | Add new member form |
| `/members/[id]` | Member details and subscriptions |
| `/notifications` | Expiring subscriptions list |

---

## Testing

### Unit Tests

```bash
# Run all unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### E2E Tests

```bash
# Install browsers (first time)
npx playwright install

# Run E2E tests
npm run test:e2e

# Run with UI
npm run test:e2e:ui
```

---

## Common Tasks

### Adding a New UI Component

1. Create component in `src/components/ui/`
2. Use Radix UI primitives when applicable
3. Style with Tailwind classes
4. Export from `src/components/ui/index.ts`

### Adding a New API Route

1. Create route file in `src/app/api/`
2. Define Zod schema for validation
3. Use Drizzle ORM for database queries
4. Return JSON responses

### Database Schema Changes

1. Modify `src/lib/db/schema.ts`
2. Run `npm run db:generate`
3. Run `npm run db:push`

---

## Troubleshooting

### Database Connection Issues

- Verify `DATABASE_URL` uses pooled connection string
- Check Neon dashboard for connection limits
- Ensure SSL mode is enabled (`?sslmode=require`)

### Authentication Issues

- Verify `NEXTAUTH_SECRET` is set and at least 32 characters
- Check `NEXTAUTH_URL` matches your dev server URL
- Clear browser cookies and try again

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install
```

---

## Deployment Checklist

- [ ] Set production `DATABASE_URL` (Neon production branch)
- [ ] Set secure `NEXTAUTH_SECRET` (unique for production)
- [ ] Set `NEXTAUTH_URL` to production domain
- [ ] Run database migrations on production
- [ ] Create production admin user
- [ ] Verify SSL certificate

---

**Ready to develop!** Start with `npm run dev` and navigate to http://localhost:3000/login
