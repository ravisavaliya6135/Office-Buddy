import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeedData } from "@/db/seed";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    await ensureSeedData();
    return NextResponse.json({ ok: true, database: isSupabaseConfigured() ? "supabase" : "postgresql", city: "Vadodara" });
  } catch (cause) {
    console.error(cause);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
