import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone").notNull(),
  whatsappEnabled: boolean("whatsapp_enabled").notNull().default(false),
  bio: text("bio").notNull().default(""),
  occupation: text("occupation").notNull().default(""),
  homeArea: text("home_area").notNull(),
  workArea: text("work_area").notNull(),
  avatarColor: text("avatar_color").notNull().default("#d9f99d"),
  emailVerified: boolean("email_verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);

export const rides = pgTable(
  "rides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    driverId: uuid("driver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    vehicleType: text("vehicle_type").notNull(),
    vehicleModel: text("vehicle_model").notNull(),
    vehicleNumber: text("vehicle_number").notNull(),
    origin: text("origin").notNull(),
    destination: text("destination").notNull(),
    originLandmark: text("origin_landmark").notNull().default(""),
    destinationLandmark: text("destination_landmark").notNull().default(""),
    departureTime: text("departure_time").notNull(),
    rideDate: text("ride_date"),
    recurrence: text("recurrence").notNull().default("one_time"),
    weekdays: jsonb("weekdays").$type<number[]>().notNull().default([]),
    endsOn: text("ends_on"),
    seatsTotal: integer("seats_total").notNull(),
    seatsBooked: integer("seats_booked").notNull().default(0),
    notes: text("notes").notNull().default(""),
    city: text("city").notNull().default("Vadodara"),
    status: text("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("rides_route_idx").on(table.origin, table.destination),
    index("rides_driver_idx").on(table.driverId),
    index("rides_status_idx").on(table.status),
  ],
);

export const rideRequests = pgTable(
  "ride_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    rideId: uuid("ride_id").notNull().references(() => rides.id, { onDelete: "cascade" }),
    passengerId: uuid("passenger_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    instanceDate: text("instance_date").notNull(),
    seats: integer("seats").notNull().default(1),
    pickupNote: text("pickup_note").notNull().default(""),
    message: text("message").notNull().default(""),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("requests_ride_idx").on(table.rideId),
    index("requests_passenger_idx").on(table.passengerId),
    uniqueIndex("requests_active_once_idx")
      .on(table.rideId, table.passengerId, table.instanceDate)
      .where(sql`${table.status} in ('pending', 'accepted')`),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requestId: uuid("request_id").notNull().references(() => rideRequests.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("messages_request_idx").on(table.requestId, table.createdAt)],
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    rideId: uuid("ride_id").notNull().references(() => rides.id, { onDelete: "cascade" }),
    reviewerId: uuid("reviewer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    revieweeId: uuid("reviewee_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("reviews_once_idx").on(table.rideId, table.reviewerId, table.revieweeId),
    index("reviews_reviewee_idx").on(table.revieweeId),
  ],
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    href: text("href").notNull().default("/dashboard"),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("notifications_user_idx").on(table.userId, table.createdAt)],
);

export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  reporterId: uuid("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reportedUserId: uuid("reported_user_id").references(() => users.id, { onDelete: "set null" }),
  rideId: uuid("ride_id").references(() => rides.id, { onDelete: "set null" }),
  reason: text("reason").notNull(),
  details: text("details").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  rides: many(rides),
  requests: many(rideRequests),
  notifications: many(notifications),
}));

export const ridesRelations = relations(rides, ({ one, many }) => ({
  driver: one(users, { fields: [rides.driverId], references: [users.id] }),
  requests: many(rideRequests),
}));

export const requestsRelations = relations(rideRequests, ({ one, many }) => ({
  ride: one(rides, { fields: [rideRequests.rideId], references: [rides.id] }),
  passenger: one(users, { fields: [rideRequests.passengerId], references: [users.id] }),
  messages: many(messages),
}));

export type User = typeof users.$inferSelect;
export type Ride = typeof rides.$inferSelect;
export type RideRequest = typeof rideRequests.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
