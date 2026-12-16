import { NextResponse } from "next/server";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, error, mutationAllowed, readJson } from "@/lib/api";
import { reportSchema } from "@/lib/validation";
import { rateLimit, requestKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return error("Please sign in to submit a report.", 401);
    if (!mutationAllowed(request)) return error("Invalid request origin", 403);
    const limit = rateLimit(requestKey(request, "report", user.id), 5, 60 * 60_000);
    if (!limit.allowed) return error("Report limit reached. Please contact safety support for urgent help.", 429);
    const input = reportSchema.parse(await readJson(request));
    if (input.reportedUserId === user.id) return error("You cannot report yourself.");
    const [report] = await db.insert(reports).values({ ...input, reporterId: user.id }).returning({ id: reports.id, status: reports.status, createdAt: reports.createdAt });
    return NextResponse.json({ report, message: "Report received. Our safety team will review it without sharing your identity with the reported member." }, { status: 201 });
  } catch (cause) {
    return apiError(cause);
  }
}
