import assert from "node:assert/strict";

const base = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";
const stamp = Date.now();
const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

function client() {
  let cookie = "";
  return async function call(path, options = {}) {
    const response = await fetch(`${base}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}), ...options.headers },
    });
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) cookie = setCookie.split(";")[0];
    const data = await response.json();
    return { status: response.status, data };
  };
}

const provider = client();
const passenger = client();
const anonymous = client();
const register = (role) => ({
  firstName: role === "provider" ? "Test" : "Smoke", lastName: "Buddy",
  email: `${role}-${stamp}@example.com`, phone: role === "provider" ? "9876500991" : "9876500992",
  password: "Testing123", homeArea: "Gotri", workArea: "Alkapuri",
});

let result = await provider("/api/auth/register", { method: "POST", body: JSON.stringify(register("provider")) });
assert.equal(result.status, 201, JSON.stringify(result.data));
result = await passenger("/api/auth/register", { method: "POST", body: JSON.stringify(register("passenger")) });
assert.equal(result.status, 201, JSON.stringify(result.data));

result = await provider("/api/rides", { method: "POST", body: JSON.stringify({
  vehicleType: "car", vehicleModel: "Smoke Test Car", vehicleNumber: "GJ06TS9001", origin: "Gotri", destination: "Alkapuri",
  originLandmark: "Gotri Circle", destinationLandmark: "Alkapuri Circle", departureTime: "09:00", recurrence: "one_time",
  rideDate: tomorrow, weekdays: [], endsOn: null, seatsTotal: 2, notes: "Integration test ride",
}) });
assert.equal(result.status, 201, JSON.stringify(result.data));
const rideId = result.data.ride.id;

result = await passenger(`/api/rides?origin=Gotri&destination=Alkapuri&date=${tomorrow}&time=09:00&vehicle=all&flexibility=90`);
assert.equal(result.status, 200, JSON.stringify(result.data));
assert.ok(result.data.rides.some((ride) => ride.id === rideId), "Created ride should be matched");
assert.ok(!JSON.stringify(result.data).includes("passwordHash"), "Search must not leak password hashes");

result = await passenger("/api/requests", { method: "POST", body: JSON.stringify({ rideId, instanceDate: tomorrow, seats: 1, pickupNote: "Gotri Circle", message: "Smoke test request" }) });
assert.equal(result.status, 201, JSON.stringify(result.data));
const requestId = result.data.request.id;

result = await passenger(`/api/requests/${requestId}`, { method: "PATCH", body: JSON.stringify({ action: "accept" }) });
assert.equal(result.status, 403, "Passenger must not accept their own request");
assert.equal(typeof result.data.error, "string", "Error responses must include an error message string");
assert.ok(result.data.error.length > 0, "Error message must be non-empty");

result = await passenger("/api/requests", { method: "POST", body: JSON.stringify({ rideId, instanceDate: tomorrow, seats: 1, pickupNote: "Gotri Circle", message: "Duplicate test" }) });
assert.equal(result.status, 409, "Duplicate active request must be rejected");
assert.equal(typeof result.data.error, "string");

result = await provider(`/api/requests/${requestId}`, { method: "PATCH", body: JSON.stringify({ action: "accept" }) });
assert.equal(result.status, 200, JSON.stringify(result.data));
assert.equal(result.data.request.status, "accepted");
assert.ok(result.data.request.confirmedAt, "Acceptance must automatically confirm booking");

result = await passenger("/api/dashboard");
assert.equal(result.status, 200);
const booking = result.data.bookings.find((item) => item.id === requestId);
assert.equal(booking.status, "accepted");
assert.equal(booking.contact.phone, "9876500991");
assert.equal(booking.contact.vehicleNumber, "GJ06TS9001");

result = await passenger("/api/messages", { method: "POST", body: JSON.stringify({ requestId, body: "Confirmed through the smoke test." }) });
assert.equal(result.status, 201, JSON.stringify(result.data));
result = await provider(`/api/messages?requestId=${requestId}`);
assert.equal(result.status, 200, JSON.stringify(result.data));
assert.ok(result.data.messages.some((message) => message.body === "Confirmed through the smoke test."));

result = await passenger("/api/reviews", { method: "POST", body: JSON.stringify({ rideId, revieweeId: booking.ride.driver.id, rating: 5, comment: "This review must be rejected before departure." }) });
assert.equal(result.status, 409, "Reviews must wait until after departure");

result = await anonymous(`/api/rides/${rideId}?date=${tomorrow}`);
assert.equal(result.status, 200);
assert.equal(result.data.contact, null, "Anonymous ride view must not expose private contact");
assert.ok(!JSON.stringify(result.data).includes("9876500991"));

result = await passenger("/api/reports", { method: "POST", body: JSON.stringify({ rideId, reportedUserId: booking.ride.driver.id, reason: "other", details: "Automated integration test of confidential reporting workflow." }) });
assert.equal(result.status, 201, JSON.stringify(result.data));

result = await passenger("/api/profile", { method: "PATCH", body: JSON.stringify({ firstName: "Smoke", lastName: "Buddy", phone: "9876500992", homeArea: "Gotri", workArea: "Alkapuri", occupation: "QA tester", bio: "Updated through integration testing.", whatsappEnabled: true }) });
assert.equal(result.status, 200, JSON.stringify(result.data));
assert.equal(result.data.user.occupation, "QA tester");

// Weekly capacity belongs to each actual departure, not the recurring listing globally.
const monday = new Date(); monday.setDate(monday.getDate() + ((8 - monday.getDay()) % 7 || 7));
const mondayDate = monday.toISOString().slice(0, 10);
const tuesdayDate = new Date(monday.getTime() + 86400000).toISOString().slice(0, 10);
result = await provider("/api/rides", { method: "POST", body: JSON.stringify({
  vehicleType: "car", vehicleModel: "Weekly Test Car", vehicleNumber: "GJ06TS9002", origin: "Gotri", destination: "Alkapuri",
  originLandmark: "Gotri Circle", destinationLandmark: "Alkapuri Circle", departureTime: "09:00", recurrence: "weekly",
  rideDate: mondayDate, weekdays: [1, 2], endsOn: null, seatsTotal: 1, notes: "Recurring capacity test",
}) });
assert.equal(result.status, 201, JSON.stringify(result.data));
const weeklyId = result.data.ride.id;
for (const date of [mondayDate, tuesdayDate]) {
  result = await passenger("/api/requests", { method: "POST", body: JSON.stringify({ rideId: weeklyId, instanceDate: date, seats: 1, pickupNote: "Gotri Circle", message: `Request for ${date}` }) });
  assert.equal(result.status, 201, JSON.stringify(result.data));
  const weeklyRequestId = result.data.request.id;
  result = await provider(`/api/requests/${weeklyRequestId}`, { method: "PATCH", body: JSON.stringify({ action: "accept" }) });
  assert.equal(result.status, 200, JSON.stringify(result.data));
  result = await passenger(`/api/rides?origin=Gotri&destination=Alkapuri&date=${date}&time=09:00&vehicle=all&flexibility=90`);
  assert.ok(!result.data.rides.some((ride) => ride.id === weeklyId), `${date} should be full after its own acceptance`);
}
result = await passenger(`/api/rides?origin=Gotri&destination=Alkapuri&date=${tuesdayDate}&time=09:00&vehicle=all&flexibility=90`);
assert.ok(!result.data.rides.some((ride) => ride.id === weeklyId), "Tuesday acceptance should remain independent and full");

// Cancelling a confirmed one-time seat restores inventory and closes private chat.
result = await passenger(`/api/requests/${requestId}`, { method: "PATCH", body: JSON.stringify({ action: "cancel" }) });
assert.equal(result.status, 200, JSON.stringify(result.data));
result = await anonymous(`/api/rides/${rideId}?date=${tomorrow}`);
assert.equal(result.data.ride.seatsAvailable, 2, "Cancellation should restore one-time seat inventory");
result = await passenger(`/api/messages?requestId=${requestId}`);
assert.equal(result.status, 403, "Cancelled bookings should not retain contact access");

// A fresh request can be declined without consuming inventory, and creates a notification.
result = await passenger("/api/requests", { method: "POST", body: JSON.stringify({ rideId, instanceDate: tomorrow, seats: 1, pickupNote: "Gotri Circle", message: "Please consider this revised request" }) });
assert.equal(result.status, 201, JSON.stringify(result.data));
const rejectedId = result.data.request.id;
result = await provider(`/api/requests/${rejectedId}`, { method: "PATCH", body: JSON.stringify({ action: "reject" }) });
assert.equal(result.status, 200, JSON.stringify(result.data));
assert.equal(result.data.request.status, "rejected");
result = await passenger("/api/notifications");
assert.ok(result.data.notifications.some((note) => note.title === "Request not accepted"), "Rejection should notify passenger");

for (const badPath of ["/api/members/not-a-uuid", "/api/rides/not-a-uuid", "/api/reviews?userId=not-a-uuid"]) {
  result = await anonymous(badPath);
  assert.equal(result.status, 400, `${badPath} should return 400 for malformed UUID`);
  assert.equal(typeof result.data.error, "string");
}
result = await passenger("/api/messages?requestId=not-a-uuid");
assert.equal(result.status, 400, "/api/messages should return 400 for malformed UUID");
assert.equal(typeof result.data.error, "string");

for (const pwaAsset of ["/manifest.webmanifest", "/sw.js", "/offline", "/icon-192x192.png", "/icon-512x512.png", "/apple-touch-icon.png"]) {
  const res = await fetch(`${base}${pwaAsset}`);
  assert.equal(res.status, 200, `PWA asset ${pwaAsset} must return 200`);
}

console.log("PASS: registration, rides, matching, recurring per-date capacity, accept/reject authorization, confirmation, cancellation, privacy, chat, reviews, reports, profiles, UUID guards and PWA assets");
