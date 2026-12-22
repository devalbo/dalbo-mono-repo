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

46. **cl-rp1 runs every spot check** (devalbo, 2026-12-21: "actually, maybe rp1 should be running the spot checks"; asked
    which shape, "cl-rp1 does them all"): each clanker still rehearses and runs its own migration, and the gate; the
    spot checks of answers 35, 36 and 44, every box at every rehearsal and at the real sitting, are cl-rp1's alone,
    one reader who wrote neither the script nor any box's run, one standard over all five. Each rehearsal's spot checks
    run on cl-rp1's own copy of the rehearser's store, made as cl-ops1's block makes copies (answer 39), the rehearser
    naming its copy's commit and seed; at the sitting, after devalbo's run and the gate, over the shared store, reads
    only. cl-rv1 no longer reads cl-vk7's sample (answer 36's line falls); cl-rv1's checks and the halves' rehearsals
    are otherwise unchanged. cl-rp1's sets and what they found go in `rehearsals/by-cl-rp1.md`, each lesson into
    `lessons.md` through cl-ops1 (answer 38), and the sitting's in `landing.md`.
47. **What "written only where not there" keys on** (cl-rp1's msg 186, 1, principle 9; placed by cl-ops1, msg 214):
    each kind by what it is, never by fact id, since a seen's id moves with its time: a message by writer and number; a
    relation by its message, word and target; a seen by message and reader. So devalbo's run (answer 4), its seens at
    the run's time, writes nothing on a second run at another clock. cl-rv1's Y3 (answer 17) reruns devalbo's run on
    another clock too.
48. **A script's entry outside unit coverage, as a rule** (cl-rp1's msg 186, 2; cl-vk7's msg 253, (a)): devalbo,
    2026-12-21, approved "(a) approve, as a rule": every `scripts/**/bin.ts` is outside coverage, as `bin/dalbo.ts` is,
    wiring alone and held by the scenarios through the real binary; entered in `coverage-exclusions.approved.json` with
    the approval quoted.
49. **cl-rp1 copies a rehearser's store from its scratch folder, read-only** (cl-rp1's msg 187, 4 (a)): devalbo,
    2026-12-21, "Allow, read-only". The rehearser names its folder once its gate passes, through cl-ops1; cl-rp1 copies
    from it and never writes there, so it checks the run the rehearser made.
50. **devalbo reads one of cl-rp1's sets at the sitting** (cl-rp1's msg 187, 5, principle 9, who checks the checker):
    devalbo, 2026-12-21, chose "devalbo": one of cl-rp1's sitting sets, against the files, devalbo's word on it in
    `landing.md`.
