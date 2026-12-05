CREATE TABLE `run_ended` (
	`id` text PRIMARY KEY,
	`author` text,
	`run` text NOT NULL,
	`at` text NOT NULL,
	`outcome` text NOT NULL,
	`error` text,
	`tasks` integer NOT NULL,
	`cached` integer NOT NULL,
	`savedMs` integer,
	CONSTRAINT "run_ended_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("run") = 'text' AND length("run") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "run_ended_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "run_ended_outcome" CHECK("outcome" IN ('passed', 'failed', 'unable')),
	CONSTRAINT "run_ended_error" CHECK("error" IS NULL OR (typeof("error") = 'text' AND length("error") > 0)),
	CONSTRAINT "run_ended_tasks" CHECK(typeof("tasks") = 'integer' AND "tasks" >= 0),
	CONSTRAINT "run_ended_cached" CHECK(typeof("cached") = 'integer' AND "cached" >= 0),
	CONSTRAINT "run_ended_saved_ms" CHECK("savedMs" IS NULL OR (typeof("savedMs") = 'integer' AND "savedMs" >= 0))
);
--> statement-breakpoint
CREATE TABLE `run_started` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`at` text NOT NULL,
	`source` text NOT NULL,
	`machine` text NOT NULL,
	`worktree` text NOT NULL,
	`commit` text NOT NULL,
	`pid` integer NOT NULL,
	`owner` text NOT NULL,
	`targets` text NOT NULL,
	`force` integer NOT NULL,
	CONSTRAINT "run_started_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("at") = 'text' AND length("at") > 0 AND typeof("machine") = 'text' AND length("machine") > 0 AND typeof("worktree") = 'text' AND length("worktree") > 0 AND typeof("commit") = 'text' AND length("commit") > 0 AND typeof("owner") = 'text' AND length("owner") > 0 AND typeof("targets") = 'text' AND length("targets") > 0),
	CONSTRAINT "run_started_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "run_started_source" CHECK("source" IN ('local', 'worktree', 'ci')),
	CONSTRAINT "run_started_pid" CHECK(typeof("pid") = 'integer' AND "pid" >= 0),
	CONSTRAINT "run_started_force" CHECK("force" IN (0, 1))
);
--> statement-breakpoint
CREATE TABLE `smell` (
	`id` text PRIMARY KEY,
	`author` text,
	`taskRun` text NOT NULL,
	`file` text NOT NULL,
	`rule` text NOT NULL,
	`line` integer,
	`column` integer,
	`value` integer,
	`message` text NOT NULL,
	CONSTRAINT "smell_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("taskRun") = 'text' AND length("taskRun") > 0 AND typeof("file") = 'text' AND length("file") > 0 AND typeof("rule") = 'text' AND length("rule") > 0 AND typeof("message") = 'text' AND length("message") > 0),
	CONSTRAINT "smell_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "smell_line" CHECK("line" IS NULL OR (typeof("line") = 'integer' AND "line" >= 0)),
	CONSTRAINT "smell_column" CHECK("column" IS NULL OR (typeof("column") = 'integer' AND "column" >= 0)),
	CONSTRAINT "smell_value" CHECK("value" IS NULL OR (typeof("value") = 'integer' AND "value" >= 0))
);
--> statement-breakpoint
CREATE TABLE `task_count` (
	`id` text PRIMARY KEY,
	`author` text,
	`taskRun` text NOT NULL,
	`counter` text NOT NULL,
	`value` real NOT NULL,
	CONSTRAINT "task_count_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("taskRun") = 'text' AND length("taskRun") > 0 AND typeof("counter") = 'text' AND length("counter") > 0),
	CONSTRAINT "task_count_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "task_count_value" CHECK(typeof("value") IN ('integer', 'real'))
);
--> statement-breakpoint
CREATE TABLE `task_run` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`run` text,
	`at` text NOT NULL,
	`startedAt` text,
	`project` text NOT NULL,
	`task` text NOT NULL,
	`ms` integer NOT NULL,
	`cached` integer NOT NULL,
	`status` text NOT NULL,
	`source` text NOT NULL,
	`machine` text NOT NULL,
	`worktree` text NOT NULL,
	`commit` text NOT NULL,
	`checkStatus` text,
	`exceptions` integer,
	`realMs` integer,
	CONSTRAINT "task_run_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("at") = 'text' AND length("at") > 0 AND typeof("project") = 'text' AND length("project") > 0 AND typeof("task") = 'text' AND length("task") > 0 AND typeof("status") = 'text' AND length("status") > 0),
	CONSTRAINT "task_run_where" CHECK(typeof("machine") = 'text' AND length("machine") > 0 AND typeof("worktree") = 'text' AND length("worktree") > 0 AND typeof("commit") = 'text' AND length("commit") > 0),
	CONSTRAINT "task_run_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "task_run_run" CHECK("run" IS NULL OR (typeof("run") = 'text' AND length("run") > 0)),
	CONSTRAINT "task_run_ms" CHECK(typeof("ms") = 'integer' AND "ms" >= 0),
	CONSTRAINT "task_run_cached" CHECK("cached" IN (0, 1)),
	CONSTRAINT "task_run_source" CHECK("source" IN ('local', 'worktree', 'ci')),
	CONSTRAINT "task_run_check_status" CHECK("checkStatus" IS NULL OR ("checkStatus" IN ('pass', 'fail', 'skipped', 'missing'))),
	CONSTRAINT "task_run_exceptions" CHECK("exceptions" IS NULL OR (typeof("exceptions") = 'integer' AND "exceptions" >= 0)),
	CONSTRAINT "task_run_real_ms" CHECK("realMs" IS NULL OR (typeof("realMs") = 'integer' AND "realMs" >= 0)),
	CONSTRAINT "task_run_started_at" CHECK("startedAt" IS NULL OR (typeof("startedAt") = 'text' AND length("startedAt") > 0))
);
--> statement-breakpoint
CREATE TABLE `ack` (
	`id` text PRIMARY KEY,
	`author` text,
	`message` text NOT NULL,
	`by` text NOT NULL,
	`note` text,
	`at` text NOT NULL,
	CONSTRAINT "ack_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("message") = 'text' AND length("message") > 0 AND typeof("by") = 'text' AND length("by") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "ack_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "ack_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `agent_state` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`agent` text NOT NULL,
	`state` text NOT NULL,
	`slice` text,
	`branch` text,
	`note` text,
	`at` text NOT NULL,
	CONSTRAINT "agent_state_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("agent") = 'text' AND length("agent") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "agent_state_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "agent_state_state" CHECK("state" IN ('building', 'quick-running', 'handed-off', 'in-review', 'paused', 'idle')),
	CONSTRAINT "agent_state_slice" CHECK("slice" IS NULL OR (typeof("slice") = 'text' AND length("slice") > 0)),
	CONSTRAINT "agent_state_branch" CHECK("branch" IS NULL OR (typeof("branch") = 'text' AND length("branch") > 0)),
	CONSTRAINT "agent_state_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `belief` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`key` text NOT NULL,
	`section` text,
	`statement` text,
	`confidence` text,
	`checked` text,
	`seen` text,
	`depends` text,
	`at` text NOT NULL,
	CONSTRAINT "belief_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("key") = 'text' AND length("key") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "belief_checked" CHECK("checked" IS NULL OR (typeof("checked") = 'text' AND length("checked") > 0)),
	CONSTRAINT "belief_seen" CHECK("seen" IS NULL OR (typeof("seen") = 'text' AND length("seen") > 0)),
	CONSTRAINT "belief_depends" CHECK("depends" IS NULL OR (typeof("depends") = 'text' AND length("depends") > 0)),
	CONSTRAINT "belief_verified_checked" CHECK("confidence" NOT IN ('verified', 'verified-negative') OR "checked" IS NOT NULL),
	CONSTRAINT "belief_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "belief_section" CHECK("section" IS NULL OR (typeof("section") = 'text' AND length("section") > 0)),
	CONSTRAINT "belief_statement" CHECK("statement" IS NULL OR (typeof("statement") = 'text' AND length("statement") > 0)),
	CONSTRAINT "belief_confidence" CHECK("confidence" IS NULL OR ("confidence" IN ('verified', 'verified-negative', 'reported', 'assumed'))),
	CONSTRAINT "belief_dropped" CHECK(("statement" IS NULL) = ("confidence" IS NULL))
);
--> statement-breakpoint
CREATE TABLE `hand_off` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`branch` text NOT NULL,
	`head` text NOT NULL,
	`risk` text NOT NULL,
	`slice` text,
	`note` text,
	`check` text NOT NULL,
	`words` text,
	`tests` text,
	`mergeNote` text,
	`at` text NOT NULL,
	CONSTRAINT "hand_off_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("branch") = 'text' AND length("branch") > 0 AND typeof("head") = 'text' AND length("head") > 0 AND typeof("check") = 'text' AND length("check") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "hand_off_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "hand_off_risk" CHECK("risk" IN ('low', 'medium', 'high')),
	CONSTRAINT "hand_off_slice" CHECK("slice" IS NULL OR (typeof("slice") = 'text' AND length("slice") > 0)),
	CONSTRAINT "hand_off_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0)),
	CONSTRAINT "hand_off_words" CHECK("words" IS NULL OR (typeof("words") = 'text' AND length("words") > 0)),
	CONSTRAINT "hand_off_tests" CHECK("tests" IS NULL OR (typeof("tests") = 'text' AND length("tests") > 0)),
	CONSTRAINT "hand_off_merge_note" CHECK("mergeNote" IS NULL OR (typeof("mergeNote") = 'text' AND length("mergeNote") > 0))
);
--> statement-breakpoint
CREATE TABLE `message` (
	`id` text PRIMARY KEY,
	`author` text,
	`from` text NOT NULL,
	`to` text NOT NULL,
	`slice` text,
	`replyTo` text,
	`body` text NOT NULL,
	`at` text NOT NULL,
	CONSTRAINT "message_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("from") = 'text' AND length("from") > 0 AND typeof("to") = 'text' AND length("to") > 0 AND typeof("body") = 'text' AND length("body") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "message_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "message_slice" CHECK("slice" IS NULL OR (typeof("slice") = 'text' AND length("slice") > 0)),
	CONSTRAINT "message_reply_to" CHECK("replyTo" IS NULL OR (typeof("replyTo") = 'text' AND length("replyTo") > 0))
);
--> statement-breakpoint
CREATE TABLE `roadmap_placed` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`slice` text NOT NULL,
	`before` text,
	`at` text NOT NULL,
	CONSTRAINT "roadmap_placed_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("slice") = 'text' AND length("slice") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "roadmap_placed_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "roadmap_placed_before" CHECK("before" IS NULL OR (typeof("before") = 'text' AND length("before") > 0))
);
--> statement-breakpoint
CREATE TABLE `role` (
	`id` text PRIMARY KEY,
	`author` text,
	`agent` text NOT NULL,
	`role` text NOT NULL,
	`action` text NOT NULL,
	`at` text NOT NULL,
	CONSTRAINT "role_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("agent") = 'text' AND length("agent") > 0 AND typeof("role") = 'text' AND length("role") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "role_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "role_action" CHECK("action" IN ('grant', 'revoke'))
);
--> statement-breakpoint
CREATE TABLE `slice` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`slice` text NOT NULL,
	`name` text NOT NULL,
	`parent` text,
	`plan` text,
	`at` text NOT NULL,
	CONSTRAINT "slice_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("slice") = 'text' AND length("slice") > 0 AND typeof("name") = 'text' AND length("name") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "slice_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_parent" CHECK("parent" IS NULL OR (typeof("parent") = 'text' AND length("parent") > 0)),
	CONSTRAINT "slice_plan" CHECK("plan" IS NULL OR (typeof("plan") = 'text' AND length("plan") > 0))
);
--> statement-breakpoint
CREATE TABLE `slice_link` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`slice` text NOT NULL,
	`kind` text NOT NULL,
	`target` text NOT NULL,
	`action` text NOT NULL,
	`at` text NOT NULL,
	CONSTRAINT "slice_link_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("slice") = 'text' AND length("slice") > 0 AND typeof("target") = 'text' AND length("target") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "slice_link_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_link_kind" CHECK("kind" IN ('waits-on', 'affects')),
	CONSTRAINT "slice_link_action" CHECK("action" IN ('add', 'remove'))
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
	CONSTRAINT "slice_update_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("slice") = 'text' AND length("slice") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "slice_update_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_update_state" CHECK("state" IS NULL OR ("state" IN ('planned', 'backlog', 'building', 'handed-off', 'in-review', 'completed', 'dropped'))),
	CONSTRAINT "slice_update_owner" CHECK("owner" IS NULL OR (typeof("owner") = 'text' AND length("owner") > 0)),
	CONSTRAINT "slice_update_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `verdict` (
	`id` text PRIMARY KEY,
	`author` text,
	`handOff` text NOT NULL,
	`commit` text NOT NULL,
	`verdict` text NOT NULL,
	`note` text,
	`at` text NOT NULL,
	CONSTRAINT "verdict_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("handOff") = 'text' AND length("handOff") > 0 AND typeof("commit") = 'text' AND length("commit") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "verdict_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "verdict_verdict" CHECK("verdict" IN ('approved', 'changes-requested', 'rejected')),
	CONSTRAINT "verdict_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `area` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`area` text NOT NULL,
	`projects` text,
	`paths` text,
	`principal` text,
	`note` text,
	`at` text NOT NULL,
	CONSTRAINT "area_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("area") = 'text' AND length("area") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "area_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "area_projects" CHECK("projects" IS NULL OR (typeof("projects") = 'text' AND length("projects") > 0)),
	CONSTRAINT "area_paths" CHECK("paths" IS NULL OR (typeof("paths") = 'text' AND length("paths") > 0)),
	CONSTRAINT "area_principal" CHECK("principal" IS NULL OR (typeof("principal") = 'text' AND length("principal") > 0)),
	CONSTRAINT "area_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `profile` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`agent` text NOT NULL,
	`purpose` text NOT NULL,
	`areas` text,
	`at` text NOT NULL,
	CONSTRAINT "profile_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("agent") = 'text' AND length("agent") > 0 AND typeof("purpose") = 'text' AND length("purpose") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "profile_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "profile_areas" CHECK("areas" IS NULL OR (typeof("areas") = 'text' AND length("areas") > 0))
);
--> statement-breakpoint
CREATE TABLE `claim` (
	`id` text PRIMARY KEY,
	`author` text,
	`resource` text NOT NULL,
	`holder` text NOT NULL,
	`machine` text NOT NULL,
	`pid` integer,
	`expires` text,
	`waited` text,
	`note` text,
	`at` text NOT NULL,
	CONSTRAINT "claim_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("resource") = 'text' AND length("resource") > 0 AND typeof("holder") = 'text' AND length("holder") > 0 AND typeof("machine") = 'text' AND length("machine") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "claim_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "claim_pid" CHECK("pid" IS NULL OR (typeof("pid") = 'integer' AND "pid" >= 0)),
	CONSTRAINT "claim_expires" CHECK("expires" IS NULL OR (typeof("expires") = 'text' AND length("expires") > 0)),
	CONSTRAINT "claim_waited" CHECK("waited" IS NULL OR (typeof("waited") = 'text' AND length("waited") > 0)),
	CONSTRAINT "claim_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `release` (
	`id` text PRIMARY KEY,
	`author` text,
	`claim` text NOT NULL,
	`by` text NOT NULL,
	`at` text NOT NULL,
	CONSTRAINT "release_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("claim") = 'text' AND length("claim") > 0 AND typeof("by") = 'text' AND length("by") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "release_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0))
);
--> statement-breakpoint
CREATE TABLE `renewal` (
	`id` text PRIMARY KEY,
	`author` text,
	`claim` text NOT NULL,
	`by` text NOT NULL,
	`expires` text NOT NULL,
	`at` text NOT NULL,
	CONSTRAINT "renewal_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("claim") = 'text' AND length("claim") > 0 AND typeof("by") = 'text' AND length("by") > 0 AND typeof("expires") = 'text' AND length("expires") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "renewal_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0))
);
--> statement-breakpoint
CREATE TABLE `resource` (
	`id` text PRIMARY KEY,
	`author` text,
	`resource` text NOT NULL,
	`slots` integer NOT NULL,
	`note` text,
	`at` text NOT NULL,
	CONSTRAINT "resource_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("resource") = 'text' AND length("resource") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "resource_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "resource_slots" CHECK(typeof("slots") = 'integer' AND "slots" >= 1),
	CONSTRAINT "resource_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `waiting` (
	`id` text PRIMARY KEY,
	`author` text,
	`resource` text NOT NULL,
	`holder` text NOT NULL,
	`machine` text NOT NULL,
	`pid` integer,
	`expires` text,
	`at` text NOT NULL,
	CONSTRAINT "waiting_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("resource") = 'text' AND length("resource") > 0 AND typeof("holder") = 'text' AND length("holder") > 0 AND typeof("machine") = 'text' AND length("machine") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "waiting_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "waiting_pid" CHECK("pid" IS NULL OR (typeof("pid") = 'integer' AND "pid" >= 0)),
	CONSTRAINT "waiting_expires" CHECK("expires" IS NULL OR (typeof("expires") = 'text' AND length("expires") > 0))
);
--> statement-breakpoint
CREATE TABLE `merge_attempt` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`branches` text NOT NULL,
	`message` text NOT NULL,
	`onto` text,
	`tips` text,
	`attempt` integer,
	`at` text NOT NULL,
	CONSTRAINT "merge_attempt_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("branches") = 'text' AND length("branches") > 0 AND typeof("message") = 'text' AND length("message") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "merge_attempt_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "merge_attempt_onto" CHECK("onto" IS NULL OR (typeof("onto") = 'text' AND length("onto") > 0)),
	CONSTRAINT "merge_attempt_tips" CHECK("tips" IS NULL OR (typeof("tips") = 'text' AND length("tips") > 0)),
	CONSTRAINT "merge_attempt_attempt" CHECK("attempt" IS NULL OR (typeof("attempt") = 'integer' AND "attempt" >= 1))
);
--> statement-breakpoint
CREATE TABLE `merge_ended` (
	`id` text PRIMARY KEY,
	`author` text,
	`attempt` text NOT NULL,
	`outcome` text NOT NULL,
	`error` text,
	`merge` text,
	`record` text,
	`at` text NOT NULL,
	CONSTRAINT "merge_ended_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("attempt") = 'text' AND length("attempt") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "merge_ended_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "merge_ended_outcome" CHECK("outcome" IN ('passed', 'failed')),
	CONSTRAINT "merge_ended_error" CHECK("error" IS NULL OR (typeof("error") = 'text' AND length("error") > 0)),
	CONSTRAINT "merge_ended_merge" CHECK("merge" IS NULL OR (typeof("merge") = 'text' AND length("merge") > 0)),
	CONSTRAINT "merge_ended_record" CHECK("record" IS NULL OR (typeof("record") = 'text' AND length("record") > 0))
);
--> statement-breakpoint
CREATE TABLE `merge_landed` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo` text NOT NULL,
	`attempt` text,
	`outcome` text NOT NULL,
	`error` text,
	`main` text,
	`at` text NOT NULL,
	CONSTRAINT "merge_landed_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("repo") = 'text' AND length("repo") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "merge_landed_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "merge_landed_attempt" CHECK("attempt" IS NULL OR (typeof("attempt") = 'text' AND length("attempt") > 0)),
	CONSTRAINT "merge_landed_outcome" CHECK("outcome" IN ('landed', 'refused')),
	CONSTRAINT "merge_landed_error" CHECK("error" IS NULL OR (typeof("error") = 'text' AND length("error") > 0)),
	CONSTRAINT "merge_landed_main" CHECK("main" IS NULL OR (typeof("main") = 'text' AND length("main") > 0))
);
--> statement-breakpoint
CREATE TABLE `merge_stage` (
	`id` text PRIMARY KEY,
	`author` text,
	`attempt` text NOT NULL,
	`stage` text NOT NULL,
	`state` text NOT NULL,
	`run` text,
	`detail` text,
	`at` text NOT NULL,
	CONSTRAINT "merge_stage_texts" CHECK(typeof("id") = 'text' AND length("id") > 0 AND typeof("attempt") = 'text' AND length("attempt") > 0 AND typeof("at") = 'text' AND length("at") > 0),
	CONSTRAINT "merge_stage_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "merge_stage_stage" CHECK("stage" IN ('build', 'prepare', 'install', 'check', 'record')),
	CONSTRAINT "merge_stage_state" CHECK("state" IN ('started', 'passed', 'failed')),
	CONSTRAINT "merge_stage_run" CHECK("run" IS NULL OR (typeof("run") = 'text' AND length("run") > 0)),
	CONSTRAINT "merge_stage_detail" CHECK("detail" IS NULL OR (typeof("detail") = 'text' AND length("detail") > 0))
);
--> statement-breakpoint
CREATE INDEX `run_ended_by_run` ON `run_ended` (`run`);--> statement-breakpoint
CREATE INDEX `run_started_by_repo` ON `run_started` (`repo`);--> statement-breakpoint
CREATE INDEX `smell_by_task_run` ON `smell` (`taskRun`);--> statement-breakpoint
CREATE INDEX `task_count_by_task_run` ON `task_count` (`taskRun`);--> statement-breakpoint
CREATE INDEX `task_run_by_repo` ON `task_run` (`repo`);--> statement-breakpoint
CREATE INDEX `task_run_by_run` ON `task_run` (`run`);--> statement-breakpoint
CREATE INDEX `ack_by_message` ON `ack` (`message`);--> statement-breakpoint
CREATE INDEX `agent_state_by_agent` ON `agent_state` (`agent`);--> statement-breakpoint
CREATE INDEX `belief_by_repo` ON `belief` (`repo`,`key`);--> statement-breakpoint
CREATE INDEX `message_by_to` ON `message` (`to`);--> statement-breakpoint
CREATE INDEX `slice_by_slice` ON `slice` (`slice`);--> statement-breakpoint
CREATE INDEX `slice_link_by_slice` ON `slice_link` (`slice`);--> statement-breakpoint
CREATE INDEX `slice_update_by_slice` ON `slice_update` (`slice`);--> statement-breakpoint
CREATE INDEX `verdict_by_hand_off` ON `verdict` (`handOff`);--> statement-breakpoint
CREATE INDEX `area_by_name` ON `area` (`repo`,`area`);--> statement-breakpoint
CREATE INDEX `profile_by_agent` ON `profile` (`repo`,`agent`);--> statement-breakpoint
CREATE INDEX `claim_by_resource` ON `claim` (`resource`);--> statement-breakpoint
CREATE INDEX `release_by_claim` ON `release` (`claim`);--> statement-breakpoint
CREATE INDEX `renewal_by_claim` ON `renewal` (`claim`);--> statement-breakpoint
CREATE INDEX `waiting_by_resource` ON `waiting` (`resource`);--> statement-breakpoint
CREATE INDEX `merge_attempt_by_repo` ON `merge_attempt` (`repo`);--> statement-breakpoint
CREATE INDEX `merge_ended_by_attempt` ON `merge_ended` (`attempt`);--> statement-breakpoint
CREATE INDEX `merge_stage_by_attempt` ON `merge_stage` (`attempt`);