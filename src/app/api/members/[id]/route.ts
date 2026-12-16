import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { reviews, rides, users } from "@/db/schema";
import { publicUser } from "@/lib/auth";
import { apiError, error, isUuid } from "@/lib/api";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!isUuid(id)) return error("Invalid member identifier.", 400);
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user) return error("Member not found.", 404);
    const [stats] = await db.select({
      average: sql<number>`coalesce(avg(${reviews.rating}), 0)::float`, count: sql<number>`count(*)::int`,
    }).from(reviews).where(eq(reviews.revieweeId, id));
    const [rideStats] = await db.select({ count: sql<number>`count(*)::int` }).from(rides).where(eq(rides.driverId, id));
    return NextResponse.json({
      member: publicUser(user),
      rating: { average: Math.round(Number(stats?.average ?? 0) * 10) / 10, count: Number(stats?.count ?? 0) },
      ridesOffered: Number(rideStats?.count ?? 0),
    });
  } catch (cause) {
    return apiError(cause);
  }
}
