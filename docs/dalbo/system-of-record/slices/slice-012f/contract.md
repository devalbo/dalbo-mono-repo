# slice-012f's contract

What both halves build to, from the draft's Design and contracts (1 and 2, as refreshed and decided on 2026-12-21),
written to the [contract template](../../templates/contract.md) and starting from the
[software principles](../../../../guide/software-principles.md): types encode intent (1), no casts (3), fail loudly (4),
validate at the boundary with zod as the source of truth (5), layered and composable, adapters injected (7), hard to test
is a design fault (8), portability (11). A draft by cl-albo1, 2026-12-21, **not agreed yet:** cl-vk7 and cl-rv1 agree the
[seams](#the-seams-whats-injected-where) before the design's approval (devalbo, 2026-12-21: "the seams should really be a
design and testability mutual decision"), and cl-rp1 reviews it with the design. When the slice starts, the code blocks
below become its contract commit, `migrate.contract.ts` and the step stubs, compiled (`tsc`) and nothing more.

**Where it lives:** the migration is this repo's alone, a script, not a command (Design 1), so its contract file is
`packages/dalbo/scripts/migrate-boxes/migrate.contract.ts`. The builder may move it, saying so in its plan: the seams
make that a two-way door. The feature flag and `Code`'s new method are dalbo's own, in `src/`.

## The interfaces

### The structures, each a zod schema, its type inferred

```ts
// packages/dalbo/scripts/migrate-boxes/migrate.contract.ts
import { z } from "zod";
import {
  agentNameSchema,
  blobSchema,
  commitSchema,
  slikNumberSchema,
  timestampSchema,
} from "../../src/facts/kinds/brands.ts";
import type { Inferred } from "dalbo-brands";
import { SLIK_RELATIONS } from "../../src/facts/kinds/sliks.ts";
import { filePathSchema, fileTextSchema } from "../../src/adapters/ports.ts";

/** A relation word as the boxes write it; each maps to one stored relation, or to none (`from`). */
export const HEADER_WORDS = [
  "re",
  "after",
  "follows",
  "adds",
  "adds to",
  "corrects",
  "replaces",
  "supersedes",
  "from",
] as const;
export const headerWordSchema = z.enum(HEADER_WORDS);
export type HeaderWord = Inferred<typeof headerWordSchema>;

/** `replaces` is stored as `supersedes` (012c's R12), `follows` as `after` (ask 22), `adds to` as `adds`; `from` is text. */
export const storedRelationSchema = z.enum(SLIK_RELATIONS);
export type StoredRelation = Inferred<typeof storedRelationSchema>;

/** One message a header or an inbox line names: its writer resolved, where the words leave it out, by the grammar's rule. */
export const targetSchema = z.object({ writer: agentNameSchema, number: slikNumberSchema });
export type Target = Inferred<typeof targetSchema>;

export const headerRelationSchema = z.object({
  word: headerWordSchema,
  stored: storedRelationSchema.nullable(), // null for `from`
  targets: z.array(targetSchema).min(1),
});
export type HeaderRelation = Inferred<typeof headerRelationSchema>;

/** A header's time as written: no year (the inbox line's that read it, else the box's first year). */
export const writtenTimeSchema = z.object({
  month: z.int().min(1).max(12),
  day: z.int().min(1).max(31),
  hms: z.string().regex(/^\d{2}:\d{2}:\d{2}$/u),
});

export const parsedHeaderSchema = z.object({
  writer: agentNameSchema,
  to: z.array(agentNameSchema).min(1), // byte order, as every read since 012e (answer 18)
  number: slikNumberSchema,
  written: writtenTimeSchema,
  relations: z.array(headerRelationSchema), // in the order the header writes them
  leftInText: z.string().nullable(), // what follows a `;` to the `]:`, no row
  whole: fileTextSchema, // the header as written, kept in the report
});
export type ParsedHeader = Inferred<typeof parsedHeaderSchema>;

/** The rules a time not read whole is placed by (Design 1), and `exact` for one read whole. */
export const PLACING_RULES = [
  "exact",
  "window",
  "window-after-line-before",
  "day",
  "day-after-line-before",
  "about",
] as const;
export const placingRuleSchema = z.enum(PLACING_RULES);

export const placedTimeSchema = z.object({
  at: timestampSchema,
  rule: placingRuleSchema,
  words: z.string().min(1), // the time as written: "17:3x", "about 03:58", "2026-12-21"
});
export type PlacedTime = Inferred<typeof placedTimeSchema>;

/** What an inbox line writes; a line that writes nothing says why, for the report. */
export const inboxLineSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("read"), targets: z.array(targetSchema).min(1), time: z.string() }),
  z.object({
    kind: z.literal("answered"),
    target: targetSchema,
    by: targetSchema,
    time: z.string(),
  }),
  z.object({ kind: z.literal("followed-up"), target: targetSchema, time: z.string().nullable() }),
  z.object({ kind: z.literal("read-up-to"), writer: agentNameSchema, number: slikNumberSchema }),
  z.object({
    kind: z.literal("writes-nothing"),
    why: z.enum(["not-to-me", "no-box-here", "reads-nothing"]),
  }),
]);
export type InboxLine = Inferred<typeof inboxLineSchema>;

/** Why something is listed and not written. */
export const LISTED_WHY = [
  "header-unread", // never guessed; counted
  "target-not-found", // a number the writer's box doesn't hold
  "no-box-here", // `clanker-1`, another repo's
  "not-to-me", // a read by an agent the message isn't to
  "not-a-message", // a box file that isn't `msg-<N>.md`
  "no-answer", // an inbox line with no "answered by" (item 152's, later)
  "left-in-text", // what follows a header's `;`
  "reads-nothing", // devalbo's `poll; nothing new`
] as const;

/** The report: one JSON line each, its page rendered from them (cl-rv1's 5). */
export const reportLineSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("run"),
    author: agentNameSchema,
    commit: commitSchema,
    at: timestampSchema,
  }),
  z.object({
    kind: z.literal("counts"),
    messages: z.int().min(0),
    inboxLines: z.int().min(0),
    written: z.int().min(0),
    listed: z.int().min(0),
  }),
  z.object({ kind: z.literal("header"), message: targetSchema, whole: fileTextSchema }),
  z.object({
    kind: z.literal("placed"),
    message: targetSchema,
    reader: agentNameSchema,
    time: placedTimeSchema,
  }),
  z.object({
    kind: z.literal("listed"),
    why: z.enum(LISTED_WHY),
    path: filePathSchema,
    line: z.string(),
  }),
  z.object({ kind: z.literal("waiting"), on: agentNameSchema, message: targetSchema }), // a box not yet migrated
  z.object({
    kind: z.literal("difference"),
    path: filePathSchema,
    was: blobSchema,
    rendered: blobSchema,
  }),
]);
export type ReportLine = Inferred<typeof reportLineSchema>;

/** What a run is given: the boxes at a named commit, read through `Code`, never the live folder. */
export const runInputSchema = z.object({
  author: agentNameSchema, // DALBO_CLANKER's; a clanker runs it as itself, its own box and inbox
  commit: commitSchema,
  agents: z.array(z.object({ short: agentNameSchema, full: z.string().min(1) })).min(1), // until item 148
});
export type RunInput = Inferred<typeof runInputSchema>;
```

