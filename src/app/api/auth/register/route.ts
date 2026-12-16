import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword, ownUser } from "@/lib/auth";
import { apiError, error, mutationAllowed, readJson } from "@/lib/api";
import { rateLimit, requestKey } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const limit = rateLimit(requestKey(request, "register"), 5, 15 * 60_000);
    if (!limit.allowed) return error("Too many attempts. Please try again later.", 429);
    const input = registerSchema.parse(await readJson(request));
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
    if (existing.length) return error("An account already uses this email. Try signing in.", 409);
    const passwordHash = await hashPassword(input.password);
    let user;
    try {
      [user] = await db.insert(users).values({
        firstName: input.firstName, lastName: input.lastName, email: input.email, phone: input.phone,
        passwordHash, homeArea: input.homeArea, workArea: input.workArea,
        avatarColor: ["#d9f99d", "#bae6fd", "#fde68a", "#ddd6fe"][Math.floor(Math.random() * 4)],
      }).returning();
    } catch (cause) {
      if (typeof cause === "object" && cause && "code" in cause && cause.code === "23505") {
        return error("An account already uses this email. Try signing in.", 409);
      }
      throw cause;
    }
    await createSession(user.id);
    return NextResponse.json({ user: ownUser(user) }, { status: 201 });
  } catch (cause) {
    return apiError(cause);
  }
}
