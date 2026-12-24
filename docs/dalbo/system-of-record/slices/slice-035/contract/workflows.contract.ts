import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type Act,
  actSchema,
  type Blob,
  type FileText,
  type Part,
  partSchema,
  purposeSchema,
  reasonSchema,
  type WorkflowName,
  workflowNameSchema,
} from "dalbo-facts";
import type { CommandResult } from "../commands/result.ts";

/**
 * Goes in `packages/dalbo/src/workspace/`.
 *
 * A repo's workflows, the section `sliceWorkflows` of `config.json` (slice-043): each one's parts, the acts each part has, and where a slice is by them.
 * dalbo ships the default, `defaults/workflows.json`; a repo's copy is its own (devalbo, 2026-12-23).
 */

const ONE_LINE_NAME = /^[a-z][a-z0-9 -]{0,39}$/u;
/** A place as `slices` prints it: `design approved`. */
export const placeNameSchema = defaultBranded(
  "PlaceName",
  z.string().regex(ONE_LINE_NAME, "a place is lowercase words, 40 characters at most"),
).schema();
export type PlaceName = Inferred<typeof placeNameSchema>;
export const workflowStageSchema = defaultBranded(
  "WorkflowStage",
  z.string().regex(ONE_LINE_NAME, "a stage is lowercase words, 40 characters at most"),
).schema();
/** One of the works done side by side: a half. */
export const workLineSchema = defaultBranded(
  "WorkLine",
  z.string().regex(/^[a-z][a-z0-9-]{0,39}$/u, "a half is one lowercase word"),
).schema();
export type WorkLine = Inferred<typeof workLineSchema>;
export const headingSchema = defaultBranded("Heading", z.string().min(1)).schema();
export type Heading = Inferred<typeof headingSchema>;

/** A part of a slice: a design, a half's work. */
export const partOfWorkflowSchema = z.strictObject({
  /** `text`, taken by its files' blobs; `work`, by a commit. */
  is: z.enum(["text", "work"]),
  acts: z.array(actSchema).min(1),
  /** The reasons a finding that blocks takes it down by, whatever part it's on. */
  takenDownBy: z.array(reasonSchema).default([]),
  /** Its `.md` has a record of the work, left out of what's agreed (`AgreedText`). A text alone. */
  hasARecord: z.boolean().default(false),
  /** The sections it has to open with, each with something under it. A text alone. */
  opensWith: z.array(headingSchema).default([]),
  /** Handed off only once the full check has passed (`NOT_CHECKED`). Work alone. */
  needsFullCheck: z.boolean().default(false),
  /** For one that's never handed off: the part whose hand-off its sign-off answers. */
  answers: partSchema.nullable().default(null),
  /** Waited for only where the slice's target is `main`: one that lands on its parent has none (cl-ops1/289#2). */
  onlyForMain: z.boolean().default(false),
  /** The purpose subslice whose branch it may be handed off from, beside the slice's own (`BranchesOf`). Work alone. */
  fromBranch: purposeSchema.nullable().default(null),
  /** In no stage: it may be handed off, and says nothing of the place unless it's down. A small slice's verification (cl-rp1/302#1). */
  beside: z.boolean().default(false),
});
export type PartOfWorkflow = Inferred<typeof partOfWorkflowSchema>;

const place = placeNameSchema;
/** Before the work: a design. In order, the first first. */
const beforeSchema = z.strictObject({
  stage: workflowStageSchema,
  parts: z.array(partSchema).min(1),
  /** Counted only where one was ever handed off: a contract. */
  ifThere: z.array(partSchema).default([]),
  places: z.strictObject({ begun: place, "handed-off": place, approved: place }),
});
/** The work, one line of it or several side by side. `plan`: what's approved before the line's work starts, if anything. */
const workStageSchema = z.strictObject({
  stage: workflowStageSchema,
  lines: z
    .array(
      z.strictObject({
        line: workLineSchema.nullable(),
        plan: partSchema.nullable(),
        /** Null where the work is handed off by the next stage's part: a small slice's `joined`. One line alone. */
        work: partSchema.nullable(),
      }),
    )
    .min(1),
  places: z.strictObject({
    /** Null where no line has a plan. */
    planning: place.nullable(),
    building: place,
    /** Null where no line has a part for its work. */
    "handed-off": place.nullable(),
    /** Every line of several handed off, till what's joined is: one place for the slice, in place of each line's own. Null with one line. */
    "all-handed-off": place.nullable().default(null),
  }),
});
/** After it: joined, landing. A place for each act of its parts. */
const afterSchema = z.strictObject({
  stage: workflowStageSchema,
  parts: z.array(partSchema).min(1),
  places: z.partialRecord(actSchema, place),
});
export const workflowSchema = z.strictObject({
  about: z.string().min(1),
  parts: z.partialRecord(partSchema, partOfWorkflowSchema),
  before: z.array(beforeSchema).min(1),
  work: workStageSchema,
  after: z.array(afterSchema).min(1),
});
export type Workflow = Inferred<typeof workflowSchema>;

