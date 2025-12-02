import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { members, subscriptions, subscriptionPlans } from "@/lib/db/schema";
import { updateMemberSchema } from "@/lib/validations";
import { eq, desc, and, ne } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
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
    const [member] = await db
      .select()
      .from(members)
      .where(eq(members.id, params.id))
      .limit(1);

    if (!member) {
      return NextResponse.json(
        { error: "not_found", message: "Member not found" },
        { status: 404 }
      );
    }

    // Get subscriptions with plan info
    const memberSubscriptions = await db
      .select({
        id: subscriptions.id,
        memberId: subscriptions.memberId,
        planId: subscriptions.planId,
        planName: subscriptionPlans.name,
        startDate: subscriptions.startDate,
        endDate: subscriptions.endDate,
        status: subscriptions.status,
        createdAt: subscriptions.createdAt,
      })
      .from(subscriptions)
      .innerJoin(subscriptionPlans, eq(subscriptions.planId, subscriptionPlans.id))
      .where(eq(subscriptions.memberId, params.id))
      .orderBy(desc(subscriptions.createdAt));

    const activeSubscription = memberSubscriptions.find(
      (s) => s.status === "active"
    );
    const subscriptionHistory = memberSubscriptions.filter(
      (s) => s.status !== "active"
    );

    return NextResponse.json({
      ...member,
      activeSubscription: activeSubscription || null,
      subscriptionHistory,
    });
  } catch (error) {
    console.error("Failed to fetch member:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to fetch member" },
      { status: 500 }
    );
  }
}

export async function PUT(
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
    const body = await request.json();
    const parsed = updateMemberSchema.safeParse(body);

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

    // Check if member exists
    const [existing] = await db
      .select({ id: members.id })
      .from(members)
      .where(eq(members.id, params.id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "not_found", message: "Member not found" },
        { status: 404 }
      );
    }

    // Check for duplicate email if email is being updated
    if (parsed.data.email) {
      const [duplicate] = await db
        .select({ id: members.id })
        .from(members)
        .where(
          and(
            eq(members.email, parsed.data.email),
            ne(members.id, params.id)
          )
        )
        .limit(1);

      if (duplicate) {
        return NextResponse.json(
          { error: "conflict", message: "A member with this email already exists" },
          { status: 409 }
        );
      }
    }

    const updateData: Record<string, unknown> = {
      ...parsed.data,
      updatedAt: new Date(),
    };

    // Handle optional fields
    if (parsed.data.address !== undefined) {
      updateData.address = parsed.data.address || null;
    }
    if (parsed.data.dateOfBirth !== undefined) {
      updateData.dateOfBirth = parsed.data.dateOfBirth || null;
    }
    if (parsed.data.emergencyContact !== undefined) {
      updateData.emergencyContact = parsed.data.emergencyContact || null;
    }

    const [updated] = await db
      .update(members)
      .set(updateData)
      .where(eq(members.id, params.id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update member:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to update member" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
    const [existing] = await db
      .select({ id: members.id })
      .from(members)
      .where(eq(members.id, params.id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "not_found", message: "Member not found" },
        { status: 404 }
      );
    }

    await db.delete(members).where(eq(members.id, params.id));

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Failed to delete member:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to delete member" },
      { status: 500 }
    );
  }
}
