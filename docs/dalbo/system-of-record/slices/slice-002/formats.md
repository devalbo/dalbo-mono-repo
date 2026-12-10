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
   written once. **Then amended** (devalbo, 2026-12-10: "i realize each repo should probably be
   defining its own states/workflow, but we need a default for this one... but the workflow should
   be pluggable for these transition guards"): a repo defines its own states, moves and workflows
   in a file on `main` ("A file in the repo, on main"); small and three-part are "Two workflows in
   the default", this repo's; a move's guards are dalbo's, named, or a repo's own ("Both"). Built
   "The format in 003a, the engine in 002c". And `handed-off-awaiting-candidate` inserted ("let's
   insert handed-off-awaiting-candidate as another state").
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
RoleName; // lowercase letters and dashes, 1–30: a repo's own; none built into dalbo
TaskName; // a moon target's project and task, `dalbo:coverage`
Label; // a free label that isn't prose: a machine, a worktree's folder name
StateName; // lowercase letters, digits and dashes, 1–60: a state a repo's workflow defines
WorkflowName; // the same: a workflow a repo's file defines (small, three-part)
GuardName; // dalbo's own (every-part-approved) or a repo's, as repo:<name>
```

### Workflows: each repo's own, this repo's the default

A repo's states, its moves, each move's guards, and its workflows are defined in one file on `main`,
`dalbo/workflows.json` at the repo's root, schema-checked when dalbo reads it. dalbo ships this
repo's as the default, used where a repo has none. A slice's state is a `StateName` the file
defines, no longer a list in dalbo's code; a slice records the workflow it started under and the
file's blob then (`sliceWorkflow`), and is held to that version to the end. A change to the file is
a slice's work, like code.

```ts
// dalbo/workflows.json, its schema (every object strict)
Workflows {
  format: 1,
  about: Note,                                  // what the file is, for people
  states: StateName[],                          // every state, in order
  final: StateName[],                           // no moves out
  added: StateName[],                           // the states slice add may put a slice in
  moves: { from: StateName[],                   // one move from several states, as into dropped
           to: StateName,
           by: MoveName,                         // what makes it: "slice start", "dalbo handoff", "slice set"...
           workflow: WorkflowName | null,        // null: every workflow
           guards: GuardName[],                  // each must pass, in order; the first refusal is the answer
           warnings: GuardName[] }[],            // checked, said, never refusing
  workflows: { [name: WorkflowName]: {
           start: StateName,                     // where slice start puts it
           parts: PlanPart[] } },                // the plan parts it needs
  guardModule: string | null,                   // a repo's own guards: a module path, from the root
}
```

**Guards** ("Both"): dalbo's own, each named and tested, and a repo's, named `repo:<name>`,
exported from its `guardModule`. A guard reads the slice's facts, never writes, and passes or
refuses with a code and its words:

```ts
type Guard = (
  move: { slice: SliceId; from: StateName; to: StateName; by: Agent },
  facts: SliceFacts,
) => { pass: true } | { pass: false; code: GuardCode; words: Note };
```

dalbo's guards, for the default: `holds-role:<role>` (the mover holds it, on the slice or the repo),
`design-approved-by-assigner`, `plans-by-different-authors`, `each-plan-approved-by-the-others-author`,
`reviewer-not-author-or-requester`, `every-part-approved-at-its-blob`,
`a-part-changed-since-approval`, `check-passed-at-head`, `every-review-approves-at-head`,
`a-review-asks-changes`, `candidate-failed`, `candidate-passed`, `has-parent`; and `no-open-part`, a
warning, never a refusal (devalbo, 2026-12-06). A repo's guard
runs inside dalbo, so a `guardModule` is the repo's code, reviewed like any.

**The default** is this repo's own file, [`dalbo/workflows.json`](../../../../../dalbo/workflows.json),
the contract slice-003a ships and slice-002c's guards run on. Its contents are embedded below; the
copy is kept equal to the file by slice-002f's check that renderings match their sources (until
then, by hand: a change to the file is copied here in the same commit). Every condition is a named
guard, so it's tested by name and a repo can swap it:

<!-- embedded from dalbo/workflows.json; never edited here -->

```json
{
  "format": 1,
  "about": "dalbo-mono-repo's slice workflows, dalbo's default (docs/dalbo/system-of-record/slices/slice-002/formats.md, 'Workflows'). Changed by a slice, like code.",
  "states": [
    "backlog",
    "ordered-not-started",
    "designing-contract",
    "planning-build-and-verification",
    "plans-approved-awaiting-go-ahead",
    "building",
    "handed-off-awaiting-review",
    "handed-off-awaiting-candidate",
    "in-candidate-being-checked",
    "reworking-after-review",
    "landed-on-parent",
    "landed-on-main",
    "dropped"
  ],
  "final": ["landed-on-parent", "landed-on-main", "dropped"],
  "added": ["backlog", "ordered-not-started"],
  "moves": [
    {
      "from": ["backlog"],
      "to": "ordered-not-started",
      "by": "slice set",
      "workflow": null,
      "guards": ["holds-role:assigner"],
      "warnings": []
    },
    {
      "from": ["ordered-not-started"],
      "to": "backlog",
      "by": "slice set",
      "workflow": null,
      "guards": ["holds-role:assigner"],
      "warnings": []
    },
    {
      "from": ["ordered-not-started"],
      "to": "designing-contract",
      "by": "slice start",
      "workflow": "three-part",
      "guards": [],
      "warnings": []
    },
    {
      "from": ["ordered-not-started"],
      "to": "planning-build-and-verification",
      "by": "slice start",
      "workflow": "small",
      "guards": [],
      "warnings": []
    },
    {
      "from": ["designing-contract"],
      "to": "planning-build-and-verification",
      "by": "slice approve",
      "workflow": "three-part",
      "guards": ["design-approved-by-assigner"],
      "warnings": []
    },
    {
      "from": ["planning-build-and-verification"],
      "to": "designing-contract",
      "by": "slice set",
      "workflow": "three-part",
      "guards": ["holds-role:assigner"],
      "warnings": []
    },
    {
      "from": ["planning-build-and-verification"],
      "to": "plans-approved-awaiting-go-ahead",
      "by": "slice approve",
      "workflow": "three-part",
      "guards": [
        "plans-by-different-authors",
        "each-plan-approved-by-the-others-author",
        "every-part-approved-at-its-blob"
      ],
      "warnings": []
    },
    {
      "from": ["planning-build-and-verification"],
      "to": "plans-approved-awaiting-go-ahead",
      "by": "slice approve",
      "workflow": "small",
      "guards": ["reviewer-not-author-or-requester", "every-part-approved-at-its-blob"],
      "warnings": []
    },
    {
      "from": ["plans-approved-awaiting-go-ahead"],
      "to": "planning-build-and-verification",
      "by": "a plan part set",
      "workflow": null,
      "guards": ["a-part-changed-since-approval"],
      "warnings": []
    },
    {
      "from": ["plans-approved-awaiting-go-ahead"],
      "to": "building",
      "by": "slice set",
      "workflow": null,
      "guards": ["holds-role:go-ahead", "every-part-approved-at-its-blob"],
      "warnings": []
    },
    {
      "from": ["building", "reworking-after-review"],
      "to": "handed-off-awaiting-review",
      "by": "dalbo handoff",
      "workflow": null,
      "guards": ["check-passed-at-head"],
      "warnings": []
    },
    {
      "from": ["handed-off-awaiting-review"],
      "to": "handed-off-awaiting-candidate",
      "by": "dalbo review",
      "workflow": null,
      "guards": ["every-review-approves-at-head"],
      "warnings": []
    },
    {
      "from": ["handed-off-awaiting-review"],
      "to": "reworking-after-review",
      "by": "dalbo review",
      "workflow": null,
      "guards": ["a-review-asks-changes"],
      "warnings": []
    },
    {
      "from": ["handed-off-awaiting-candidate"],
      "to": "in-candidate-being-checked",
      "by": "dalbo candidate build",
      "workflow": null,
      "guards": ["every-review-approves-at-head"],
      "warnings": []
    },
    {
      "from": ["in-candidate-being-checked"],
      "to": "reworking-after-review",
      "by": "dalbo candidate build",
      "workflow": null,
      "guards": ["candidate-failed"],
      "warnings": []
    },
    {
      "from": ["in-candidate-being-checked"],
      "to": "reworking-after-review",
      "by": "dalbo candidate abandon",
      "workflow": null,
      "guards": ["holds-role:assigner"],
      "warnings": []
    },
    {
      "from": ["in-candidate-being-checked"],
      "to": "landed-on-parent",
      "by": "dalbo candidate land",
      "workflow": null,
      "guards": ["candidate-passed", "has-parent"],
      "warnings": ["no-open-part"]
    },
    {
      "from": ["in-candidate-being-checked"],
      "to": "landed-on-main",
      "by": "dalbo candidate land",
      "workflow": null,
      "guards": ["candidate-passed"],
      "warnings": ["no-open-part"]
    },
    {
      "from": ["reworking-after-review"],
      "to": "building",
      "by": "slice set",
      "workflow": null,
      "guards": [],
      "warnings": []
    },
    {
      "from": [
        "backlog",
        "ordered-not-started",
        "designing-contract",
        "planning-build-and-verification",
        "plans-approved-awaiting-go-ahead",
        "building",
        "handed-off-awaiting-review",
        "handed-off-awaiting-candidate",
        "in-candidate-being-checked",
        "reworking-after-review"
      ],
      "to": "dropped",
      "by": "slice set",
      "workflow": null,
      "guards": ["holds-role:assigner"],
      "warnings": []
    }
  ],
  "workflows": {
    "three-part": {
      "start": "designing-contract",
      "parts": ["design-contract", "implementation-plan", "verification-plan"]
    },
    "small": {
      "start": "planning-build-and-verification",
      "parts": ["small-slice-plan"]
    }
  },
  "guardModule": null
}
```

Until a command exists, devalbo makes its move with `slice set --state`, and the guards are checked
by hand.

**Version 1's states:** `planned` is read as `ordered-not-started`; nothing is rewritten. A move
recorded at version 1 (`planned` straight to `building`, `building` back to `backlog`) stays read as
written; the file judges new moves only. `building` no longer moves back to `backlog`: set aside,
it's `dropped`; sent back, it's `reworking-after-review`.

```mermaid
stateDiagram-v2
  state "ordered-not-started" as ordered
  state "designing-contract" as designing
  state "planning-build-and-verification" as planning
  state "plans-approved-awaiting-go-ahead" as approved
  state "handed-off-awaiting-review" as handedReview
  state "handed-off-awaiting-candidate" as handedCandidate
  state "in-candidate-being-checked" as candidate
  state "reworking-after-review" as rework
  state "landed-on-parent" as onParent
  state "landed-on-main" as onMain
  [*] --> backlog: slice add
  [*] --> ordered: slice add
  backlog --> ordered: holds-role assigner
  ordered --> designing: slice start, three-part
  ordered --> planning: slice start, small
  designing --> planning: design-approved-by-assigner
  planning --> approved: every-part-approved-at-its-blob
  approved --> planning: a part changed
  approved --> building: the go-ahead, holds-role go-ahead
  building --> handedReview: dalbo handoff, check-passed-at-head
  handedReview --> handedCandidate: every-review-approves-at-head
  handedReview --> rework: changes asked
  handedCandidate --> candidate: dalbo candidate build
  candidate --> rework: the candidate failed, or abandoned
  rework --> building: more work
  rework --> handedReview: handed off again, a new head
  candidate --> onParent: dalbo candidate land, candidate-passed
  candidate --> onMain: dalbo candidate land, candidate-passed
  building --> dropped
  onParent --> [*]
  onMain --> [*]
  dropped --> [*]
```

### Closed sets

```ts
PLAN_PARTS = ["small-slice-plan", "design-contract", "implementation-plan", "verification-plan"];
AGENT_KINDS = ["person", "clanker"];
ROLE_ACTIONS = ["grant", "revoke"];
RISKS = ["low", "medium", "high"];
VERDICTS = [
  "approved",
  "approved-with-findings",
  "approved-with-findings-another-look-asked",
  "changes-asked",
];
CHECK_RUN_OUTCOMES = ["every-check-passed", "at-least-1-check-failed", "unable-to-run-checks"];
CANDIDATE_STAGES = ["merge-built", "dependencies-installed", "full-check-run", "records-archived"];
CANDIDATE_STAGE_PROGRESS = [
  "stage-started",
  "stage-passed",
  "stage-failed-candidate-stopped",
  "stage-skipped-not-needed",
];
CANDIDATE_OUTCOMES = [
  "full-check-passed-ready-to-land",
  "failed-at-a-stage",
  "abandoned-will-not-land",
];
CANDIDATE_LANDING_OUTCOMES = [
  "target-fast-forwarded-to-candidate",
  "landing-refused-target-unchanged",
];
```

The closed sets named for what they hold (devalbo, 2026-12-10: "we need to be more verbose"; then
"yes, rename STAGE_STATES; CHECK_RUN_OUTCOMES is pretty good, but 2nd should be
"at-least-1-check-failed"... PLAN_PARTS is better now"). A stage's progress records each of
`merge-built`, `dependencies-installed`, `full-check-run` and `records-archived` starting, then
passing, failing (the candidate stops there), or skipped when it isn't needed (no lockfile changed).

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
  review ||--o{ reviewFindingFixed : "a finding fixed at a commit"
  candidate ||--|{ candidateBranch : "in order"
  handOff ||--o{ candidateBranch : "taken by"
  candidate ||--o{ candidateStage : "merge-built, dependencies-installed, full-check-run, records-archived"
  runStarted |o--o{ candidateStage : "the check stage's run"
  candidate ||--o| candidateEnded : "passed or failed"
  candidate ||--o{ candidateLanded : "landed or refused"
```

**Who's who (slice-002d):**

```ts
agentAdded  { repo, agent: Agent, kind: "person" | "clanker", at }
roleChange  { repo, role: RoleName, agent: Agent, slice: SliceId | null, action: "grant" | "revoke", at }
```

**Roles are a repo's own** (devalbo, 2026-12-10: "remove ROLES_DALBO_ENFORCES"): dalbo has no list
of roles. The ones that count are those a workflow's guards name, `holds-role:<role>` and the guards
that read roles (`design-approved-by-assigner`, `reviewer-not-author-or-requester`); in the default,
`assigner`, `go-ahead` and `requester`. Any other name may be granted, as a label of who's who, and
nothing checks it. slice-002's first `approver` is gone: who approves each plan part is the
workflow's guards' to say.

Only a person adds an agent ("only people should create profiles, not clankers", devalbo,
2026-12-05, carried over). The first `roleChange` in a store with none is free; after, only a holder
of the role grants it (slice-002's plan, carried from slice-001). A slice role holds for its parts.

**A slice's workflow and plans (slice-002c):**

```ts
sliceWorkflow { repo, slice, workflow: WorkflowName, workflows: Blob, at }   // workflows: the file's blob at start
planPart      { repo, slice, part: PlanPart, blob: Blob, author: Agent, at }
planApproved  { repo, slice, part: PlanPart, blob: Blob, commit: Commit, at }
```

- `sliceWorkflow` once a slice, at its start; a second is refused. A part with no plan of its own is
  approved with its parent, inferred, no fact (devalbo, 2026-12-07).
- `planPart` each time a part's text is set: its blob and who wrote it. `author` is a field: the
  plan's writer isn't always who records it.
- `planApproved` by its author, on one part at one blob, at the records commit read. Refused where
  the workflow says so: small, the reviewer is neither the plan's author nor a `requester`;
  three-part, `design-contract` by an `assigner` before the others, `implementation-plan` and `verification-plan` by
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
  A->>R: planPart design-contract (author cl-albo1)
  D->>R: planApproved design-contract (the assigner, first)
  D->>R: state planning-build-and-verification
  par the two plans, by different hands
    B->>R: planPart implementation-plan (author cl-vk7)
  and
    V->>R: planPart verification-plan (author cl-rv1)
  end
  V->>R: planApproved implementation-plan (the other's author)
  B->>R: planApproved verification-plan (the other's author)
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
  P->>R: slice start, sliceWorkflow small, state planning-build-and-verification, planPart small-slice-plan
  W->>R: planApproved small-slice-plan (refused if the reviewer wrote it or asked for it)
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
runEnded   { run: FactRef, outcome: CheckRunOutcome, error: Note | null,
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
review             { handOff: FactRef, base: Commit, commit: Commit, verdict: Verdict,
                     note: Note | null, at }   // read: base..commit
reviewFindingFixed { review: FactRef, finding: int, fixedAt: Commit, at }   // by the sender
```

A `review` is its author's; a newer one from the same author on the same hand-off replaces it. What
it read is `base..commit`, `base` where the branch meets its target. The words of a review (its
findings, numbered) are its file, `reviews/<part>/by-<reviewer>.md`, until review logs are built
(bfg's slice-390; asked as an amendment in slice-003b); a finding fixed is a `reviewFindingFixed`,
by the sender, naming the commit that fixed it.

The verdicts are bfg's four (devalbo, 2026-12-10: "add bfg's fourth verdict"; bfg-mono-repo's
review template, version 4):

- `approved` and `approved-with-findings` approve. The sender settles each finding, and the
  approval carries to the head with the fixes (below), with no new round.
- `approved-with-findings-another-look-asked` doesn't approve yet: its reviewer reads again once the
  findings are settled, and only a later review from them that approves counts.
- `changes-asked` doesn't approve, and sends the slice to `reworking-after-review`.

**An approval carries to a new head** (devalbo, 2026-12-10, asked whether to decide it now: "Decide
now: carry"; bfg's slice-414). A hand-off at a new head is a new `handOff`. A review that approved
the old head (`approved`, `approved-with-findings`) counts at the new one when, in the files it read
(those `base..commit` changed), every change between the two heads is in a commit named by a
`reviewFindingFixed` of that review, or comes from merging the target in. Anything else it read
that changed, and it doesn't carry: that reviewer is asked again. Worked out when read, never copied
into a new fact. `every-review-approves-at-head` counts carried approvals.

**Candidates (slice-003c), from `mergeAttempt`, `mergeStage`, `mergeEnded`, `mergeLanded`:**

```ts
candidate       { repo, onto: BranchName, base: Commit, branch: BranchName, message: Note,
                  retryOf: FactRef | null, at }   // retryOf: the candidate retried; the attempt's number is worked out from it
candidateBranch { candidate: FactRef, handOff: FactRef, order: int }
candidateStage  { candidate: FactRef, stage: CandidateStage, progress: CandidateStageProgress,
                  run: FactRef | null, detail: Note | null, at }
candidateEnded  { candidate: FactRef, outcome: CandidateOutcome, error: Note | null,
                  merge: Commit | null, records: Commit | null, at }   // records: the records head archived
candidateLanded { candidate: FactRef, outcome: CandidateLandingOutcome,
                  error: Note | null, targetNowAt: Commit, at }   // the candidate's commit, or unchanged if refused
```

**The `dalbo candidate` commands** (devalbo, 2026-12-10: "we might want a set of "candidate"
commands, one of which is land"; then "build, show and list, retry, abandon", and
"candidateLanded, verbose"); their full usage is slice-003c's design:

| Command                               | What it does                                                                                                        | Writes                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `dalbo candidate build <branch>...`   | builds the merge onto the target, runs its stages                                                                   | `candidate`, `candidateBranch`, `candidateStage`, `candidateEnded` |
| `dalbo candidate show [<candidate>]`  | one candidate in full: its branches, stages and outcome                                                             | nothing                                                            |
| `dalbo candidate list`                | every candidate, newest first, with its outcome                                                                     | nothing                                                            |
| `dalbo candidate retry <candidate>`   | a new attempt, rerunning from the stage that failed (`retryOf` names the first); it writes no stage before that one | as `build`                                                         |
| `dalbo candidate abandon <candidate>` | gives up a candidate that won't land; its slices go to `reworking-after-review`                                     | `candidateEnded` `abandoned-will-not-land`                         |
| `dalbo candidate land <candidate>`    | fast-forwards the target to a passed candidate, or refuses, changing nothing                                        | `candidateLanded`                                                  |

**A candidate is a single branch** (devalbo, 2026-12-10: "we lose the capability for someone to
checkout against a single branch if we don't work to convert a candidate to a single branch, with
the other branches integrated underneath it... is there a good rationale not to be able to reason
about it as a single branch?"; there isn't). `dalbo candidate build` writes the merge, with every
carried branch merged in underneath it, as the branch `candidate/<target>/<yyyy-mm-dd>-<n>-attempt-<k>`
(`candidate/main/2026-12-10-1-attempt-1`; a retry, `...-1-attempt-2`): `<target>` the target
branch's name as git has it, `<n>` the day's count, `<k>` the attempt, worked out from `retryOf`
(devalbo, asked: "what is format of <target>, and should there be an attempt field?"). Anyone can
check it out; no checkout is touched to make it.

- **The hash is the truth, the branch its label:** `candidate land` fast-forwards the target to
  `candidateEnded.merge`, and refuses if the candidate's branch no longer points there. A candidate
  branch takes no commits: a fix goes on the slice's branch, handed off again, in a new candidate.
- **Not kept for sure** (devalbo: "there shouldn't be a guarantee they'll stick around"): a
  candidate branch may be deleted once it has landed or been abandoned. The record keeps the hash; a
  landed merge stays reachable through its target, a failed one may be lost.
- **No `next` pointer** (devalbo: "having the concept of "next" while a candidate is being cut leads
  to sloppy"): work starts from a branch named explicitly.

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
    S->>S: state handed-off-awaiting-candidate
    C->>D: the candidate's commands
    D->>S: dalbo candidate build: candidate, candidateBranch per hand-off, state in-candidate-being-checked
    S->>S: candidateStage merge-built, dependencies-installed, full-check-run (a run), records-archived
    alt passed
      S->>S: candidateEnded passed (merge, record)
      D->>S: dalbo candidate land: candidateLanded target-fast-forwarded-to-candidate
      D->>S: sliceUpdate landed-on-main or landed-on-parent
    else failed
      S->>S: candidateEnded failed (error)
      S-->>B: state reworking-after-review: fixed on the branch, never in the target
    end
  end
```

A candidate's stages, each `candidateStage` a start, then a pass or a failure (devalbo, 2026-12-10,
asked to name them verbosely and to archive the records in place of bfg's record commit: "yes,
verbose names and records-archived"):

```mermaid
stateDiagram-v2
  state "merge-built" as built
  state "dependencies-installed" as installed
  state "full-check-run" as checked
  state "records-archived" as archived
  [*] --> built: the merge built as git objects, branch by branch
  built --> installed: only where a lockfile or package.json changed
  built --> checked
  installed --> checked
  checked --> archived: the full check passed (its run named)
  archived --> [*]: candidateEnded passed
  built --> failed: a conflict, naming branch and files
  installed --> failed
  checked --> failed
  archived --> failed: the records conflict
  failed --> [*]: candidateEnded failed
```

`records-archived` takes the place of bfg's record commit: the candidate merges the `records`
branch in, its own log to that point with it, so what lands carries its record. Its last facts
(`candidateEnded`, the `candidateLanded`) are written after, and reach `main` with the next archiving.

### Where each fact is kept in the JSON store (slice-002f)

**The store is rooted in one directory,** `docs/dalbo/system-of-record/store/`, and holds nothing
but its logs (devalbo, 2026-12-10: "for the JSON store, let's require it to be rooted in a single
directory in the repo"; then, of where: "docs/dalbo/system-of-record/store/"). Its renderings are
written for people outside it, into the system of record beside the documents they go with ("With
the docs"): a slice's `slice.md` and `decisions.md` in `slices/<slice>/` beside its plans,
`roadmap.md`, `roles.md` and `agents.md` at the top. Each names the log it's rendered from. Paths
below are from the store's root.

| Fact                                                                                           | Log                                                          |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `slice`, `sliceUpdate`, `sliceStarted`, `sliceWorkflow`, `planPart`, `planApproved`, `handOff` | `slices/<slice>/slice.log.json`                              |
| `roleChange` with a slice                                                                      | the slice's `slice.log.json`                                 |
| `roleChange` without one; `agentAdded`                                                         | `roles/roles.log.json`; `agents/agents.log.json`             |
| `decision`                                                                                     | `slices/<slice>/decisions.log.json`                          |
| `review`, `reviewFindingFixed`                                                                 | its hand-off's slice's `slice.log.json`                      |
| `runStarted`, `runEnded`, `taskRun`                                                            | `runs/<yyyy-mm-dd>.log.json`, by the run's start             |
| `candidate…`, `candidateLanded`                                                                | `candidates/<yyyy-mm-dd>.log.json`, by the candidate's start |

A log is a JSON array, one fact per element with its type, id, author and fields, appended to,
never rewritten. A fact whose log can't be told (a `taskRun` with no run) goes to its day's log.

One write, three stores in parity; the JSON store's root, `store/`, lives on `records`, committed in
its one worktree, under the lock:

```mermaid
flowchart LR
  cmd["a dalbo command<br/>(signed: DALBO_AUTHOR or --author)"] --> parity["the parity store"]
  parity --> sqlite[("SQLite<br/>~/.local/share/dalbo/&lt,repo-id&gt,/")]
  parity --> evolu[("Evolu<br/>beside it")]
  parity --> json["the JSON store"]
  json --> layout["the layout module<br/>(slice, part, blob → file)"]
  layout --> logs["store/**/*.log.json, appended<br/>in dalbo-mono-repo-records"]
  logs --> render["renderings, outside store/<br/>beside the docs (*.md, never edited)"]
  logs --> commit["one commit a write, on records"]
  commit --> archive["archived into main<br/>with each landing, or on demand"]
```

## The sub-slices' contracts

| Part       | Builds                                                                                                                                                                                                                                                                                                | Needs first        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| slice-003a | **The format release:** the field kinds, the brands, the closed sets, states as `StateName`s read from `dalbo/workflows.json` (the default shipped, its moves checked, no guards yet), every fact above, and one migration for SQLite and Evolu; then `dalbo all`, `runs`, `verdict` on the run facts | slice-002a2 landed |
| slice-003b | `handoff`, `handoffs`, `review` on `handOff`, `review`, `reviewFindingFixed`; approvals carried                                                                                                                                                                                                       | 003a               |
| slice-003c | the `dalbo candidate` commands (build, show, list, retry, abandon, land) on the candidate facts                                                                                                                                                                                                       | 003b               |
| slice-002f | the JSON store, in parity; the layout module; renderings; `records migrate`; the link check                                                                                                                                                                                                           | 003a               |
| slice-002b | `decide`, `decisions`                                                                                                                                                                                                                                                                                 | 002f               |
| slice-002c | `slice approve`, plan parts, the workflow engine: dalbo's guards, a repo's `guardModule`, each move's guards checked                                                                                                                                                                                  | 002b               |
| slice-002d | `agent add`, `role grant`, `role revoke`, and roles enforced                                                                                                                                                                                                                                          | 002c               |
| slice-002e | the e2e tier, every part's cycle                                                                                                                                                                                                                                                                      | 002d               |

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
7. The archive's `rejected` verdict dropped; bfg's four verdicts taken.
8. A workflow's version is its file's blob, recorded at a slice's start, and the slice held to it.
9. The guards the default names, and who holds `assigner` for `backlog` → `ordered-not-started` and
   `dropped`.
10. An approval's carrying worked out from `base`, the files read, and `reviewFindingFixed`; a
    merge of the target in never stops it.
