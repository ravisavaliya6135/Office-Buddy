import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { reviews, rideRequests, rides, users, type Ride, type User } from "@/db/schema";
import { directionCompatibility, distanceKm, landmarkMatches } from "@/lib/vadodara";
import { displayName, minutesBetween, rideDateForSearch } from "@/lib/utils";
import type { z } from "zod";
import type { searchSchema } from "@/lib/validation";

export type SearchInput = z.infer<typeof searchSchema>;

export type MatchedRide = {
  id: string;
  origin: string;
  destination: string;
  originLandmark: string;
  destinationLandmark: string;
  departureTime: string;
  rideDate: string | null;
  instanceDate: string;
  recurrence: string;
  weekdays: number[];
  seatsTotal: number;
  seatsAvailable: number;
  vehicleType: string;
  vehicleModel: string;
  notes: string;
  driver: { id: string; name: string; firstName: string; lastNameInitial: string; avatarColor: string; occupation: string };
  rating: number;
  ratingCount: number;
  matchScore: number;
  pickupDistance: number;
  destinationDistance: number;
  timeDifference: number;
  originLandmarkMatch: boolean;
  destinationLandmarkMatch: boolean;
  isOwn: boolean;
};

async function ratingMap(driverIds: string[]) {
  if (!driverIds.length) return new Map<string, { average: number; count: number }>();
  const rows = await db.select({
    userId: reviews.revieweeId,
    average: sql<number>`coalesce(avg(${reviews.rating}), 0)::float`,
    count: sql<number>`count(*)::int`,
  }).from(reviews).where(inArray(reviews.revieweeId, driverIds)).groupBy(reviews.revieweeId);
  return new Map(rows.map((row) => [row.userId, { average: Number(row.average), count: row.count }]));
}

export function publicRide(ride: Ride, driver: User, rating = { average: 0, count: 0 }, instanceDate = ride.rideDate ?? "", bookedOverride?: number) {
  return {
    id: ride.id,
    origin: ride.origin,
    destination: ride.destination,
    originLandmark: ride.originLandmark,
    destinationLandmark: ride.destinationLandmark,
    departureTime: ride.departureTime,
    rideDate: ride.rideDate,
    instanceDate,
    recurrence: ride.recurrence,
    weekdays: ride.weekdays,
    endsOn: ride.endsOn,
    seatsTotal: ride.seatsTotal,
    seatsAvailable: Math.max(0, ride.seatsTotal - (bookedOverride ?? ride.seatsBooked)),
    vehicleType: ride.vehicleType,
    vehicleModel: ride.vehicleModel,
    notes: ride.notes,
    status: ride.status,
    createdAt: ride.createdAt,
    driver: {
      id: driver.id,
      name: displayName(driver.firstName, driver.lastName),
      firstName: driver.firstName,
      lastNameInitial: driver.lastName.charAt(0),
      avatarColor: driver.avatarColor,
      occupation: driver.occupation,
    },
    rating: Math.round(rating.average * 10) / 10,
    ratingCount: rating.count,
  };
}

export async function searchRides(input: SearchInput, viewerId?: string): Promise<MatchedRide[]> {
  const rows = await db.select({ ride: rides, driver: users }).from(rides)
    .innerJoin(users, eq(users.id, rides.driverId))
    .where(and(
      eq(rides.status, "active"),
      eq(rides.city, "Vadodara"),
      ...(input.vehicle !== "all" ? [eq(rides.vehicleType, input.vehicle)] : []),
    ));
  if (!rows.length) return [];

  const driverIds = [...new Set(rows.map((row) => row.driver.id))];
  const weeklyRideIds = rows.filter((row) => row.ride.recurrence === "weekly").map((row) => row.ride.id);
  const [ratings, weeklyBookings] = await Promise.all([
    ratingMap(driverIds),
    weeklyRideIds.length
      ? db.select({ rideId: rideRequests.rideId, seats: sql<number>`coalesce(sum(${rideRequests.seats}), 0)::int` })
          .from(rideRequests)
          .where(and(inArray(rideRequests.rideId, weeklyRideIds), eq(rideRequests.instanceDate, input.date), eq(rideRequests.status, "accepted")))
          .groupBy(rideRequests.rideId)
      : Promise.resolve([]),
  ]);
  const weeklySeats = new Map(weeklyBookings.map((row) => [row.rideId, Number(row.seats)]));
  const matches: MatchedRide[] = [];

  for (const { ride, driver } of rows) {
    const instanceDate = rideDateForSearch(ride, input.date);
    if (!instanceDate) continue;
    if (ride.recurrence === "weekly") {
      if (ride.rideDate && ride.rideDate > input.date) continue;
      if (ride.endsOn && ride.endsOn < input.date) continue;
    }
    const pickupDistance = distanceKm(input.origin, ride.origin);
    const destinationDistance = distanceKm(input.destination, ride.destination);
    if (pickupDistance > 8 || destinationDistance > 10) continue;
    const direction = directionCompatibility(input.origin, input.destination, ride.origin, ride.destination);
    if (direction < 0.1 && (pickupDistance > 0.1 || destinationDistance > 0.1)) continue;
    const timeDifference = minutesBetween(input.time, ride.departureTime);
    if (timeDifference > input.flexibility) continue;

    const routeScore = Math.max(0, 35 - pickupDistance * 3.2) + Math.max(0, 40 - destinationDistance * 3.2);
    const timeScore = Math.max(0, 20 - (timeDifference / input.flexibility) * 20);
    const directionScore = Math.max(0, direction) * 5;
    const rating = ratings.get(driver.id) ?? { average: 0, count: 0 };
    const booked = ride.recurrence === "weekly" ? (weeklySeats.get(ride.id) ?? 0) : ride.seatsBooked;
    if (booked >= ride.seatsTotal) continue;
    const base = publicRide(ride, driver, rating, instanceDate, booked);
    const originLandmarkMatch = Boolean(input.originLandmark && landmarkMatches(input.originLandmark, ride.originLandmark));
    const destinationLandmarkMatch = Boolean(input.destinationLandmark && landmarkMatches(input.destinationLandmark, ride.destinationLandmark));
    const landmarkBonus = (originLandmarkMatch ? 6 : 0) + (destinationLandmarkMatch ? 6 : 0);
    matches.push({
      ...base,
      matchScore: Math.min(99, Math.round(routeScore + timeScore + directionScore + landmarkBonus)),
      pickupDistance: Math.round(pickupDistance * 10) / 10,
      destinationDistance: Math.round(destinationDistance * 10) / 10,
      timeDifference,
      originLandmarkMatch,
      destinationLandmarkMatch,
      isOwn: viewerId === driver.id,
    });
  }
  return matches.sort((a, b) => {
    const aHits = Number(a.originLandmarkMatch) + Number(a.destinationLandmarkMatch);
    const bHits = Number(b.originLandmarkMatch) + Number(b.destinationLandmarkMatch);
    return bHits - aHits || b.matchScore - a.matchScore || a.timeDifference - b.timeDifference;
  });
}

export async function getRideWithDriver(id: string) {
  const rows = await db.select({ ride: rides, driver: users }).from(rides)
    .innerJoin(users, eq(users.id, rides.driverId)).where(eq(rides.id, id)).limit(1);
  if (!rows[0]) return null;
  const ratings = await ratingMap([rows[0].driver.id]);
  return { ...rows[0], rating: ratings.get(rows[0].driver.id) ?? { average: 0, count: 0 } };
}
