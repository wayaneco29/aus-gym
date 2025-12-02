# Data Model: Gym Admin Mobile App

**Branch**: `001-gym-admin` | **Date**: 2025-12-01

## Overview

This document defines the database schema for the Gym Admin Mobile App using Drizzle ORM with PostgreSQL (Neon).

---

## Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────────┐       ┌──────────────────┐
│     admins      │       │      members        │       │ subscription_    │
├─────────────────┤       ├─────────────────────┤       │     plans        │
│ id (PK)         │       │ id (PK)             │       ├──────────────────┤
│ email           │       │ full_name           │       │ id (PK)          │
│ password_hash   │       │ email               │       │ name             │
│ created_at      │       │ phone               │       │ duration_months  │
│ updated_at      │       │ address             │       │ created_at       │
└─────────────────┘       │ date_of_birth       │       └────────┬─────────┘
                          │ emergency_contact   │                │
                          │ created_at          │                │
                          │ updated_at          │                │
                          └──────────┬──────────┘                │
                                     │                           │
                                     │ 1:N                       │ 1:N
                                     ▼                           │
                          ┌─────────────────────┐                │
                          │   subscriptions     │◄───────────────┘
                          ├─────────────────────┤
                          │ id (PK)             │
                          │ member_id (FK)      │
                          │ plan_id (FK)        │
                          │ start_date          │
                          │ end_date            │
                          │ status              │
                          │ created_at          │
                          │ updated_at          │
                          └─────────────────────┘
```

---

## Entities

### 1. Admin

System users with full access to manage the gym.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Unique identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Login email address |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Account creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Validation Rules**:
- Email must be valid email format
- Email must be unique across all admins
- Password must meet minimum strength requirements (8+ chars, mixed case, number)

**Indexes**:
- `idx_admins_email` on `email` (for login lookup)

---

### 2. Member

A person registered at the gym.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Unique identifier |
| full_name | VARCHAR(255) | NOT NULL | Member's full name |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Contact email (unique identifier) |
| phone | VARCHAR(50) | NOT NULL | Phone number |
| address | TEXT | NULL | Optional address |
| date_of_birth | DATE | NULL | Optional date of birth |
| emergency_contact | VARCHAR(255) | NULL | Optional emergency contact info |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Registration timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Validation Rules**:
- Full name: 2-255 characters
- Email: Valid email format, unique across all members
- Phone: Valid phone format
- Date of birth: Must be in the past if provided

**Indexes**:
- `idx_members_email` on `email` (for uniqueness check, search)
- `idx_members_full_name` on `full_name` (for search)
- `idx_members_created_at` on `created_at` (for trends)

---

### 3. Subscription Plan

Template defining subscription options.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Unique identifier |
| name | VARCHAR(100) | NOT NULL | Plan name (e.g., "Monthly", "Quarterly") |
| duration_months | INTEGER | NOT NULL | Duration in months (1, 3, 12) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |

**Validation Rules**:
- Name: 1-100 characters
- Duration months: Positive integer (1, 3, or 12)

**Seed Data**:
| id | name | duration_months |
|----|------|-----------------|
| (generated) | Monthly | 1 |
| (generated) | Quarterly | 3 |
| (generated) | Yearly | 12 |

---

### 4. Subscription

A time-bound membership plan associated with a member.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Unique identifier |
| member_id | UUID | FK → members.id, NOT NULL | Reference to member |
| plan_id | UUID | FK → subscription_plans.id, NOT NULL | Reference to plan |
| start_date | DATE | NOT NULL | Subscription start date |
| end_date | DATE | NOT NULL | Subscription end date (calculated) |
| status | ENUM | NOT NULL, DEFAULT 'active' | Status: active, expired, cancelled |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Validation Rules**:
- Start date: Cannot be in distant past (max 30 days ago)
- End date: Automatically calculated as start_date + plan.duration_months
- Status: One of 'active', 'expired', 'cancelled'
- A member can have only one 'active' subscription at a time

**Status Transitions**:
```
active → expired   (automatic when end_date passes)
active → cancelled (manual by admin)
```

**Indexes**:
- `idx_subscriptions_member_id` on `member_id` (for member lookup)
- `idx_subscriptions_status` on `status` (for filtering active)
- `idx_subscriptions_end_date` on `end_date` (for expiry notifications)
- `idx_subscriptions_member_status` on `(member_id, status)` (for active check)

---

## Drizzle Schema Definition

```typescript
// lib/db/schema.ts
import { pgTable, uuid, varchar, text, date, timestamp, integer, pgEnum } from 'drizzle-orm/pg-core';

export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'expired', 'cancelled']);

export const admins = pgTable('admins', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const members = pgTable('members', {
  id: uuid('id').primaryKey().defaultRandom(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  phone: varchar('phone', { length: 50 }).notNull(),
  address: text('address'),
  dateOfBirth: date('date_of_birth'),
  emergencyContact: varchar('emergency_contact', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const subscriptionPlans = pgTable('subscription_plans', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  durationMonths: integer('duration_months').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  memberId: uuid('member_id').notNull().references(() => members.id, { onDelete: 'cascade' }),
  planId: uuid('plan_id').notNull().references(() => subscriptionPlans.id),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  status: subscriptionStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Type exports
export type Admin = typeof admins.$inferSelect;
export type NewAdmin = typeof admins.$inferInsert;
export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;
```

---

## Queries Reference

### Dashboard Queries

**Membership Growth (last 12 months)**:
```sql
SELECT
  DATE_TRUNC('month', created_at) as month,
  COUNT(*) as new_members
FROM members
WHERE created_at >= NOW() - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month;
```

**Subscription Distribution by Plan**:
```sql
SELECT
  sp.name as plan_name,
  COUNT(*) as count
FROM subscriptions s
JOIN subscription_plans sp ON s.plan_id = sp.id
WHERE s.status = 'active'
GROUP BY sp.name;
```

**Expiring Subscriptions (next 7 days)**:
```sql
SELECT
  m.id, m.full_name, m.email,
  s.end_date
FROM subscriptions s
JOIN members m ON s.member_id = m.id
WHERE s.status = 'active'
  AND s.end_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days'
ORDER BY s.end_date;
```

### Member List with Pagination

```sql
SELECT
  m.*,
  s.status as subscription_status,
  s.end_date as subscription_end_date
FROM members m
LEFT JOIN subscriptions s ON m.id = s.member_id AND s.status = 'active'
WHERE
  (m.full_name ILIKE $search OR m.email ILIKE $search)
ORDER BY m.created_at DESC
LIMIT $limit OFFSET $offset;
```

---

## Migration Plan

1. **Initial Migration**: Create all tables with constraints
2. **Seed Data**: Insert subscription plans (Monthly, Quarterly, Yearly)
3. **Admin Seed**: Create initial admin user (email/password provided during setup)

---

**Status**: DATA MODEL COMPLETE - Ready for API Contracts
