import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getD1, getDb } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { bins, items } from "@/db/schema";
import { hasSharedSession } from "@/lib/auth/session";
import { tagIdForName, validateItemInput } from "@/lib/items/validation";

type RouteContext = { params: Promise<{ itemId: string }> };

export async function POST(request: Request, context: RouteContext) {
  if (!(await hasSharedSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { itemId } = await context.params;
  const formData = await request.formData();
  await ensureInventoryDatabase();
  const [currentItem] = await getDb()
    .select({ id: items.id, binId: items.binId })
    .from(items)
    .where(eq(items.id, itemId))
    .limit(1);
  if (!currentItem) return redirectHome(request, "Item not found.");

  if (formData.get("intent") === "delete") {
    return deleteItem(request, currentItem);
  }
  return updateItem(request, currentItem, formData);
}

async function updateItem(
  request: Request,
  currentItem: { id: string; binId: string },
  formData: FormData,
) {
  const result = validateItemInput({
    name: formData.get("name"),
    description: formData.get("description"),
    quantity: formData.get("quantity"),
    tags: formData.get("tags"),
  });
  if (!result.success) return redirectEdit(request, currentItem.id, "error", result.message);

  const binId = formData.get("binId");
  if (typeof binId !== "string") {
    return redirectEdit(request, currentItem.id, "error", "Choose a destination bin.");
  }
  const [targetBin] = await getDb().select({ id: bins.id }).from(bins).where(eq(bins.id, binId)).limit(1);
  if (!targetBin) return redirectEdit(request, currentItem.id, "error", "Destination bin not found.");

  const d1 = getD1();
  const tagPairs = await Promise.all(
    result.data.tags.map(async (name) => ({ id: await tagIdForName(name), name })),
  );
  const statements = [
    d1
      .prepare(
        `UPDATE items
         SET bin_id = ?, name = ?, description = ?, quantity = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(binId, result.data.name, result.data.description, result.data.quantity, currentItem.id),
    d1.prepare("DELETE FROM item_tags WHERE item_id = ?").bind(currentItem.id),
    ...tagPairs.map((tag) =>
      d1.prepare("INSERT OR IGNORE INTO tags (id, name) VALUES (?, ?)").bind(tag.id, tag.name),
    ),
    ...tagPairs.map((tag) =>
      d1.prepare("INSERT INTO item_tags (item_id, tag_id) VALUES (?, ?)").bind(currentItem.id, tag.id),
    ),
    d1.prepare("DELETE FROM tags WHERE NOT EXISTS (SELECT 1 FROM item_tags WHERE item_tags.tag_id = tags.id)"),
  ];
  await d1.batch(statements);

  const message = binId === currentItem.binId ? "Item updated." : "Item updated and moved.";
  return redirectBin(request, binId, "notice", message);
}

async function deleteItem(request: Request, item: { id: string; binId: string }) {
  const d1 = getD1();
  await d1.batch([
    d1.prepare("DELETE FROM items WHERE id = ?").bind(item.id),
    d1.prepare("DELETE FROM tags WHERE NOT EXISTS (SELECT 1 FROM item_tags WHERE item_tags.tag_id = tags.id)"),
  ]);
  return redirectBin(request, item.binId, "notice", "Item deleted.");
}

function redirectBin(request: Request, binId: string, kind: "error" | "notice", message: string) {
  const url = new URL(`/bins/${binId}`, request.url);
  url.searchParams.set(kind, message);
  return NextResponse.redirect(url, 303);
}

function redirectEdit(request: Request, itemId: string, kind: "error", message: string) {
  const url = new URL(`/items/${itemId}/edit`, request.url);
  url.searchParams.set(kind, message);
  return NextResponse.redirect(url, 303);
}

function redirectHome(request: Request, message: string) {
  const url = new URL("/", request.url);
  url.searchParams.set("error", message);
  return NextResponse.redirect(url, 303);
}
