CREATE TABLE `slice` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`slice` text NOT NULL,
	`name` text NOT NULL,
	`parent` text,
	`plan` text,
	`at` text NOT NULL,
	CONSTRAINT "slice_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slice_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_repo" CHECK(typeof("repo") = 'text' AND length("repo") > 0),
	CONSTRAINT "slice_slice" CHECK(typeof("slice") = 'text' AND length("slice") > 0),
	CONSTRAINT "slice_name" CHECK(typeof("name") = 'text' AND length("name") > 0),
	CONSTRAINT "slice_parent" CHECK("parent" IS NULL OR (typeof("parent") = 'text' AND length("parent") > 0)),
	CONSTRAINT "slice_plan" CHECK("plan" IS NULL OR (typeof("plan") = 'text' AND length("plan") > 0)),
	CONSTRAINT "slice_at" CHECK(typeof("at") = 'text' AND length("at") > 0)
);
--> statement-breakpoint
CREATE TABLE `slice_update` (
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
	CONSTRAINT "slice_update_state" CHECK("state" IS NULL OR ("state" IN ('planned', 'backlog', 'building', 'handed-off', 'in-review', 'completed', 'dropped'))),
	CONSTRAINT "slice_update_owner" CHECK("owner" IS NULL OR (typeof("owner") = 'text' AND length("owner") > 0)),
	CONSTRAINT "slice_update_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0)),
	CONSTRAINT "slice_update_at" CHECK(typeof("at") = 'text' AND length("at") > 0)
);
