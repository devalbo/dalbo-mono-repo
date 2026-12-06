PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_slice_update` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`slice` text NOT NULL,
	`state` text,
	`owner` text,
	`note` text,
	`at` text NOT NULL,
	CONSTRAINT "slice_update_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slice_update_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_update_repo" CHECK(typeof("repo") = 'text' AND length("repo") > 0),
	CONSTRAINT "slice_update_slice" CHECK(typeof("slice") = 'text' AND length("slice") > 0),
	CONSTRAINT "slice_update_state" CHECK("state" IS NULL OR ("state" IN ('planned', 'backlog', 'building', 'landed-on-parent', 'landed-on-main', 'dropped'))),
	CONSTRAINT "slice_update_owner" CHECK("owner" IS NULL OR (typeof("owner") = 'text' AND length("owner") > 0)),
	CONSTRAINT "slice_update_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0)),
	CONSTRAINT "slice_update_at" CHECK(typeof("at") = 'text' AND length("at") > 0)
);
--> statement-breakpoint
INSERT INTO `__new_slice_update`(`id`, `author`, `repo`, `slice`, `state`, `owner`, `note`, `at`) SELECT `id`, `author`, `repo`, `slice`, `state`, `owner`, `note`, `at` FROM `slice_update`;--> statement-breakpoint
DROP TABLE `slice_update`;--> statement-breakpoint
ALTER TABLE `__new_slice_update` RENAME TO `slice_update`;--> statement-breakpoint
PRAGMA foreign_keys=ON;