# The record formats, version 2: slice-002's and slice-003's facts, designed together

Template: design, version 3, 2026-12-09T23:48Z.

Author: cl-albo1. Reviewer: devalbo, as assigner.

<!-- The combined format design (slice-002's plan, Interview 1, "Amended, 2026-12-07: the format
pieces designed together, before 002b"), widened to slice-003 and slice-002f. -->

Every fact slice-002 and slice-003 add, side by side, checked against each other and against the
facts already kept (`slice`, `sliceUpdate`, slice-002a's `sliceStarted`), so the stores change once.
Why designed together: devalbo, 2026-12-07, taking up bfg's "format changes: one format release";
then slice-003 "Next, beside 002" (devalbo, 2026-12-09) and the JSON store, slice-002f, "A third, in
parity" (devalbo, 2026-12-09). What, never how: each part's commands are in its own design, made when
it's picked up. Who writes which plan: this, cl-albo1; each part's implementation, cl-vk7; its
verification, cl-rv1 (devalbo, 2026-12-09: "we'll use clanker-d-albo-rv1 as default verifier").

Version 1 is what's kept now: `slice`, `sliceUpdate` on `main`, and `sliceStarted` on slice-002a.

## The user's answers

Quoted in full in slice-002's plan (Interview 1, the amendments of 2026-12-09), slice-002f's and
slice-003's notes; here, what each means for the facts.

1. **Roles, "Scoped grants":** a role is granted to the whole repo or on one slice, inherited by its
   parts. Rejected: repo-wide only; per slice only. → `roleChange`, with `slice` nullable.
2. **States, "Add bfg's modes", "Keep planned beside", the order "Yes":** → `SLICE_STATES` gains
   `design`, `plans`, `approved`, `rework`; `SLICE_MOVES` below.
3. **Plan parts, "One file per part":** each approved by its own blob hash. → `planPart`,
   `planApproved`, by part and blob, no path.
4. **Workflow types, "Built into dalbo; fixed", the two "small and three-part":** → `sliceWorkflow`,
   written once.
5. **The go-ahead, "A go-ahead role", the check "dalbo's, configurable":** → the move to `building`,
   refused unless its author holds `go-ahead` and the workflow's rules hold. No fact of its own: the
   `sliceUpdate` is the record, signed.
6. **Callers, "Record kind too":** → `agentAdded`, a person or a clanker.
7. **A plan changed after the go-ahead, "decision, not blocked":** → `decision`, naming the part and
   its new blob.
8. **Three-part rules and small's checks, "taken as stated":** → `planPart.author`; `requester`,
   `assigner` as slice roles (clanker-1's point 4, "taken as stated").
9. **No paths in new records** ("yes, add those three to the notes"): no new fact holds a path; the
   JSON store's layout module maps a slice and a part to files.
10. **No-slice branches, "Stay outside":** → `handOff.slice` is required.
11. **Owner code reviews, "Own slice, after 002":** → none here; `review` leaves room (a verdict on a
    hand-off at a commit).
12. **slice-003, "Archive's, bfg's as amendments":** → the archive's run, hand-off and merge facts,
    branded, their lists split into facts of their own.

## The contract

### Field kinds: text, integer, boolean, null

Today a field holds text or null (`schema.ts`, `columns.ts`). Runs and candidates need counts and
flags, so a field may hold **text, a whole number (`z.number().int()`), a boolean, or null**; no
lists, no objects (a list is facts of its own, as `candidateBranch`). SQLite keeps an integer as
`INTEGER` and a boolean as `INTEGER` 0 or 1; Evolu as its column kinds; JSON as itself. A fact's id
is still `factId(canonicalJson(fact))`, so a number is a number in it, never a string.

Recommended over encoding numbers as text (a count that sorts as text is a bug waiting) and over
JSON-text columns (a list inside a fact can't be queried or joined).

### Brands, reused and new

Reused: `Repo`, `SliceId`, `Agent`, `SliceName`, `Note`, `FactTime` (`sliceSchema.ts`); `Commit`,
`Blob`, `BranchName` (slice-002a). New, each `defaultBranded`:

```ts
FactRef; // a fact's id, as factId gives it, naming another fact
RoleName; // lowercase letters and dashes, 1–30: a repo names its own roles
TaskName; // a moon target's project and task, `dalbo:coverage`
Label; // a free label that isn't prose: a machine, a worktree's folder name
```

### Closed sets

```ts
SLICE_STATES = [
  "backlog",
  "planned",
  "design",
  "plans",
  "approved",
  "building",
  "rework",
  "landed-on-parent",
  "landed-on-main",
  "dropped",
];
SLICE_MOVES = {
  backlog: ["planned", "design", "dropped"],
  planned: ["backlog", "design", "dropped"],
  design: ["plans", "backlog", "dropped"],
  plans: ["approved", "design", "dropped"],
  approved: ["building", "plans", "dropped"],
  building: ["rework", "landed-on-parent", "landed-on-main", "dropped"],
  rework: ["building", "dropped"],
  "landed-on-parent": [],
  "landed-on-main": [],
  dropped: [],
};
WORKFLOWS = ["small", "three-part"];
PLAN_PARTS = ["plan", "design", "implementation", "verification"];
AGENT_KINDS = ["person", "clanker"];
ROLE_ACTIONS = ["grant", "revoke"];
ROLES_DALBO_ENFORCES = [
  "approver",
  "go-ahead",
  "assigner",
  "requester",
  "designer",
  "builder",
  "verifier",
  "reviewer",
];
RISKS = ["low", "medium", "high"];
VERDICTS = ["approved", "approved-with-findings", "changes-asked"];
RUN_OUTCOMES = ["passed", "failed", "unable"];
MERGE_STAGES = ["build", "install", "check", "record"];
STAGE_STATES = ["started", "passed", "failed"];
LAND_OUTCOMES = ["landed", "refused"];
```

`building` no longer moves back to `backlog`: a slice set aside while building is `dropped`, or
`rework` waiting. Facts at version 1 (`planned` straight to `building`, say) stay read as written;
the moves table judges new moves only.

### The facts, by who builds them

Every fact is a strict object. Who wrote it is the store's author for it, never a field, unless the
words are someone else's. Every `slice` field is a `SliceId`; every `repo` a `Repo`; every `at` a
`FactTime`, UTC.

**Who's who (slice-002d):**

```ts
agentAdded  { repo, agent: Agent, kind: "person" | "clanker", at }
roleChange  { repo, role: RoleName, agent: Agent, slice: SliceId | null, action: "grant" | "revoke", at }
```

Only a person adds an agent ("only people should create profiles, not clankers", devalbo,
2026-12-05, carried over). The first `roleChange` in a store with none is free; after, only a holder
of the role grants it (slice-002's plan, carried from slice-001). A slice role holds for its parts.

**A slice's workflow and plans (slice-002c):**

```ts
sliceWorkflow { repo, slice, workflow: "small" | "three-part", at }
planPart      { repo, slice, part: PlanPart, blob: Blob, author: Agent, at }
planApproved  { repo, slice, part: PlanPart, blob: Blob, commit: Commit, at }
```

- `sliceWorkflow` once a slice, at its start; a second is refused. A part with no plan of its own is
  approved with its parent, inferred, no fact (devalbo, 2026-12-07).
- `planPart` each time a part's text is set: its blob and who wrote it. `author` is a field: the
  plan's writer isn't always who records it.
- `planApproved` by its author, on one part at one blob, at the records commit read. Refused where
  the workflow says so: small, the reviewer is neither the plan's author nor a `requester`;
  three-part, `design` by an `assigner` before the others, `implementation` and `verification` by
  different authors, each approved by the other's author.
- The move to `building`, by a `go-ahead` holder, refused unless every part's latest `planPart` has a
  `planApproved` at its blob. Before the go-ahead, a part changed after approval blocks it; after,
  it's a `decision`.

**Decisions (slice-002b):**

```ts
decision { repo, slice, asked: Note, answer: Note, giver: Agent, replaces: FactRef | null,
           part: PlanPart | null, blob: Blob | null, at }
```

`answer` is in the giver's own words. `part` and `blob` name a plan changed by it, after the
go-ahead. Never edited: a changed mind is a new decision naming the one it `replaces`.

**Runs (slice-003a), from the archive's `runStarted`, `runEnded`, `taskRun`:**

```ts
runStarted { repo, commit: Commit, targets: Note, force: boolean, machine: Label, worktree: Label, at }
runEnded   { run: FactRef, outcome: "passed" | "failed" | "unable", error: Note | null,
             tasks: int, cached: int, savedMs: int | null, at }
taskRun    { repo, run: FactRef | null, task: TaskName, commit: Commit, ms: int, cached: boolean,
             status: Label, startedAt: FactTime | null, at }
```

Dropped from the archive: `pid`, `source` (moon's own runs aren't recorded); `taskCount` and `smell`
(with the smells, later); `owner` (the author).

**Hand-offs and reviews (slice-003b), from `handOff` and `verdict`:**

```ts
handOff { repo, slice, branch: BranchName, head: Commit, risk: Risk,
          check: FactRef | null, note: Note | null, at }   // check null: docs only
review  { handOff: FactRef, commit: Commit, verdict: Verdict, note: Note | null, at }
```

A `review` is its author's; a newer one from the same author on the same hand-off replaces it. The
words of a review (its findings) are its file, `reviews/<part>/by-<reviewer>.md`, until review logs
are built (bfg's slice-390; asked as an amendment in slice-003b). A hand-off at a new head is a new
`handOff`; whether an approval carries across is slice-003b's to ask (bfg's slice-414).

**Candidates (slice-003c), from `mergeAttempt`, `mergeStage`, `mergeEnded`, `mergeLanded`:**

```ts
candidate       { repo, onto: BranchName, base: Commit, message: Note, attempt: int, at }
candidateBranch { candidate: FactRef, handOff: FactRef, order: int }
candidateStage  { candidate: FactRef, stage: MergeStage, state: StageState,
                  run: FactRef | null, detail: Note | null, at }
candidateEnded  { candidate: FactRef, outcome: "passed" | "failed", error: Note | null,
                  merge: Commit | null, record: Commit | null, at }
landing         { repo, candidate: FactRef | null, outcome: "landed" | "refused",
                  error: Note | null, target: Commit | null, at }
```

`onto` is `main` or a parent's branch: a part lands on its parent through a candidate too. Each
branch is a `candidateBranch` naming its hand-off, so the tip is the hand-off's head. A refusal
before the tips are read is a `candidateEnded` with no `candidateBranch`. Renamed from `merge…`:
commits merge; slices land (devalbo, 2026-12-06).

### Where each fact is kept in the JSON store (slice-002f)

| Fact                                                                                           | Log                                                          |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `slice`, `sliceUpdate`, `sliceStarted`, `sliceWorkflow`, `planPart`, `planApproved`, `handOff` | `slices/<slice>/slice.log.json`                              |
| `roleChange` with a slice                                                                      | the slice's `slice.log.json`                                 |
| `roleChange` without one; `agentAdded`                                                         | `roles/roles.log.json`; `agents/agents.log.json`             |
| `decision`                                                                                     | `slices/<slice>/decisions.log.json`                          |
| `review`                                                                                       | its hand-off's slice's `slice.log.json`                      |
| `runStarted`, `runEnded`, `taskRun`                                                            | `runs/<yyyy-mm-dd>.log.json`, by the run's start             |
| `candidate…`, `landing`                                                                        | `candidates/<yyyy-mm-dd>.log.json`, by the candidate's start |

A log is a JSON array, one fact per element with its type, id, author and fields, appended to,
never rewritten. A fact whose log can't be told (a `taskRun` with no run) goes to its day's log.

## The sub-slices' contracts

| Part       | Builds                                                                                                                                                                               | Needs first        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| slice-003a | **The format release:** the field kinds, the brands, the closed sets, every fact above, and one migration for SQLite and Evolu; then `dalbo all`, `runs`, `verdict` on the run facts | slice-002a2 landed |
| slice-003b | `handoff`, `handoffs`, `review` on `handOff`, `review`                                                                                                                               | 003a               |
| slice-003c | `candidate`, `land` on the candidate facts                                                                                                                                           | 003b               |
| slice-002f | the JSON store, in parity; the layout module; renderings; `records migrate`; the link check                                                                                          | 003a               |
| slice-002b | `decide`, `decisions`                                                                                                                                                                | 002f               |
| slice-002c | `slice approve`, workflows, plan parts, the go-ahead's check, the new states and moves                                                                                               | 002b               |
| slice-002d | `agent add`, `role grant`, `role revoke`, and roles enforced                                                                                                                         | 002c               |
| slice-002e | the e2e tier, every part's cycle                                                                                                                                                     | 002d               |

slice-003a builds the format release because it's built first: one migration, before any part's
behaviour, every fact's schema in it, so no later part changes the stores (the amendment of
2026-12-07, its "002b builds all three facts' schemas and one migration", moved to the first part
built).

## Affects

- `packages/dalbo`: `src/facts/` (the schemas, `columns.ts`'s field kinds, the tables of SQLite and
  Evolu, a migration), `src/commands/`; owner devalbo, built by cl-vk7. **Risk high:** a saved
  format, and every store.
- `docs/dalbo/slice-lifecycle.md`: its state diagram, held to `SLICE_MOVES` by a test.
- bfg-mono-repo: reads it through the JSON command (slice-402); clanker-1 reviews this, through
  devalbo.

## For the reviewer: what this decides that wasn't asked

1. Field kinds widened to integer and boolean, not lists (above).
2. No go-ahead fact: the signed move to `building` is the record.
3. `building` → `backlog` removed; set aside is `dropped` or `rework`.
4. The format release moves from 002b to 003a, the first part built.
5. A part lands on its parent through a candidate, as onto `main`.
6. Runs and candidates logged by day in the JSON store, not by slice.
7. The archive's `rejected` verdict dropped; bfg's three verdicts taken.
