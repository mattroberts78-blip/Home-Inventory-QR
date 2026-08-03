PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_bins` (
	`id` text PRIMARY KEY NOT NULL,
	`location_id` text NOT NULL,
	`number` integer NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "bins_number_positive" CHECK("__new_bins"."number" > 0)
);
--> statement-breakpoint
INSERT INTO `__new_bins`("id", "location_id", "number", "description", "created_at", "updated_at") SELECT "id", "location_id", "number", "description", "created_at", "updated_at" FROM `bins`;--> statement-breakpoint
DROP TABLE `bins`;--> statement-breakpoint
ALTER TABLE `__new_bins` RENAME TO `bins`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `idx_bins_location_number_unique` ON `bins` (`location_id`,`number`);--> statement-breakpoint
CREATE INDEX `idx_bins_location_id` ON `bins` (`location_id`);--> statement-breakpoint
CREATE TABLE `__new_items` (
	`id` text PRIMARY KEY NOT NULL,
	`bin_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`bin_id`) REFERENCES `bins`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "items_quantity_positive" CHECK("__new_items"."quantity" > 0)
);
--> statement-breakpoint
INSERT INTO `__new_items`("id", "bin_id", "name", "description", "quantity", "created_at", "updated_at") SELECT "id", "bin_id", "name", "description", "quantity", "created_at", "updated_at" FROM `items`;--> statement-breakpoint
DROP TABLE `items`;--> statement-breakpoint
ALTER TABLE `__new_items` RENAME TO `items`;--> statement-breakpoint
CREATE INDEX `idx_items_bin_id` ON `items` (`bin_id`);--> statement-breakpoint
CREATE INDEX `idx_items_name` ON `items` (`name`);--> statement-breakpoint
CREATE TABLE `__new_locations` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`next_bin_number` integer DEFAULT 1 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "locations_next_bin_number_positive" CHECK("__new_locations"."next_bin_number" > 0)
);
--> statement-breakpoint
INSERT INTO `__new_locations`("id", "name", "description", "next_bin_number", "created_at", "updated_at") SELECT "id", "name", "description", "next_bin_number", "created_at", "updated_at" FROM `locations`;--> statement-breakpoint
DROP TABLE `locations`;--> statement-breakpoint
ALTER TABLE `__new_locations` RENAME TO `locations`;--> statement-breakpoint
CREATE UNIQUE INDEX `idx_locations_name_unique` ON `locations` (`name`);