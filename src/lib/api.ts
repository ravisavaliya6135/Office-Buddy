import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import { sameOrigin } from "@/lib/rate-limit";

const uuidSchema = z.string().uuid();

export function error(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function isUuid(value: string) {
  return uuidSchema.safeParse(value).success;
}

export function mutationAllowed(request: Request) {
  return sameOrigin(request);
}

export function apiError(cause: unknown) {
  if (cause instanceof ZodError) {
    return error("Please check the highlighted information.", 422, cause.flatten().fieldErrors);
  }
  if (cause instanceof Error && cause.message.startsWith("AUTH:")) return error(cause.message.slice(5), 401);
  console.error(cause);
  return error("Something went wrong. Please try again.", 500);
}

export async function readJson(request: Request) {
  try {
    return await request.json() as unknown;
  } catch {
    throw new Error("Invalid JSON request");
  }
}