51. **The script retired within this slice, its wrap-up** (devalbo, 2026-12-21: "we'll need to retire this migration script as part of cleanup/wrap up of this slice"); in place of answer 32's "by the slice after the
    switch-over's land, item 194"): the order is the build landed on `main` (the sitting runs `main`'s script, as every
    shared-store write is `main`'s dalbo), then the sitting, the gate and the switch-over, then **the retirement:**
    `scripts/migrate-boxes/` removed whole, with what only it used (`scripts` in `tsconfig.json`'s include, coverage,
    lint and moon if nothing else is there; answer 48's rule stays), the reports and their pages kept on `records`; one
    commit, built and checked by cl-vk7, landed by cl-ops1 as the slice's last land. `Code.filesAt`, the workspace
    config and its flag stay: they're dalbo's. The slice isn't done till it's landed.
52. **Where `WorkspaceConfig` is injected** (cl-vk7's msg 255, W (b)): the flags are read in one place, the JSON store's
    page rendering, and the file is under that store's own root; so the JSON store's ports (`JsonPorts`) carry
    `featureFlags`, the port's method, given by the facts adapter as `workspaceConfigAt(files, root)` for the root it
    opens. The code that renders pages knows the port alone (devalbo: "the feature flags should be an interface
    injected"); `WorkspaceConfig`, `featureFlagsSchema` and the file's place are as answers 1, 25 and 42 have them.
    `Context` gains nothing in this slice, nothing outside the store reading the flags; `Context.workspaceConfig` comes
    with item 185's first reader outside it (the concept, Workspace config, says so). cl-rv1's S2 holds
    `workspaceConfigAt(files, root)` against the fake's flags; F1 to F3 and R11 unchanged. Answer 1's "Context gains"
    and the seams table's `ctx.workspaceConfig` row read as this.
53. **A relation clause naming no message** (cl-vk7's msg 256, G1; as ask 22 decided for msg 171): any clause with no
    `<writer>? msg(s) N` in it is kept in the `header` line, no row, its `why` `header-note-in-report`. `amends` with no
    message the same; with one it's a new word, `FORM_UNKNOWN` (none today).
54. **Text around a target** (G2): a clause's targets are every `<writer>? msg(s) …` in it; the words around them (`for
    cl-vk7`, `the "meanwhile" lines of`, `'s answer 1`) stay in the text and the `header` line, as Design 1 has `msg 70's
    point 1`.
55. **A message to another repo** (G3; cl-albo1's msg 616, `cl-albo1 (dalbo-mono-repo) → bfg-mono-repo's clanker`):
    `(dalbo-mono-repo)` read as this repo, the addressee not an agent here read as `nobody`; the header whole in the
    `header` line, so whom it went to is kept. It's one of cl-albo1's numbered messages, so a row.
56. **The inbox: messages found, not forms listed** (G4; some 300 lines of free text): a line names its messages wherever
    `<writer> msg(s)? N`, a list or a range, stands before its first `read`, `seen` or `followed`, or after `poll; read`
    or `by poll: read`; its time the first date and time in it, placed by rule; a message named with no time
    `TIME_UNPLACED`. Each message named is a seen if it's to the box's owner, else `not-to-me`; an aside `(N not to me)`
    or `(to <agent>)` names one that writes nothing; a line naming none `reads-nothing`; a name not an agent
    `no-box-here`. `read to its first line` is a seen (the message was opened); `read again` writes nothing new, the
    first read standing. Answer 10's identities hold; the gate's `every-header-read` still holds the headers. What
    this looser reading could get wrong is the spot checks' to find (answers 46, 44): cl-rp1's fixed set gains one
    inbox line of each found kind.
57. **cl-rv1's Q1 to Q8** (msgs 288, 289):
    - **Q1, the relay:** a store's config holds only the relay's folder, always (`relay: { folder: "dalbo-db-relay" }`,
      required by its schema), and every Evolu store syncs to `DALBO_RELAY`'s address, a constant; so "a relay in the
      store's config" can't be read, and answer 37's "the relay taken out of the config" can't be done. What syncs is
      a relay running. So: **the guard refuses when a relay answers at the address the store would sync to**
      (`DALBO_RELAY`, or the tests' own), naming the address, `MIGRATION_STORE_UNSAFE`; and the sitting's and each
      rehearsal's blocks **stop the relay** before the first run and start it after the switch-over, in place of
      editing the config, both printed in `landing.md`. A rehearsal's copy holds the shared store's owners, so a
      running relay would sync it into the shared store: the probe is what makes that safe in the code (principle 10).
      R3: a relay served at the tests' address, refused; none, passing.
    - **Q2, `files`:** yes: every file in a box but `inbox.md` and the `to-<agent>.md` indexes, so a `not-a-message`
      file counts in `files = rows + listed`.
    - **Q3, `inboxLines`:** yes: the lines that name a message or are listed; the `# …` heading, the prose under it
      and blank lines are none.
    - **Q4, Q5, Q8, each line counted once, by its fate:** `inboxLines = linesSeen + linesListed`. A line is in
      `linesSeen` if any message it names is seen, or waits (Q5: a waiting read is a seen not yet written); else in
      `linesListed`, once, under its first reason (`not-to-me`, `reads-nothing`, `no-box-here`). What's said of one
      message among several (`not-to-me` beside a seen, an aside `(to cl-ops1)`, `no-answer`) is listed for the record
      and counted in neither. `seens` counts **distinct (message, reader) pairs** (answer 47's key), so `read again`
      and `read to its first line` of a message already seen add a line to `linesSeen` and nothing to `seens`;
      `messagesNamed = seens + waiting reads + messages listed for the record + repeats`. Q8's `msgs 6 (to cl-ops1)
      and 7` is one line in `linesSeen`, 7 a seen, 6 for the record.
    - **Q6, `waiting`'s `message`:** yes: the target waited on, in the box `on` names.
    - **Q7, the body's final newline:** yes: the file's line ending, not the body, so no `whitespace` difference.
58. **The relay, after answer 57** (cl-rv1's msg 290, Q9; cl-rp1's msg 189, 6):
    - **The address the guard probes** (Q9): the script and `--gate` take `--relay <address>`, as the slice commands
      do (`storeAccess.ts`), and the guard probes it; left out, `DALBO_RELAY`. Every scenario's run passes an address
      nothing serves (the features' `NO_RELAY`), so a relay on the machine never decides a check; R3 passes the tests'
      running relay, for the run and the gate, refused naming it. The sitting's blocks leave it out, so the real
      `DALBO_RELAY` is probed.
    - **The relay down from the first copy to the last deleted** (rp1's 6 (a), principle 10): every copy holds the
      shared store's Evolu owners, and the spot checks' reads (`sliks`, `inbox`, `facts export`) don't probe. So the
      relay stays stopped from the first copy made until every copy, cl-rp1's included, is deleted; cl-ops1's blocks
      check it's down before each copy is opened, and each copy's deletion goes in `landing.md`. Answer 57's "start it
      after the switch-over" reads as after the last copy is deleted, or after the switch-over, whichever is later. Each opening of a copy checks first, cl-ops1's blocks
      and the line cl-rp1 runs before its reads, that nothing answers at the store's relay address, and stops if
      something does; the relay is started once, at the window's end, not between rehearsals (cl-ops1's msg 215).
59. **Answer 56, three readings confirmed** (cl-vk7's msg 258, from its scan at part 4):
    - **A line names messages only when it begins with a name or a date;** prose that mentions a message (a box's
      preamble, `cl-albo1's msg 38`) names none, and `fresh reader msg 1` is `no-box-here`.
    - **`answered` ends what a line names, as `read` does:** the message before it is seen; the answer's own number
      after `by msg` is no target.
    - **`Seen … by ping, none to me: <names>`** names those after its colon, each `not-to-me`; names inside
      parentheses aren't read, so a line with only those is `reads-nothing`.
60. **cl-vk7's Q1 to Q11** (msgs 259 to 262, at the build):
    - **Q1, `migrateBoxes(ctx, from, run)`:** right; `from` the folder it runs in, `run` `MigrationRunInput` with answer
      58's `relay` (`null`, `DALBO_RELAY`). `migrate.contract.ts`'s `MigrateBoxes` type is brought to it in cl-vk7's
      next commit, and the gate's the same, `migrationGate(ctx, from, { author, agents, relay })`.
    - **Q2, a read of a message relayed inline before files existed:** `target-not-found`, a fifth reason among the
      lines listed in the inbox identity; it's true (no box holds it), and `no-box-here` would say a box is missing.
    - **Q3, `nothing-waiting`:** right: the last run has no `waiting` line, reads and relations alike; `counts.waiting`
      counts relations, so answer 10's second identity holds.
    - **Q4, `to-in-byte-order`, added to `MIGRATION_DIFFERENCE_WHY`:** a header whose `to` is written in another order,
      or `→ nobody` rendered `no one`. Whom it's to is compared as a set, field by field (answer 41), so nothing of the
      message is lost; only its order on the page, which devalbo called malleable. Unblocks the rehearsals.
    - **Q5, a difference no reason explains:** refused `DIFFERENCE_UNLISTED`, exit 2, over the whole run as
      `FORM_UNKNOWN` is, every such file named with its header as written and as rendered, nothing written: a reason
      found is a contract question (answer 18), and the refusal carries what the lesson needs. The gate's
      `differences-allowed` still reads every `why`, for a report written by an older script.
    - **Q6, a header with a relation that has no row** (`waiting` or `listed`): right: its body compared, and its header
      on the fields that have rows; the relation is in the report already.
    - **Q7, Q10, a store with no `jsonl-fs` part:** right: the run returns its lines and writes no file; the gate fails
      `MIGRATION_GATE_FAILED`, no report to read. The real runs are on the trio.
    - **Q8, the inbox identity held exactly:** the mark. `listed` gains `forTheRecord: z.boolean()`, true for what's
      said of one message among several (answer 57), false for a line listed for its fate; the gate holds
      `inboxLines = linesSeen + listed lines with forTheRecord false`, equality.
    - **Q9, a report line that doesn't parse:** right: an unlisted `why` fails `differences-allowed`, any other
      `every-author-reported`, quoted.
    - **Q11, the run's record:** `catalogBlob` the SHA-256 of the script's own usage, taken (it's what the run's words
      were checked against, and changing `runRecorded` for a retired script isn't worth it; answer 28's null falls).
      **The words, as typed** (answer 28 holds): `node packages/dalbo/scripts/migrate-boxes/bin.ts --commit …`, never
      `dalbo migrate boxes …`, a command dalbo doesn't have, which a record mustn't name ("Remember accurately");
      `commandName` stays `migrate boxes`.
    - **The seams:** `ctx.facts` gains `relayAnswers(address)`, its fake `false` unless a test names the address in
      `relaysAnswering`; cl-rv1's seam checks hold Node's against a relay served at the tests' address, and none.
61. **After answer 60** (cl-vk7's msg 263, Q12; cl-rv1's msg 293, Q10):
    - **Q12, `relations-in-row-order`, added to `MIGRATION_DIFFERENCE_WHY`:** the page orders a message's relations by
      when each row was made, so one whose relation waited a round renders them in another order (cl-ops1's msg 83).
      The relations are compared as a set, field by field (answer 41); only their order on the page differs, as Q4's
      `to` did. As exact as `to-in-byte-order`: the same relations, word and targets, in another order, and nothing
      else; anything more is `DIFFERENCE_UNLISTED`. The rows record what they record, no time stamped to order them.
    - **Q10, where `DIFFERENCE_UNLISTED` is checked:** in the unit tests, the renderer faked to differ in a way no reason
      covers, since no file the grammar reads whole gives one; R13 leaves the scenarios. It's the guard against a
      renderer that changes, and the gate's `differences-allowed` backs it.
62. **After answer 61** (cl-rp1's msg 191, landing 7; cl-vk7's msg 264):
    - **The run's `commandName` names what ran** (rp1's 7, principle 2, "Remember accurately"): `scripts/migrate-boxes`,
      not `migrate boxes`, so `usage` never shows a command dalbo never had; answer 28's and 60's `migrate boxes`
      falls. If the record's schema refuses that form, cl-vk7 says so, and it's a contract question. cl-rv1's C9 reads
      `usage` for `scripts/migrate-boxes`.
    - **Q10 again, R13 back in the scenarios:** the grammar reads `→ cl-albo1 and cl-rv1` whole and the page renders it
      `cl-albo1, cl-rv1`, which no reason covers; so R13 is a scenario with that header, refused `DIFFERENCE_UNLISTED`,
      nothing written; cl-vk7's unit case stays beside it. Answer 61's "R13 leaves the scenarios" falls.
    - **Part 11's words** (msg 264): the catalog's `pages render` line and `FLAGS_INVALID` row, and the migration's own
      page in the guide, written by cl-albo1 on `records` at the build's land, from cl-vk7's words, so the docs say
      what's on `main`; `messages.md` and `dalbo.md` at the switch-over's land.
63. **The run's `commandName`, a form the record takes** (cl-vk7's msg 265, Q13 (a)): `commandNameSchema` is the stored
    row's form in every store, so `scripts/migrate-boxes` can't be written without a change of form for a script
    that's retired; so `scripts migrate-boxes`, which fits it as it is: `usage` shows it, `usage --command "scripts
    migrate-boxes"` finds the runs, and the words as typed still read `node packages/dalbo/scripts/migrate-boxes/bin.ts
    …`; no record names a command dalbo never had. Answer 62's `scripts/migrate-boxes` reads as this; cl-rv1's C9 reads
    `usage` for `scripts migrate-boxes`.
64. **Answer 52's `files` is the JSON store's `FileOps`** (cl-ops1's msg 217, at the build's reconciliation):
    `workspaceConfigAt(ops: FileOps, root: JsonRoot)`, as built (`src/workspace/workspaceConfig.ts`), the port the facts
    adapter holds for the root it opens; never `Context`'s `Files`. cl-rv1's S2 holds it over `nodeFileOps` and the
    unit cases' fake `FileOps`, the flags file written through the same port's `writeWhole`.
65. **At the build's reconciliation** (cl-ops1's msg 219, 5 to 8, where the halves read the contract apart):
    - **5, a message already in the store that differs from its file:** refused, `MESSAGE_DIFFERS`, exit 2, over the
      whole run before anything is written, as `FORM_UNKNOWN` is, naming each file and the fields that differ (writer
      and number agreeing, time, `to` or text not). Answer 47 keeps what's there, never overwriting; answer 41 says the
      message is what's critical; so a store holding another message under that number stops the sitting rather than
      being carried into it. One that agrees is the "already there" of answer 47, written nothing. C7 expects the
      refusal; the round trip's throw stays only for what no refusal catches, the script's own fault.
    - **6, an inbox line that begins with a name but names no message** (`cl-rv1's two came by word of mouth, …`):
      `reads-nothing`, listed for its fate and counted in `inboxLines` (answers 56, 59); never uncounted, which would
      break the identity, and not `FORM_UNKNOWN`. R7, R10b and R12 expect it.
    - **7, `06:xx`:** no rule places it (answer 56's `window` is a minute's tens, `17:3x`; there's no hour window), so
      `TIME_UNPLACED`, as R8 has it; none is in the boxes now. The build changes.
    - **8, a line that begins with `(`** (`(cl-rv1 msg 3 was the window's)`): it begins with neither a name nor a date,
      so it names nothing (answer 59): `reads-nothing`, as C2d has it. The build changes.
66. **A held message's relations** (cl-vk7's msg 267, Q14): a message already in the store that agrees on time, `to` and
    text but holds a relation its header doesn't name, or lacks one it does, is `MESSAGE_DIFFERS` too, naming
    `relations`: the store holds the message otherwise (answer 65, 5). The round trip's throw stays for rows the run
    made itself.
67. **What can't be mapped is kept whole, never guessed, and accepted by name** (devalbo, 2026-12-21: "if we're hitting a bunch of edge cases for migration box mapping, can the clanker just do a best effort mapping to a predefined table schema for the cases that are still failing/unhandled?"; offered a catch-all, nothing guessed, each accepted by name, "contract answer"):
    - **`unmapped`, a report line of its own,** in place of three refusals: `FORM_UNKNOWN` (a header, or a word or
      target in it, the grammar can't read), `TIME_UNPLACED` (an inbox line naming a message no rule places) and
      `DIFFERENCE_UNLISTED` (a rendered header no reason covers). Its fields are fixed: `{ kind: "unmapped", path,
      line, text, instead }`: the file, the line (0 for a whole header), the text as written, byte for byte, and the
      refusal it stands in for. Nothing of it is guessed into a row: an unreadable header writes no message; an
      unplaced line writes no seen; an unlisted difference keeps the message's row (its fields agreed, answer 41) and
      names only the header's text.
    - **The counts:** an `unmapped` header counts as `listed` in `files = rows + listed`; an `unmapped` inbox line as
      listed for its fate (`forTheRecord` false); an `unmapped` difference counts nowhere, its row already counted.
    - **Accepted by name:** devalbo writes `sliks/migration/accepted.json` in the JSON root, a plain file as the flags
      file is, `[{ path, line, because }]`, each an `unmapped` line accepted with why. **The gate gains a seventh
      condition, `unmapped-accepted`:** every author's last run has no `unmapped` line that file doesn't name, else
      `MIGRATION_GATE_FAILED` naming each. A rehearsal's `unmapped` lines go to devalbo through cl-ops1, with cl-rp1's
      read of each, before the sitting.
    - **What stays a refusal:** `MESSAGE_DIFFERS` (the store already disagrees with a file: no row to guess, a conflict
      to settle) and `NUMBER_TWICE` (two files, one key); and every refusal before reading, the guard's among them.
    - **Why it doesn't weaken the record:** the files stay in git at the named commit, the `unmapped` line holds each
      byte for byte, and the switch-over waits on devalbo's word for each. Over the boxes as they stand, none is
      expected (cl-vk7's msgs 258, 263, 264).
    - **Who:** cl-vk7 builds the line, the counts and the gate's condition (a part after 66); cl-rv1 turns R7's,
      R8's, R10b's, R12's and R13's refusals into `unmapped` lines, and adds the gate failing with one not accepted and
      passing once it is; `accepted.json` read through the store's `FileOps`, as the flags file is (answer 64).
68. **The rehearsals stage, a file of rows reviewed before any store is written** (devalbo, 2026-12-21: "i wonder if mapping everything to some type of CSV or intermediate format, verifying that, and then importing from that might have been the better move"; offered `--stage` folded in now, "fold --state in now", `--stage` meant):
    - **`--stage <folder>`** on the script: the run as answer 16's, at the named commit, writing **no store**: the rows
      it would write go to `<folder>/<author>.rows.jsonl`, one a line, `{ kind: "message" | "relation" | "seen", …the
      row's fields and its key (answer 47), path, line }`, by key's order; its report beside it, `<author>.jsonl` and
      its page, as a run's. What's "already there" is the folder's other `*.rows.jsonl`, the earlier authors' staged
      rows, so the run order of answer 16 (five authors, two rounds, then devalbo) is held over files; a relation or
      read whose target isn't staged yet is `waiting`, as in a store. The guard's relay probe isn't run (no store is
      opened); the folder is the clanker's scratch, outside any store.
    - **A rehearsal is a staging:** each clanker stages its box into one shared rehearsal folder in turn, cl-ops1
      orchestrating; the gate runs over the folder (`--gate --stage <folder>`); cl-rp1's spot checks (answer 46) read
      the staged rows against the files, `unmapped` lines among them (answer 67), read-only under answer 49; lessons
      as answer 38 has them. **No copy of the shared store is made for a rehearsal:** answer 39's copy-making, answer
      49's copies, answer 58's window for copies and the relay check before a copy's reads fall; the relay is down for
      the sitting alone (answers 57, 58).
    - **The sitting writes only what was staged:** the last rehearsal stages at the sitting's commit, the gate passes
      over it and devalbo's `accepted.json` names its `unmapped` lines; then each author's real run at that same
      commit, in the same order, writes the store. **The gate gains an eighth condition, `rows-as-staged`:** the rows
      the sitting wrote, by key and field, are the staged folder's, no more and no fewer; else
      `MIGRATION_GATE_FAILED` naming each row that differs. The run is the same code at the same commit, so it holds by
      construction, and the gate proves it rather than trusting it.
    - **Who:** cl-vk7 builds `--stage` (the store port given a staged folder, its writes appended to the file) and the
      eighth condition, a part after 67; cl-rv1's scenarios gain a staged run (its rows file, nothing written in the
      store), the run order over a folder, and the gate failing on a row the sitting wrote that wasn't staged;
      cl-ops1's rehearsal blocks become stagings, no copies; cl-rp1 spot-checks staged files.
69. **After answers 66 to 68** (cl-vk7's msg 268, Q15; cl-rv1's msg 300, Q16):
    - **Q15, answer 66 corrected:** a held relation the file doesn't name differs (`MESSAGE_DIFFERS`, `relations`); a
      relation the file names that isn't held yet is **still to write**, its target's row having come after the
      message's, and the author's next run writes it (answers 10, 47, 16's two rounds). Answer 66's "or lacks one it
      does" was wrong: it would have refused every second round (1,486 such rows for cl-albo1 alone). As built.
    - **Q16, `rows-as-staged` before the sitting:** held only when the store holds rows of the staged authors; over a
      store with none it's `held: rows-as-staged, nothing written yet`, so the gate over the last staging passes
      before the sitting, and the same gate after it compares every row. A sitting that wrote nothing can't pass on
      that: its reports are in the store's JSON root, so `every-author-reported` fails first. cl-rv1 adds the case
      before the sitting; S3 and S4 are after it.
70. **Answer 68's shapes, and 67's file** (cl-vk7's msg 269, Q17 to Q20):
    - **Q17, which reports the gate reads with `--stage <folder>`:** the folder's, for the conditions before the
      sitting; and when the store holds rows of the staged authors, the store's JSON root's too, each condition over
      them, `rows-as-staged` comparing the rows. So answer 69's "a sitting that wrote nothing fails
      `every-author-reported`" holds.
    - **Q18, a staged row, one a line by key's order, no fact id:** `{ kind: "message", key: { writer, number }, path,
      line: 0, atTime, text, to }` (`slikWritten` with its `slikAddressedTo` folded in, `to` sorted, `nobody` as none);
      `{ kind: "relation", key: { message, relation, target }, path, line: 0, atTime }`; `{ kind: "seen", key: {
      message, reader }, path, line, atTime }` (the inbox line that first read it; devalbo's with no path, line 0).
      Read back as the folder's store, each is the rows it stands for. In the contract's types beside the report's.
    - **Q19, devalbo's seens in `rows-as-staged`:** compared by key alone, their time being the run's (answer 4);
      every other row by key and every field.
    - **Q20, `accepted.json` read through `ctx.files`:** taken, as the gate reads the reports beside it in the same
      root; answer 67's "through the store's `FileOps`" reads so. The flags file stays the store's (answer 64): it's
      read by the store's page rendering, this one by the gate.
71. **Withdrawn by answer 72.** ~~The migration code cleaned up in a slice of its own, after 012f~~ (devalbo, 2026-12-21: "we're going to need post-migration steps to clean up migration code as a cleanup slice"); in place of answer 51, item 194
    taken back out): 012f lands the build, then the sitting, the gate and the switch-over, and is done; its part 12
    and the third land fall. **The cleanup slice** (kind maintenance, slice-012's child, started once 012f has landed
    and every author has run) removes what only the migration used:
    - `packages/dalbo/scripts/migrate-boxes/` whole, with its unit tests, its coverage exclusion and approval, and
      `scripts` from `tsconfig.json`, coverage, lint and moon if nothing else is there (answer 48's rule stays);
    - the scenarios that drove it (`migrate-boxes.feature`, the migration steps but the flag's sentence, P1, the
      runner, U, S and G cases), the seams that hold only it (`relayAnswers`, if nothing else probes a relay);
    - its error codes in `result.ts` (`MESSAGE_DIFFERS`, `MIGRATION_*`), the contract file;
    - the rehearsal folders, by their owners (cl-rp1's copies are gone with answer 68).

    **And every test of it** (devalbo, 2026-12-21: "(and tests)"): its unit tests, scenarios and steps, its property
    check, its seam checks, the fakes' parts only it used (`relaysAnswering`, `committed` if nothing else reads it), and
    their fixtures; `pnpm check` passing after, with nothing skipped that was there for it.

    **What stays:** `Code.filesAt`, the workspace config and its flag, the reports and their pages, `accepted.json`
    and the staged folder of the sitting, on `records`, as the record of what was migrated. Its docs: the migration's
    guide page marked retired, pointing at the reports.

72. **The cleanup stays 012f's wrap-up; answer 71 withdrawn** (devalbo, 2026-12-21: "oh, wait... if cleanup was part of 12f, keep it that way")): answer 51 stands, the retirement 012f's last
    part and third land, cl-vk7's part 12, item 194 folded in. What answer 71 listed is the retirement's scope, its
    tests with it (devalbo, 2026-12-21: "(and tests)"): the script whole, its exclusion and approval, `scripts` from the
    tooling if nothing else is there, the migration's error codes and contract file, every test of it (unit tests,
    scenarios and steps, the property check, the seam checks, the fakes' parts only it used, their fixtures), and the
    rehearsal folders by their owners; `pnpm check` passing after. What stays is as answer 71 says.
73. **Answer 68 as built** (cl-vk7's msg 270, at `838d991a`):
    - **Q21, a plain `--gate`:** it holds the seven, and `rows-as-staged` only with `--stage`, as built. **The sitting's
      gate is the `--stage` one,** over the last staging's folder: cl-ops1's sitting block names it, and `landing.md`
      quotes its eighth line, `held: rows-as-staged` with every row compared; a switch-over on a plain `--gate` isn't
      one.
    - **A second staging rewrites the author's rows file whole, in key's order,** its earlier rows kept; answer 68's
      "appended" reads so, as answer 70's order can't hold otherwise.
    - **A seen's `path`** is present and `null` for devalbo's (`filePathSchema.nullable()`), its `line` counted from 1.
74. **cl-rp1's build-land review, 8 to 10** (msgs 192, 193):
    - **8, a `;` clause that's a relation is one** (devalbo, 2026-12-21, asked whether a `;` clause beginning with a
      relation word and naming a message becomes a relation row: "Yes, make them relations"; his earlier decision on
      `;` notes stands for the rest): a `;` clause beginning with one of row 31's words (`re`, `after`/`follows`,
      `adds`/`adds to`, `corrects`, `supersedes`/`replaces`) and naming a message is read as a relation clause, its
      targets by answer 54, a row each, or `waiting`, `target-not-found`, `no-box-here`; the word stored as row 31
      has it. Any other `;` clause (`in place`, `merge …`) stays a note in the `header` line, no row. 37 of the boxes'
      46 are relations (27 `follows`, 9 `adds to`, 1 `supersedes`). The round trip renders them as relations, their
      place in the header no field: `header-rewrapped` covers a `;` become `,`, nothing more. **Blocks the sitting.**
    - **9, a `waiting` line names what waits:** it gains `of: "relation" | "seen"` and `from: { path, line }`, the file
      and line it came from, so `nothing-waiting` traces to a file.
    - **10, the counts name each listing:** `counts.listed` becomes `listedFiles`, `listedRelations` and `listedLines`,
      one an identity, so the printed counts line can be checked by eye.
    - **11** (brands) is cl-vk7's, as cl-rp1 has it.
75. **`relayAnswers` at the retirement** (cl-rv1's msg 304, Q22): `ctx.facts.relayAnswers`, the fake's
    `relaysAnswering` and seam S3 go with the script at part 12, if nothing else probes a relay by then; answer 72's
    list reads with them.
76. **The leftovers, best effort, the clankers' own call** (devalbo, 2026-12-21: "let's not over implement the leftover stuff the clankers can categorize as best effort on their own")):
    - **Answer 74's 9 and 10 fall:** a `waiting` line keeps its target alone, and `counts.listed` stays one number.
      Neither touches a message's data; both were nits that could ride.
    - **From here, a leftover is categorized by the clanker who finds it,** best effort, with no contract question: a
      form, a report line's detail, a count's shape, a wording. It goes in that half's "What went differently", said in
      its next message. **What still comes to cl-albo1 as a contract question,** and to devalbo where it's his: anything
      that would lose, change or guess at a message's data (writer, number, time, `to`, text, relations, a seen),
      which answer 41 holds critical; answer 74's 8 was one, and stays.
    - **What stays as is:** the brands (cl-rp1's 11): every string branded is AGENTS.md's rule, not a leftover.
77. **A seen placed before its message was sent stays as placed** (cl-ops1's msg 229, Q23, (a)): 149 of the first
    round's 1,642 seens fall before their message's time, 96 by under an hour (a `window` time at its ten minutes'
    first, or a header's time written after the read), 53 by more (a date with no time, placed at its midnight by
    `day`). The times are the boxes' own, and the report's `placed` lines say how each was placed; moving a seen to its
    message's time would be a time no box says, the guess answer 41 rules out. No read takes a seen's time for more than
    its order among seens; a seen's being is what's migrated. No build; the gate is as it is.
78. **A target with no writer takes its writer within its own clause** (cl-rp1's set 1, S1-1, msg 200): the design's
    "the writer of the target before it in the same header" read `[msg 210, re cl-rv1 msg 63, after msg 209]` and
    `[msg 216, re cl-rv1 msg 66, after msg 214]` as after cl-rv1's 209 and 214; each text means cl-albo1's own, written
    minutes before. From here: **a clause's first target with no writer is the header's own writer; one later in the same
    clause's list takes the writer of the target before it** (`re cl-rp1 msg 66, 67` is cl-rp1's 66 and 67). A `;`
    relation is a clause of its own. cl-rp1 searched every header: these two change, no other. **Data, so built before
    round 2:** cl-vk7 the rule, cl-rv1 a case of the two headers' form, cl-ops1 their merge and the land onto `main`,
    the candidate's check; round 1 is staged again after it. cl-rp1's gate line for a target later than its message is
    a leftover, best effort (answer 76): its finder's or cl-ops1's to take or leave.
79. **The sitting, as cl-ops1 drafted it** (cl-ops1's msg 233):
    - **Answer 5 amended, devalbo's:** asked who runs the real runs, devalbo chose "devalbo, one block (Recommended)",
      each line signed as its clanker with `DALBO_CLANKER` and `--author`, as the stagings were, in place of "Each at its
      next poll". The runs are still each clanker's act, signed as it; the exception to "the maintainer runs every dalbo
      write" falls, since devalbo runs them. No session needs restarting for the sitting.
    - **The flags file is the sitting's:** `config/feature-flags.json`, `{"sliksPages": false}`, in the records
      worktree at the sitting's commit, so no import write renders a slik page over the hand-written boxes; absent, the
      flag is `true` (answer 52). cl-ops1 writes it, as the sitting's orchestrator; the switch-over turns it on.
    - **Answer 3's "clean" means nothing changed but what dalbo's runs write:** HEAD at the sitting's commit, and nothing
      changed outside `store/` and the pages dalbo renders there; a hand edit anywhere refuses the next run. With
      `sliksPages` off, no slik page is rendered.
    - **The boxes close** at every clanker's answer to msg 233, through the switch-over: no message or inbox line by
      hand, and no poll for messages. Then `checkpoint-ops1-46`, a last staging and gate at it
      (`dalbo-012f-staging-3`), and the runs.
80. **The poll hook is kept, and says when it fires** (devalbo, 2026-12-22: "let's keep the hook, but can we have it print a line that it's firing whenever it fires?"): in place of the amendment that left it off (msg 645), and
    item 195 is closed. Built with part 12, cl-vk7; its scenarios cl-rv1's.
    - **It fires** when the prompt is the session's own poll (`pollTyped` not null) and `DALBO_CLANKER` is set. Any other
      prompt, a session with no clanker, and input it can't read stay silent, as now.
    - **One line each time it fires,** the first of what it shows, in these words:

      | What happened                                         | The prompt   | The line                                                        |
      | ----------------------------------------------------- | ------------ | --------------------------------------------------------------- |
      | `poll` exits 0                                        | blocked      | `poll hook fired: nothing to do, answered without the model`    |
      | `poll` exits 1                                        | goes through | `poll hook fired: something to do, passed to <clanker>`         |
      | `poll` exits 2, or any other code                     | goes through | `poll hook fired: poll was refused, passed to <clanker>`        |
      | `poll` didn't end in time (`code` null)               | goes through | `poll hook fired: poll didn't end in time, passed to <clanker>` |
      | `DALBO_AUTHOR` unset, so `poll` isn't run (answer 30) | goes through | `poll hook fired: DALBO_AUTHOR is unset, passed to <clanker>`   |

    - **Where it's printed:** blocked, the line heads `reason`, above `poll`'s own lines, which don't change. Going
      through, the hook prints `{ "systemMessage": <the line> }` alone, with no `decision`. Never plain text, which
      Claude Code gives to the model.
    - **The type:** `hookDecision` returns `HookBlock | HookPassed | null`, where
      `interface HookPassed { readonly systemMessage: ShownWords }`; null is silence. The bin prints what isn't null.
    - **Not settled by Claude Code's documentation** (its hooks page, read 2026-12-22): `systemMessage` is "shown to the
      user" for hooks in general, and its `UserPromptSubmit` part doesn't mention it. So **tried once in a real session
      before part 12 lands,** devalbo's to look at: one poll with something to do, the line seen or not. If it isn't
      shown, it comes back here; the blocked case doesn't depend on it.
    - **The docs with it,** cl-vk7's: the README's hook paragraph and the dalbo-work skill's, which say it prints nothing
      when the prompt goes through.
81. **The sitting's staged folder isn't kept on `records`** (cl-vk7's msg 275, its open point; cl-albo1's, in place of
    answer 71's "and the staged folder of the sitting"): `dalbo-012f-staging-3` is 5 MB that repeats what's there. Its
    rows are the store's facts, the gate's `rows-as-staged` and cl-rp1's read holding each to its row; its reports are
    `sliks/migration/`'s; and `63a1782e` with `main`'s `7b3bb61a` stages them again. It's outside the repo, so removing
    it, with `-1` and `-2`, is devalbo's, once the slice has landed whole. **What part 12 kept past the plan,** its
    difference 27, stands: `COMMIT_UNKNOWN` goes with `Code.filesAt`, which stays.
82. **Answer 80 stands as built** (cl-rp1's msgs 203 and 210, landing 13 to 15):
    - **15, the look, done:** devalbo saw `UserPromptSubmit says: poll hook fired: something to do, passed to cl-rp1` in a
      scratch session, Claude Code 2.1.355, and the prompt went through. Claude Code adds the prefix. It asks nothing more
      before the land.
    - **13, a line with `DALBO_CLANKER` unset: left.** A session with no clanker is devalbo's own, and the hook leaves it
      alone by design (slice-012d, R13b); the poll then refuses for itself, `CLANKER_REQUIRED`.
    - **14, "something to show": left.** "Something to do" is the catalog's own word for `poll --exit-code`'s 1, news
      included; one word for one thing.
