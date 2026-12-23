CREATE TABLE `agent_added` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`agent_name` text NOT NULL,
	`agent_kind` text NOT NULL,
	CONSTRAINT "agent_added_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "agent_added_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "agent_added_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "agent_added_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "agent_added_agent_name" CHECK(typeof("agent_name") = 'text' AND length("agent_name") > 0),
	CONSTRAINT "agent_added_agent_kind" CHECK("agent_kind" IN ('person', 'clanker'))
);
--> statement-breakpoint
CREATE TABLE `branch_merged_into_slice` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`merged_in_branch_name` text NOT NULL,
	CONSTRAINT "branch_merged_into_slice_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "branch_merged_into_slice_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "branch_merged_into_slice_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "branch_merged_into_slice_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "branch_merged_into_slice_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "branch_merged_into_slice_merged_in_branch_name" CHECK(typeof("merged_in_branch_name") = 'text' AND length("merged_in_branch_name") > 0)
);
--> statement-breakpoint
CREATE TABLE `candidate_abandoned` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`candidate_id` text NOT NULL,
	`abandoned_because` text NOT NULL,
	CONSTRAINT "candidate_abandoned_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "candidate_abandoned_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "candidate_abandoned_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "candidate_abandoned_candidate_id" CHECK(typeof("candidate_id") = 'text' AND length("candidate_id") > 0),
	CONSTRAINT "candidate_abandoned_abandoned_because" CHECK(typeof("abandoned_because") = 'text' AND length("abandoned_because") > 0)
);
--> statement-breakpoint
CREATE TABLE `candidate_included` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`candidate_id` text NOT NULL,
	`merge_request_id` text NOT NULL,
	CONSTRAINT "candidate_included_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "candidate_included_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "candidate_included_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "candidate_included_candidate_id" CHECK(typeof("candidate_id") = 'text' AND length("candidate_id") > 0),
	CONSTRAINT "candidate_included_merge_request_id" CHECK(typeof("merge_request_id") = 'text' AND length("merge_request_id") > 0)
);
--> statement-breakpoint
CREATE TABLE `candidate_landing_tried` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`candidate_id` text NOT NULL,
	`landing_outcome` text NOT NULL,
	`error_message` text,
	`target_now_at_commit` text NOT NULL,
	CONSTRAINT "candidate_landing_tried_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "candidate_landing_tried_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "candidate_landing_tried_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "candidate_landing_tried_candidate_id" CHECK(typeof("candidate_id") = 'text' AND length("candidate_id") > 0),
	CONSTRAINT "candidate_landing_tried_landing_outcome" CHECK("landing_outcome" IN ('target-fast-forwarded-to-candidate', 'landing-refused-target-unchanged')),
	CONSTRAINT "candidate_landing_tried_error_message" CHECK("error_message" IS NULL OR (typeof("error_message") = 'text' AND length("error_message") > 0)),
	CONSTRAINT "candidate_landing_tried_target_now_at_commit" CHECK(typeof("target_now_at_commit") = 'text' AND length("target_now_at_commit") > 0)
);
--> statement-breakpoint
CREATE TABLE `candidate_proposed` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`target_branch_name` text NOT NULL,
	`target_base_commit` text NOT NULL,
	`candidate_branch_name` text NOT NULL,
	`merge_message` text NOT NULL,
	`retries_candidate_id` text,
	CONSTRAINT "candidate_proposed_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "candidate_proposed_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "candidate_proposed_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "candidate_proposed_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "candidate_proposed_target_branch_name" CHECK(typeof("target_branch_name") = 'text' AND length("target_branch_name") > 0),
	CONSTRAINT "candidate_proposed_target_base_commit" CHECK(typeof("target_base_commit") = 'text' AND length("target_base_commit") > 0),
	CONSTRAINT "candidate_proposed_candidate_branch_name" CHECK(typeof("candidate_branch_name") = 'text' AND length("candidate_branch_name") > 0),
	CONSTRAINT "candidate_proposed_merge_message" CHECK(typeof("merge_message") = 'text' AND length("merge_message") > 0),
	CONSTRAINT "candidate_proposed_retries_candidate_id" CHECK("retries_candidate_id" IS NULL OR (typeof("retries_candidate_id") = 'text' AND length("retries_candidate_id") > 0))
);
--> statement-breakpoint
CREATE TABLE `candidate_ready_to_land` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`candidate_id` text NOT NULL,
	`run_id` text NOT NULL,
	`merge_commit` text NOT NULL,
	`records_commit` text,
	CONSTRAINT "candidate_ready_to_land_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "candidate_ready_to_land_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "candidate_ready_to_land_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "candidate_ready_to_land_candidate_id" CHECK(typeof("candidate_id") = 'text' AND length("candidate_id") > 0),
	CONSTRAINT "candidate_ready_to_land_run_id" CHECK(typeof("run_id") = 'text' AND length("run_id") > 0),
	CONSTRAINT "candidate_ready_to_land_merge_commit" CHECK(typeof("merge_commit") = 'text' AND length("merge_commit") > 0),
	CONSTRAINT "candidate_ready_to_land_records_commit" CHECK("records_commit" IS NULL OR (typeof("records_commit") = 'text' AND length("records_commit") > 0))
);
--> statement-breakpoint
CREATE TABLE `command_ran` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`command_name` text,
	`command_typed` text NOT NULL,
	`resolved_to_command` text,
	`catalog_blob` text,
	`in_run_id` text,
	`asked_by_agent` text,
	`handled_by` text NOT NULL,
	`command_outcome` text NOT NULL,
	`refusal_code` text,
	`duration_ms` integer NOT NULL,
	`started_at` text NOT NULL,
	`prompted_by_slik_id` text,
	`invoked_because` text,
	`dalbo_version` text NOT NULL,
	`model_name` text,
	`machine_name` text NOT NULL,
	`tokens_in` integer,
	`tokens_cache_written` integer,
	`tokens_cache_read` integer,
	`tokens_out` integer,
	`output_location` text,
	`output_blob` text,
	CONSTRAINT "command_ran_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "command_ran_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "command_ran_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "command_ran_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "command_ran_command_name" CHECK("command_name" IS NULL OR (typeof("command_name") = 'text' AND length("command_name") > 0)),
	CONSTRAINT "command_ran_command_typed" CHECK(typeof("command_typed") = 'text' AND length("command_typed") > 0),
	CONSTRAINT "command_ran_resolved_to_command" CHECK("resolved_to_command" IS NULL OR (typeof("resolved_to_command") = 'text' AND length("resolved_to_command") > 0)),
	CONSTRAINT "command_ran_catalog_blob" CHECK("catalog_blob" IS NULL OR (typeof("catalog_blob") = 'text' AND length("catalog_blob") > 0)),
	CONSTRAINT "command_ran_in_run_id" CHECK("in_run_id" IS NULL OR (typeof("in_run_id") = 'text' AND length("in_run_id") > 0)),
	CONSTRAINT "command_ran_asked_by_agent" CHECK("asked_by_agent" IS NULL OR (typeof("asked_by_agent") = 'text' AND length("asked_by_agent") > 0)),
	CONSTRAINT "command_ran_handled_by" CHECK("handled_by" IN ('dalbo', 'clanker-by-hand')),
	CONSTRAINT "command_ran_command_outcome" CHECK("command_outcome" IN ('done', 'refused', 'failed')),
	CONSTRAINT "command_ran_refusal_code" CHECK("refusal_code" IS NULL OR (typeof("refusal_code") = 'text' AND length("refusal_code") > 0)),
	CONSTRAINT "command_ran_duration_ms" CHECK(typeof("duration_ms") = 'integer' AND "duration_ms" >= 0),
	CONSTRAINT "command_ran_started_at" CHECK(typeof("started_at") = 'text' AND length("started_at") > 0),
	CONSTRAINT "command_ran_prompted_by_slik_id" CHECK("prompted_by_slik_id" IS NULL OR (typeof("prompted_by_slik_id") = 'text' AND length("prompted_by_slik_id") > 0)),
	CONSTRAINT "command_ran_invoked_because" CHECK("invoked_because" IS NULL OR (typeof("invoked_because") = 'text' AND length("invoked_because") > 0)),
	CONSTRAINT "command_ran_dalbo_version" CHECK(typeof("dalbo_version") = 'text' AND length("dalbo_version") > 0),
	CONSTRAINT "command_ran_model_name" CHECK("model_name" IS NULL OR (typeof("model_name") = 'text' AND length("model_name") > 0)),
	CONSTRAINT "command_ran_machine_name" CHECK(typeof("machine_name") = 'text' AND length("machine_name") > 0),
	CONSTRAINT "command_ran_tokens_in" CHECK("tokens_in" IS NULL OR (typeof("tokens_in") = 'integer' AND "tokens_in" >= 0)),
	CONSTRAINT "command_ran_tokens_cache_written" CHECK("tokens_cache_written" IS NULL OR (typeof("tokens_cache_written") = 'integer' AND "tokens_cache_written" >= 0)),
	CONSTRAINT "command_ran_tokens_cache_read" CHECK("tokens_cache_read" IS NULL OR (typeof("tokens_cache_read") = 'integer' AND "tokens_cache_read" >= 0)),
	CONSTRAINT "command_ran_tokens_out" CHECK("tokens_out" IS NULL OR (typeof("tokens_out") = 'integer' AND "tokens_out" >= 0)),
	CONSTRAINT "command_ran_output_location" CHECK("output_location" IS NULL OR (typeof("output_location") = 'text' AND length("output_location") > 0)),
	CONSTRAINT "command_ran_output_blob" CHECK("output_blob" IS NULL OR (typeof("output_blob") = 'text' AND length("output_blob") > 0))
);
--> statement-breakpoint
CREATE TABLE `measured` (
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
	CONSTRAINT "measured_about_kind" CHECK("about_kind" IS NULL OR ("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikAnswers', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded'))),
	CONSTRAINT "measured_about_id" CHECK("about_id" IS NULL OR (typeof("about_id") = 'text' AND length("about_id") > 0)),
	CONSTRAINT "measured_measure_name" CHECK(typeof("measure_name") = 'text' AND length("measure_name") > 0),
	CONSTRAINT "measured_measured_value" CHECK(typeof("measured_value") = 'integer' AND "measured_value" >= 0),
	CONSTRAINT "measured_measure_unit" CHECK("measure_unit" IN ('ms', 'bytes', 'tokens', 'count')),
	CONSTRAINT "measured_measured_by" CHECK("measured_by" IN ('daily', 'hook', 'by-hand')),
	CONSTRAINT "measured_from_slik_id" CHECK("from_slik_id" IS NULL OR (typeof("from_slik_id") = 'text' AND length("from_slik_id") > 0)),
	CONSTRAINT "measured_from_slik_named" CHECK("from_slik_named" IS NULL OR (typeof("from_slik_named") = 'text' AND length("from_slik_named") > 0))
);
--> statement-breakpoint
CREATE TABLE `merge_requested` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`slice_branch_name` text NOT NULL,
	`at_commit` text NOT NULL,
	`merge_risk` text NOT NULL,
	`check_run_id` text,
	`no_check_run_reason` text,
	`behind_because` text,
	`note` text,
	CONSTRAINT "merge_requested_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "merge_requested_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "merge_requested_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "merge_requested_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "merge_requested_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "merge_requested_slice_branch_name" CHECK(typeof("slice_branch_name") = 'text' AND length("slice_branch_name") > 0),
	CONSTRAINT "merge_requested_at_commit" CHECK(typeof("at_commit") = 'text' AND length("at_commit") > 0),
	CONSTRAINT "merge_requested_merge_risk" CHECK("merge_risk" IN ('low', 'medium', 'high')),
	CONSTRAINT "merge_requested_check_run_id" CHECK("check_run_id" IS NULL OR (typeof("check_run_id") = 'text' AND length("check_run_id") > 0)),
	CONSTRAINT "merge_requested_no_check_run_reason" CHECK("no_check_run_reason" IS NULL OR ("no_check_run_reason" IN ('docs-only', 'runs-not-recorded-yet'))),
	CONSTRAINT "merge_requested_behind_because" CHECK("behind_because" IS NULL OR (typeof("behind_because") = 'text' AND length("behind_because") > 0)),
	CONSTRAINT "merge_requested_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `merge_review_asked` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`merge_request_id` text NOT NULL,
	`reviewer_asked` text NOT NULL,
	`asked_because` text,
	CONSTRAINT "merge_review_asked_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "merge_review_asked_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "merge_review_asked_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "merge_review_asked_merge_request_id" CHECK(typeof("merge_request_id") = 'text' AND length("merge_request_id") > 0),
	CONSTRAINT "merge_review_asked_reviewer_asked" CHECK(typeof("reviewer_asked") = 'text' AND length("reviewer_asked") > 0),
	CONSTRAINT "merge_review_asked_asked_because" CHECK("asked_because" IS NULL OR (typeof("asked_because") = 'text' AND length("asked_because") > 0))
);
--> statement-breakpoint
CREATE TABLE `merge_reviewed` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`merge_request_id` text NOT NULL,
	`read_from_commit` text NOT NULL,
	`at_commit` text NOT NULL,
	`review_verdict` text NOT NULL,
	`doc_location` text,
	`doc_blob` text,
	`note` text,
	CONSTRAINT "merge_reviewed_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "merge_reviewed_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "merge_reviewed_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "merge_reviewed_merge_request_id" CHECK(typeof("merge_request_id") = 'text' AND length("merge_request_id") > 0),
	CONSTRAINT "merge_reviewed_read_from_commit" CHECK(typeof("read_from_commit") = 'text' AND length("read_from_commit") > 0),
	CONSTRAINT "merge_reviewed_at_commit" CHECK(typeof("at_commit") = 'text' AND length("at_commit") > 0),
	CONSTRAINT "merge_reviewed_review_verdict" CHECK("review_verdict" IN ('approved', 'approved-with-findings', 'approved-with-findings-another-look-asked', 'changes-asked')),
	CONSTRAINT "merge_reviewed_doc_location" CHECK("doc_location" IS NULL OR (typeof("doc_location") = 'text' AND length("doc_location") > 0)),
	CONSTRAINT "merge_reviewed_doc_blob" CHECK("doc_blob" IS NULL OR (typeof("doc_blob") = 'text' AND length("doc_blob") > 0)),
	CONSTRAINT "merge_reviewed_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `plan_approved` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`plan_part_name` text NOT NULL,
	`doc_blob` text NOT NULL,
	`at_commit` text NOT NULL,
	CONSTRAINT "plan_approved_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "plan_approved_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "plan_approved_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "plan_approved_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "plan_approved_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "plan_approved_plan_part_name" CHECK("plan_part_name" IN ('small-slice-plan', 'design', 'implementation', 'verification')),
	CONSTRAINT "plan_approved_doc_blob" CHECK(typeof("doc_blob") = 'text' AND length("doc_blob") > 0),
	CONSTRAINT "plan_approved_at_commit" CHECK(typeof("at_commit") = 'text' AND length("at_commit") > 0)
);
--> statement-breakpoint
CREATE TABLE `plan_part_written` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`plan_part_name` text NOT NULL,
	`doc_location` text NOT NULL,
	`doc_blob` text NOT NULL,
	`plan_author` text NOT NULL,
	CONSTRAINT "plan_part_written_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "plan_part_written_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "plan_part_written_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "plan_part_written_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "plan_part_written_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "plan_part_written_plan_part_name" CHECK("plan_part_name" IN ('small-slice-plan', 'design', 'implementation', 'verification')),
	CONSTRAINT "plan_part_written_doc_location" CHECK(typeof("doc_location") = 'text' AND length("doc_location") > 0),
	CONSTRAINT "plan_part_written_doc_blob" CHECK(typeof("doc_blob") = 'text' AND length("doc_blob") > 0),
	CONSTRAINT "plan_part_written_plan_author" CHECK(typeof("plan_author") = 'text' AND length("plan_author") > 0)
);
--> statement-breakpoint
CREATE TABLE `reference_attached` (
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
	CONSTRAINT "reference_attached_about_kind" CHECK("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikAnswers', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "reference_attached_about_id" CHECK(typeof("about_id") = 'text' AND length("about_id") > 0),
	CONSTRAINT "reference_attached_reference_location" CHECK(typeof("reference_location") = 'text' AND length("reference_location") > 0),
	CONSTRAINT "reference_attached_reference_blob" CHECK("reference_blob" IS NULL OR (typeof("reference_blob") = 'text' AND length("reference_blob") > 0)),
	CONSTRAINT "reference_attached_reference_says_what" CHECK(typeof("reference_says_what") = 'text' AND length("reference_says_what") > 0)
);
--> statement-breakpoint
CREATE TABLE `repo_named` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`repo_name` text NOT NULL,
	CONSTRAINT "repo_named_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "repo_named_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "repo_named_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "repo_named_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "repo_named_repo_name" CHECK(typeof("repo_name") = 'text' AND length("repo_name") > 0)
);
--> statement-breakpoint
CREATE TABLE `row_blocked` (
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
	CONSTRAINT "row_blocked_blocked_kind" CHECK("blocked_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikAnswers', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "row_blocked_blocked_id" CHECK(typeof("blocked_id") = 'text' AND length("blocked_id") > 0),
	CONSTRAINT "row_blocked_blocked_by_kind" CHECK("blocked_by_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikAnswers', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "row_blocked_blocked_by_id" CHECK(typeof("blocked_by_id") = 'text' AND length("blocked_by_id") > 0),
	CONSTRAINT "row_blocked_blocked_because" CHECK("blocked_because" IS NULL OR (typeof("blocked_because") = 'text' AND length("blocked_because") > 0))
);
--> statement-breakpoint
CREATE TABLE `row_labelled` (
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
	CONSTRAINT "row_labelled_about_kind" CHECK("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikAnswers', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "row_labelled_about_id" CHECK(typeof("about_id") = 'text' AND length("about_id") > 0),
	CONSTRAINT "row_labelled_label" CHECK(typeof("label") = 'text' AND length("label") > 0),
	CONSTRAINT "row_labelled_labels_blob" CHECK(typeof("labels_blob") = 'text' AND length("labels_blob") > 0),
	CONSTRAINT "row_labelled_labelled_at_entry" CHECK(typeof("labelled_at_entry") = 'integer' AND "labelled_at_entry" IN (0, 1)),
	CONSTRAINT "row_labelled_labelled_because" CHECK("labelled_because" IS NULL OR (typeof("labelled_because") = 'text' AND length("labelled_because") > 0))
);
--> statement-breakpoint
CREATE TABLE `row_settled` (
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
	CONSTRAINT "row_settled_about_kind" CHECK("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikAnswers', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded')),
	CONSTRAINT "row_settled_about_id" CHECK(typeof("about_id") = 'text' AND length("about_id") > 0),
	CONSTRAINT "row_settled_settled_how" CHECK("settled_how" IN ('fixed', 'moved-to-a-slice', 'duplicate', 'dropped', 'accepted', 'answered')),
	CONSTRAINT "row_settled_fixed_in_commit" CHECK("fixed_in_commit" IS NULL OR (typeof("fixed_in_commit") = 'text' AND length("fixed_in_commit") > 0)),
	CONSTRAINT "row_settled_moved_to_slice_id" CHECK("moved_to_slice_id" IS NULL OR (typeof("moved_to_slice_id") = 'text' AND length("moved_to_slice_id") > 0)),
	CONSTRAINT "row_settled_duplicates_id" CHECK("duplicates_id" IS NULL OR (typeof("duplicates_id") = 'text' AND length("duplicates_id") > 0)),
	CONSTRAINT "row_settled_settled_because" CHECK("settled_because" IS NULL OR (typeof("settled_because") = 'text' AND length("settled_because") > 0))
);
--> statement-breakpoint
CREATE TABLE `row_unblocked` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`block_id` text NOT NULL,
	`unblocked_because` text NOT NULL,
	CONSTRAINT "row_unblocked_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "row_unblocked_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "row_unblocked_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "row_unblocked_block_id" CHECK(typeof("block_id") = 'text' AND length("block_id") > 0),
	CONSTRAINT "row_unblocked_unblocked_because" CHECK(typeof("unblocked_because") = 'text' AND length("unblocked_because") > 0)
);
--> statement-breakpoint
CREATE TABLE `run_ended` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`run_id` text NOT NULL,
	`run_outcome` text NOT NULL,
	`failed_at_stage` text,
	`error_message` text,
	`duration_ms` integer NOT NULL,
	`saved_by_cache_ms` integer,
	`report_location` text,
	`report_blob` text,
	CONSTRAINT "run_ended_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "run_ended_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "run_ended_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "run_ended_run_id" CHECK(typeof("run_id") = 'text' AND length("run_id") > 0),
	CONSTRAINT "run_ended_run_outcome" CHECK("run_outcome" IN ('every-stage-passed', 'failed-at-a-stage', 'unable-to-run', 'stopped')),
	CONSTRAINT "run_ended_failed_at_stage" CHECK("failed_at_stage" IS NULL OR (typeof("failed_at_stage") = 'text' AND length("failed_at_stage") > 0)),
	CONSTRAINT "run_ended_error_message" CHECK("error_message" IS NULL OR (typeof("error_message") = 'text' AND length("error_message") > 0)),
	CONSTRAINT "run_ended_duration_ms" CHECK(typeof("duration_ms") = 'integer' AND "duration_ms" >= 0),
	CONSTRAINT "run_ended_saved_by_cache_ms" CHECK("saved_by_cache_ms" IS NULL OR (typeof("saved_by_cache_ms") = 'integer' AND "saved_by_cache_ms" >= 0)),
	CONSTRAINT "run_ended_report_location" CHECK("report_location" IS NULL OR (typeof("report_location") = 'text' AND length("report_location") > 0)),
	CONSTRAINT "run_ended_report_blob" CHECK("report_blob" IS NULL OR (typeof("report_blob") = 'text' AND length("report_blob") > 0))
);
--> statement-breakpoint
CREATE TABLE `run_stage_reached` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`run_id` text NOT NULL,
	`stage_name` text NOT NULL,
	`stage_progress` text NOT NULL,
	CONSTRAINT "run_stage_reached_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "run_stage_reached_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "run_stage_reached_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "run_stage_reached_run_id" CHECK(typeof("run_id") = 'text' AND length("run_id") > 0),
	CONSTRAINT "run_stage_reached_stage_name" CHECK(typeof("stage_name") = 'text' AND length("stage_name") > 0),
	CONSTRAINT "run_stage_reached_stage_progress" CHECK("stage_progress" IN ('stage-started', 'stage-passed', 'stage-failed', 'stage-skipped-not-needed'))
);
--> statement-breakpoint
CREATE TABLE `run_started` (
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
	CONSTRAINT "run_started_about_kind" CHECK("about_kind" IS NULL OR ("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikAnswers', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded'))),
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
CREATE TABLE `slice_added` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`slice_name` text NOT NULL,
	`parent_slice_id` text,
	CONSTRAINT "slice_added_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slice_added_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_added_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "slice_added_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slice_added_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "slice_added_slice_name" CHECK(typeof("slice_name") = 'text' AND length("slice_name") > 0),
	CONSTRAINT "slice_added_parent_slice_id" CHECK("parent_slice_id" IS NULL OR (typeof("parent_slice_id") = 'text' AND length("parent_slice_id") > 0))
);
--> statement-breakpoint
CREATE TABLE `slice_owner_set` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`slice_owner` text NOT NULL,
	`note` text,
	CONSTRAINT "slice_owner_set_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slice_owner_set_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_owner_set_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "slice_owner_set_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slice_owner_set_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "slice_owner_set_slice_owner" CHECK(typeof("slice_owner") = 'text' AND length("slice_owner") > 0),
	CONSTRAINT "slice_owner_set_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `slice_started_on_branch` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`slice_branch_name` text NOT NULL,
	`starts_from_branch_name` text NOT NULL,
	`doc_location` text,
	`doc_blob` text,
	`plan_drafted_in` text,
	CONSTRAINT "slice_started_on_branch_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slice_started_on_branch_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_started_on_branch_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "slice_started_on_branch_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slice_started_on_branch_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "slice_started_on_branch_slice_branch_name" CHECK(typeof("slice_branch_name") = 'text' AND length("slice_branch_name") > 0),
	CONSTRAINT "slice_started_on_branch_starts_from_branch_name" CHECK(typeof("starts_from_branch_name") = 'text' AND length("starts_from_branch_name") > 0),
	CONSTRAINT "slice_started_on_branch_doc_location" CHECK("doc_location" IS NULL OR (typeof("doc_location") = 'text' AND length("doc_location") > 0)),
	CONSTRAINT "slice_started_on_branch_doc_blob" CHECK("doc_blob" IS NULL OR (typeof("doc_blob") = 'text' AND length("doc_blob") > 0)),
	CONSTRAINT "slice_started_on_branch_plan_drafted_in" CHECK("plan_drafted_in" IS NULL OR (typeof("plan_drafted_in") = 'text' AND length("plan_drafted_in") > 0))
);
--> statement-breakpoint
CREATE TABLE `slice_state_set` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`slice_state` text NOT NULL,
	`state_reason` text,
	`at_commit` text,
	`note` text,
	CONSTRAINT "slice_state_set_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slice_state_set_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_state_set_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "slice_state_set_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slice_state_set_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "slice_state_set_slice_state" CHECK(typeof("slice_state") = 'text' AND length("slice_state") > 0),
	CONSTRAINT "slice_state_set_state_reason" CHECK("state_reason" IS NULL OR ("state_reason" IN ('picked-up', 'landed', 'folded-into-another-slice', 'parked', 'waiting-on-a-dependency'))),
	CONSTRAINT "slice_state_set_at_commit" CHECK("at_commit" IS NULL OR (typeof("at_commit") = 'text' AND length("at_commit") > 0)),
	CONSTRAINT "slice_state_set_note" CHECK("note" IS NULL OR (typeof("note") = 'text' AND length("note") > 0))
);
--> statement-breakpoint
CREATE TABLE `slice_workflow_set` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`workflow_name` text NOT NULL,
	`workflows_blob` text NOT NULL,
	`guards_blob` text,
	`changed_because` text,
	CONSTRAINT "slice_workflow_set_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slice_workflow_set_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slice_workflow_set_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "slice_workflow_set_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slice_workflow_set_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "slice_workflow_set_workflow_name" CHECK(typeof("workflow_name") = 'text' AND length("workflow_name") > 0),
	CONSTRAINT "slice_workflow_set_workflows_blob" CHECK(typeof("workflows_blob") = 'text' AND length("workflows_blob") > 0),
	CONSTRAINT "slice_workflow_set_guards_blob" CHECK("guards_blob" IS NULL OR (typeof("guards_blob") = 'text' AND length("guards_blob") > 0)),
	CONSTRAINT "slice_workflow_set_changed_because" CHECK("changed_because" IS NULL OR (typeof("changed_because") = 'text' AND length("changed_because") > 0))
);
--> statement-breakpoint
CREATE TABLE `slik_addressed_to` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`slik_id` text NOT NULL,
	`to_agent` text NOT NULL,
	CONSTRAINT "slik_addressed_to_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slik_addressed_to_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slik_addressed_to_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slik_addressed_to_slik_id" CHECK(typeof("slik_id") = 'text' AND length("slik_id") > 0),
	CONSTRAINT "slik_addressed_to_to_agent" CHECK(typeof("to_agent") = 'text' AND length("to_agent") > 0)
);
--> statement-breakpoint
CREATE TABLE `slik_answers` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`slik_id` text NOT NULL,
	`answers_slik_id` text NOT NULL,
	CONSTRAINT "slik_answers_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slik_answers_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slik_answers_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slik_answers_slik_id" CHECK(typeof("slik_id") = 'text' AND length("slik_id") > 0),
	CONSTRAINT "slik_answers_answers_slik_id" CHECK(typeof("answers_slik_id") = 'text' AND length("answers_slik_id") > 0)
);
--> statement-breakpoint
CREATE TABLE `slik_highlighted` (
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
	CONSTRAINT "slik_highlighted_about_kind" CHECK("about_kind" IS NULL OR ("about_kind" IN ('sliceAdded', 'sliceStateSet', 'sliceOwnerSet', 'sliceStartedOnBranch', 'sliceWorkflowSet', 'branchMergedIntoSlice', 'planPartWritten', 'planApproved', 'workDone', 'workAccepted', 'mergeRequested', 'mergeReviewAsked', 'mergeReviewed', 'rowLabelled', 'rowBlocked', 'rowUnblocked', 'rowSettled', 'referenceAttached', 'candidateProposed', 'candidateIncluded', 'candidateReadyToLand', 'candidateAbandoned', 'candidateLandingTried', 'runStarted', 'runStageReached', 'runEnded', 'slikWritten', 'slikAnswers', 'slikAddressedTo', 'slikSeen', 'slikHighlighted', 'commandRan', 'workSpent', 'measured', 'repoNamed', 'agentAdded'))),
	CONSTRAINT "slik_highlighted_about_id" CHECK("about_id" IS NULL OR (typeof("about_id") = 'text' AND length("about_id") > 0))
);
--> statement-breakpoint
CREATE TABLE `slik_seen` (
	`id` text PRIMARY KEY,
	`author` text,
	`at_time` text NOT NULL,
	`slik_id` text NOT NULL,
	`seen_by_agent` text NOT NULL,
	CONSTRAINT "slik_seen_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slik_seen_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slik_seen_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slik_seen_slik_id" CHECK(typeof("slik_id") = 'text' AND length("slik_id") > 0),
	CONSTRAINT "slik_seen_seen_by_agent" CHECK(typeof("seen_by_agent") = 'text' AND length("seen_by_agent") > 0)
);
--> statement-breakpoint
CREATE TABLE `slik_written` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`written_by_agent` text NOT NULL,
	`slik_number` integer NOT NULL,
	`replaces_slik_id` text,
	`slik_text` text NOT NULL,
	CONSTRAINT "slik_written_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "slik_written_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "slik_written_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "slik_written_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "slik_written_written_by_agent" CHECK(typeof("written_by_agent") = 'text' AND length("written_by_agent") > 0),
	CONSTRAINT "slik_written_slik_number" CHECK(typeof("slik_number") = 'integer' AND "slik_number" >= 1),
	CONSTRAINT "slik_written_replaces_slik_id" CHECK("replaces_slik_id" IS NULL OR (typeof("replaces_slik_id") = 'text' AND length("replaces_slik_id") > 0)),
	CONSTRAINT "slik_written_slik_text" CHECK(typeof("slik_text") = 'text' AND length("slik_text") > 0)
);
--> statement-breakpoint
CREATE TABLE `work_accepted` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`slice_branch_name` text NOT NULL,
	`at_commit` text NOT NULL,
	`check_run_id` text,
	`no_check_run_reason` text,
	`still_open` text,
	`said_in_slik_id` text,
	CONSTRAINT "work_accepted_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "work_accepted_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "work_accepted_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "work_accepted_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "work_accepted_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "work_accepted_slice_branch_name" CHECK(typeof("slice_branch_name") = 'text' AND length("slice_branch_name") > 0),
	CONSTRAINT "work_accepted_at_commit" CHECK(typeof("at_commit") = 'text' AND length("at_commit") > 0),
	CONSTRAINT "work_accepted_check_run_id" CHECK("check_run_id" IS NULL OR (typeof("check_run_id") = 'text' AND length("check_run_id") > 0)),
	CONSTRAINT "work_accepted_no_check_run_reason" CHECK("no_check_run_reason" IS NULL OR ("no_check_run_reason" IN ('docs-only', 'runs-not-recorded-yet'))),
	CONSTRAINT "work_accepted_still_open" CHECK("still_open" IS NULL OR (typeof("still_open") = 'text' AND length("still_open") > 0)),
	CONSTRAINT "work_accepted_said_in_slik_id" CHECK("said_in_slik_id" IS NULL OR (typeof("said_in_slik_id") = 'text' AND length("said_in_slik_id") > 0))
);
--> statement-breakpoint
CREATE TABLE `work_done` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`slice_id` text NOT NULL,
	`work_part` text NOT NULL,
	`slice_branch_name` text NOT NULL,
	`at_commit` text NOT NULL,
	`check_run_id` text,
	`no_check_run_reason` text,
	`still_open` text,
	`said_in_slik_id` text,
	CONSTRAINT "work_done_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "work_done_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "work_done_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "work_done_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "work_done_slice_id" CHECK(typeof("slice_id") = 'text' AND length("slice_id") > 0),
	CONSTRAINT "work_done_work_part" CHECK("work_part" IN ('build', 'checks')),
	CONSTRAINT "work_done_slice_branch_name" CHECK(typeof("slice_branch_name") = 'text' AND length("slice_branch_name") > 0),
	CONSTRAINT "work_done_at_commit" CHECK(typeof("at_commit") = 'text' AND length("at_commit") > 0),
	CONSTRAINT "work_done_check_run_id" CHECK("check_run_id" IS NULL OR (typeof("check_run_id") = 'text' AND length("check_run_id") > 0)),
	CONSTRAINT "work_done_no_check_run_reason" CHECK("no_check_run_reason" IS NULL OR ("no_check_run_reason" IN ('docs-only', 'runs-not-recorded-yet'))),
	CONSTRAINT "work_done_still_open" CHECK("still_open" IS NULL OR (typeof("still_open") = 'text' AND length("still_open") > 0)),
	CONSTRAINT "work_done_said_in_slik_id" CHECK("said_in_slik_id" IS NULL OR (typeof("said_in_slik_id") = 'text' AND length("said_in_slik_id") > 0))
);
--> statement-breakpoint
CREATE TABLE `work_spent` (
	`id` text PRIMARY KEY,
	`author` text,
	`repo_id` text NOT NULL,
	`at_time` text NOT NULL,
	`answering_slik_id` text,
	`answering_slik_named` text,
	`turn_kind` text NOT NULL,
	`started_at` text NOT NULL,
	`duration_ms` integer NOT NULL,
	`model_name` text NOT NULL,
	`tokens_in` integer NOT NULL,
	`tokens_cache_written` integer NOT NULL,
	`tokens_cache_read` integer NOT NULL,
	`tokens_out` integer NOT NULL,
	CONSTRAINT "work_spent_id" CHECK(typeof("id") = 'text' AND length("id") > 0),
	CONSTRAINT "work_spent_author" CHECK("author" IS NULL OR (typeof("author") = 'text' AND length("author") > 0)),
	CONSTRAINT "work_spent_repo_id" CHECK(typeof("repo_id") = 'text' AND length("repo_id") > 0),
	CONSTRAINT "work_spent_at_time" CHECK(typeof("at_time") = 'text' AND length("at_time") > 0),
	CONSTRAINT "work_spent_answering_slik_id" CHECK("answering_slik_id" IS NULL OR (typeof("answering_slik_id") = 'text' AND length("answering_slik_id") > 0)),
	CONSTRAINT "work_spent_answering_slik_named" CHECK("answering_slik_named" IS NULL OR (typeof("answering_slik_named") = 'text' AND length("answering_slik_named") > 0)),
	CONSTRAINT "work_spent_turn_kind" CHECK("turn_kind" IN ('reading', 'working', 'replying')),
	CONSTRAINT "work_spent_started_at" CHECK(typeof("started_at") = 'text' AND length("started_at") > 0),
	CONSTRAINT "work_spent_duration_ms" CHECK(typeof("duration_ms") = 'integer' AND "duration_ms" >= 0),
	CONSTRAINT "work_spent_model_name" CHECK(typeof("model_name") = 'text' AND length("model_name") > 0),
	CONSTRAINT "work_spent_tokens_in" CHECK(typeof("tokens_in") = 'integer' AND "tokens_in" >= 0),
	CONSTRAINT "work_spent_tokens_cache_written" CHECK(typeof("tokens_cache_written") = 'integer' AND "tokens_cache_written" >= 0),
	CONSTRAINT "work_spent_tokens_cache_read" CHECK(typeof("tokens_cache_read") = 'integer' AND "tokens_cache_read" >= 0),
	CONSTRAINT "work_spent_tokens_out" CHECK(typeof("tokens_out") = 'integer' AND "tokens_out" >= 0)
);
--> statement-breakpoint
DROP TABLE `slice`;--> statement-breakpoint
DROP TABLE `slice_started`;--> statement-breakpoint
DROP TABLE `slice_update`;