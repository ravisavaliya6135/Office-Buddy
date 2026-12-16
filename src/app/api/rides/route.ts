import { NextResponse } from "next/server";
import { db } from "@/db";
import { rides } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, error, mutationAllowed, readJson } from "@/lib/api";
import { rateLimit, requestKey } from "@/lib/rate-limit";
import { rideSchema, searchSchema } from "@/lib/validation";
import { searchRides } from "@/lib/rides";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const user = await getCurrentUser();
    const input = searchSchema.parse({
      origin: url.searchParams.get("origin"), destination: url.searchParams.get("destination"),
      originLandmark: url.searchParams.get("originLandmark") ?? "",
      destinationLandmark: url.searchParams.get("destinationLandmark") ?? "",
      date: url.searchParams.get("date"), time: url.searchParams.get("time") ?? "09:00",
      vehicle: url.searchParams.get("vehicle") ?? "all", flexibility: url.searchParams.get("flexibility") ?? "90",
    });
    const results = await searchRides(input, user?.id);
    return NextResponse.json({ rides: results, city: "Vadodara", count: results.length });
  } catch (cause) {
    return apiError(cause);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in to offer a ride.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const limit = rateLimit(requestKey(request, "create-ride", user.id), 15, 60 * 60_000);
    if (!limit.allowed) return error("You have created several listings recently. Please wait before posting another.", 429);
    const input = rideSchema.parse(await readJson(request));
    const [ride] = await db.insert(rides).values({
      ...input, driverId: user.id, city: "Vadodara", rideDate: input.rideDate ?? null,
      weekdays: input.recurrence === "weekly" ? input.weekdays : [], endsOn: input.endsOn ?? null,
    }).returning();
    return NextResponse.json({ ride: { id: ride.id } }, { status: 201 });
  } catch (cause) {
    return apiError(cause);
  }
}