```ts
// packages/dalbo/src/config/featureFlags.ts (dalbo's own; ask 19)
export const featureFlagsSchema = z
  .object({
    sliksPages: z.boolean().default(true), // off from the first import to the switch-over
  })
  .strict();
export type FeatureFlags = Inferred<typeof featureFlagsSchema>;
/** `dalbo/config/feature-flags.json`, committed; absent, every flag its default. */
```

### The functions, exposed only

| Function         | Signature                                                                                                     | Shape                                                    | Where                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------- |
| `readHeader`     | `(text: FileText, year: number) => ParsedHeader \| { unread: string }`                                        | pure                                                     | `migrate-boxes/header.ts`         |
| `readInboxLine`  | `(line: string, owner: AgentName, agents: RunInput["agents"]) => InboxLine`                                   | pure; throws `FORM_UNKNOWN` on a form not in the grammar | `migrate-boxes/inbox.ts`          |
| `placeTime`      | `(words: string, lineBefore: Timestamp \| null, year: number) => PlacedTime`                                  | pure; throws `TIME_UNPLACED`                             | `migrate-boxes/times.ts`          |
| `migrate`        | `(ctx: Context, input: RunInput) => Promise<CommandResult<readonly ReportLine[]>>`                            | reads through `Code`, writes through dalbo's store code  | `migrate-boxes/migrate.ts`        |
| `Code.filesAt`   | `(cwd: FilePath, commit: Commit, folder: FilePath) => Promise<readonly { path: FilePath; text: FileText }[]>` | behind the port; the Node adapter runs git               | `src/adapters/ports.ts`, `git.ts` |
| `featureFlagsOf` | `(ctx: Context, root: FilePath) => Promise<FeatureFlags>`                                                     | reads `ctx.files`; a file that doesn't parse refuses     | `src/config/featureFlags.ts`      |

