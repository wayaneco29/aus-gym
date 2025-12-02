import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { subscriptions, subscriptionPlans, members } from "@/lib/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";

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
    const today = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);

    // Format dates as YYYY-MM-DD strings for date column comparison
    const todayStr = today.toISOString().split("T")[0];
    const sevenDaysStr = sevenDaysFromNow.toISOString().split("T")[0];

    // Get subscriptions expiring within 7 days
    const expiringSubscriptions = await db
      .select({
        subscriptionId: subscriptions.id,
        memberId: members.id,
        memberName: members.fullName,
        memberEmail: members.email,
        planName: subscriptionPlans.name,
        endDate: subscriptions.endDate,
      })
      .from(subscriptions)
      .innerJoin(members, eq(subscriptions.memberId, members.id))
      .innerJoin(subscriptionPlans, eq(subscriptions.planId, subscriptionPlans.id))
      .where(
        and(
          eq(subscriptions.status, "active"),
          gte(subscriptions.endDate, todayStr),
          lte(subscriptions.endDate, sevenDaysStr)
        )
      )
      .orderBy(subscriptions.endDate);

    const notifications = expiringSubscriptions.map((sub) => {
      const endDate = new Date(sub.endDate);
      const daysUntilExpiry = Math.ceil(
        (endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        id: sub.subscriptionId,
        memberId: sub.memberId,
        memberName: sub.memberName,
        memberEmail: sub.memberEmail,
        planName: sub.planName,
        endDate: sub.endDate,
        daysUntilExpiry,
        urgency: daysUntilExpiry <= 3 ? "high" : "medium",
      };
    });

    return NextResponse.json({
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    console.error("Failed to fetch expiring subscriptions:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to fetch expiring subscriptions" },
      { status: 500 }
    );
  }
}
