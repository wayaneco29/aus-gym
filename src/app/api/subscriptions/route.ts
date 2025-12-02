import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { subscriptions, subscriptionPlans, members } from "@/lib/db/schema";
import { createSubscriptionSchema } from "@/lib/validations";
import { addMonths } from "@/lib/utils";
import { eq, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createSubscriptionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "validation_error",
          message: "Invalid input",
          details: parsed.error.errors.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        },
        { status: 400 }
      );
    }

    const { memberId, planId, startDate } = parsed.data;

    // Check if member exists
    const [member] = await db
      .select({ id: members.id })
      .from(members)
      .where(eq(members.id, memberId))
      .limit(1);

    if (!member) {
      return NextResponse.json(
        { error: "not_found", message: "Member not found" },
        { status: 404 }
      );
    }

    // Check if plan exists
    const [plan] = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.id, planId))
      .limit(1);

    if (!plan) {
      return NextResponse.json(
        { error: "not_found", message: "Subscription plan not found" },
        { status: 404 }
      );
    }

    // Check for existing active subscription (T060)
    const [existingActive] = await db
      .select({ id: subscriptions.id })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.memberId, memberId),
          eq(subscriptions.status, "active")
        )
      )
      .limit(1);

    if (existingActive) {
      return NextResponse.json(
        {
          error: "conflict",
          message: "Member already has an active subscription. Cancel it first to create a new one.",
        },
        { status: 409 }
      );
    }

    // Calculate end date based on plan duration
    const start = new Date(startDate);
    const endDate = addMonths(start, plan.durationMonths);

    // Format dates as YYYY-MM-DD strings for date column
    const startDateStr = start.toISOString().split("T")[0];
    const endDateStr = endDate.toISOString().split("T")[0];

    // Create subscription
    const [newSubscription] = await db
      .insert(subscriptions)
      .values({
        memberId,
        planId,
        startDate: startDateStr,
        endDate: endDateStr,
        status: "active",
      })
      .returning();

    return NextResponse.json(
      {
        ...newSubscription,
        planName: plan.name,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create subscription:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to create subscription" },
      { status: 500 }
    );
  }
}
