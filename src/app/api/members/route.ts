import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { members, subscriptions } from "@/lib/db/schema";
import { createMemberSchema, paginationSchema } from "@/lib/validations";
import { eq, or, ilike, sql, desc } from "drizzle-orm";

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
    const parsed = createMemberSchema.safeParse(body);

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

    const { fullName, email, phone, address, dateOfBirth, emergencyContact } =
      parsed.data;

    // Check for duplicate email
    const existing = await db
      .select({ id: members.id })
      .from(members)
      .where(eq(members.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "conflict", message: "A member with this email already exists" },
        { status: 409 }
      );
    }

    const [member] = await db
      .insert(members)
      .values({
        fullName,
        email,
        phone,
        address: address || null,
        dateOfBirth: dateOfBirth || null,
        emergencyContact: emergencyContact || null,
      })
      .returning();

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    console.error("Failed to create member:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to create member" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const parsed = paginationSchema.safeParse({
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 20,
      search: searchParams.get("search") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "validation_error", message: "Invalid parameters" },
        { status: 400 }
      );
    }

    const { page, limit, search } = parsed.data;
    const offset = (page - 1) * limit;

    // Build where clause
    const whereClause = search
      ? or(
          ilike(members.fullName, `%${search}%`),
          ilike(members.email, `%${search}%`)
        )
      : undefined;

    // Get total count
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(members)
      .where(whereClause);

    // Get members with active subscription status
    const membersList = await db
      .select({
        id: members.id,
        fullName: members.fullName,
        email: members.email,
        phone: members.phone,
        address: members.address,
        dateOfBirth: members.dateOfBirth,
        emergencyContact: members.emergencyContact,
        createdAt: members.createdAt,
        updatedAt: members.updatedAt,
        subscriptionStatus: subscriptions.status,
        subscriptionEndDate: subscriptions.endDate,
      })
      .from(members)
      .leftJoin(
        subscriptions,
        sql`${subscriptions.memberId} = ${members.id} AND ${subscriptions.status} = 'active'`
      )
      .where(whereClause)
      .orderBy(desc(members.createdAt))
      .limit(limit)
      .offset(offset);

    const data = membersList.map((m) => ({
      ...m,
      subscriptionStatus: m.subscriptionStatus || "none",
    }));

    return NextResponse.json({
      data,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch members:", error);
    return NextResponse.json(
      { error: "internal_error", message: "Failed to fetch members" },
      { status: 500 }
    );
  }
}
