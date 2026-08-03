import { NextResponse } from "next/server";
import { getD1 } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { hasSharedSession } from "@/lib/auth/session";
import { validateBinDescription } from "@/lib/bins/validation";

type RouteContext = { params: Promise<{ locationId: string }> };

export async function POST(request: Request, context: RouteContext) {
  if (!(await hasSharedSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { locationId } = await context.params;
  const formData = await request.formData();
  const result = validateBinDescription(formData.get("description"));
  if (!result.success) return redirectLocation(request, locationId, "error", result.message);

  await ensureInventoryDatabase();
  const d1 = getD1();
  const binId = crypto.randomUUID();

  // D1 executes a batch as one transaction. The first statement reads the
  // current counter; the second advances it. Concurrent requests cannot
  // receive the same number.
  const [insertResult] = await d1.batch([
    d1
      .prepare(
        `INSERT INTO bins (id, location_id, number, description)
         SELECT ?, id, next_bin_number, ? FROM locations WHERE id = ?`,
      )
      .bind(binId, result.data.description, locationId),
    d1
      .prepare(
        `UPDATE locations
         SET next_bin_number = next_bin_number + 1, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(locationId),
  ]);

  if ((insertResult.meta.changes ?? 0) === 0) {
    return redirectHome(request, "Location not found.");
  }
  return redirectLocation(request, locationId, "notice", "Bin added.");
}

function redirectLocation(
  request: Request,
  locationId: string,
  kind: "error" | "notice",
  message: string,
) {
  const url = new URL(`/locations/${locationId}`, request.url);
  url.searchParams.set(kind, message);
  return NextResponse.redirect(url, 303);
}

function redirectHome(request: Request, message: string) {
  const url = new URL("/", request.url);
  url.searchParams.set("error", message);
  return NextResponse.redirect(url, 303);
}
