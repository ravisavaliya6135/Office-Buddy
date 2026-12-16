import { NextResponse } from "next/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { reviews, rideRequests, rides, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, error, isUuid, mutationAllowed, readJson } from "@/lib/api";
import { rateLimit, requestKey } from "@/lib/rate-limit";
import { reviewSchema } from "@/lib/validation";
import { displayName, hasRideDeparted } from "@/lib/utils";

export async function GET(request: Request) {
  try {
    const userId = new URL(request.url).searchParams.get("userId") ?? "";
    if (!userId) return error("Choose a member profile.");
    if (!isUuid(userId)) return error("Invalid member identifier.", 400);
    const [items, stats] = await Promise.all([
      db.select({ review: reviews, reviewer: users }).from(reviews).innerJoin(users, eq(users.id, reviews.reviewerId))
        .where(eq(reviews.revieweeId, userId)).orderBy(desc(reviews.createdAt)).limit(50),
      db.select({ average: sql<number>`coalesce(avg(${reviews.rating}), 0)::float`, count: sql<number>`count(*)::int` })
        .from(reviews).where(eq(reviews.revieweeId, userId)),
    ]);
    return NextResponse.json({
      reviews: items.map(({ review, reviewer }) => ({ ...review, reviewer: { id: reviewer.id, name: displayName(reviewer.firstName, reviewer.lastName), avatarColor: reviewer.avatarColor } })),
      average: Math.round(Number(stats[0]?.average ?? 0) * 10) / 10,
      count: Number(stats[0]?.count ?? 0),
    });
  } catch (cause) {
    return apiError(cause);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in to leave a review.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const limit = rateLimit(requestKey(request, "review", user.id), 15, 60 * 60_000);
    if (!limit.allowed) return error("Too many review submissions. Please wait before trying again.", 429);
    const input = reviewSchema.parse(await readJson(request));
    if (input.revieweeId === user.id) return error("You cannot review yourself.");
    const [ride] = await db.select().from(rides).where(eq(rides.id, input.rideId)).limit(1);
    if (!ride) return error("Ride not found.", 404);
    const reviewerIsDriver = ride.driverId === user.id;
    const revieweeIsDriver = ride.driverId === input.revieweeId;
    if (reviewerIsDriver === revieweeIsDriver) return error("Reviews are only for people who shared this ride.", 403);
    const passengerId = reviewerIsDriver ? input.revieweeId : user.id;
    const sharedBookings = await db.select().from(rideRequests).where(and(
      eq(rideRequests.rideId, ride.id), eq(rideRequests.passengerId, passengerId), eq(rideRequests.status, "accepted"),
    ));
    if (!sharedBookings.some((booking) => hasRideDeparted(ride, booking.instanceDate))) return error("You can review each other after the shared departure.", 409);
    try {
      const [review] = await db.insert(reviews).values({ ...input, reviewerId: user.id }).returning();
      return NextResponse.json({ review }, { status: 201 });
    } catch (cause) {
      if (typeof cause === "object" && cause && "code" in cause && cause.code === "23505") return error("You have already reviewed this person for the ride.", 409);
      throw cause;
    }
  } catch (cause) {
    return apiError(cause);
  }
}
