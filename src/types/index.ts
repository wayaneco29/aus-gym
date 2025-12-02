// Re-export database types
export type {
  Admin,
  NewAdmin,
  Member,
  NewMember,
  SubscriptionPlan,
  NewSubscriptionPlan,
  Subscription,
  NewSubscription,
} from "@/lib/db/schema";

// API Response Types
export interface ApiError {
  error: string;
  message: string;
}

export interface ValidationError extends ApiError {
  details: {
    field: string;
    message: string;
  }[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

// Member with subscription status
export interface MemberWithSubscription {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string | null;
  dateOfBirth: string | null;
  emergencyContact: string | null;
  createdAt: Date;
  updatedAt: Date;
  subscriptionStatus: "active" | "expired" | "cancelled" | "none";
  subscriptionEndDate: string | null;
}

// Member detail with full subscription info
export interface MemberDetail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string | null;
  dateOfBirth: string | null;
  emergencyContact: string | null;
  createdAt: Date;
  updatedAt: Date;
  activeSubscription: SubscriptionWithPlan | null;
  subscriptionHistory: SubscriptionWithPlan[];
}

// Subscription with plan details
export interface SubscriptionWithPlan {
  id: string;
  memberId: string;
  planId: string;
  planName: string;
  startDate: string;
  endDate: string;
  status: "active" | "expired" | "cancelled";
  createdAt: Date;
}

// Dashboard types
export interface DashboardStats {
  totalMembers: number;
  activeSubscriptions: number;
  expiringSubscriptions: number;
  newMembersThisMonth: number;
}

export interface MembershipTrendPoint {
  month: string;
  newMembers: number;
}

export interface SubscriptionDistributionPoint {
  planName: string;
  count: number;
}

export interface ExpiringSubscription {
  memberId: string;
  memberName: string;
  memberEmail: string;
  endDate: string;
  daysUntilExpiry: number;
}

// Session types
export interface SessionUser {
  id: string;
  email: string;
}
