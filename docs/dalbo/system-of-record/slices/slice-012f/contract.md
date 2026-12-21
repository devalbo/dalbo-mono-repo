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

| Before, in the boxes at the commit                                                                              | After, in the store                                                                                                             | Or, in the report                                                                                                          |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| a `msg-<N>.md` in `by-<writer>/`                                                                                | one slik row: its writer, number, `to` (byte order), time, text (what follows the header)                                       | `listed`, `header-unread`, never guessed                                                                                   |
| a relation its header names (`re`, `after`, `follows`, `adds`, `adds to`, `corrects`, `replaces`, `supersedes`) | one relation row each target, the word stored as 012c's (`follows` as `after`, `replaces` as `supersedes`, `adds to` as `adds`) | `listed`: `target-not-found`, `no-box-here`; `waiting` on a box not yet migrated                                           |
| what follows a header's `;`, and `from`                                                                         | no row: the whole header kept in the report                                                                                     | a `header` line, the header as written                                                                                     |
| an inbox line reading a message                                                                                 | one `slikSeen` each message it names, by the box's owner, at its time                                                           | a `placed` line where the time was placed by a rule, not read whole; `listed`: `not-to-me`, `reads-nothing`, `no-box-here` |
| `Read up to …`                                                                                                  | a `slikSeen` for each of that writer's messages up to it with none sooner                                                       | —                                                                                                                          |
| any other file in a box                                                                                         | nothing                                                                                                                         | `listed`, `not-a-message`                                                                                                  |

**And back:** the pages rendered from the rows (`pages render` to a folder of its own, at the switch-over) equal the
boxes at the commit, file for file, but for each `difference` the report lists. **The counts agree:** per box, files
read = rows written + listed + waiting; per inbox, lines read = seens written + listed. A run again at the same commit
writes nothing.

## The interfaces

```ts
// packages/dalbo/scripts/migrate-boxes/migrate.contract.ts
import { z } from "zod";
import type { Inferred } from "dalbo-brands";
import {
  agentNameSchema,
  blobSchema,
  commitSchema,
  slikNumberSchema,
  timestampSchema,
} from "../../src/facts/kinds/brands.ts";
import { filePathSchema, fileTextSchema } from "../../src/adapters/ports.ts";

/** What a run is given: the boxes at a named commit, read through `Code`, never the live folder. */
export const runInputSchema = z.object({
  author: agentNameSchema, // DALBO_CLANKER's: a clanker runs it as itself, its own box and inbox
  commit: commitSchema,
  agents: z.array(z.object({ short: agentNameSchema, full: z.string().min(1) })).min(1), // until item 148
});
export type RunInput = Inferred<typeof runInputSchema>;

export const messageKeySchema = z.object({ writer: agentNameSchema, number: slikNumberSchema });

/** The rules a time not read whole is placed by (Design 1): data in the report, the rules themselves the builder's. */
export const placingRuleSchema = z.enum([
  "window",
  "window-after-line-before",
  "day",
  "day-after-line-before",
  "about",
]);

export const LISTED_WHY = [
  "header-unread",
  "target-not-found",
  "no-box-here",
  "not-to-me",
  "not-a-message",
  "no-answer",
  "reads-nothing",
] as const;

/** The report: one JSON line each (cl-rv1's 5), its page rendered from them; the verifier asserts on these. */
export const reportLineSchema = z.discriminatedUnion("kind", [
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
    rows: z.int().min(0),
    listed: z.int().min(0),
    waiting: z.int().min(0),
    inboxLines: z.int().min(0),
    seens: z.int().min(0),
  }),
  z.object({ kind: z.literal("header"), message: messageKeySchema, whole: fileTextSchema }),
  z.object({
    kind: z.literal("placed"),
    message: messageKeySchema,
    reader: agentNameSchema,
    at: timestampSchema,
    rule: placingRuleSchema,
    words: z.string().min(1),
  }),
  z.object({
    kind: z.literal("listed"),
    why: z.enum(LISTED_WHY),
    path: filePathSchema,
    line: z.string(),
  }),
  z.object({ kind: z.literal("waiting"), on: agentNameSchema, message: messageKeySchema }),
  z.object({
    kind: z.literal("difference"),
    path: filePathSchema,
    was: blobSchema,
    rendered: blobSchema,
  }),
]);
export type ReportLine = Inferred<typeof reportLineSchema>;

/** The one entry point; reads through `ctx.code`, writes through dalbo's store code. */
export type Migrate = (
  ctx: Context,
  input: RunInput,
) => Promise<CommandResult<readonly ReportLine[]>>;
```

```ts
// packages/dalbo/src/config/featureFlags.ts: dalbo's own, kept (ask 19)
export const featureFlagsSchema = z
  .object({
    sliksPages: z.boolean().default(true), // off from the first import to the switch-over
  })
  .strict();
export type FeatureFlags = Inferred<typeof featureFlagsSchema>;
/** `dalbo/config/feature-flags.json`, committed; absent, every flag its default; one that doesn't parse, FLAGS_INVALID. */
export type FeatureFlagsOf = (ctx: Context, root: FilePath) => Promise<FeatureFlags>;
```

