import { NextResponse } from "next/server";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { notifications, rideRequests, rides } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, error, isUuid, mutationAllowed, readJson } from "@/lib/api";
import { getRideWithDriver, publicRide } from "@/lib/rides";
import { nextWeeklyInstanceDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!isUuid(id)) return error("Invalid ride identifier.", 400);
    const [current, data] = await Promise.all([getCurrentUser(), getRideWithDriver(id)]);
    if (!data) return error("This ride could not be found.", 404);
    const url = new URL(request.url);
    let instanceDate = url.searchParams.get("date") || data.ride.rideDate || "";
    if (data.ride.recurrence === "weekly" && !url.searchParams.get("date")) {
      instanceDate = nextWeeklyInstanceDate(data.ride);
    }
    let myRequest = null;
    if (current) {
      const rows = await db.select().from(rideRequests).where(and(
        eq(rideRequests.rideId, data.ride.id), eq(rideRequests.passengerId, current.id),
        ...(instanceDate ? [eq(rideRequests.instanceDate, instanceDate)] : []),
      ));
      myRequest = rows.find((item) => ["pending", "accepted"].includes(item.status)) ?? rows[0] ?? null;
    }
    const isDriver = current?.id === data.driver.id;
    const accepted = myRequest?.status === "accepted" || isDriver;
    let booked: number | undefined;
    if (data.ride.recurrence === "weekly" && instanceDate) {
      const [total] = await db.select({ seats: sql<number>`coalesce(sum(${rideRequests.seats}), 0)::int` }).from(rideRequests)
        .where(and(eq(rideRequests.rideId, id), eq(rideRequests.instanceDate, instanceDate), eq(rideRequests.status, "accepted")));
      booked = Number(total?.seats ?? 0);
    }
    return NextResponse.json({
      ride: publicRide(data.ride, data.driver, data.rating, instanceDate, booked),
      isDriver,
      myRequest: myRequest ? { ...myRequest, pickupNote: isDriver || myRequest.passengerId === current?.id ? myRequest.pickupNote : "" } : null,
      contact: accepted ? {
        phone: data.driver.phone,
        whatsappEnabled: data.driver.whatsappEnabled,
        vehicleNumber: data.ride.vehicleNumber,
      } : null,
    });
  } catch (cause) {
    return apiError(cause);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const { id } = await context.params;
    if (!isUuid(id)) return error("Invalid ride identifier.", 400);
    const body = await readJson(request) as { action?: string };
    if (body.action !== "cancel") return error("Unsupported action.");
    const result = await db.transaction(async (tx) => {
      const [ride] = await tx.select().from(rides).where(eq(rides.id, id)).for("update").limit(1);
      if (!ride || ride.driverId !== user.id) throw new Error("NOT_FOUND");
      if (ride.status !== "active") throw new Error("ALREADY_CLOSED");
      await tx.update(rides).set({ status: "cancelled", updatedAt: new Date() }).where(eq(rides.id, id));
      const data = { ride };
      const affected = await tx.select().from(rideRequests).where(and(eq(rideRequests.rideId, id), inArray(rideRequests.status, ["pending", "accepted"])));
      if (affected.length) {
        await tx.update(rideRequests).set({ status: "cancelled", updatedAt: new Date(), respondedAt: new Date() })
          .where(and(eq(rideRequests.rideId, id), inArray(rideRequests.status, ["pending", "accepted"])));
        await tx.insert(notifications).values(affected.map((item) => ({
          userId: item.passengerId, type: "booking", title: "Ride cancelled by provider",
          body: `${user.firstName} cancelled the ${data.ride.origin} to ${data.ride.destination} ride. You can search for another match.`, href: "/rides",
        })));
      }
      return { affected: affected.length };
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (cause) {
    if (cause instanceof Error && cause.message === "NOT_FOUND") return error("Ride not found or you are not its provider.", 404);
    if (cause instanceof Error && cause.message === "ALREADY_CLOSED") return error("This ride is already closed.", 409);
    return apiError(cause);
  }
}
