import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { members, subscriptions } from "@/lib/db/schema";
import { count, eq, and, gte, lte } from "drizzle-orm";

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
    // Get total members count
    const [totalMembersResult] = await db
      .select({ count: count() })
      .from(members);

    // Get active subscriptions count
    const [activeSubscriptionsResult] = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(eq(subscriptions.status, "active"));

    // Get expiring soon (within 7 days) count
    const today = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);

    // Format dates as YYYY-MM-DD strings for date column comparison
    const todayStr = today.toISOString().split("T")[0];
    const sevenDaysStr = sevenDaysFromNow.toISOString().split("T")[0];

    const [expiringResult] = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, "active"),
          gte(subscriptions.endDate, todayStr),
          lte(subscriptions.endDate, sevenDaysStr)
        )
      );

    // Get new members this month
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const [newMembersResult] = await db
      .select({ count: count() })
      .from(members)
      .where(gte(members.createdAt, firstDayOfMonth));

    return NextResponse.json({
      totalMembers: totalMembersResult.count,
      activeSubscriptions: activeSubscriptionsResult.count,
      expiringSoon: expiringResult.count,
      newMembersThisMonth: newMembersResult.count,
    });
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
