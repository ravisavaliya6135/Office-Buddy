import { NextResponse } from "next/server";
import { and, asc, eq, isNull, ne } from "drizzle-orm";
import { db } from "@/db";
import { messages, notifications, rideRequests, rides, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, error, isUuid, mutationAllowed, readJson } from "@/lib/api";
import { messageSchema } from "@/lib/validation";
import { rateLimit, requestKey } from "@/lib/rate-limit";

async function conversation(requestId: string, userId: string) {
  const [booking] = await db.select().from(rideRequests).where(eq(rideRequests.id, requestId)).limit(1);
  if (!booking) return null;
  const [ride] = await db.select().from(rides).where(eq(rides.id, booking.rideId)).limit(1);
  if (!ride || ![booking.passengerId, ride.driverId].includes(userId)) return null;
  const [passenger] = await db.select().from(users).where(eq(users.id, booking.passengerId)).limit(1);
  const [driver] = await db.select().from(users).where(eq(users.id, ride.driverId)).limit(1);
  return { booking, ride, passenger, driver, other: userId === ride.driverId ? passenger : driver };
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in.", 401);
    const requestId = new URL(request.url).searchParams.get("requestId") ?? "";
    if (!isUuid(requestId)) return error("Invalid conversation identifier.", 400);
    const data = await conversation(requestId, user.id);
    if (!data) return error("Conversation not found or access denied.", 404);
    if (data.booking.status !== "accepted") return error("Chat opens after a booking is confirmed.", 403);
    const items = await db.select({ message: messages, firstName: users.firstName }).from(messages)
      .innerJoin(users, eq(users.id, messages.senderId)).where(eq(messages.requestId, requestId)).orderBy(asc(messages.createdAt));
    await db.update(messages).set({ readAt: new Date() }).where(and(eq(messages.requestId, requestId), ne(messages.senderId, user.id), isNull(messages.readAt)));
    return NextResponse.json({
      messages: items.map(({ message, firstName }) => ({ ...message, firstName })),
      request: data.booking, ride: { id: data.ride.id, origin: data.ride.origin, destination: data.ride.destination, departureTime: data.ride.departureTime, vehicleNumber: data.ride.vehicleNumber },
      other: { id: data.other.id, firstName: data.other.firstName, lastName: data.other.lastName, avatarColor: data.other.avatarColor, phone: data.other.phone, whatsappEnabled: data.other.whatsappEnabled },
    });
  } catch (cause) {
    return apiError(cause);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const limit = rateLimit(requestKey(request, "message", user.id), 30, 60_000);
    if (!limit.allowed) return error("You are sending messages too quickly. Please wait a moment.", 429);
    const input = messageSchema.parse(await readJson(request));
    const data = await conversation(input.requestId, user.id);
    if (!data) return error("Conversation not found or access denied.", 404);
    if (data.booking.status !== "accepted") return error("Chat opens after a booking is confirmed.", 403);
    const [message] = await db.insert(messages).values({ requestId: input.requestId, senderId: user.id, body: input.body }).returning();
    await db.insert(notifications).values({ userId: data.other.id, type: "message", title: `Message from ${user.firstName}`, body: input.body.slice(0, 140), href: `/inbox?request=${input.requestId}` });
    return NextResponse.json({ message: { ...message, firstName: user.firstName } }, { status: 201 });
  } catch (cause) {
    return apiError(cause);
  }
}
