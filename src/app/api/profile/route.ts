import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser, ownUser } from "@/lib/auth";
import { apiError, error, mutationAllowed, readJson } from "@/lib/api";
import { profileSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return error("Please sign in.", 401);
  return NextResponse.json({ user: ownUser(user) });
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const input = profileSchema.parse(await readJson(request));
    const [updated] = await db.update(users).set({ ...input, updatedAt: new Date() }).where(eq(users.id, user.id)).returning();
    return NextResponse.json({ user: ownUser(updated) });
  } catch (cause) {
    return apiError(cause);
  }
}
