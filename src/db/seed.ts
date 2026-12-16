import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { messages, notifications, reviews, rideRequests, rides, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { addDays, toDateInput } from "@/lib/utils";

const people = [
  { firstName: "Ananya", lastName: "Shah", email: "demo@officebuddy.in", homeArea: "Gotri", workArea: "Alkapuri", occupation: "Product designer", bio: "Designing useful things and usually carrying too many notebooks. I prefer a calm, on-time commute.", phone: "9876500011" },
  { firstName: "Rohan", lastName: "Desai", email: "rohan@officebuddy.in", homeArea: "Manjalpur", workArea: "Makarpura", occupation: "Mechanical engineer", bio: "GIDC commuter, weekday early riser, and always up for discussing cricket.", phone: "9876500012" },
  { firstName: "Meera", lastName: "Iyer", email: "meera@officebuddy.in", homeArea: "Harni", workArea: "Fatehgunj", occupation: "University librarian", bio: "I share my office ride four days a week. Music stays low and pickups stay punctual.", phone: "9876500013" },
  { firstName: "Kunal", lastName: "Parmar", email: "kunal@officebuddy.in", homeArea: "Karelibaug", workArea: "Sayajigunj", occupation: "Chartered accountant", bio: "Station-side commuter. Flexible by fifteen minutes when traffic near Kala Ghoda is slow.", phone: "9876500014" },
  { firstName: "Nisha", lastName: "Patel", email: "nisha@officebuddy.in", homeArea: "Sevasi", workArea: "Akota", occupation: "Architect", bio: "Site visits keep my schedule varied, but my morning office rides are dependable.", phone: "9876500015" },
  { firstName: "Arjun", lastName: "Solanki", email: "arjun@officebuddy.in", homeArea: "Waghodia Road", workArea: "Raopura", occupation: "Solar project manager", bio: "Clean-energy professional trying to make the daily drive a little cleaner too.", phone: "9876500016" },
  { firstName: "Priya", lastName: "Joshi", email: "priya@officebuddy.in", homeArea: "Nizampura", workArea: "Alkapuri", occupation: "HR consultant", bio: "Usually heading towards RC Dutt Road. Happy to share conversation or comfortable silence.", phone: "9876500017" },
  { firstName: "Dev", lastName: "Trivedi", email: "dev@officebuddy.in", homeArea: "Subhanpura", workArea: "Jetalpur", occupation: "Software developer", bio: "Two-wheeler commuter with a spare ISI-marked helmet for my pillion.", phone: "9876500018" },
];

let seedPromise: Promise<void> | null = null;

async function seed() {
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, "demo@officebuddy.in")).limit(1);
  if (existing.length) return;
  const passwordHash = await hashPassword("OfficeBuddy1");
  const inserted = await db.insert(users).values(people.map((person, index) => ({
    ...person,
    passwordHash,
    whatsappEnabled: index % 2 === 0,
    avatarColor: ["#d9f99d", "#bae6fd", "#fde68a", "#fecdd3", "#ddd6fe", "#a7f3d0", "#fed7aa", "#c7d2fe"][index],
    emailVerified: true,
  }))).returning();
  const byEmail = new Map(inserted.map((user) => [user.email, user]));
  const person = (email: string) => byEmail.get(email)!;
  const today = new Date();
  const day = (offset: number) => toDateInput(addDays(today, offset));
  const nextMonday = addDays(today, ((8 - today.getDay()) % 7) || 7);

  const rideRows = await db.insert(rides).values([
    { driverId: person("demo@officebuddy.in").id, vehicleType: "car", vehicleModel: "Maruti Baleno", vehicleNumber: "GJ06AB2418", origin: "Gotri", destination: "Alkapuri", originLandmark: "Gotri Sevasi Road", destinationLandmark: "Alkapuri Circle", departureTime: "09:00", rideDate: day(1), recurrence: "one_time", seatsTotal: 3, notes: "AC car. Two large backpacks fit comfortably. No smoking." },
    { driverId: person("rohan@officebuddy.in").id, vehicleType: "car", vehicleModel: "Hyundai i20", vehicleNumber: "GJ06CD7812", origin: "Manjalpur", destination: "Makarpura", originLandmark: "Manjalpur Crossing", destinationLandmark: "GIDC Gate 2", departureTime: "08:20", rideDate: day(2), recurrence: "one_time", seatsTotal: 3, seatsBooked: 1, notes: "Direct via Makarpura Road. I leave on time." },
    { driverId: person("meera@officebuddy.in").id, vehicleType: "car", vehicleModel: "Honda Amaze", vehicleNumber: "GJ06EF1024", origin: "Harni", destination: "Fatehgunj", originLandmark: "Harni Sangam Road", destinationLandmark: "MS University gate", departureTime: "08:45", rideDate: toDateInput(nextMonday), recurrence: "weekly", weekdays: [1, 2, 3, 4], endsOn: day(120), seatsTotal: 2, notes: "Monday to Thursday university commute. Return rides are not included." },
    { driverId: person("kunal@officebuddy.in").id, vehicleType: "bike", vehicleModel: "Honda Activa", vehicleNumber: "GJ06GH6621", origin: "Karelibaug", destination: "Sayajigunj", originLandmark: "Karelibaug Water Tank", destinationLandmark: "Station west entrance", departureTime: "09:15", rideDate: day(1), recurrence: "one_time", seatsTotal: 1, notes: "Spare helmet available. Please carry a small backpack only." },
    { driverId: person("nisha@officebuddy.in").id, vehicleType: "car", vehicleModel: "Tata Tiago", vehicleNumber: "GJ06JK4902", origin: "Sevasi", destination: "Akota", originLandmark: "Sevasi Canal Road", destinationLandmark: "Akota Stadium", departureTime: "09:30", rideDate: toDateInput(nextMonday), recurrence: "weekly", weekdays: [1, 3, 5], endsOn: day(90), seatsTotal: 3, notes: "Monday, Wednesday and Friday. Pickup within five minutes of Canal Road." },
    { driverId: person("arjun@officebuddy.in").id, vehicleType: "car", vehicleModel: "Toyota Glanza", vehicleNumber: "GJ06LM8320", origin: "Waghodia Road", destination: "Raopura", originLandmark: "Waghodia Crossing", destinationLandmark: "Khanderao Market", departureTime: "08:40", rideDate: day(3), recurrence: "one_time", seatsTotal: 2, notes: "One pickup stop is fine if it is on the main road." },
    { driverId: person("priya@officebuddy.in").id, vehicleType: "car", vehicleModel: "Maruti Celerio", vehicleNumber: "GJ06NP5567", origin: "Nizampura", destination: "Alkapuri", originLandmark: "Nizampura Main Road", destinationLandmark: "RC Dutt Road", departureTime: "09:10", rideDate: day(1), recurrence: "one_time", seatsTotal: 2, notes: "Quiet car, no strong fragrances please." },
    { driverId: person("dev@officebuddy.in").id, vehicleType: "bike", vehicleModel: "TVS Jupiter", vehicleNumber: "GJ06QR3190", origin: "Subhanpura", destination: "Jetalpur", originLandmark: "Subhanpura Crossing", destinationLandmark: "Jetalpur Bridge", departureTime: "10:00", rideDate: day(2), recurrence: "one_time", seatsTotal: 1, notes: "Helmet provided. Exact pickup shared after confirmation." },
    { driverId: person("rohan@officebuddy.in").id, vehicleType: "car", vehicleModel: "Hyundai i20", vehicleNumber: "GJ06CD7812", origin: "Manjalpur", destination: "Makarpura", originLandmark: "Manjalpur Crossing", destinationLandmark: "GIDC Gate 2", departureTime: "08:20", rideDate: day(-7), recurrence: "one_time", seatsTotal: 3, seatsBooked: 1, status: "completed", notes: "Completed commute." },
  ]).returning();

  const accepted = await db.insert(rideRequests).values([
    { rideId: rideRows[1].id, passengerId: person("demo@officebuddy.in").id, instanceDate: day(2), seats: 1, pickupNote: "Near Manjalpur Crossing", message: "Hi Rohan, this is exactly on my route.", status: "accepted", respondedAt: new Date(), confirmedAt: new Date() },
    { rideId: rideRows[0].id, passengerId: person("priya@officebuddy.in").id, instanceDate: day(1), seats: 1, pickupNote: "Gotri main road", message: "Could you pick me up near the main road?", status: "pending" },
    { rideId: rideRows[8].id, passengerId: person("demo@officebuddy.in").id, instanceDate: day(-7), seats: 1, pickupNote: "Manjalpur Crossing", message: "Thanks for last week's ride.", status: "accepted", respondedAt: addDays(today, -8), confirmedAt: addDays(today, -8) },
  ]).returning();

  await db.insert(messages).values([
    { requestId: accepted[0].id, senderId: person("demo@officebuddy.in").id, body: "Thanks for accepting! I will be at the crossing by 8:15.", readAt: new Date() },
    { requestId: accepted[0].id, senderId: person("rohan@officebuddy.in").id, body: "Perfect. Silver i20, I will message when I leave home." },
  ]);
  await db.insert(reviews).values({
    rideId: rideRows[8].id, reviewerId: person("demo@officebuddy.in").id, revieweeId: person("rohan@officebuddy.in").id, rating: 5,
    comment: "Rohan was punctual, drove carefully and made the pickup point very clear. A genuinely easy first Office Buddy ride.",
  });
  await db.insert(notifications).values([
    { userId: person("demo@officebuddy.in").id, type: "request", title: "New seat request", body: "Priya J. requested a seat on your Gotri to Alkapuri ride.", href: "/dashboard?tab=requests" },
    { userId: person("demo@officebuddy.in").id, type: "booking", title: "Your seat is confirmed", body: "Rohan accepted your request for Manjalpur to Makarpura.", href: `/inbox?request=${accepted[0].id}` },
  ]);
}

export async function ensureSeedData() {
  if (process.env.SEED_DEMO_DATA === "false") return;
  if (!seedPromise) seedPromise = seed().catch((error) => { seedPromise = null; throw error; });
  return seedPromise;
}
