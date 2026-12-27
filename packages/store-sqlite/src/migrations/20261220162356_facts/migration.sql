CREATE TABLE `slik_relates_to` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`slik_id` text NOT NULL,
	`to_slik_id` text NOT NULL,
	`relation` text NOT NULL,
	CONSTRAINT "slik_relates_to_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slik_relates_to_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slik_relates_to_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slik_relates_to_slik_id" CHECK(typeof("slik_id") = 'text' AND length("slik_id") > 0),
	CONSTRAINT "slik_relates_to_to_slik_id" CHECK(typeof("to_slik_id") = 'text' AND length("to_slik_id") > 0),
	CONSTRAINT "slik_relates_to_relation" CHECK("relation" IN ('re', 'adds', 'corrects', 'after', 'supersedes'))
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_slik_written` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`written_by_agent` text NOT NULL,
	`slik_number` integer NOT NULL,
	`slik_text` text NOT NULL,
	CONSTRAINT "slik_written_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slik_written_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slik_written_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "slik_written_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slik_written_written_by_agent" CHECK(typeof("written_by_agent") = 'text' AND length("written_by_agent") > 0),
	CONSTRAINT "slik_written_slik_number" CHECK(typeof("slik_number") = 'integer' AND "slik_number" >= 1),
	CONSTRAINT "slik_written_slik_text" CHECK(typeof("slik_text") = 'text' AND length("slik_text") > 0)
);
--> statement-breakpoint
INSERT INTO `__new_slik_written`(`id`, `author`, `repo_id`, `at_time`, `written_by_agent`, `slik_number`, `slik_text`) SELECT `id`, `author`, `repo_id`, `at_time`, `written_by_agent`, `slik_number`, `slik_text` FROM `slik_written`;--> statement-breakpoint
DROP TABLE `slik_written`;--> statement-breakpoint
ALTER TABLE `__new_slik_written` RENAME TO `slik_written`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_measured` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`about_kind` text,
	`about_id` text,
	`measure_name` text NOT NULL,
	`measured_value` integer NOT NULL,
	`measure_unit` text NOT NULL,
	`measured_by` text NOT NULL,
	`from_slik_id` text,
	`from_slik_named` text,
	CONSTRAINT "measured_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "measured_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "measured_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "measured_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "measured_about_kind" CHECK("about_kind" IS NULL OR ("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikRelatesTo', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded'))),
	CONSTRAINT "measured_about_id" CHECK("about_id" IS NULL OR (typeof("about_id") = 'text' AND length("about_id") > 0)),
	CONSTRAINT "measured_measure_name" CHECK(typeof("measure_name") = 'text' AND length("measure_name") > 0),
	CONSTRAINT "measured_measured_value" CHECK(typeof("measured_value") = 'integer' AND "measured_value" >= 0),
	CONSTRAINT "measured_measure_unit" CHECK("measure_unit" IN ('ms', 'bytes', 'tokens', 'count')),
	CONSTRAINT "measured_measured_by" CHECK("measured_by" IN ('daily', 'hook', 'by-hand')),
	CONSTRAINT "measured_from_slik_id" CHECK("from_slik_id" IS NULL OR (typeof("from_slik_id") = 'text' AND length("from_slik_id") > 0)),
	CONSTRAINT "measured_from_slik_named" CHECK("from_slik_named" IS NULL OR (typeof("from_slik_named") = 'text' AND length("from_slik_named") > 0))
);
--> statement-breakpoint
INSERT INTO `__new_measured`(`id`, `author`, `repo_id`, `at_time`, `about_kind`, `about_id`, `measure_name`, `measured_value`, `measure_unit`, `measured_by`, `from_slik_id`, `from_slik_named`) SELECT `id`, `author`, `repo_id`, `at_time`, `about_kind`, `about_id`, `measure_name`, `measured_value`, `measure_unit`, `measured_by`, `from_slik_id`, `from_slik_named` FROM `measured`;--> statement-breakpoint
DROP TABLE `measured`;--> statement-breakpoint
ALTER TABLE `__new_measured` RENAME TO `measured`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_reference_attached` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`about_kind` text NOT NULL,
	`about_id` text NOT NULL,
	`reference_location` text NOT NULL,
	`reference_blob` text,
	`reference_says_what` text NOT NULL,
	CONSTRAINT "reference_attached_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "reference_attached_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "reference_attached_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "reference_attached_about_kind" CHECK("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikRelatesTo', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "reference_attached_about_id" CHECK(typeof("about_id") = 'text' AND length("about_id") > 0),
	CONSTRAINT "reference_attached_reference_location" CHECK(typeof("reference_location") = 'text' AND length("reference_location") > 0),
	CONSTRAINT "reference_attached_reference_blob" CHECK("reference_blob" IS NULL OR (typeof("reference_blob") = 'text' AND length("reference_blob") > 0)),
	CONSTRAINT "reference_attached_reference_says_what" CHECK(typeof("reference_says_what") = 'text' AND length("reference_says_what") > 0)
);
--> statement-breakpoint
INSERT INTO `__new_reference_attached`(`id`, `author`, `at_time`, `about_kind`, `about_id`, `reference_location`, `reference_blob`, `reference_says_what`) SELECT `id`, `author`, `at_time`, `about_kind`, `about_id`, `reference_location`, `reference_blob`, `reference_says_what` FROM `reference_attached`;--> statement-breakpoint
DROP TABLE `reference_attached`;--> statement-breakpoint
ALTER TABLE `__new_reference_attached` RENAME TO `reference_attached`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_row_blocked` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`blocked_kind` text NOT NULL,
	`blocked_id` text NOT NULL,
	`blocked_by_kind` text NOT NULL,
	`blocked_by_id` text NOT NULL,
	`blocked_because` text,
	CONSTRAINT "row_blocked_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "row_blocked_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "row_blocked_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "row_blocked_blocked_kind" CHECK("blocked_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikRelatesTo', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "row_blocked_blocked_id" CHECK(typeof("blocked_id") = 'text' AND length("blocked_id") > 0),
	CONSTRAINT "row_blocked_blocked_by_kind" CHECK("blocked_by_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikRelatesTo', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "row_blocked_blocked_by_id" CHECK(typeof("blocked_by_id") = 'text' AND length("blocked_by_id") > 0),
	CONSTRAINT "row_blocked_blocked_because" CHECK("blocked_because" IS NULL OR (typeof("blocked_because") = 'text' AND length("blocked_because") > 0))
);
--> statement-breakpoint
INSERT INTO `__new_row_blocked`(`id`, `author`, `at_time`, `blocked_kind`, `blocked_id`, `blocked_by_kind`, `blocked_by_id`, `blocked_because`) SELECT `id`, `author`, `at_time`, `blocked_kind`, `blocked_id`, `blocked_by_kind`, `blocked_by_id`, `blocked_because` FROM `row_blocked`;--> statement-breakpoint
DROP TABLE `row_blocked`;--> statement-breakpoint
ALTER TABLE `__new_row_blocked` RENAME TO `row_blocked`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_row_labelled` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`about_kind` text NOT NULL,
	`about_id` text NOT NULL,
	`label` text NOT NULL,
	`labels_blob` text NOT NULL,
	`labelled_at_entry` integer NOT NULL,
	`labelled_because` text,
	CONSTRAINT "row_labelled_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "row_labelled_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "row_labelled_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "row_labelled_about_kind" CHECK("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikRelatesTo', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "row_labelled_about_id" CHECK(typeof("about_id") = 'text' AND length("about_id") > 0),
	CONSTRAINT "row_labelled_label" CHECK(typeof("label") = 'text' AND length("label") > 0),
	CONSTRAINT "row_labelled_labels_blob" CHECK(typeof("labels_blob") = 'text' AND length("labels_blob") > 0),
	CONSTRAINT "row_labelled_labelled_at_entry" CHECK(typeof("labelled_at_entry") = 'integer' AND "labelled_at_entry" IN (0, 1)),
	CONSTRAINT "row_labelled_labelled_because" CHECK("labelled_because" IS NULL OR (typeof("labelled_because") = 'text' AND length("labelled_because") > 0))
);
--> statement-breakpoint
INSERT INTO `__new_row_labelled`(`id`, `author`, `at_time`, `about_kind`, `about_id`, `label`, `labels_blob`, `labelled_at_entry`, `labelled_because`) SELECT `id`, `author`, `at_time`, `about_kind`, `about_id`, `label`, `labels_blob`, `labelled_at_entry`, `labelled_because` FROM `row_labelled`;--> statement-breakpoint
DROP TABLE `row_labelled`;--> statement-breakpoint
ALTER TABLE `__new_row_labelled` RENAME TO `row_labelled`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_row_settled` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`about_kind` text NOT NULL,
	`about_id` text NOT NULL,
	`settled_how` text NOT NULL,
	`fixed_in_commit` text,
	`moved_to_slice_id` text,
	`duplicates_id` text,
	`settled_because` text,
	CONSTRAINT "row_settled_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "row_settled_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "row_settled_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "row_settled_about_kind" CHECK("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikRelatesTo', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "row_settled_about_id" CHECK(typeof("about_id") = 'text' AND length("about_id") > 0),
	CONSTRAINT "row_settled_settled_how" CHECK("settled_how" IN ('fixed', 'moved-to-a-slice', 'duplicate', 'dropped', 'accepted', 'answered')),
	CONSTRAINT "row_settled_fixed_in_commit" CHECK("fixed_in_commit" IS NULL OR (typeof("fixed_in_commit") = 'text' AND length("fixed_in_commit") > 0)),
	CONSTRAINT "row_settled_moved_to_slice_id" CHECK("moved_to_slice_id" IS NULL OR (typeof("moved_to_slice_id") = 'text' AND length("moved_to_slice_id") > 0)),
	CONSTRAINT "row_settled_duplicates_id" CHECK("duplicates_id" IS NULL OR (typeof("duplicates_id") = 'text' AND length("duplicates_id") > 0)),
	CONSTRAINT "row_settled_settled_because" CHECK("settled_because" IS NULL OR (typeof("settled_because") = 'text' AND length("settled_because") > 0))
);
--> statement-breakpoint
INSERT INTO `__new_row_settled`(`id`, `author`, `at_time`, `about_kind`, `about_id`, `settled_how`, `fixed_in_commit`, `moved_to_slice_id`, `duplicates_id`, `settled_because`) SELECT `id`, `author`, `at_time`, `about_kind`, `about_id`, `settled_how`, `fixed_in_commit`, `moved_to_slice_id`, `duplicates_id`, `settled_because` FROM `row_settled`;--> statement-breakpoint
DROP TABLE `row_settled`;--> statement-breakpoint
ALTER TABLE `__new_row_settled` RENAME TO `row_settled`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_run_started` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`run_kind` text NOT NULL,
	`about_kind` text,
	`about_id` text,
	`at_commit` text NOT NULL,
	`stages_location` text,
	`stages_blob` text,
	`targets_typed` text,
	`cache_ignored` integer NOT NULL,
	`machine_name` text NOT NULL,
	`worktree_name` text NOT NULL,
	CONSTRAINT "run_started_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "run_started_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "run_started_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "run_started_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "run_started_run_kind" CHECK("run_kind" IN ('check', 'candidate-build', 'migration', 'command-block')),
	CONSTRAINT "run_started_about_kind" CHECK("about_kind" IS NULL OR ("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikRelatesTo', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded'))),
	CONSTRAINT "run_started_about_id" CHECK("about_id" IS NULL OR (typeof("about_id") = 'text' AND length("about_id") > 0)),
	CONSTRAINT "run_started_at_commit" CHECK(typeof("at_commit") = 'text' AND length("at_commit") > 0),
	CONSTRAINT "run_started_stages_location" CHECK("stages_location" IS NULL OR (typeof("stages_location") = 'text' AND length("stages_location") > 0)),
	CONSTRAINT "run_started_stages_blob" CHECK("stages_blob" IS NULL OR (typeof("stages_blob") = 'text' AND length("stages_blob") > 0)),
	CONSTRAINT "run_started_targets_typed" CHECK("targets_typed" IS NULL OR (typeof("targets_typed") = 'text' AND length("targets_typed") > 0)),
	CONSTRAINT "run_started_cache_ignored" CHECK(typeof("cache_ignored") = 'integer' AND "cache_ignored" IN (0, 1)),
	CONSTRAINT "run_started_machine_name" CHECK(typeof("machine_name") = 'text' AND length("machine_name") > 0),
	CONSTRAINT "run_started_worktree_name" CHECK(typeof("worktree_name") = 'text' AND length("worktree_name") > 0)
);
--> statement-breakpoint
INSERT INTO `__new_run_started`(`id`, `author`, `repo_id`, `at_time`, `run_kind`, `about_kind`, `about_id`, `at_commit`, `stages_location`, `stages_blob`, `targets_typed`, `cache_ignored`, `machine_name`, `worktree_name`) SELECT `id`, `author`, `repo_id`, `at_time`, `run_kind`, `about_kind`, `about_id`, `at_commit`, `stages_location`, `stages_blob`, `targets_typed`, `cache_ignored`, `machine_name`, `worktree_name` FROM `run_started`;--> statement-breakpoint
DROP TABLE `run_started`;--> statement-breakpoint
ALTER TABLE `__new_run_started` RENAME TO `run_started`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_slik_highlighted` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`slik_id` text NOT NULL,
	`highlighted_text` text,
	`about_kind` text,
	`about_id` text,
	CONSTRAINT "slik_highlighted_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slik_highlighted_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slik_highlighted_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slik_highlighted_slik_id" CHECK(typeof("slik_id") = 'text' AND length("slik_id") > 0),
	CONSTRAINT "slik_highlighted_highlighted_text" CHECK("highlighted_text" IS NULL OR (typeof("highlighted_text") = 'text' AND length("highlighted_text") > 0)),
	CONSTRAINT "slik_highlighted_about_kind" CHECK("about_kind" IS NULL OR ("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikRelatesTo', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded'))),
	CONSTRAINT "slik_highlighted_about_id" CHECK("about_id" IS NULL OR (typeof("about_id") = 'text' AND length("about_id") > 0))
);
--> statement-breakpoint
INSERT INTO `__new_slik_highlighted`(`id`, `author`, `at_time`, `slik_id`, `highlighted_text`, `about_kind`, `about_id`) SELECT `id`, `author`, `at_time`, `slik_id`, `highlighted_text`, `about_kind`, `about_id` FROM `slik_highlighted`;--> statement-breakpoint
DROP TABLE `slik_highlighted`;--> statement-breakpoint
ALTER TABLE `__new_slik_highlighted` RENAME TO `slik_highlighted`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP TABLE `slik_answers`;