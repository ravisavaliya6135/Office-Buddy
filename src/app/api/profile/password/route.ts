import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { createSession, getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { apiError, error, mutationAllowed, readJson } from "@/lib/api";
import { rateLimit, requestKey } from "@/lib/rate-limit";

const schema = z.object({ currentPassword: z.string().min(1).max(72), newPassword: z.string().min(8).max(72).regex(/[A-Za-z]/).regex(/\d/) });

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const limit = rateLimit(requestKey(request, "password", user.id), 5, 15 * 60_000);
    if (!limit.allowed) return error("Too many password attempts. Please try later.", 429);
    const input = schema.parse(await readJson(request));
    if (!(await verifyPassword(input.currentPassword, user.passwordHash))) return error("Your current password is incorrect.", 401);
    if (input.currentPassword === input.newPassword) return error("Choose a different new password.");
    const passwordHash = await hashPassword(input.newPassword);
    await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, user.id));
    await db.delete(sessions).where(eq(sessions.userId, user.id));
    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (cause) { return apiError(cause); }
}
