import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { subscriptions, subscriptionPlans } from "@/lib/db/schema";
import { count, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    // Get distribution of active subscriptions by plan
    const distribution = await db
      .select({
        planName: subscriptionPlans.name,
        count: count(),
      })
      .from(subscriptions)
      .innerJoin(subscriptionPlans, eq(subscriptions.planId, subscriptionPlans.id))
      .where(eq(subscriptions.status, "active"))
      .groupBy(subscriptionPlans.name, subscriptionPlans.durationMonths)
      .orderBy(subscriptionPlans.durationMonths);

    // Define colors for each plan type
    const colors: Record<string, string> = {
      "Monthly": "#3b82f6",
      "Quarterly": "#10b981",
      "Yearly": "#8b5cf6",
    };

    const result = distribution.map((item) => ({
      name: item.planName,
      value: item.count,
      color: colors[item.planName] || "#6b7280",
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch subscription distribution:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to fetch subscription distribution" },
      { status: 500 }
    );
  }
}