The pages' render (`src/pages/sliks.ts`) reads `featureFlagsOf`: with `sliksPages` off, a slik fact renders no page, and
`pages render`, `--check` with it, walks the two slice kinds alone, saying the three are off.

## The orders

- **A run's report:** `run`, `counts`, then by writer in byte order, then number; each message's `header` before its
  `placed` lines; `listed` lines after, by path, then line; `waiting` by the box waited on, then number; `difference`
  by path.
- **A header's `to`:** byte order. Its relations: as written.
- **Writes:** messages first (every box's rows), then relations, then reads, so order across files doesn't matter
  (Design 1, the second pass).

## The refusals

| Code               | Given by                                             | Comes after         | Exit | Writes  |
| ------------------ | ---------------------------------------------------- | ------------------- | ---- | ------- |
| `CLANKER_REQUIRED` | `migrate`                                            | —                   | 2    | nothing |
| `NOT_YOURS`        | `migrate`, `input.author` not `DALBO_CLANKER`        | `CLANKER_REQUIRED`  | 2    | nothing |
| `FORM_UNKNOWN`     | `readInboxLine`, through `migrate`, naming each line | `NOT_YOURS`         | 2    | nothing |
| `TIME_UNPLACED`    | `placeTime`, through `migrate`, naming each line     | `FORM_UNKNOWN`      | 2    | nothing |
| `NUMBER_TWICE`     | `migrate`, a writer's number in two files            | `TIME_UNPLACED`     | 2    | nothing |
| `FLAGS_INVALID`    | `featureFlagsOf`, every dalbo command                | —                   | 2    | nothing |
| `VALUE_INVALID`    | `sliks tx --to nobody,<agent>` (item 189)            | `tx`'s usage errors | 2    | nothing |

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

The pure cores (`readHeader`, `readInboxLine`, `placeTime`) take no port. The verifier's seam checks go in
`tests/seams/`, its vitest config and moon task the builder's first step.

## The step sentences

Each new sentence's meaning; the stubs, committed with the contract, parse their captures and throw.

| Sentence                                                     | Means                                                | Captures                                                           |
| ------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------ |
| `Given the boxes at commit {commit} hold:` + a table         | the fake `Code` serves these files at that commit    | `Commit`; `FilePath`, `FileText`                                   |
| `Given the feature flags are:` + a doc string                | `dalbo/config/feature-flags.json` holds it           | `FileText`                                                         |
| `When {agent} runs the migration at {commit}`                | `migrate` as that agent, `DALBO_CLANKER` set to it   | `AgentName`, `Commit`                                              |
| `Then the report has a {kind} line for {writer} msg {n}`     | a line of that kind names that message               | `ReportLine["kind"]`, `AgentName`, `SlikNumber`                    |
| `Then {agent} has seen {writer} msg {n} at {time} by {rule}` | a `slikSeen` row, and a `placed` line with that rule | `AgentName`, `AgentName`, `SlikNumber`, `Timestamp`, `PlacingRule` |
| `Then nothing is written`                                    | the store's rows are as before the `When`            | —                                                                  |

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

The draft's Done when and Design 1, each a case: a header of each form the grammar lists, over the real line that
showed it; each placing rule, and one time none places; a run twice; the run order (cl-vk7's, cl-rv1's, cl-vk7's
again, nothing waiting at the end); each odd value above; the flag off and on; the switch-over's render to its own
folder, its differences listed. The verifier writes them as scenarios and seam checks; the builder's unit tests hold
the pure cores.

## Answers

None yet.
