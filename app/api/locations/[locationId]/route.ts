import { and, count, eq, ne, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { bins, locations } from "@/db/schema";
import { hasSharedSession } from "@/lib/auth/session";
import { validateLocationInput } from "@/lib/locations/validation";

type RouteContext = { params: Promise<{ locationId: string }> };

export async function POST(request: Request, context: RouteContext) {
  if (!(await hasSharedSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { locationId } = await context.params;
  const formData = await request.formData();
  const intent = formData.get("intent");

  await ensureInventoryDatabase();
  if (intent === "delete") return deleteLocation(request, locationId);
  return updateLocation(request, locationId, formData);
}

async function updateLocation(request: Request, locationId: string, formData: FormData) {
  const result = validateLocationInput(formData.get("name"), formData.get("description"));
  if (!result.success) return redirectEdit(request, locationId, result.message);

  const db = getDb();
  const [duplicate] = await db
    .select({ id: locations.id })
    .from(locations)
    .where(
      and(
        sql`lower(${locations.name}) = lower(${result.data.name})`,
        ne(locations.id, locationId),
      ),
    )
    .limit(1);
  if (duplicate) {
    return redirectEdit(request, locationId, "A location with that name already exists.");
  }

  const changed = await db
    .update(locations)
    .set({ ...result.data, updatedAt: sql`CURRENT_TIMESTAMP` })
    .where(eq(locations.id, locationId))
    .returning({ id: locations.id });
  if (changed.length === 0) return redirectHome(request, "Location not found.", "error");

  return redirectHome(request, "Location updated.", "notice");
}

async function deleteLocation(request: Request, locationId: string) {
  const db = getDb();
  const [result] = await db
    .select({ value: count(bins.id) })
    .from(bins)
    .where(eq(bins.locationId, locationId));

  if (result.value > 0) {
    return redirectEdit(
      request,
      locationId,
      "Move or delete every bin before deleting this location.",
    );
  }

  await db.delete(locations).where(eq(locations.id, locationId));
  return redirectHome(request, "Location deleted.", "notice");
}

function redirectHome(request: Request, message: string, kind: "error" | "notice") {
  const url = new URL("/", request.url);
  url.searchParams.set(kind, message);
  return NextResponse.redirect(url, 303);
}

function redirectEdit(request: Request, locationId: string, message: string) {
  const url = new URL(`/locations/${locationId}/edit`, request.url);
  url.searchParams.set("error", message);
  return NextResponse.redirect(url, 303);
}
