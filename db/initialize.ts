import { getD1 } from "./index";

let initializationPromise: Promise<unknown> | undefined;

/**
 * Makes local previews self-starting. Sites still applies the checked-in
 * Drizzle migrations in production; these idempotent statements simply ensure
 * a fresh local D1 database has the same tables.
 */
export function ensureInventoryDatabase() {
  initializationPromise ??= initialize();
  return initializationPromise;
}

async function initialize() {
  const d1 = getD1();
  const statements = [
    `CREATE TABLE IF NOT EXISTS locations (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '' NOT NULL,
      next_bin_number INTEGER DEFAULT 1 NOT NULL CHECK(next_bin_number > 0),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS bins (
      id TEXT PRIMARY KEY NOT NULL,
      location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
      number INTEGER NOT NULL CHECK(number > 0),
      description TEXT DEFAULT '' NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY NOT NULL,
      bin_id TEXT NOT NULL REFERENCES bins(id) ON DELETE RESTRICT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '' NOT NULL,
      quantity INTEGER DEFAULT 1 NOT NULL CHECK(quantity > 0),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS item_tags (
      item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
      tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY(item_id, tag_id)
    )`,
    `CREATE TABLE IF NOT EXISTS login_attempts (
      client_key TEXT PRIMARY KEY NOT NULL,
      attempts INTEGER DEFAULT 0 NOT NULL CHECK(attempts >= 0),
      window_started INTEGER NOT NULL
    )`,
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_locations_name_unique ON locations(name)",
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_bins_location_number_unique ON bins(location_id, number)",
    "CREATE INDEX IF NOT EXISTS idx_bins_location_id ON bins(location_id)",
    "CREATE INDEX IF NOT EXISTS idx_items_bin_id ON items(bin_id)",
    "CREATE INDEX IF NOT EXISTS idx_items_name ON items(name)",
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_tags_name_unique ON tags(name)",
    "CREATE INDEX IF NOT EXISTS idx_item_tags_tag_id ON item_tags(tag_id)",
  ];

  await d1.batch(statements.map((statement) => d1.prepare(statement)));
  await d1.prepare("PRAGMA optimize").run();
}
