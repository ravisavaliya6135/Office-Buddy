import { NextResponse } from "next/server";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { notifications, rideRequests, rides, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, error, mutationAllowed, readJson } from "@/lib/api";
import { rateLimit, requestKey } from "@/lib/rate-limit";
import { hasRideDeparted, rideDateForSearch } from "@/lib/utils";
import { requestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in to request a seat.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const limit = rateLimit(requestKey(request, "ride-request", user.id), 25, 60 * 60_000);
    if (!limit.allowed) return error("Too many seat requests sent recently. Please wait before trying again.", 429);
    const input = requestSchema.parse(await readJson(request));

    try {
      const created = await db.transaction(async (tx) => {
        const [ride] = await tx.select().from(rides).where(eq(rides.id, input.rideId)).for("update").limit(1);
        if (!ride || ride.status !== "active") throw new Error("NOT_FOUND");
        const [driver] = await tx.select({ id: users.id }).from(users).where(eq(users.id, ride.driverId)).limit(1);
        if (!driver) throw new Error("NOT_FOUND");
        if (driver.id === user.id) throw new Error("OWN_RIDE");
        if (!rideDateForSearch(ride, input.instanceDate)) throw new Error("INVALID_DATE");
        if (ride.recurrence === "weekly" && ((ride.rideDate && ride.rideDate > input.instanceDate) || (ride.endsOn && ride.endsOn < input.instanceDate))) {
          throw new Error("OUTSIDE_SCHEDULE");
        }
        if (hasRideDeparted(ride, input.instanceDate)) throw new Error("DEPARTED");

        const duplicate = await tx.select({ id: rideRequests.id }).from(rideRequests).where(and(
          eq(rideRequests.rideId, ride.id), eq(rideRequests.passengerId, user.id), eq(rideRequests.instanceDate, input.instanceDate),
          inArray(rideRequests.status, ["pending", "accepted"]),
        )).limit(1);
        if (duplicate.length) throw new Error("DUPLICATE");

        const [booked] = await tx.select({ seats: sql<number>`coalesce(sum(${rideRequests.seats}), 0)::int` }).from(rideRequests)
          .where(and(eq(rideRequests.rideId, ride.id), eq(rideRequests.instanceDate, input.instanceDate), eq(rideRequests.status, "accepted")));
        const reserved = ride.recurrence === "weekly" ? Number(booked?.seats ?? 0) : ride.seatsBooked;
        if (input.seats > ride.seatsTotal - reserved) throw new Error("NO_SEATS");

        const [inserted] = await tx.insert(rideRequests).values({
          rideId: input.rideId, passengerId: user.id, instanceDate: input.instanceDate,
          seats: input.seats, pickupNote: input.pickupNote, message: input.message,
        }).returning();

        await tx.insert(notifications).values({
          userId: driver.id, type: "request", title: "New seat request",
          body: `${user.firstName} requested ${input.seats} ${input.seats === 1 ? "seat" : "seats"} for ${ride.origin} to ${ride.destination} on ${input.instanceDate}.`,
          href: "/dashboard?tab=requests",
        });
        return inserted;
      });
      return NextResponse.json({ request: created }, { status: 201 });
    } catch (cause) {
      if (typeof cause === "object" && cause && "code" in cause && cause.code === "23505") {
        return error("You already have an active request for this departure.", 409);
      }
      if (!(cause instanceof Error)) throw cause;
      const responses: Record<string, [string, number]> = {
        NOT_FOUND: ["This ride is no longer available.", 404],
        OWN_RIDE: ["You cannot request a seat on your own ride.", 409],
        INVALID_DATE: ["The selected date is not in this ride schedule.", 422],
        OUTSIDE_SCHEDULE: ["The selected date is outside this ride schedule.", 422],
        DEPARTED: ["This departure has already passed.", 422],
        DUPLICATE: ["You already have an active request for this departure.", 409],
        NO_SEATS: ["Not enough seats remain for this request.", 409],
      };
      const mapped = responses[cause.message];
      if (mapped) return error(mapped[0], mapped[1]);
      throw cause;
    }
  } catch (cause) {
    return apiError(cause);
  }
}
