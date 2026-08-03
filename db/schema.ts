import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/**
 * A location is a real place such as "Garage" or "Attic".
 *
 * nextBinNumber is a counter rather than a count of current bins. We never
 * move it backwards, so deleting Bin 004 cannot accidentally reuse its label.
 */
export const locations = sqliteTable(
  "locations",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    nextBinNumber: integer("next_bin_number").notNull().default(1),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("idx_locations_name_unique").on(table.name),
    check("locations_next_bin_number_positive", sql`${table.nextBinNumber} > 0`),
  ],
);

/** A bin belongs to exactly one location and receives a permanent ID. */
export const bins = sqliteTable(
  "bins",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "restrict" }),
    number: integer("number").notNull(),
    description: text("description").notNull().default(""),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("idx_bins_location_number_unique").on(
      table.locationId,
      table.number,
    ),
    index("idx_bins_location_id").on(table.locationId),
    check("bins_number_positive", sql`${table.number} > 0`),
  ],
);

/** Items are the searchable things stored inside bins. */
export const items = sqliteTable(
  "items",
  {
    id: text("id").primaryKey(),
    binId: text("bin_id")
      .notNull()
      .references(() => bins.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    quantity: integer("quantity").notNull().default(1),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_items_bin_id").on(table.binId),
    index("idx_items_name").on(table.name),
    check("items_quantity_positive", sql`${table.quantity} > 0`),
  ],
);

/** A tag is reusable: "camping" can describe items in many different bins. */
export const tags = sqliteTable(
  "tags",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("idx_tags_name_unique").on(table.name)],
);

/** This join table gives items and tags their many-to-many relationship. */
export const itemTags = sqliteTable(
  "item_tags",
  {
    itemId: text("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.itemId, table.tagId] }),
    index("idx_item_tags_tag_id").on(table.tagId),
  ],
);

/** Short-lived counters slow repeated password guesses without storing IPs. */
export const loginAttempts = sqliteTable(
  "login_attempts",
  {
    clientKey: text("client_key").primaryKey(),
    attempts: integer("attempts").notNull().default(0),
    windowStarted: integer("window_started").notNull(),
  },
  (table) => [check("login_attempts_nonnegative", sql`${table.attempts} >= 0`)],
);
