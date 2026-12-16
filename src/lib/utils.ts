export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function initials(firstName: string, lastName = "") {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function displayName(firstName: string, lastName = "") {
  return `${firstName} ${lastName ? `${lastName.charAt(0)}.` : ""}`.trim();
}

export function formatTime(value: string) {
  const [hourText, minute] = value.split(":");
  const hour = Number(hourText);
  if (Number.isNaN(hour)) return value;
  return `${hour % 12 || 12}:${minute} ${hour >= 12 ? "PM" : "AM"}`;
}

export function formatDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
  const date = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T12:00:00`)
    : new Date(value);
  return new Intl.DateTimeFormat("en-IN", options ?? { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function toDateInput(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function minutesBetween(a: string, b: string) {
  const [ah, am] = a.split(":").map(Number);
  const [bh, bm] = b.split(":").map(Number);
  return Math.abs(ah * 60 + am - (bh * 60 + bm));
}

export function relativeTime(value: string | Date) {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (Math.abs(seconds) < 60) return formatter.format(seconds, "second");
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour");
  return formatter.format(Math.round(hours / 24), "day");
}

export function rideDateForSearch(ride: { recurrence: string; rideDate: string | null; weekdays: number[] }, searchDate: string) {
  if (ride.recurrence === "one_time") return ride.rideDate === searchDate ? searchDate : null;
  const day = new Date(`${searchDate}T12:00:00Z`).getUTCDay();
  return ride.weekdays.includes(day) ? searchDate : null;
}

export function nextWeeklyInstanceDate(ride: { recurrence: string; rideDate: string | null; weekdays: number[]; endsOn: string | null }) {
  if (ride.recurrence !== "weekly") return ride.rideDate ?? "";
  const today = toDateInput(new Date());
  const startDate = ride.rideDate && ride.rideDate > today ? ride.rideDate : today;
  const start = new Date(`${startDate}T12:00:00Z`);
  for (let offset = 0; offset < 14; offset += 1) {
    const candidate = addDays(start, offset);
    const value = toDateInput(candidate);
    if (ride.weekdays.includes(candidate.getUTCDay()) && (!ride.endsOn || value <= ride.endsOn)) {
      return value;
    }
  }
  return ride.rideDate ?? "";
}

export function hasRideDeparted(ride: { recurrence: string; rideDate: string | null; departureTime: string }, instanceDate?: string) {
  const date = instanceDate ?? ride.rideDate;
  if (!date) return false;
  return new Date(`${date}T${ride.departureTime}:00+05:30`).getTime() < Date.now();
}

export function safeNextPath(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}
