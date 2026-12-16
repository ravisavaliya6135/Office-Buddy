import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { rideRequests, rides, users } from "@/db/schema";
import { ensureSeedData } from "@/db/seed";
import { HomeExperience, type HomeRide } from "@/components/home-experience";
import { SiteFooter } from "@/components/site-footer";
import { nextWeeklyInstanceDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function landingData() {
  try {
    await ensureSeedData();
    const [rideRows, memberCount, rideCount, bookingCount] = await Promise.all([
      db.select({ ride: rides, driver: users }).from(rides).innerJoin(users, eq(users.id, rides.driverId)).where(eq(rides.status, "active")).orderBy(desc(rides.createdAt)).limit(3),
      db.select({ count: sql<number>`count(*)::int` }).from(users),
      db.select({ count: sql<number>`count(*)::int` }).from(rides),
      db.select({ count: sql<number>`count(*)::int` }).from(rideRequests).where(eq(rideRequests.status, "accepted")),
    ]);

    const weeklyIds = rideRows.filter(({ ride }) => ride.recurrence === "weekly").map(({ ride }) => ride.id);
    const weeklyDates = new Map(rideRows.filter(({ ride }) => ride.recurrence === "weekly").map(({ ride }) => [ride.id, nextWeeklyInstanceDate(ride)]));
    const weeklyBooked = new Map<string, number>();
    if (weeklyIds.length) {
      const bookedRows = await db
        .select({
          rideId: rideRequests.rideId,
          instanceDate: rideRequests.instanceDate,
          seats: sql<number>`coalesce(sum(${rideRequests.seats}), 0)::int`,
        })
        .from(rideRequests)
        .where(and(inArray(rideRequests.rideId, weeklyIds), eq(rideRequests.status, "accepted")))
        .groupBy(rideRequests.rideId, rideRequests.instanceDate);
      for (const row of bookedRows) {
        if (weeklyDates.get(row.rideId) === row.instanceDate) weeklyBooked.set(row.rideId, Number(row.seats));
      }
    }

    return {
      rides: rideRows.map(({ ride, driver }): HomeRide => {
        const isWeekly = ride.recurrence === "weekly";
        const displayDate = isWeekly ? (weeklyDates.get(ride.id) ?? ride.rideDate) : ride.rideDate;
        const booked = isWeekly ? (weeklyBooked.get(ride.id) ?? 0) : ride.seatsBooked;
        return {
          id: ride.id,
          origin: ride.origin,
          destination: ride.destination,
          originLandmark: ride.originLandmark,
          departureTime: ride.departureTime,
          rideDate: displayDate,
          recurrence: ride.recurrence,
          seatsAvailable: Math.max(0, ride.seatsTotal - booked),
          vehicleType: ride.vehicleType,
          vehicleModel: ride.vehicleModel,
          driverName: driver.firstName,
          driverColor: driver.avatarColor,
        };
      }),
      stats: { members: memberCount[0]?.count ?? 0, rides: rideCount[0]?.count ?? 0, bookings: bookingCount[0]?.count ?? 0 },
    };
  } catch {
    return { rides: [], stats: { members: 0, rides: 0, bookings: 0 } };
  }
}
export default async function HomePage() { const data = await landingData(); return <><HomeExperience rides={data.rides} stats={data.stats} /><SiteFooter /></>; }
