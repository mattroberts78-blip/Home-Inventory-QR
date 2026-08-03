import { count, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { bins, items } from "@/db/schema";
import { hasSharedSession } from "@/lib/auth/session";
import { validateBinDescription } from "@/lib/bins/validation";

type RouteContext = { params: Promise<{ binId: string }> };

export async function POST(request: Request, context: RouteContext) {
  if (!(await hasSharedSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { binId } = await context.params;
  const formData = await request.formData();
  await ensureInventoryDatabase();

  if (formData.get("intent") === "delete") return deleteBin(request, binId);
  return updateBin(request, binId, formData);
}

async function updateBin(request: Request, binId: string, formData: FormData) {
  const result = validateBinDescription(formData.get("description"));
  if (!result.success) return redirectBin(request, binId, "error", result.message);

  const changed = await getDb()
    .update(bins)
    .set({ description: result.data.description, updatedAt: sql`CURRENT_TIMESTAMP` })
    .where(eq(bins.id, binId))
    .returning({ id: bins.id });
  if (changed.length === 0) return redirectHome(request, "Bin not found.", "error");
  return redirectBin(request, binId, "notice", "Bin updated.");
}

async function deleteBin(request: Request, binId: string) {
  const db = getDb();
  const [bin] = await db.select({ locationId: bins.locationId }).from(bins).where(eq(bins.id, binId));
  if (!bin) return redirectHome(request, "Bin not found.", "error");

  const [itemResult] = await db
    .select({ value: count(items.id) })
    .from(items)
    .where(eq(items.binId, binId));
  if (itemResult.value > 0) {
    return redirectBin(request, binId, "error", "Move or delete every item before deleting this bin.");
  }

  await db.delete(bins).where(eq(bins.id, binId));
  const url = new URL(`/locations/${bin.locationId}`, request.url);
  url.searchParams.set("notice", "Bin deleted. Its number will not be reused.");
  return NextResponse.redirect(url, 303);
}

function redirectBin(request: Request, binId: string, kind: "error" | "notice", message: string) {
  const url = new URL(`/bins/${binId}`, request.url);
  url.searchParams.set(kind, message);
  return NextResponse.redirect(url, 303);
}

function redirectHome(request: Request, message: string, kind: "error" | "notice") {
  const url = new URL("/", request.url);
  url.searchParams.set(kind, message);
  return NextResponse.redirect(url, 303);
}
