import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { locations } from "@/db/schema";
import { hasSharedSession } from "@/lib/auth/session";
import { validateLocationInput } from "@/lib/locations/validation";

export async function POST(request: Request) {
  if (!(await hasSharedSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const result = validateLocationInput(formData.get("name"), formData.get("description"));
  if (!result.success) return redirectHome(request, "error", result.message);

  await ensureInventoryDatabase();
  const db = getDb();
  const [duplicate] = await db
    .select({ id: locations.id })
    .from(locations)
    .where(sql`lower(${locations.name}) = lower(${result.data.name})`)
    .limit(1);

  if (duplicate) {
    return redirectHome(request, "error", "A location with that name already exists.");
  }

  await db.insert(locations).values({
    id: crypto.randomUUID(),
    ...result.data,
  });
  return redirectHome(request, "notice", "Location added.");
}

function redirectHome(request: Request, kind: "error" | "notice", message: string) {
  const url = new URL("/", request.url);
  url.searchParams.set(kind, message);
  return NextResponse.redirect(url, 303);
}
