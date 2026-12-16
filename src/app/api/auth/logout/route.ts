import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";
import { error, mutationAllowed } from "@/lib/api";

export async function POST(request: Request) {
  if (!mutationAllowed(request)) return error("Invalid request origin", 403);
  await destroySession();
  return NextResponse.json({ ok: true });
}
