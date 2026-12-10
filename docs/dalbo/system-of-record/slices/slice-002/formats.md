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
   bfg's modes, then (devalbo, 2026-12-10, asked what to call them: "this is one place where adding
   some verbosity might help"; then "there's a missing state between building and landed", and of
   the two offered, "Two states", moved "The commands, as they act") named for what's happening in
   each: `ordered-not-started` (version 1's `planned`), `designing-contract`,
   `planning-build-and-verification`, `plans-approved-awaiting-go-ahead`,
   `handed-off-awaiting-review`, `in-candidate-being-checked`, `reworking-after-review`;
   `SLICE_MOVES` below.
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
  "ordered-not-started",
  "designing-contract",
  "planning-build-and-verification",
  "plans-approved-awaiting-go-ahead",
  "building",
  "handed-off-awaiting-review",
  "in-candidate-being-checked",
  "reworking-after-review",
  "landed-on-parent",
  "landed-on-main",
  "dropped",
];
SLICE_MOVES = {
  backlog: ["ordered-not-started", "dropped"],
  "ordered-not-started": [
    "backlog",
    "designing-contract",
    "planning-build-and-verification",
    "dropped",
  ],
  "designing-contract": ["planning-build-and-verification", "dropped"],
  "planning-build-and-verification": [
    "plans-approved-awaiting-go-ahead",
    "designing-contract",
    "dropped",
  ],
  "plans-approved-awaiting-go-ahead": ["building", "planning-build-and-verification", "dropped"],
  building: ["handed-off-awaiting-review", "dropped"],
  "handed-off-awaiting-review": ["in-candidate-being-checked", "reworking-after-review", "dropped"],
  "in-candidate-being-checked": [
    "landed-on-parent",
    "landed-on-main",
    "reworking-after-review",
    "dropped",
  ],
  "reworking-after-review": ["building", "handed-off-awaiting-review", "dropped"],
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

**Who moves a slice, and how:** the commands, as they act ("The commands, as they act"):
`slice start` to `designing-contract` (three-part) or `planning-build-and-verification` (small);
the design's approval to `planning-build-and-verification`; the last part's approval to
`plans-approved-awaiting-go-ahead`; the go-ahead to `building`; `dalbo handoff` to
`handed-off-awaiting-review`; `dalbo candidate` to `in-candidate-being-checked`; a review asking
changes, or a failed candidate, to `reworking-after-review`; `dalbo land` to a landed state. Each is a
`sliceUpdate`, signed. Until a command exists, devalbo runs `slice set --state` at that step.

**Version 1's states:** `planned` is read as `ordered-not-started`; nothing is rewritten. A move
recorded at version 1 (`planned` straight to `building`, `building` back to `backlog`) stays read as
written; the table judges new moves only. `building` no longer moves back to `backlog`: set aside,
it's `dropped`; sent back, it's `reworking-after-review`.

The states and their moves (every state but the final ones may also move to `dropped`, drawn only
from `building`):

```mermaid
stateDiagram-v2
  state "ordered-not-started" as ordered
  state "designing-contract" as designing
  state "planning-build-and-verification" as planning
  state "plans-approved-awaiting-go-ahead" as approved
  state "handed-off-awaiting-review" as handed
  state "in-candidate-being-checked" as candidate
  state "reworking-after-review" as rework
  state "landed-on-parent" as onParent
  state "landed-on-main" as onMain
  [*] --> backlog: slice add
  [*] --> ordered: slice add
  backlog --> ordered: ordered by devalbo
  ordered --> backlog
  ordered --> designing: slice start, three-part
  ordered --> planning: slice start, small
  designing --> planning: the design approved by the assigner
  planning --> designing: the design reopened
  planning --> approved: every plan part approved at its blob
  approved --> planning: a part changed after approval
  approved --> building: the go-ahead
  building --> handed: dalbo handoff, at a pinned head
  handed --> candidate: every review asked approves, dalbo candidate
  handed --> rework: a review asks changes
  candidate --> rework: the candidate fails
  rework --> building: more work
  rework --> handed: handed off again, at a new head
  candidate --> onParent: dalbo land, a part onto its parent
  candidate --> onMain: dalbo land, onto main
  building --> dropped
  onParent --> [*]
  onMain --> [*]
  dropped --> [*]
```

### The facts, by who builds them

Every fact is a strict object. Who wrote it is the store's author for it, never a field, unless the
words are someone else's. Every `slice` field is a `SliceId`; every `repo` a `Repo`; every `at` a
`FactTime`, UTC.

How the facts name each other: a slice by its id, any other fact by its `FactRef` (its content id).
Who wrote each is the store's author, not drawn.

```mermaid
erDiagram
  slice ||--o{ sliceUpdate : "state and owner"
  slice ||--o| sliceStarted : "its branch and first plan"
  slice ||--o| sliceWorkflow : "small or three-part, once"
  slice ||--o{ planPart : "each part's blob, by its author"
  planPart ||--o{ planApproved : "approved at that blob"
  slice ||--o{ decision : "after the go-ahead"
  decision |o--o| decision : "replaces"
  slice ||--o{ roleChange : "roles on the slice"
  agentAdded ||--o{ roleChange : "granted to"
  slice ||--o{ handOff : "a branch at a head"
  runStarted ||--o| runEnded : "how it ended"
  runStarted ||--o{ taskRun : "its tasks"
  runStarted |o--o{ handOff : "the check at the head"
  handOff ||--o{ review : "a verdict at the head"
  candidate ||--|{ candidateBranch : "in order"
  handOff ||--o{ candidateBranch : "taken by"
  candidate ||--o{ candidateStage : "build, install, check, record"
  runStarted |o--o{ candidateStage : "the check stage's run"
  candidate ||--o| candidateEnded : "passed or failed"
  candidate |o--o{ landing : "landed or refused"
```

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

The three-part workflow, by hand until slice-002c builds it, each arrow a fact or a commit:

```mermaid
sequenceDiagram
  autonumber
  actor D as devalbo (assigner, go-ahead)
  participant A as cl-albo1 (designer)
  participant B as cl-vk7 (builder)
  participant V as cl-rv1 (verifier)
  participant R as dalbo's records
  D->>R: slice add, roleChange: assigner, requester, designer, builder, verifier on the slice
  D->>R: slice start, sliceWorkflow three-part, state designing-contract
  A->>R: planPart design (author cl-albo1)
  D->>R: planApproved design (the assigner, first)
  D->>R: state planning-build-and-verification
  par the two plans, by different hands
    B->>R: planPart implementation (author cl-vk7)
  and
    V->>R: planPart verification (author cl-rv1)
  end
  V->>R: planApproved implementation (the other's author)
  B->>R: planApproved verification (the other's author)
  D->>R: state plans-approved-awaiting-go-ahead
  D->>R: state building (go-ahead: every part approved at its latest blob)
  Note over B,V: from here, a change to a plan is a dialog, not a round of approval
  B->>R: decision (part, new blob), the giver's words
```

The small workflow, one plan and one reviewer, whose approval is the go-ahead's check:

```mermaid
sequenceDiagram
  autonumber
  actor Q as the requester
  participant P as the plan's author
  participant W as the reviewer (neither)
  participant R as dalbo's records
  Q->>R: slice add, roleChange requester
  P->>R: slice start, sliceWorkflow small, state planning-build-and-verification, planPart plan
  W->>R: planApproved plan (refused if the reviewer wrote it or asked for it)
  W->>R: state plans-approved-awaiting-go-ahead, then building
```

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

A slice's way to its target, in swimlanes: who does each step, and the fact it leaves. Until
slice-003 is built, each step is `merging.md`'s by hand; devalbo runs every git write.

```mermaid
sequenceDiagram
  autonumber
  participant B as builder (cl-vk7)
  participant C as cl-albo1
  participant Rv as reviewers (cl-rp1, cl-rv1)
  actor D as devalbo
  participant S as dalbo's records
  B->>S: dalbo all at the head: runStarted, taskRun..., runEnded passed
  B->>S: dalbo handoff: handOff (branch, head, risk, check), state handed-off-awaiting-review
  Rv->>S: dalbo review: review at the head (into main)
  alt changes asked
    S-->>B: state reworking-after-review, then a new head and a new handOff
  else approved
    C->>D: the candidate's commands
    D->>S: dalbo candidate: candidate, candidateBranch per hand-off, state in-candidate-being-checked
    S->>S: candidateStage build, install, check (a run), record
    alt passed
      S->>S: candidateEnded passed (merge, record)
      D->>S: dalbo land: landing landed (target)
      D->>S: sliceUpdate landed-on-main or landed-on-parent
      D->>S: the records archived into main, with the landing
    else failed
      S->>S: candidateEnded failed (error)
      S-->>B: state reworking-after-review: fixed on the branch, never in the target
    end
  end
```

A candidate's stages, each `candidateStage` a start, then a pass or a failure:

```mermaid
stateDiagram-v2
  [*] --> build: the merge built as git objects, branch by branch
  build --> install: only where a lockfile or package.json changed
  build --> check
  install --> check
  check --> record: the full check passed (its run named)
  record --> [*]: candidateEnded passed
  build --> failed: a conflict, naming branch and files
  install --> failed
  check --> failed
  failed --> [*]: candidateEnded failed
```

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

One write, three stores in parity; the JSON store's log lives on `records`, committed in its one
worktree, under the lock:

```mermaid
flowchart LR
  cmd["a dalbo command<br/>(signed: DALBO_AUTHOR or --author)"] --> parity["the parity store"]
  parity --> sqlite[("SQLite<br/>~/.local/share/dalbo/&lt,repo-id&gt,/")]
  parity --> evolu[("Evolu<br/>beside it")]
  parity --> json["the JSON store"]
  json --> layout["the layout module<br/>(slice, part, blob → file)"]
  layout --> logs["*.log.json, appended<br/>in dalbo-mono-repo-records"]
  logs --> render["renderings beside them<br/>(*.md, never edited)"]
  logs --> commit["one commit a write, on records"]
  commit --> archive["archived into main<br/>with each landing, or on demand"]
```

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

The order, each arrow "needs first":

```mermaid
flowchart LR
  a2["slice-002a2<br/>stores in parity"] --> a3a["slice-003a<br/>format release, checks"]
  a3a --> a3b["slice-003b<br/>hand-off, review"]
  a3b --> a3c["slice-003c<br/>candidate, land"]
  a3a --> f["slice-002f<br/>the JSON store"]
  f --> b["slice-002b<br/>decisions"]
  b --> c["slice-002c<br/>approval, workflows"]
  c --> d["slice-002d<br/>roles"]
  d --> e["slice-002e<br/>end to end"]
  a3c --> land3(["slice-003 lands on main"])
  e --> land2(["slice-002 lands on main,<br/>through dalbo candidate"])
  land3 --> land2
```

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
3. `building` → `backlog` removed; set aside is `dropped`, sent back is `reworking-after-review`.
4. The format release moves from 002b to 003a, the first part built.
5. A part lands on its parent through a candidate, as onto `main`.
6. Runs and candidates logged by day in the JSON store, not by slice.
7. The archive's `rejected` verdict dropped; bfg's three verdicts taken.
