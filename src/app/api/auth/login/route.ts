import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, ownUser, verifyPassword } from "@/lib/auth";
import { apiError, error, mutationAllowed, readJson } from "@/lib/api";
import { rateLimit, requestKey } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const limit = rateLimit(requestKey(request, "login"), 10, 15 * 60_000);
    if (!limit.allowed) return error("Too many sign-in attempts. Please wait before retrying.", 429);
    const input = loginSchema.parse(await readJson(request));
    const [user] = await db.select().from(users).where(eq(users.email, input.email)).limit(1);
    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      return error("Email or password is incorrect.", 401);
    }
    await createSession(user.id);
    return NextResponse.json({ user: ownUser(user) });
  } catch (cause) {
    return apiError(cause);
  }
}
