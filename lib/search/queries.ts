import { getD1 } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import { binNumberQuery, toLikePattern } from "./input";

export type SearchResult = {
  id: string;
  name: string;
  description: string;
  quantity: number;
  binId: string;
  binNumber: number;
  locationId: string;
  locationName: string;
  tagNames: string | null;
};

export async function searchInventory(query: string) {
  if (!query) return [];
  await ensureInventoryDatabase();

  const generalPattern = toLikePattern(query);
  const numberPattern = toLikePattern(binNumberQuery(query));
  const result = await getD1()
    .prepare(
      `SELECT
         i.id,
         i.name,
         i.description,
         i.quantity,
         b.id AS binId,
         b.number AS binNumber,
         l.id AS locationId,
         l.name AS locationName,
         group_concat(DISTINCT t.name) AS tagNames
       FROM items i
       INNER JOIN bins b ON b.id = i.bin_id
       INNER JOIN locations l ON l.id = b.location_id
       LEFT JOIN item_tags it ON it.item_id = i.id
       LEFT JOIN tags t ON t.id = it.tag_id
       WHERE
         i.name LIKE ? ESCAPE '\\' COLLATE NOCASE OR
         i.description LIKE ? ESCAPE '\\' COLLATE NOCASE OR
         l.name LIKE ? ESCAPE '\\' COLLATE NOCASE OR
         printf('%03d', b.number) LIKE ? ESCAPE '\\' OR
         EXISTS (
           SELECT 1
           FROM item_tags search_it
           INNER JOIN tags search_tag ON search_tag.id = search_it.tag_id
           WHERE search_it.item_id = i.id
             AND search_tag.name LIKE ? ESCAPE '\\' COLLATE NOCASE
         )
       GROUP BY i.id
       ORDER BY i.name COLLATE NOCASE, l.name COLLATE NOCASE, b.number
       LIMIT 100`,
    )
    .bind(generalPattern, generalPattern, generalPattern, numberPattern, generalPattern)
    .all<SearchResult>();

  return result.results;
}
