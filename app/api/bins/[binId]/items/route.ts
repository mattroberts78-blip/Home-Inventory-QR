import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getD1, getDb } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { bins } from "@/db/schema";
import { hasSharedSession } from "@/lib/auth/session";
import { tagIdForName, validateItemInput } from "@/lib/items/validation";

type RouteContext = { params: Promise<{ binId: string }> };

export async function POST(request: Request, context: RouteContext) {
  if (!(await hasSharedSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { binId } = await context.params;
  const formData = await request.formData();
  const result = validateItemInput({
    name: formData.get("name"),
    description: formData.get("description"),
    quantity: formData.get("quantity"),
    tags: formData.get("tags"),
  });
  if (!result.success) return redirectBin(request, binId, "error", result.message);

  await ensureInventoryDatabase();
  const [bin] = await getDb().select({ id: bins.id }).from(bins).where(eq(bins.id, binId)).limit(1);
  if (!bin) return redirectHome(request, "Bin not found.");

  const d1 = getD1();
  const itemId = crypto.randomUUID();
  const tagPairs = await Promise.all(
    result.data.tags.map(async (name) => ({ id: await tagIdForName(name), name })),
  );
  const statements = [
    d1
      .prepare(
        `INSERT INTO items (id, bin_id, name, description, quantity)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .bind(itemId, binId, result.data.name, result.data.description, result.data.quantity),
    ...tagPairs.map((tag) =>
      d1.prepare("INSERT OR IGNORE INTO tags (id, name) VALUES (?, ?)").bind(tag.id, tag.name),
    ),
    ...tagPairs.map((tag) =>
      d1.prepare("INSERT INTO item_tags (item_id, tag_id) VALUES (?, ?)").bind(itemId, tag.id),
    ),
  ];

  await d1.batch(statements);
  return redirectBin(request, binId, "notice", "Item added.");
}

function redirectBin(request: Request, binId: string, kind: "error" | "notice", message: string) {
  const url = new URL(`/bins/${binId}`, request.url);
  url.searchParams.set(kind, message);
  return NextResponse.redirect(url, 303);
}

function redirectHome(request: Request, message: string) {
  const url = new URL("/", request.url);
  url.searchParams.set("error", message);
  return NextResponse.redirect(url, 303);
}
