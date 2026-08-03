import { asc, count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { bins, locations } from "@/db/schema";

export async function listLocations() {
  await ensureInventoryDatabase();
  return getDb()
    .select({
      id: locations.id,
      name: locations.name,
      description: locations.description,
      binCount: count(bins.id),
    })
    .from(locations)
    .leftJoin(bins, eq(bins.locationId, locations.id))
    .groupBy(locations.id)
    .orderBy(asc(locations.name));
}

export async function getLocation(id: string) {
  await ensureInventoryDatabase();
  const [location] = await getDb()
    .select()
    .from(locations)
    .where(eq(locations.id, id))
    .limit(1);
  return location;
}
