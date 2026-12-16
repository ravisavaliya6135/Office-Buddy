import { NextResponse } from "next/server";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { notifications, reviews, rideRequests, rides, users } from "@/db/schema";
import { getCurrentUser, ownUser, publicUser } from "@/lib/auth";
import { apiError, error } from "@/lib/api";
import { publicRide } from "@/lib/rides";
import { nextWeeklyInstanceDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in.", 401);
  const [offered, bookingRows, incomingRows, notes, ratingRows, myReviews] = await Promise.all([
    db.select().from(rides).where(eq(rides.driverId, user.id)).orderBy(desc(rides.createdAt)),
    db.select({ request: rideRequests, ride: rides, driver: users }).from(rideRequests)
      .innerJoin(rides, eq(rides.id, rideRequests.rideId)).innerJoin(users, eq(users.id, rides.driverId))
      .where(eq(rideRequests.passengerId, user.id)).orderBy(desc(rideRequests.createdAt)),
    db.select({ request: rideRequests, ride: rides, passenger: users }).from(rideRequests)
      .innerJoin(rides, eq(rides.id, rideRequests.rideId)).innerJoin(users, eq(users.id, rideRequests.passengerId))
      .where(eq(rides.driverId, user.id)).orderBy(desc(rideRequests.createdAt)),
    db.select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(30),
    db.select({ average: sql<number>`coalesce(avg(${reviews.rating}), 0)::float`, count: sql<number>`count(*)::int` })
      .from(reviews).where(eq(reviews.revieweeId, user.id)),
    db.select({ rideId: reviews.rideId, revieweeId: reviews.revieweeId }).from(reviews).where(eq(reviews.reviewerId, user.id)),
  ]);

  const weeklyOffered = offered.filter((ride) => ride.recurrence === "weekly");
  const weeklyDates = new Map(weeklyOffered.map((ride) => [ride.id, nextWeeklyInstanceDate(ride)]));
  const weeklyCounts = new Map<string, number>();
  if (weeklyOffered.length) {
    const weeklyBookedRows = await db
      .select({
        rideId: rideRequests.rideId,
        instanceDate: rideRequests.instanceDate,
        seats: sql<number>`coalesce(sum(${rideRequests.seats}), 0)::int`,
      })
      .from(rideRequests)
      .where(and(inArray(rideRequests.rideId, weeklyOffered.map((r) => r.id)), eq(rideRequests.status, "accepted")))
      .groupBy(rideRequests.rideId, rideRequests.instanceDate);
    for (const row of weeklyBookedRows) {
      if (weeklyDates.get(row.rideId) === row.instanceDate) {
        weeklyCounts.set(row.rideId, Number(row.seats));
      }
    }
  }

  return NextResponse.json({
    user: ownUser(user),
    offered: offered.map((ride) =>
      ride.recurrence === "weekly"
        ? publicRide(ride, user, { average: 0, count: 0 }, weeklyDates.get(ride.id) ?? "", weeklyCounts.get(ride.id) ?? 0)
        : publicRide(ride, user),
    ),
    bookings: bookingRows.map(({ request, ride, driver }) => ({
      ...request, ride: publicRide(ride, driver, { average: 0, count: 0 }, request.instanceDate),
      contact: request.status === "accepted" ? { phone: driver.phone, whatsappEnabled: driver.whatsappEnabled, vehicleNumber: ride.vehicleNumber } : null,
    })),
    incoming: incomingRows.map(({ request, ride, passenger }) => ({
      ...request, ride: publicRide(ride, user, { average: 0, count: 0 }, request.instanceDate),
      passenger: publicUser(passenger),
      contact: request.status === "accepted" ? { phone: passenger.phone, whatsappEnabled: passenger.whatsappEnabled } : null,
    })),
    notifications: notes,
    rating: { average: Math.round(Number(ratingRows[0]?.average ?? 0) * 10) / 10, count: Number(ratingRows[0]?.count ?? 0) },
    reviewedPairs: myReviews.map((review) => `${review.rideId}:${review.revieweeId}`),
  });
  } catch (cause) {
    return apiError(cause);
  }
}
