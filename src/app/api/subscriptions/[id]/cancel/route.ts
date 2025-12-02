import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { subscriptions } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    // Find the active subscription
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.id, params.id),
          eq(subscriptions.status, "active")
        )
      )
      .limit(1);

    if (!subscription) {
      return NextResponse.json(
        { error: "not_found", message: "Active subscription not found" },
        { status: 404 }
      );
    }

    // Cancel the subscription
    const [cancelled] = await db
      .update(subscriptions)
      .set({
        status: "cancelled",
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, params.id))
      .returning();

    return NextResponse.json(cancelled);
  } catch (error) {
    console.error("Failed to cancel subscription:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to cancel subscription" },
      { status: 500 }
    );
  }
}
