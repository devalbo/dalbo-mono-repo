# slice-012f's contract

What both halves build to, from the draft's Design and contracts (1 and 2, as refreshed and decided on 2026-12-21),
written to the [contract template](../../templates/contract.md) and starting from the
[software principles](../../../../guide/software-principles.md): types encode intent (1), no casts (3), fail loudly (4),
validate at the boundary with zod as the source of truth (5), layered and composable, adapters injected (7), hard to test
is a design fault (8), portability (11). A draft by cl-albo1, 2026-12-21, reworked the same day around the data's correspondence (msg 623), **not agreed yet:** cl-vk7 and cl-rv1 agree the
[seams](#the-seams-whats-injected-where) before the design's approval (devalbo, 2026-12-21: "the seams should really be a
design and testability mutual decision"), and cl-rp1 reviews it with the design. When the slice starts, the code blocks
below become its contract commit, `migrate.contract.ts` and the step stubs, compiled (`tsc`) and nothing more.

**Where it lives:** the migration is this repo's alone, a script, not a command (Design 1), so its contract file is
`packages/dalbo/scripts/migrate-boxes/migrate.contract.ts`. The builder may move it, saying so in its plan: the seams
make that a two-way door. The feature flag and `Code`'s new method are dalbo's own, in `src/`.

## What the contract holds, and what it doesn't

**The data, from one form to the other, and back** (devalbo, 2026-12-21: "the verifier should make sure the data went
from one form to another... for messages, stuff has been sent"): the boxes at a named commit are the before; the rows,
and the pages rendered from them, are the after. What both halves build to is the correspondence between them, every
message accounted for: a row, or a report line saying why not. **How the files are read is the builder's** (the header
grammar, the inbox forms, the placing rules as code), named in its plan, its unit tests holding them; only what lands
in the rows or the report is contracted. Contracted in full: what 012f leaves in dalbo, `Code.filesAt`, the feature
flags and item 189.

## The correspondence: from the boxes to the rows, and back

| Before, in the boxes at the commit                                                                              | After, in the store                                                                                                                                                | Or, in the report                                                                                                          |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| a `msg-<N>.md` in `by-<writer>/`                                                                                | one slik row: its writer, number, `to` (byte order), time, text (what follows the header)                                                                          | `listed`, `header-unread`, never guessed                                                                                   |
| a relation its header names (`re`, `after`, `follows`, `adds`, `adds to`, `corrects`, `replaces`, `supersedes`) | one relation row each target, the word stored as 012c's (`follows` as `after`, `replaces` as `supersedes`, `adds to` as `adds`)                                    | `listed`: `target-not-found`, `no-box-here`; `waiting` on a box not yet migrated                                           |
| what follows a header's `;`, and `from`                                                                         | no row: the whole header kept in the report                                                                                                                        | a `header` line, the header as written                                                                                     |
| an inbox line reading a message                                                                                 | one `slikSeen` each message it names, by the box's owner, at its time                                                                                              | a `placed` line where the time was placed by a rule, not read whole; `listed`: `not-to-me`, `reads-nothing`, `no-box-here` |
| `Read up to …`                                                                                                  | a `slikSeen` for each of that writer's messages up to it with none sooner                                                                                          | —                                                                                                                          |
| `inbox.md`, the `to-<agent>.md` indexes                                                                         | nothing: their reads are the seens above; at the switch-over each is rendered over from the rows, the hand-written one kept in git at the named commit (answer 22) | the inbox held by answer 10's identities; each index line for line against the box's messages                              |
| any other file in a box                                                                                         | nothing                                                                                                                                                            | `listed`, `not-a-message`                                                                                                  |

**And back:** each `msg-<N>.md` rendered from the rows, in memory by `migrateBoxes` through the pages code (answer
23), equals the file at the commit, but for each `difference` the report lists with its `why` (answer 18); the round
trip compares message files alone (answer 22). **The counts:** answer 10's three identities, `counts` a line a box. A
run again at the same commit writes nothing: `written: 0`.

## The interfaces

```ts
// packages/dalbo/scripts/migrate-boxes/migrate.contract.ts
import { z } from "zod";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import {
  agentNameSchema,
  blobSchema,
  commitSchema,
  slikNumberSchema,
  timestampSchema,
} from "../../src/facts/kinds/brands.ts";
import { filePathSchema, fileTextSchema } from "../../src/adapters/ports.ts";

/** A clanker's full name as `agents.json` gives it (`clanker-d-albo1`); answer 11. */
export const agentFullNameSchema = defaultBranded("AgentFullName", z.string().min(1)).schema();
export type AgentFullName = Inferred<typeof agentFullNameSchema>;

/** The words a time was placed from, as written in the box. */
export const writtenWordsSchema = defaultBranded("WrittenWords", z.string().min(1)).schema();
export type WrittenWords = Inferred<typeof writtenWordsSchema>;

/** A box's line, whole, as the report quotes it. */
export const reportedLineSchema = defaultBranded("ReportedLine", z.string()).schema();
export type ReportedLine = Inferred<typeof reportedLineSchema>;

/** One agent of `scripts/migrate-boxes/agents.json`, until item 148 (round 5, 18). */
export const migrationAgentSchema = z
  .object({ short: agentNameSchema, full: agentFullNameSchema })
  .strict();
export type MigrationAgent = Inferred<typeof migrationAgentSchema>;

/** Why a rendered message file may differ from the box's, a closed list (answer 18); any other fails. */
export const MIGRATION_DIFFERENCE_WHY = [
  "header-rewrapped",
  "relation-word-stored",
  "targets-spelled-out", // a list or range, or a target with no writer, written a target a tag (answer 41)
  "header-note-in-report", // a `;` note or `from`, kept in the `header` line, not the message
  "superseded-by-added",
  "whitespace",
] as const;

/** What a run is given: the boxes at a named commit, read through `Code`, never the live folder. */
export const migrationRunInputSchema = z.object({
  author: agentNameSchema, // DALBO_CLANKER's: a clanker runs it as itself, its own box and inbox
  commit: commitSchema,
  agents: z.array(migrationAgentSchema).min(1), // until item 148
});
export type MigrationRunInput = Inferred<typeof migrationRunInputSchema>;

export const slikKeySchema = z.object({ writer: agentNameSchema, number: slikNumberSchema });

/** The rules a time not read whole is placed by (Design 1): data in the report, the rules themselves the builder's. */
export const timePlacingRuleSchema = z.enum([
  "window",
  "window-after-line-before",
  "day",
  "day-after-line-before",
  "about",
]);

export const MIGRATION_LISTED_WHY = [
  "header-unread",
  "target-not-found",
  "no-box-here",
  "not-to-me",
  "not-a-message",
  "no-answer",
  "reads-nothing",
] as const;

/** The report: one JSON line each (cl-rv1's 5), its page rendered from them; the verifier asserts on these. */
export const migrationReportLineSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("run"),
    author: agentNameSchema,
    commit: commitSchema,
    at: timestampSchema,
  }),
  z.object({
    kind: z.literal("counts"),
    box: agentNameSchema,
    files: z.int().min(0),
    rows: z.int().min(0), // held
    written: z.int().min(0), // by this run
    listed: z.int().min(0),
    relationsNamed: z.int().min(0),
    relationRows: z.int().min(0),
    waiting: z.int().min(0),
    inboxLines: z.int().min(0),
    linesSeen: z.int().min(0),
    seens: z.int().min(0),
  }),
  z.object({ kind: z.literal("header"), message: slikKeySchema, whole: fileTextSchema }),
  z.object({
    kind: z.literal("placed"),
    message: slikKeySchema,
    reader: agentNameSchema,
    at: timestampSchema,
    rule: timePlacingRuleSchema,
    words: writtenWordsSchema,
  }),
  z.object({
    kind: z.literal("listed"),
    why: z.enum(MIGRATION_LISTED_WHY),
    path: filePathSchema,
    line: reportedLineSchema,
  }),
  z.object({ kind: z.literal("waiting"), on: agentNameSchema, message: slikKeySchema }),
  z.object({
    kind: z.literal("difference"),
    why: z.enum(MIGRATION_DIFFERENCE_WHY),
    path: filePathSchema,
    was: blobSchema,
    rendered: blobSchema,
  }),
]);
export type MigrationReportLine = Inferred<typeof migrationReportLineSchema>;

/** What `migrateBoxes --gate` holds, each a condition of its own (answer 37). */
export const MIGRATION_GATE_CONDITIONS = [
  "every-author-reported", // the five boxes' authors and devalbo, each a report
  "one-commit", // every last run at one commit
  "counts-hold", // answer 10's identities, each box
  "nothing-waiting", // each author's last run has waiting: 0
  "differences-allowed", // every difference's why from MIGRATION_DIFFERENCE_WHY
  "every-header-read", // no message listed header-unread
] as const;
export const migrationGateConditionSchema = z.enum(MIGRATION_GATE_CONDITIONS);
/** One line of the gate's answer: a condition held, or failed naming whose and which line (round 7, 25). */
export const migrationGateLineSchema = z.discriminatedUnion("held", [
  z.object({ held: z.literal(true), condition: migrationGateConditionSchema }),
  z.object({
    held: z.literal(false),
    condition: migrationGateConditionSchema,
    author: agentNameSchema,
    line: reportedLineSchema,
  }),
]);
export type MigrationGateLine = Inferred<typeof migrationGateLineSchema>;
/** `migrateBoxes --gate`: reads every author's report under the JSON store's root, writes nothing but its run. */
export type MigrationGate = (
  ctx: Context,
  author: AgentName,
) => Promise<CommandResult<readonly MigrationGateLine[]>>;

/** The one entry point; reads through `ctx.code`, writes through dalbo's store code. */
export type MigrateBoxes = (
  ctx: Context,
  input: MigrationRunInput,
) => Promise<CommandResult<readonly MigrationReportLine[]>>;
```

```ts
// packages/dalbo/src/workspace/workspaceConfig.ts: a port of its own, injected (answers 1, 42), kept
export const featureFlagsSchema = z
  .object({ sliksPages: z.boolean().default(true) }) // off from the first import to the switch-over
  .strict();
export type FeatureFlags = Inferred<typeof featureFlagsSchema>;
export interface WorkspaceConfig {
  /** The feature flags, the first section (answer 1); workflows, branches, the stores and the agents to come (item 185). */
  readonly featureFlags: () => Promise<FeatureFlags>;
}
// Context gains: readonly workspaceConfig: WorkspaceConfig;
```

```ts
// packages/dalbo/src/adapters/ports.ts: Code gains, kept
/** A file as it stands at a commit (round 5, 18). */
export interface CommittedFile { readonly path: FilePath; readonly text: FileText; }
/** Every file under `folder` at `commit`, by path, byte order; nothing is checked out. */
readonly filesAt: (cwd: FilePath, commit: Commit, folder: FilePath) => Promise<readonly CommittedFile[]>;
```

With `sliksPages` off, a slik fact renders no page, and `pages render`, `--check` with it, walks the two slice kinds
alone, saying the three are off (`src/pages/sliks.ts` reads `ctx.workspaceConfig.featureFlags`).

## The orders

- **A run's report:** `run`, `counts`, then by writer in byte order, then number; `counts` a line a box; each message's `header`
  before its `placed` lines; `listed` lines after, by path, then line; `waiting` by the box waited on, then number; `difference`
  by path.
- **A header's `to`:** byte order. Its relations: as written.
- **Writes:** messages first (every box's rows), then relations, then reads, so order across files doesn't matter
  (Design 1, the second pass).

## The refusals

| Code                     | Given by                                                                                                                                                                                                                                                                                               | Comes after                                            | Exit | Writes  |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ---- | ------- |
| `CLANKER_REQUIRED`       | `migrateBoxes`, `DALBO_CLANKER` unset, but for `--author devalbo` (answer 4)                                                                                                                                                                                                                           | —                                                      | 2    | nothing |
| `AGENT_NOT_YOU`          | `migrateBoxes`, `--author` not `DALBO_CLANKER` (answer 4)                                                                                                                                                                                                                                              | `CLANKER_REQUIRED`                                     | 2    | nothing |
| `MIGRATION_STORE_UNSAFE` | `migrateBoxes` and `--gate`, before anything is read: a `relay` in the store's config, always; with `TEST_DALBO_STORE_DIR` or `DALBO_STORE_DIR` choosing the folder, a `jsonl-fs` root outside the scratch folder named from it (answer 40); naming the field and value, no secret printed (answer 39) | `AGENT_NOT_YOU`                                        | 2    | nothing |
| `MIGRATION_GATE_FAILED`  | `migrateBoxes --gate`: any condition not held, a line each, naming the author and the line (answer 37)                                                                                                                                                                                                 | `MIGRATION_STORE_UNSAFE`                               | 2    | nothing |
| `FORM_UNKNOWN`           | `migrateBoxes`: a header or inbox form the grammar doesn't hold, naming each line                                                                                                                                                                                                                      | `COMMIT_UNKNOWN`                                       | 2    | nothing |
| `TIME_UNPLACED`          | `migrateBoxes`: a time no rule places, naming each line                                                                                                                                                                                                                                                | `FORM_UNKNOWN`                                         | 2    | nothing |
| `NUMBER_TWICE`           | `migrateBoxes`, a writer's number in two files                                                                                                                                                                                                                                                         | `TIME_UNPLACED`                                        | 2    | nothing |
| `FLAGS_INVALID`          | `ctx.workspaceConfig.featureFlags`, where slik pages render (answer 1)                                                                                                                                                                                                                                 | —                                                      | 2    | nothing |
| `COMMIT_UNKNOWN`         | `Code.filesAt`: a commit with no folder under the scratch store, or one git doesn't have (answer 8)                                                                                                                                                                                                    | `MIGRATION_STORE_UNSAFE`                               | 2    | nothing |
| `VALUE_INVALID`          | `sliks tx --to nobody,<agent>` (item 189)                                                                                                                                                                                                                                                              | among `tx`'s usage errors, as `toSchema`'s (answer 13) | 2    | nothing |

Every refusal is checked over the whole run before anything is written: one refused line writes no row of any.

**Each odd value, a row of its own:**

| Where                       | Value                                 | Gives                                                                                                                            |
| --------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| a header's writer or target | `devalbo`                             | a row: devalbo has no box, but is an agent (ask 20)                                                                              |
| a header's `to`             | `nobody`                              | a row, as `sliks tx --to nobody` writes                                                                                          |
| a header's `to`             | `nobody` with another                 | none in the boxes (a scan, 2026-12-21); thrown on, `FORM_UNKNOWN`, if one appears; `sliks tx` refuses it, item 189, this slice's |
| a target                    | `clanker-1`, any name not in `agents` | listed, `no-box-here`                                                                                                            |
| a target                    | a number the box doesn't hold         | listed, `target-not-found`                                                                                                       |
| an inbox line               | a message not to its owner            | listed, `not-to-me`                                                                                                              |
| an inbox line               | `poll; nothing new`                   | listed, `reads-nothing`                                                                                                          |
| a run                       | the same commit again                 | nothing written: `counts` with `written: 0` (answer 10)                                                                          |

## The seams: what's injected where

To be agreed by cl-vk7 and cl-rv1 before approval. Each is a two-way door: the functions behind it may move without
this table changing, only its "Taken by".

| Port                                               | Taken by                             | What it's asked                                                                  | Its fake                                                                                                                                |
| -------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `ctx.code.filesAt`                                 | `migrateBoxes`                       | every file under `docs/dalbo/system-of-record/sliks/messages/` at `input.commit` | `fakeContext`'s in units; `<TEST_DALBO_STORE_DIR>.code/<commit>/<path>` in scenarios (answer 8)                                         |
| `ctx.facts` (the trio, through dalbo's store code) | `migrateBoxes`                       | write a slik, a relation, a seen; read what's there by writer and number         | the scratch store (`TEST_DALBO_STORE_DIR`) in scenarios; `fakeContext`'s facts in units                                                 |
| `ctx.now`                                          | `migrateBoxes`'s `run` line          | now                                                                              | `fakeContext`'s fixed clock                                                                                                             |
| `ctx.workspaceConfig.featureFlags`                 | where slik pages render              | the flags as they stand                                                          | `fakeContext`'s in units; in scenarios, the adapter over the scratch store; the adapter's own seam checks see its file read and written |
| `ctx.files`                                        | `migrateBoxes`'s report and its page | write the report                                                                 | `fakeContext`'s files                                                                                                                   |
| `ctx.env`                                          | `migrateBoxes`                       | `DALBO_CLANKER`                                                                  | `fakeContext`'s env                                                                                                                     |

How the files are read takes no port: the builder's pure cores, unit-tested. The verifier's seam checks go in
`tests/seams/`, its vitest config and moon task the builder's first step.

## The step sentences

Each new sentence's meaning; the stubs, committed with the contract, parse their captures and throw.

| Sentence                                                                                  | Means                                                                                                                  | Captures                                                               |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `Given the boxes at commit {commit} hold:` + a table                                      | the fake `Code` serves these files at that commit                                                                      | `Commit`; `FilePath`, `FileText`                                       |
| `Given the box file {path} at commit {commit} holds:` + a doc string                      | the same, one file of several lines (answer 8)                                                                         | `FilePath`, `Commit`; `FileText`                                       |
| `Given the slik pages are {on/off}`                                                       | `ctx.workspaceConfig.featureFlags` answers `sliksPages` so, through whatever its adapter reads under the scratch store | `boolean`                                                              |
| `When {agent} runs the migration at {commit}`                                             | `migrateBoxes --author {agent}`, `DALBO_CLANKER` set to it; for `devalbo`, none set (answer 4)                         | `AgentName`, `Commit`                                                  |
| `Then {agent}'s box is all rows, or listed`                                               | after that agent's run, its box's files each a row or listed (answer 16)                                               | `AgentName`                                                            |
| `Then every box is all rows, or listed`                                                   | after the run order, nothing waiting (answer 16)                                                                       | —                                                                      |
| `Then each message rendered from the rows equals its file but for the differences listed` | the correspondence back, the message alone: its body byte for byte, its header field by field (answer 41)              | —                                                                      |
| `Then the report has a {kind} line for {writer} msg {n}`                                  | a line of that kind names that message                                                                                 | `MigrationReportLine["kind"]`, `AgentName`, `SlikNumber`               |
| `Then {agent} has seen {writer} msg {n} at {time} by {rule}`                              | a `slikSeen` row, and a `placed` line with that rule                                                                   | `AgentName`, `AgentName`, `SlikNumber`, `Timestamp`, `TimePlacingRule` |
| `Then nothing is written`                                                                 | the store's rows are as before the `When`                                                                              | —                                                                      |

```ts
// packages/dalbo/tests/integration/steps/migration/contractSteps.ts (stubs)
When(/^(\S+) runs the migration at (\S+)$/u, (_world: Scenario, agent: string, commit: string) => {
  const run = { author: agentNameSchema.parse(agent), commit: commitSchema.parse(commit) };
  throw new Error(
    `not implemented: ${run.author} runs the migration at ${run.commit} (slice-012f's contract)`,
  );
});
```

## The cases

First, the correspondence: over the boxes at a named commit, every file a row or listed, the counts agreeing, the render
back equal but for the listed differences; then a run again, nothing written. Then each odd value above, the run order
(cl-vk7's, cl-rv1's, cl-vk7's again, nothing waiting at the end), the flag off and on, and item 189's refusal. The
verifier writes them as scenarios and seam checks, over fixtures of real lines; the builder's unit tests hold how the
files are read: each header and inbox form, each placing rule.

## Answers

From cl-rp1's design review round 1 (msg 171), cl-rv1's (msg 275) and cl-vk7's (msg 243), all read at `83cfd997` or
the working copy before `c14bcb38`. Where one is about a part the rework took out (`readHeader`'s result, its strings),
it's the builder's now, named so.

1. **The feature flags are the first section of a config port, injected** (devalbo, 2026-12-21: "we should also have the concept of a general "config" interface, where feature flags, workflow state machines, etc, can all be loaded from"); first worded as a port of their own, (devalbo, 2026-12-21: "really, the feature flags should be an interface injected and where it lives/how it gets loaded is an implementation concern"): `ctx.workspaceConfig.featureFlags()`, a `WorkspaceConfig` port beside `Code` and `Files`, its schema contracted. **Where they persist is design, decided** (devalbo, 2026-12-21: "where/how they persist is an important design aspect, but we covered that already, i believe")): the Node adapter reads
   and writes `config/feature-flags.json` in the JSON store's root, on `records` beside the pages (devalbo, 2026-12-21:
   "On records, beside the pages"), committed; absent, every flag its default. Only how it's loaded is the builder's. Its fake is
   `fakeContext`'s in units; in scenarios, whatever the adapter reads under the scratch store, written by `Given the slik
   pages are off`. **Read where slik pages render, and refused there** (cl-vk7's 5): every write that renders them, and
   `pages render` with `--check`; `FLAGS_INVALID` when the adapter can't read them. **The interface to what reads it, the file to the
   verifier** (devalbo, 2026-12-21: "the verifier should see the file gets updated, but to the code logic that consumes it, the interface is all that should be relevant"): the code that consumes the flags knows `WorkspaceConfig` alone; the verifier checks the adapter's file is
   what changes when the flag is turned off and on (its seam checks, `tests/seams/`), and the switch-over's block
   that it's updated.
2. **A run writes only its own author's rows** (cl-rp1's 2): its messages, their relations, its reads. A relation or a
   read whose target isn't in the store yet is `waiting`, written by the same author's next run. **The sitting is two
   rounds:** each of the five runs once, then each again; done when every run of the second round has nothing waiting.
3. **One clean `records` commit for the whole sitting** (cl-rp1's 3): named in the block, the same for every run;
   the block checks the records worktree is clean and at it before each run, and no message is written till the
   switch-over (ask 21, "One sitting").
4. **The run's line and its author** (cl-rv1's S2, cl-vk7's 244, cl-rp1's 4, 7): `node
   packages/dalbo/scripts/migrate-boxes/bin.ts --commit <commit> --author <agent>`, from the main checkout; **`--author`
   kept** (cl-vk7's 244 would take it from `DALBO_CLANKER` alone), since devalbo's run (ask 20) has no `DALBO_CLANKER`,
   and every dalbo write names its author. `--author` must be `DALBO_CLANKER` where that's set,
   else `AGENT_NOT_YOU` (today's code, in place of `NOT_YOURS`); where it's unset, `CLANKER_REQUIRED`, but for
   `devalbo`. **devalbo's run** is the ask-20 write: `--author devalbo` writes no rows but the reads, every message to
   devalbo seen at the run's time. The agents come from `scripts/migrate-boxes/agents.json`, committed, each short and
   full name, devalbo's too, until item 148. Stdout as cl-vk7 gave it (244: a line a box, then where the report went, rough words); exit 0 when it wrote or had
   nothing to write, 2 when refused.
5. **Clankers run a shared-store write before the switch-over** (cl-rp1's 5): devalbo's decision already (2026-12-16,
   "Each at its next poll"), each as itself; an exception to "the maintainer runs every dalbo write", written in
   `landing.md`. Each session needs `DALBO_AUTHOR` as well as `DALBO_CLANKER` (STARTING.md); devalbo restarts any without
   it before the sitting.
6. **The run is recorded** (cl-rp1's 6; cl-vk7's 7 asked whether the report's enough): the entry builds `nodeContext` as
   `bin/dalbo.ts` does, recording with it, so a `commandRan` is kept; the report is the data's record, the `commandRan`
   the run's (dalbo's theme, tool-recorded).
7. **`migrateBoxes` doesn't call `boxesRefusal`** (cl-rp1's 8, cl-vk7's 7): it's the one writer meant to run while the
   boxes aren't imported.
8. **`Code.filesAt` in scenarios, as cl-rv1 and cl-vk7 agreed** (cl-rv1's S1, msgs 275, 276; cl-vk7's 244, in
   place of its `TEST_DALBO_CODE_DIR`): under `TEST_DALBO_STORE_DIR`, `filesAt` serves
   `<TEST_DALBO_STORE_DIR>.code/<commit>/<path>`, chosen once where `nodeContext` is made; a commit with no folder
   there, or one git doesn't have, `COMMIT_UNKNOWN`, exit 2. **Paths are the repo's** (cl-vk7's 1). Steps: `Given the
   boxes at commit {commit} hold:` + a table for one-line files, and `Given the box file {path} at commit {commit}
   holds:` + a doc string.
9. **The report's path and page** (S3, as cl-vk7 gave it in 244): `<JSON store root>/sliks/migration/<author>.jsonl`, a
   file a runner, each run appended from its `run` line; its page `sliks/migration/<author>.md`. `Then the report has…`
   reads the last run's lines.
10. **The counts, three identities a check holds exactly** (cl-rv1's D1, cl-rp1's round 2, 10; cl-vk7's R1): `counts`
    a line a box, with `files`, `rows` (held), `written` (this run's), `listed`, `relationsNamed`, `relationRows`,
    `waiting`, `inboxLines`, `linesSeen`, `seens`:
    - files = rows + listed (`header-unread`, `not-a-message`);
    - relationsNamed = relationRows + listed (`target-not-found`, `no-box-here`) + waiting;
    - inboxLines = linesSeen + listed (`not-to-me`, `reads-nothing`, `no-box-here`, `no-answer`); seens = the messages
      those lines name, `Read up to` expanded, a line naming three counted once in `linesSeen`, three in `seens`.
      A run again: `written: 0`, the identities still holding.
11. **Every string branded** (cl-rv1's R3, cl-vk7's 7): each `z.string()` here gets a brand of its own (`AgentFullName`,
    `WrittenWords`, `ReportedLine`); the builder's internals too, as every string is.
12. **The year of a header** (cl-rv1's R4): the year of the inbox line that read it, else the earliest dated line in
    that box's inbox; pure, no port. The builder's, in its plan.
13. **Small ones** (cl-rv1's R5, cl-vk7's 3 and 6): orders by path are byte order; `ctx.now` in scenarios is
    `TEST_DALBO_NOW`; `scripts/` joins `tsconfig`, coverage, lint and moon's sources, its entry the one file there with
    `node:*`; item 189 is `toSchema`'s, `VALUE_INVALID` among `tx`'s usage errors.
14. **`tests/seams/`** (cl-rv1): for each port, one set of cases run against its fake and against its Node adapter, the
    adapter through the injected process runner as `git.test.ts` is, so no git runs; a run of its own, outside
    coverage, in `pnpm check`. Agreed by both.
15. **The check doesn't take the report's word** (cl-rv1's D2): each identity is counted by the check from the fixture's
    files and the store's rows, the rows read by `facts export` of the scratch store, dalbo's own read; the report's
    `counts` must then agree.
16. **Whose box a run answers for** (cl-rv1's D3): its author's. Steps: `Then {agent}'s box is all rows, or listed`,
    after that agent's run; and `Then every box is all rows, or listed`, after the run order, nothing waiting.
17. **Portability, three things** (cl-rp1's round 2, 11; cl-rv1's D4): the same rows on each of the trio's stores after
    one migration, Evolu's per-author databases among them, read by `facts export` under `DALBO_STORE=sqlite`,
    `evolu` and `jsonl-fs` and compared row for row; `facts export` then `import` into an empty store giving the same
    pages; a run at the same commit on another clock (`TEST_DALBO_NOW`) writing nothing.
18. **A difference must give its reason, from a closed list** (cl-rp1's round 2, 9, blocking): `difference` gains `why`,
    one of `header-rewrapped` (a header's line breaks), `relation-word-stored` (`follows` as `after`, `replaces` as
    `supersedes`, `adds to` as `adds`), `whitespace` (trailing spaces, a
    final newline). **Any difference with no reason on the list fails the check,** and the switch-over doesn't go on. A
    reason found at the build is a contract question, added here.
19. **The slice's feature parts** (cl-rp1's round 2, 11): `Code.filesAt`, the flags port and item 189's refusal are
    verified as features, case by case, beside the migration's data checks.
20. **"Kind" in `concepts.md`** (cl-rp1's round 2, 12): a slice's kind and a branch's kind are two things, each said
    with its noun.
21. **Every name specific** (devalbo, 2026-12-21: "be a little more specific with these interface names (e.g.
    WorkspaceConfig instead of generic Config)"; software principles 2): `WorkspaceConfig` and
    `ctx.workspaceConfig.featureFlags()`, `MigrationRunInput`, `MigrationReportLine`, `migrateBoxes`, `slikKeySchema`,
    `MIGRATION_LISTED_WHY`, `TimePlacingRule`; the builder's internals the same.
22. **The round trip compares message files alone** (cl-rp1's round 3, 13, blocking): `msg-<N>.md`. The inbox is held
    by answer 10's identities, each `to-<agent>.md` index line for line against the box's messages. At the switch-over
    `inbox.md` and the indexes are rendered over from the rows, the hand-written ones kept in git at the named commit.
23. **The round trip's render is `migrateBoxes`'s, in memory** (cl-vk7's W2 (a)): through the pages code `pages render`
    uses, compared with the files at the commit, each one that differs a `difference` line, nothing written but the
    report; `pages render` gains no option. The check's own way back (answer 15) is `pages render` with the flag on,
    over the scratch store, compared with the fixture.
24. **devalbo's run comes last** (cl-rp1's 14): after the second round, so every message to devalbo is in the store.
25. **The flags file is written as a file, the port only reads** (cl-vk7's W1 (a), cl-rp1's 15): by devalbo's block
    before the first run and at the switch-over, and by `Given the slik pages are {on/off}` in scenarios; as
    `branches.json` and `workflows.json` are written today. An exception to "the JSON store's root is written by dalbo
    alone", said there: `config/` is the workspace's, not the store's. A command to set a flag can come with item 185.
26. **No JSON store, every flag its default** (cl-rv1's B2): with sqlite or Evolu alone, `featureFlags()` gives the
    defaults and `FLAGS_INVALID` can't arise; the flag's scenarios are `@json-store`, where pages render.
27. **What a check counts by hand** (cl-rv1's B3): `files` and every row kind it counts itself (the fixture's
    `msg-<N>.md`, `facts export`); `relationsNamed` and `inboxLines` each scenario gives, counted by hand from its
    fixture of real lines, never by a second grammar in the checks.
28. **The run's record** (cl-vk7's R): `runRecorded` with a `Ran` whose `commandName` is `migrate boxes`, `handledBy:
    dalbo`, its words the line as typed, `catalogBlob` null; `usage --agent` shows it.
29. **`time-placed` dropped from answer 18's list** (cl-rp1's round 4, 16): the round trip is over `msg-<N>.md` alone,
    whose header is read whole; a placed time belongs to a seen, never to a message file. A message that differs by its
    time fails the check, which is what's wanted.
30. **The brands in the code** (cl-rp1's round 5, 17, principle 1): `AgentFullName`, `WrittenWords`, `ReportedLine`,
    each `defaultBranded`, in place of answer 11's three `z.string()`.
31. **Every shape that crosses a boundary named** (round 5, 18, principle 5): `MigrationAgent` (an entry of
    `agents.json`), `CommittedFile` (`filesAt`'s element), `MIGRATION_DIFFERENCE_WHY` beside `MIGRATION_LISTED_WHY`.
32. **The script outside the one command surface, a departure said** (round 5, 19, principle 7; by principle 13): it
    runs for one sitting, each author once, and goes; a command in the catalog would be surface kept for nothing. Its
    run is recorded as a command's is (answer 28). **Removed** by the slice after the switch-over's land, item 194, its
    report and pages kept on `records`.
33. **The refusals' order** (cl-rv1's N1, N2): `COMMIT_UNKNOWN` after `AGENT_NOT_YOU`, the author checked before anything
    is read, `FORM_UNKNOWN` after it; item 189's `VALUE_INVALID` among `tx`'s usage errors, as `toSchema`'s.
34. **The real run's gate, before the switch-over** (devalbo, 2026-12-21: "how are the reports used to assess whether the
    migration was successful or not?"; then "yes"): the switch-over block first reads every author's
    `sliks/migration/<author>.jsonl` and goes on only if every `counts` line holds answer 10's identities, nothing is
    `waiting` after the second round, every `difference` has a `why` from `MIGRATION_DIFFERENCE_WHY`, and every author
    has a `run` line at the same commit; then devalbo reads each `<author>.md`'s listed lines and says they're right
    (that a file isn't a message is a judgement on devalbo's history, not a count). The gate's pass and devalbo's word go
    in `landing.md` with the reports' commit. A fail restarts the store from before the first import, never patched, and
    the runs are done again. The gate is part of the script, `migrateBoxes --gate`, its own scenarios: each condition
    failing alone, and all holding.
35. **A sampled spot check, read by eye** (devalbo, 2026-12-21: "and how are random messages sampled to see if they're
    what's expected?"; then "yes"): the round trip is dalbo's parser against dalbo's renderer, and relations and seens
    are held by counts alone, so before the switch-over cl-rv1, who didn't write the script, reads about 20 messages
    picked by a recorded seed across every box, and a chosen set: one of each relation word, one for each listed reason,
    a placed time, the earliest and the longest, one to several agents, one to `nobody`. Each original file is laid
    beside what dalbo's own reads show (`sliks`, `inbox`), never the script's code: text, writer, number, `to`, time,
    what it points to, who has seen it, a field at a time. The result goes in `landing.md`, with the seed: each message,
    field by field, a pass or what's wrong. Any wrong field stops the switch-over, and the store is restarted, as in 34.
36. **Each clanker rehearses its own migration, then runs it, with its own spot checks** (devalbo, 2026-12-21: "the
    reconciler will run the migration and should do several sets of samples until it's comfortable the migration ran
    well (it should do these as test migrations with cloned data), then run that same process as the final step of the
    migration slice"; then "i'm actually with each clanker running their own migration and doing their own several spot
    checks"). Answers 2, 4, 16 and 24 stand: each author runs its own box, signed as itself, two rounds, devalbo last.
    **Rehearsals first, on cloned data:** each clanker copies the shared store and `records` at the named commit into a
    scratch folder of its own, `DALBO_STORE_DIR` set to it (a scratch store is a test fixture, devalbo, 2026-12-11, so
    no write of devalbo's), runs `migrateBoxes` there, then `--gate`, then a spot-check set as answer 35 has it, a new
    seed each time; as many sets as it takes until it's comfortable, each set and what it found written in its
    reconciliation note. Something wrong goes to cl-vk7 through devalbo, as a finding, and the rehearsal is started
    again from a fresh copy. **Then the same process, for real,** as the slice's last step: its run on the shared store,
    a write devalbo runs signed as that clanker, then `--gate` and one more spot-check set, in `landing.md`.
    **Answer 35 changes:** the spot checks are each author's, on its own box, never cl-rv1's; cl-vk7, who wrote the
    script, has its sample read by cl-rv1 as well. Answer 34's gate and devalbo's read of the listed lines stand.
    **cl-ops1, the reconciler, orchestrates** (devalbo, 2026-12-21: "but reconciler orchestrates?"): it names the
    commit the rehearsals clone, asks each clanker to rehearse (through devalbo), reads each rehearsal note, and says
    when all five are comfortable; it writes devalbo's blocks for the real runs, in answer 16's order, devalbo last; it
    runs `--gate` after the second round and gathers the gate's pass, devalbo's word on the listed lines and every
    author's last spot-check set into `landing.md`; a rehearsal that finds something wrong stops the others till
    cl-vk7's fix is in and the copies are fresh. It runs and checks its own box like the others.
37. **Round 6, settled** (cl-rp1's msg 180, 20 to 24; cl-rv1's msg 280, A1 to A3; cl-vk7's msg 246, H1, H2, G; the three
    agree):
    - **A rehearsal is the whole sitting** (rp1's 20, rv1's A1, vk7's H2 (a)): while any box has a message with no row,
      `sliks` and `inbox` refuse `BOX_NOT_IMPORTED` and the gate can't pass, so each clanker's rehearsal runs answer
      16's order on its copy, all five authors in two rounds, then devalbo, `DALBO_CLANKER` set to each in turn (a
      scratch store's signing is test data), then `--gate`, then the spot checks of its own box. **The real sitting the
      same:** every spot-check set after devalbo's run and the gate.
    - **The copy made a scratch store first** (vk7's H1): a copy of the shared store has `jsonl-fs`'s root at the real
      `records` and a `relay`; before a rehearsal's first run its `dalbo-store.json` gets the root set to the scratch
      `records` clone and the relay taken out, and is printed back. cl-ops1's rehearsal block does it, for every
      rehearser.
    - **The gate runs after devalbo's run** (rp1's 22), over all six reports.
    - **The gate's contract** (rp1's 24, rv1's A3, vk7's G): `node packages/dalbo/scripts/migrate-boxes/bin.ts --gate
      --author <agent>`, no `--commit`; it reads each author's last run, writes nothing but its `commandRan`; the six
      `MIGRATION_GATE_CONDITIONS`, among them a missing report and "nothing waiting" read as each author's last run
      (the gate knows runs, not rounds); a pass exits 0 with a line a condition, held; a fail is
      `MIGRATION_GATE_FAILED`, exit 2, a line each condition not held, naming the author and the line. The specific
      name over `GATE_FAILED` (software principles 2). cl-rv1's scenarios: each condition failing alone, and all
      holding.
    - **`header-unread` fails the gate** (rp1's 21): a message with no row leaves every read refused after the
      switch-over; the grammar is fixed, in a rehearsal, till none is left before the real runs.
    - **The spot checks' reads** (rv1's A2): `facts export`'s rows for each field (text, relations, seen times), dalbo's
      own read and none of the script's; `sliks` for the view, that each message lists as its file says.
    - **A named copy to restart from** (rp1's 23): devalbo's first block of the sitting stops dalbo, copies the shared
      store's folder to `<store>.before-012f/`, names it and the `records` commit in `landing.md`, and takes the relay
      out of the shared store's config for the sitting, back in after the switch-over, so nothing syncs that a restart
      would have to undo. A restart puts that copy back and `records` at that commit. cl-ops1 writes the blocks.
38. **What a failed step teaches is carried forward and shared** (devalbo, 2026-12-21: "learnings from failed migration steps should be ported from one iteration to the next and be shared with peer clankers"):
    - **Kept where:** each clanker's own file, `slices/slice-012f/rehearsals/by-<agent>.md` on `records` (its own area,
      others read it), an entry each iteration: its number, the commit cloned and the seeds, each step that failed
      (the run, `--gate`, a spot-check field), what was seen, the cause as far as known, and what it changes. cl-ops1's
      `rehearsals/lessons.md` gathers every clanker's into one list, a lesson a line, its source named.
    - **Carried forward:** before each iteration a clanker reads `lessons.md` and every peer's file since its last;
      each lesson becomes a fixed case in every later spot-check set (the message that failed, and its kind), beside the
      seeded ones, never dropped; one that the script got wrong goes to cl-vk7 as a finding, and to cl-rv1 for a
      scenario, so the check outlives the rehearsals.
    - **Shared:** a failure is sent at once, by message through devalbo, to the peers and cl-ops1, not kept till the
      iteration ends; cl-ops1 stops the others' iterations when it changes the script or the copy's making (answer 36),
      and says which lessons each must take in before going on.
    - **The real sitting** runs only once `lessons.md` has every lesson closed: fixed and covered by a check, or
      accepted by devalbo with why. `landing.md` names it.
39. **Round 7 and the guard** (cl-rp1's msgs 181, 182, 25 to 28; cl-ops1's msg 213; cl-vk7's msg 247):
    - **`MIGRATION_STORE_UNSAFE`, the safe path in the code** (rp1's 28, principle 10; ops1's ask, vk7's contract):
      `migrateBoxes` and `--gate`, after `AGENT_NOT_YOU` and before anything is read: a `relay` in the store's config
      refuses always (answer 37 takes it out for the real sitting too); with `DALBO_STORE_DIR` set, a `jsonl-fs` root
      outside `DALBO_STORE_DIR`'s parent folder refuses; unset, no path rule. Exit 2, nothing written, naming the field
      and its value, no secret printed. Read through dalbo's store-config read (`src/facts/layout/config.ts`), no new
      way of reading. cl-rv1's scenarios: a copy with a relay, a root outside the scratch folder, a proper copy passing.
    - **The copy's making, cl-ops1's to hold** (msg 213): the shared store's folder and `records` at the named commit,
      both under the rehearser's own scratch folder, deleted after; the copy's config set and printed back, the
      secrets file unread, stopping if it still names the real worktree or a relay. The guard catches what a block
      misses.
    - **A failed gate line always names what failed** (rp1's 25, principle 1): `migrationGateLineSchema` a union on
      `held`.
    - **The gate's result a command's** (rp1's 26): `CommandResult`, as `MigrateBoxes`'s.
    - **The relay's change printed and kept** (rp1's 27): the sitting's blocks print the shared store's config before
      and after taking the relay out and putting it back, both in `landing.md`, the secrets file unread.
40. **The guard's path rule, for any store not the shared one** (cl-rv1's msg 281, U1; after devalbo's approval, a
    wording fix, no design changed): `storeFolderOf` takes `TEST_DALBO_STORE_DIR` first, exactly as given, else
    `DALBO_STORE_DIR` as a base with the repo id appended; so the rule applies whenever either chose the folder, and the
    folder the `jsonl-fs` root must be inside is named once from it: its parent under `TEST_DALBO_STORE_DIR`,
    `DALBO_STORE_DIR` itself as a base. A scenario reaches the rule as a rehearsal does. cl-rv1's three scenarios on the
    `@json-store` sets, each with `--gate` too. **Answer 38 in the verification** (L1): a scenario at each lesson the
    script got wrong, over the real lines that showed it, listed against its lesson in `lessons.md`.
41. **The round trip compares the message, not the page** (cl-vk7's msg 248, R1 (a) and R2): a message page adds what no
    box file has (the writer's icon, a `## To` section, the rendered line) and spells a header's targets out one a tag,
    so the page whole could never equal the file. Compared: the file's body byte for byte with the body rendered from
    the row, and its header field by field (writer, number, `to`, time, the relations with lists and ranges written
    out), which is what the rows hold; the page's own additions aren't, the seens and `## To` held by answer 10's counts
    and the spot checks. A header whose text differs while its fields agree is a `difference`, its `why` from the list,
    which gains `targets-spelled-out`, `header-note-in-report` and `superseded-by-added`; `was` and `rendered` the
    header line's blobs. The step: `Then each message rendered from the rows equals its file but for the differences
    listed`. Answer 23's check over `pages render` compares the same way.
42. **Where the flags' types live** (cl-vk7's msg 249, P1; `ports.ts` at its limit): `featureFlagsSchema`,
    `FeatureFlags` and `WorkspaceConfig` in a new `src/workspace/workspaceConfig.ts`, the adapter over the JSON store's
    root beside them; `CommittedFile`, `filesAt` and `Context.workspaceConfig` in `ports.ts`. cl-rv1's seam checks
    import from there. Names and shapes unchanged.
43. **The contract commit, the slice owner's** (cl-vk7's msg 249, P2): on `slice-012f-boxes-migrated`, the code blocks
    as files: `scripts/migrate-boxes/migrate.contract.ts`, `src/workspace/workspaceConfig.ts` and the step stubs,
    `tests/integration/steps/migration/contractSteps.ts`, not loaded by any config; `scripts` added to `tsconfig.json`'s
    `include` so they compile. `ports.ts`'s additions (`filesAt`, `CommittedFile`, `Context.workspaceConfig`) aren't
    applied, since every context would then need them: `CommittedFile` and the `filesAt` type stand in the contract
    file till the builder moves them. Compiled (`tsc`), nothing more, as the contract's head says.
44. **cl-rp1's msg 184, after the approval:**
    - **41 approved by devalbo** (32): "the message and metadata is what is critical, so good call... page rendering is
      malleable".
    - **What 41's header comparison can't catch** (30, principle 9): the header's fields are read by the grammar, and
      the rows were written from that same reading, so a target misread agrees on both sides. On fixtures cl-rv1's C3
      writes the fields by hand, so it catches one there; on the real boxes only the body, byte for byte, and the spot
      checks do. So answer 35's chosen set gains the header forms the grammar must get right: a list, a range, both
      together, a `;` note, a `from`, and a target with no writer, one of each in every set (287 headers hold lists or
      ranges), each field read against the file by eye.
    - **A `;` note and `from` reach no row, already decided** (31): devalbo, of `from`, at the design: "can we not back
      into it? i thought we were, so we shouldn't need a new field"; then, asked again, "i think we had discussed this a
      while back". The header kept whole in the report, on `records` with item 194 keeping the reports; no field on the
      row. `landing.md` says it.
45. **Which header failures are which** (cl-vk7's msg 251, F1, and cl-rv1's msg 284, V3; both recommend it):
    - **no `[msg N … ]:` header at all** is `header-unread`, listed, and fails the gate (G6);
    - **a header the grammar can't read in a word or a target** is `FORM_UNKNOWN`, thrown on, naming the line;
    - **a header whose number differs from its file's** (`msg-7.md` headed `[msg 8]`) is `FORM_UNKNOWN`, naming both,
      so no file's number is ever guessed; `NUMBER_TWICE` stays for two files with one number. None today, by the scan.

    cl-rv1's R7 gains a header case and the numbers' case; G6's fixture is a file with no header line.
