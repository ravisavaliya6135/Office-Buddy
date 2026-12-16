import { z } from "zod";
import { toDateInput } from "@/lib/utils";
import { isVadodaraLocality } from "@/lib/vadodara";

export const phoneSchema = z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");
const localitySchema = z.string().trim().refine(isVadodaraLocality, "Choose a listed Vadodara locality");
const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid departure time");
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date");

export const registerSchema = z.object({
  firstName: z.string().trim().min(2).max(40),
  lastName: z.string().trim().min(1).max(40),
  email: z.string().trim().toLowerCase().email().max(160),
  phone: phoneSchema,
  password: z.string().min(8).max(72).regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number"),
  homeArea: localitySchema,
  workArea: localitySchema,
}).refine((data) => data.homeArea !== data.workArea, { message: "Home and work areas should be different", path: ["workArea"] });

export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(72) });

export const profileSchema = z.object({
  firstName: z.string().trim().min(2).max(40),
  lastName: z.string().trim().min(1).max(40),
  phone: phoneSchema,
  homeArea: localitySchema,
  workArea: localitySchema,
  occupation: z.string().trim().max(80),
  bio: z.string().trim().max(400),
  whatsappEnabled: z.boolean(),
});

export const rideSchema = z.object({
  vehicleType: z.enum(["car", "bike"]),
  vehicleModel: z.string().trim().min(2).max(60),
  vehicleNumber: z.string().trim().toUpperCase().regex(/^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}$/, "Use a valid format, e.g. GJ06AB1234"),
  origin: localitySchema,
  destination: localitySchema,
  originLandmark: z.string().trim().max(100),
  destinationLandmark: z.string().trim().max(100),
  departureTime: timeSchema,
  recurrence: z.enum(["one_time", "weekly"]),
  rideDate: dateSchema.nullable().optional(),
  weekdays: z.array(z.number().int().min(0).max(6)).max(7),
  endsOn: dateSchema.nullable().optional(),
  seatsTotal: z.number().int().min(1).max(6),
  notes: z.string().trim().max(500),
}).superRefine((data, ctx) => {
  if (data.origin === data.destination) ctx.addIssue({ code: "custom", path: ["destination"], message: "Pickup and destination must differ" });
  if (data.vehicleType === "bike" && data.seatsTotal > 1) ctx.addIssue({ code: "custom", path: ["seatsTotal"], message: "A bike can offer one pillion seat" });
  if (data.recurrence === "one_time") {
    if (!data.rideDate) ctx.addIssue({ code: "custom", path: ["rideDate"], message: "Choose a ride date" });
    else if (new Date(`${data.rideDate}T${data.departureTime}:00+05:30`) < new Date()) ctx.addIssue({ code: "custom", path: ["rideDate"], message: "Departure date and time cannot be in the past" });
  } else {
    if (!data.rideDate) ctx.addIssue({ code: "custom", path: ["rideDate"], message: "Choose when the weekly schedule starts" });
    else if (data.rideDate < toDateInput(new Date())) ctx.addIssue({ code: "custom", path: ["rideDate"], message: "Start date cannot be in the past" });
    if (!data.weekdays.length) ctx.addIssue({ code: "custom", path: ["weekdays"], message: "Select at least one weekday" });
    if (data.endsOn && data.rideDate && data.endsOn < data.rideDate) ctx.addIssue({ code: "custom", path: ["endsOn"], message: "End date must be after the start date" });
  }
});

export const searchSchema = z.object({
  origin: localitySchema,
  destination: localitySchema,
  originLandmark: z.string().trim().max(100).optional().default(""),
  destinationLandmark: z.string().trim().max(100).optional().default(""),
  date: dateSchema,
  time: timeSchema.optional().default("09:00"),
  vehicle: z.enum(["all", "car", "bike"]).optional().default("all"),
  flexibility: z.coerce.number().int().min(15).max(180).optional().default(90),
});

export const requestSchema = z.object({
  rideId: z.string().uuid(),
  seats: z.number().int().min(1).max(4).default(1),
  pickupNote: z.string().trim().max(180),
  message: z.string().trim().max(400),
  instanceDate: dateSchema,
});

export const messageSchema = z.object({ requestId: z.string().uuid(), body: z.string().trim().min(1).max(1000) });
export const reviewSchema = z.object({
  rideId: z.string().uuid(), revieweeId: z.string().uuid(), rating: z.number().int().min(1).max(5), comment: z.string().trim().min(10).max(600),
});
export const reportSchema = z.object({
  reportedUserId: z.string().uuid().optional(), rideId: z.string().uuid().optional(),
  reason: z.enum(["unsafe_behaviour", "no_show", "asked_for_payment", "harassment", "false_listing", "other"]),
  details: z.string().trim().min(20).max(1000),
});
