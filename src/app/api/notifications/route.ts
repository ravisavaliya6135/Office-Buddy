import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, error, mutationAllowed, readJson } from "@/lib/api";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return error("Please sign in.", 401);
  const items = await db.select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(60);
  return NextResponse.json({ notifications: items, unread: items.filter((item) => !item.readAt).length });
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const body = await readJson(request) as { id?: string };
    await db.update(notifications).set({ readAt: new Date() }).where(body.id ? and(eq(notifications.id, body.id), eq(notifications.userId, user.id)) : eq(notifications.userId, user.id));
    return NextResponse.json({ ok: true });
  } catch (cause) {
    return apiError(cause);
  }
}
