import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { bins, itemTags, items, locations, tags } from "@/db/schema";

export async function listItemsForBin(binId: string) {
  await ensureInventoryDatabase();
  const db = getDb();
  const itemRows = await db
    .select()
    .from(items)
    .where(eq(items.binId, binId))
    .orderBy(asc(items.name));

  return Promise.all(
    itemRows.map(async (item) => ({
      ...item,
      tags: await tagsForItem(item.id),
    })),
  );
}

export async function getItem(itemId: string) {
  await ensureInventoryDatabase();
  const [item] = await getDb()
    .select()
    .from(items)
    .where(eq(items.id, itemId))
    .limit(1);
  if (!item) return undefined;
  return { ...item, tags: await tagsForItem(item.id) };
}

export async function listBinChoices() {
  await ensureInventoryDatabase();
  return getDb()
    .select({
      id: bins.id,
      number: bins.number,
      locationName: locations.name,
    })
    .from(bins)
    .innerJoin(locations, eq(locations.id, bins.locationId))
    .orderBy(asc(locations.name), asc(bins.number));
}

async function tagsForItem(itemId: string) {
  const rows = await getDb()
    .select({ name: tags.name })
    .from(itemTags)
    .innerJoin(tags, eq(tags.id, itemTags.tagId))
    .where(eq(itemTags.itemId, itemId))
    .orderBy(asc(tags.name));
  return rows.map((row) => row.name);
}
