import { asc, count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { bins, items, locations } from "@/db/schema";

export async function listBinsForLocation(locationId: string) {
  await ensureInventoryDatabase();
  return getDb()
    .select({
      id: bins.id,
      number: bins.number,
      description: bins.description,
      itemCount: count(items.id),
    })
    .from(bins)
    .leftJoin(items, eq(items.binId, bins.id))
    .where(eq(bins.locationId, locationId))
    .groupBy(bins.id)
    .orderBy(asc(bins.number));
}

export async function getBin(binId: string) {
  await ensureInventoryDatabase();
  const [bin] = await getDb()
    .select({
      id: bins.id,
      number: bins.number,
      description: bins.description,
      locationId: locations.id,
      locationName: locations.name,
      itemCount: count(items.id),
    })
    .from(bins)
    .innerJoin(locations, eq(locations.id, bins.locationId))
    .leftJoin(items, eq(items.binId, bins.id))
    .where(eq(bins.id, binId))
    .groupBy(bins.id)
    .limit(1);
  return bin;
}
