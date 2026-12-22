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
	CONSTRAINT "measured_measure_unit" CHECK("measure_unit" IN ('ms', 'bytes', 'tokens', 'count', 'percent')),
	CONSTRAINT "measured_measured_by" CHECK("measured_by" IN ('daily', 'hook', 'by-hand', 'dalbo')),
	CONSTRAINT "measured_from_slik_id" CHECK("from_slik_id" IS NULL OR (typeof("from_slik_id") = 'text' AND length("from_slik_id") > 0)),
	CONSTRAINT "measured_from_slik_named" CHECK("from_slik_named" IS NULL OR (typeof("from_slik_named") = 'text' AND length("from_slik_named") > 0))
);
--> statement-breakpoint
INSERT INTO `__new_measured`(`id`, `author`, `repo_id`, `at_time`, `about_kind`, `about_id`, `measure_name`, `measured_value`, `measure_unit`, `measured_by`, `from_slik_id`, `from_slik_named`) SELECT `id`, `author`, `repo_id`, `at_time`, `about_kind`, `about_id`, `measure_name`, `measured_value`, `measure_unit`, `measured_by`, `from_slik_id`, `from_slik_named` FROM `measured`;--> statement-breakpoint
DROP TABLE `measured`;--> statement-breakpoint
ALTER TABLE `__new_measured` RENAME TO `measured`;--> statement-breakpoint
PRAGMA foreign_keys=ON;