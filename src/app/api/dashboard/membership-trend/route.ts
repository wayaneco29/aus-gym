import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { members } from "@/lib/db/schema";
import { count, gte, lte, and } from "drizzle-orm";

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
    // Get member counts for the last 6 months
    const monthlyData = [];
    const today = new Date();

    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() - i + 1, 0, 23, 59, 59);

      const [result] = await db
        .select({ count: count() })
        .from(members)
        .where(
          and(
            gte(members.createdAt, monthStart),
            lte(members.createdAt, monthEnd)
          )
        );

      const monthName = monthStart.toLocaleString("en-US", { month: "short" });

      monthlyData.push({
        month: monthName,
        newMembers: result.count,
      });
    }

    return NextResponse.json(monthlyData);
  } catch (error) {
    console.error("Failed to fetch membership trend:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to fetch membership trend" },
      { status: 500 }
    );
  }
}