export const workflowsFileSchema = z.strictObject({
  format: z.literal(2),
  /** The one a slice not started is shown by. */
  untilStarted: workflowNameSchema,
  workflows: z.partialRecord(workflowNameSchema, workflowSchema),
});
export type WorkflowsFile = Inferred<typeof workflowsFileSchema>;

/**
 * What the form can't say, each fault naming its place: `three-part, after 2, landing`. In `contract.md`, "What a
 * workflows file has to hold". Empty where there's nothing wrong.
 */
export const workflowFaultSchema = defaultBranded("WorkflowFault", z.string().min(1)).schema();
export type WorkflowFaults = (
  file: WorkflowsFile,
) => readonly Inferred<typeof workflowFaultSchema>[];

/**
 * A file read: refused `WORKFLOWS_INVALID`, with the first of its faults, or what its JSON or form has wrong. **A write
 * that needs it is refused so; a read says it once, and shows the rest,** so a wrong file never stops the messages that
 * put it right (cl-vk7/334#6).
 */
export type WorkflowsRead = (text: FileText) => CommandResult<WorkflowsFile>;

/**
 * `WorkspaceConfig`'s section `sliceWorkflows`: what's in force now, or that of `config.json` at a blob. Asked once a command for each.
 * **Of an old version its `sliceWorkflows` are read alone,** whatever else is in it: a setting of another section, retired since, would make the
 * whole of it wrong (cl-rp1/459#4). A file with no such section has what dalbo ships, as every section. `WORKFLOWS_MISSING` where a
 * start needs one to name; or where git hasn't the blob, naming it.
 */
export type WorkflowsOfConfig = (version: Blob | "now") => Promise<CommandResult<WorkflowsFile>>;

/** The workflow a slice is on, and the file it's of. */
export interface WorkflowOfSlice {
  readonly name: WorkflowName;
  readonly blob: Blob | null;
  readonly workflow: Workflow;
}
/**
 * The newest `sliceWorkflowSet`'s, by the blob it names; a purpose subslice's is its parent's. With none, the default
 * dalbo ships, whatever the repo's file has: started, `three-part` where it has purpose subslices, else `small`; not
 * started, its `untilStarted`. `blob` is null there.
 */
export type WhichWorkflow = (asked: {
  readonly set: { readonly name: WorkflowName; readonly blob: Blob } | null;
  readonly started: boolean;
  readonly hasHalves: boolean;
}) => { readonly name: WorkflowName; readonly blob: Blob | null } | "until-started";
/**
 * The parts a slice has had handed off that a workflow hasn't, or hasn't as the same: a text, or work. Any, and
 * `slice start` and `slice set --workflow` are refused, `WORKFLOW_LACKS_PART` (cl-rp1/302#7).
 */
export type PartsLacking = (
  workflow: Workflow,
  handedOff: readonly { readonly part: Part; readonly is: "text" | "work" }[],
) => readonly Part[];
/**
 * Whether an act may be written of a part: else `STEP_UNKNOWN`, with the acts it has, or the parts there are. Before a
 * slice starts, by any workflow in force that has the part (cl-rp1/302#7); started with none recorded, by any of
 * the default's (cl-rv1/383#4).
 */
export type PartTakes = (workflow: Workflow, part: Part, act: Act) => CommandResult<PartOfWorkflow>;
