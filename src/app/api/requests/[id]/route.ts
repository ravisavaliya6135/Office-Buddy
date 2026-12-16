import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { notifications, rideRequests, rides, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, error, isUuid, mutationAllowed, readJson } from "@/lib/api";
import { hasRideDeparted } from "@/lib/utils";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const { id } = await context.params;
    if (!isUuid(id)) return error("Invalid request identifier.", 400);
    const body = await readJson(request) as { action?: string };
    if (!body.action || !["accept", "reject", "cancel"].includes(body.action)) return error("Choose accept, reject or cancel.");

    try {
      const result = await db.transaction(async (tx) => {
        const [booking] = await tx.select().from(rideRequests).where(eq(rideRequests.id, id)).limit(1);
        if (!booking) throw new Error("NOT_FOUND");
        const [ride] = await tx.select().from(rides).where(eq(rides.id, booking.rideId)).for("update").limit(1);
        if (!ride) throw new Error("NOT_FOUND");
        const [passenger] = await tx.select().from(users).where(eq(users.id, booking.passengerId)).limit(1);
        const isDriver = ride.driverId === user.id;
        const isPassenger = booking.passengerId === user.id;
        if ((body.action === "cancel" && !isPassenger) || (body.action !== "cancel" && !isDriver)) throw new Error("FORBIDDEN");
        if (body.action !== "cancel" && booking.status !== "pending") throw new Error("ALREADY_RESPONDED");
        if (body.action === "cancel" && !["pending", "accepted"].includes(booking.status)) throw new Error("ALREADY_RESPONDED");
        if (body.action === "accept" && ride.status !== "active") throw new Error("RIDE_CLOSED");
        if (body.action === "accept" && hasRideDeparted(ride, booking.instanceDate)) throw new Error("RIDE_DEPARTED");

        if (body.action === "accept") {
          if (ride.recurrence === "weekly") {
            const [total] = await tx.select({ seats: sql<number>`coalesce(sum(${rideRequests.seats}), 0)::int` }).from(rideRequests)
              .where(and(eq(rideRequests.rideId, ride.id), eq(rideRequests.instanceDate, booking.instanceDate), eq(rideRequests.status, "accepted")));
            if (Number(total?.seats ?? 0) + booking.seats > ride.seatsTotal) throw new Error("NO_SEATS");
          } else {
            const reserved = await tx.update(rides).set({ seatsBooked: sql`${rides.seatsBooked} + ${booking.seats}`, updatedAt: new Date() })
              .where(and(eq(rides.id, ride.id), sql`${rides.seatsBooked} + ${booking.seats} <= ${rides.seatsTotal}`)).returning({ id: rides.id });
            if (!reserved.length) throw new Error("NO_SEATS");
          }
          const [confirmed] = await tx.update(rideRequests).set({ status: "accepted", respondedAt: new Date(), confirmedAt: new Date(), updatedAt: new Date() })
            .where(eq(rideRequests.id, booking.id)).returning();
          await tx.insert(notifications).values({
            userId: booking.passengerId, type: "booking", title: "Your seat is confirmed",
            body: `${user.firstName} accepted your ${ride.origin} to ${ride.destination} request. Chat and contact options are now open.`,
            href: `/inbox?request=${booking.id}`,
          });
          return { request: confirmed };
        }
        if (body.action === "reject") {
          const [rejected] = await tx.update(rideRequests).set({ status: "rejected", respondedAt: new Date(), updatedAt: new Date() }).where(eq(rideRequests.id, booking.id)).returning();
          await tx.insert(notifications).values({
            userId: booking.passengerId, type: "booking", title: "Request not accepted",
            body: `${user.firstName} could not accept your ${ride.origin} to ${ride.destination} request. Other matches may be available.`, href: "/rides",
          });
          return { request: rejected };
        }
        if (booking.status === "accepted" && ride.recurrence !== "weekly") {
          await tx.update(rides).set({ seatsBooked: sql`greatest(0, ${rides.seatsBooked} - ${booking.seats})`, updatedAt: new Date() }).where(eq(rides.id, ride.id));
        }
        const [cancelled] = await tx.update(rideRequests).set({ status: "cancelled", respondedAt: new Date(), updatedAt: new Date() }).where(eq(rideRequests.id, booking.id)).returning();
        await tx.insert(notifications).values({
          userId: ride.driverId, type: "booking", title: "A booking was cancelled",
          body: `${passenger.firstName} cancelled their ${ride.origin} to ${ride.destination} ${booking.status === "accepted" ? "confirmed seat" : "request"}.`,
          href: "/dashboard?tab=requests",
        });
        return { request: cancelled };
      });
      return NextResponse.json(result);
    } catch (cause) {
      if (!(cause instanceof Error)) throw cause;
      const responses: Record<string, [string, number]> = {
        NOT_FOUND: ["Request not found.", 404], FORBIDDEN: ["You cannot manage this request.", 403],
        ALREADY_RESPONDED: ["This request has already changed status.", 409], RIDE_CLOSED: ["This ride is no longer active.", 409],
        RIDE_DEPARTED: ["This departure has already passed.", 409],
        NO_SEATS: ["Not enough seats remain. Reject this request or cancel another confirmed seat first.", 409],
      };
      const response = responses[cause.message];
      if (response) return error(response[0], response[1]);
      throw cause;
    }
  } catch (cause) {
    return apiError(cause);
  }
}