```ts
// packages/dalbo/src/adapters/ports.ts: Code gains, kept
/** Every file under `folder` at `commit`, by path, byte order; nothing is checked out. */
readonly filesAt: (cwd: FilePath, commit: Commit, folder: FilePath) =>
  Promise<readonly { readonly path: FilePath; readonly text: FileText }[]>;
```

With `sliksPages` off, a slik fact renders no page, and `pages render`, `--check` with it, walks the two slice kinds
alone, saying the three are off (`src/pages/sliks.ts` reads `featureFlagsOf`).

## The orders

- **A run's report:** `run`, `counts`, then by writer in byte order, then number; `counts` a line a box; each message's `header`
  before its `placed` lines; `listed` lines after, by path, then line; `waiting` by the box waited on, then number; `difference`
  by path.
- **A header's `to`:** byte order. Its relations: as written.
- **Writes:** messages first (every box's rows), then relations, then reads, so order across files doesn't matter
  (Design 1, the second pass).

## The refusals

| Code               | Given by                                                                     | Comes after         | Exit | Writes  |
| ------------------ | ---------------------------------------------------------------------------- | ------------------- | ---- | ------- |
| `CLANKER_REQUIRED` | `migrate`                                                                    | —                   | 2    | nothing |
| `NOT_YOURS`        | `migrate`, `input.author` not `DALBO_CLANKER`                                | `CLANKER_REQUIRED`  | 2    | nothing |
| `FORM_UNKNOWN`     | `migrate`: a header or inbox form the grammar doesn't hold, naming each line | `NOT_YOURS`         | 2    | nothing |
| `TIME_UNPLACED`    | `migrate`: a time no rule places, naming each line                           | `FORM_UNKNOWN`      | 2    | nothing |
| `NUMBER_TWICE`     | `migrate`, a writer's number in two files                                    | `TIME_UNPLACED`     | 2    | nothing |
| `FLAGS_INVALID`    | `featureFlagsOf`, every dalbo command                                        | —                   | 2    | nothing |
| `VALUE_INVALID`    | `sliks tx --to nobody,<agent>` (item 189)                                    | `tx`'s usage errors | 2    | nothing |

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
| a run                       | the same commit again                 | nothing written; the report says so                                                                                              |

## The seams: what's injected where

To be agreed by cl-vk7 and cl-rv1 before approval. Each is a two-way door: the functions behind it may move without
this table changing, only its "Taken by".

| Port                                               | Taken by                                          | What it's asked                                                                  | Its fake                                                                                |
| -------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `ctx.code.filesAt`                                 | `migrate`                                         | every file under `docs/dalbo/system-of-record/sliks/messages/` at `input.commit` | `fakeContext`'s, serving a fixture of boxes by commit                                   |
| `ctx.facts` (the trio, through dalbo's store code) | `migrate`                                         | write a slik, a relation, a seen; read what's there by writer and number         | the scratch store (`TEST_DALBO_STORE_DIR`) in scenarios; `fakeContext`'s facts in units |
| `ctx.now`                                          | `migrate`'s `run` line                            | now                                                                              | `fakeContext`'s fixed clock                                                             |
| `ctx.files`                                        | `featureFlagsOf`; `migrate`'s report and its page | read `dalbo/config/feature-flags.json`; write the report                         | `fakeContext`'s files                                                                   |
| `ctx.env`                                          | `migrate`                                         | `DALBO_CLANKER`                                                                  | `fakeContext`'s env                                                                     |

How the files are read takes no port: the builder's pure cores, unit-tested. The verifier's seam checks go in
`tests/seams/`, its vitest config and moon task the builder's first step.

## The step sentences

Each new sentence's meaning; the stubs, committed with the contract, parse their captures and throw.

| Sentence                                                                               | Means                                                                       | Captures                                                           |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `Given the boxes at commit {commit} hold:` + a table                                   | the fake `Code` serves these files at that commit                           | `Commit`; `FilePath`, `FileText`                                   |
| `Given the feature flags are:` + a doc string                                          | `dalbo/config/feature-flags.json` holds it                                  | `FileText`                                                         |
| `When {agent} runs the migration at {commit}`                                          | `migrate` as that agent, `DALBO_CLANKER` set to it                          | `AgentName`, `Commit`                                              |
| `Then every message file is a row, or listed`                                          | the correspondence's first row over the whole fixture, and the counts agree | —                                                                  |
| `Then the pages rendered from the rows equal the boxes but for the differences listed` | the correspondence back                                                     | —                                                                  |
| `Then the report has a {kind} line for {writer} msg {n}`                               | a line of that kind names that message                                      | `ReportLine["kind"]`, `AgentName`, `SlikNumber`                    |
| `Then {agent} has seen {writer} msg {n} at {time} by {rule}`                           | a `slikSeen` row, and a `placed` line with that rule                        | `AgentName`, `AgentName`, `SlikNumber`, `Timestamp`, `PlacingRule` |
| `Then nothing is written`                                                              | the store's rows are as before the `When`                                   | —                                                                  |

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

None yet.
