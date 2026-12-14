# The record formats, version 2: slice-002's and slice-003's facts, designed together

Template: design, version 3, 2026-12-09T23:48Z.

Author: cl-albo1. Reviewer: devalbo. **Approved** (devalbo, 2026-12-12, at `bfeee85`: "i approve
formats.md"), after cl-rp1's two rounds and a fresh reader's interview and three looks
(`slices/slice-003a/reviews/formats/` on `records`). It was designed, not approved, from slice-002's
interim landing (devalbo, 2026-12-10: "As designed, not approved") until then. slice-003a builds on
it; a change from here is an amendment, agreed and quoted.

<!-- The combined format design (slice-002's plan, Interview 1, "Amended, 2026-12-07: the format
pieces designed together, before 002b"), widened to slice-003 and slice-002f. -->

Every fact slice-002 and slice-003 add, side by side, checked against each other and against the
facts already kept (`slice`, `sliceUpdate`, slice-002a's `sliceStarted`), so the stores change once.
Why designed together: devalbo, 2026-12-07, taking up bfg's "format changes: one format release";
then slice-003 "Next, beside 002" (devalbo, 2026-12-09) and the JSON store, slice-002f, "A third, in
parity" (devalbo, 2026-12-09). What, never how: each subslice's commands are in its own design, made when
it's picked up. Who writes which plan: this, cl-albo1; each subslice's implementation, cl-vk7; its
verification, cl-rv1 (devalbo, 2026-12-09: "we'll use clanker-d-albo-rv1 as default verifier").

Version 1 is what's kept now: `slice`, `sliceUpdate` on `main`, and `sliceStarted` on slice-002a.

## The user's answers

Quoted in full in slice-002's plan (Interview 1, the amendments of 2026-12-09), slice-002f's and
slice-003's notes; here, what each means for the facts.

1. **Roles, "Scoped grants":** a role is granted to the whole repo or on one slice, inherited by its
   subslices. Rejected: repo-wide only; per slice only. → `roleChange`, with `slice` nullable.
   **Superseded** by 13: no roles.
2. **States, "Add bfg's modes", "Keep planned beside", the order "Yes":** → `SLICE_STATES` gains
   bfg's modes, then (devalbo, 2026-12-10, asked what to call them: "this is one place where adding
   some verbosity might help"; then "there's a missing state between building and landed", and of
   the two offered, "Two states", moved "The commands, as they act") named for what's happening in
   each: `ordered-not-started` (version 1's `planned`), `designing`,
   `planning-build-and-verification`, `plans-approved-awaiting-go-ahead` (now `plans-approved-ready-to-pick-up`, 14),
   `handed-off-awaiting-review`, `in-candidate-being-checked`, `reworking-after-review`;
   the moves below, in `dalbo/workflows.json`.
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
   `sliceUpdate` is the record, signed. **Superseded** by 14: a ready queue, picked up by any peer.
6. **Callers, "Record kind too":** → `agentAdded`, a person or a clanker.
7. **A plan changed after the go-ahead, "decision, not blocked":** → `decision`, naming the part and
   its new blob.
8. **Three-part rules and small's checks, "taken as stated":** → `planPart.planAuthor`; `requester`,
   `assigner` as slice roles (clanker-1's point 4, "taken as stated"). **Superseded** by 13: the
   rules hold between peers; who asked and who assigned are history (the authors of `slice add` and
   `slice assign`), never permissions.
9. **No paths in new records** ("yes, add those three to the notes"): no new fact holds a path; the
   JSON store's layout module maps a slice and a part to files.
10. **No-slice branches, "Stay outside":** → `mergeRequested.slice` is required.
11. **Owner code reviews, "Own slice, after 002":** → none here; `mergeReviewed` leaves room (a verdict on a
    handoff at a commit).
12. **slice-003, "Archive's, bfg's as amendments":** → the archive's run, handoff and merge facts,
    branded, their lists split into facts of their own.

Amended in slice-002's interim landing, answering its reviews (devalbo's answers to cl-rp1's P6 to
P8 and P17, 2026-12-10, in `reviews/interim-landing/`):

13. **Peers, and one relation: not the author validates the author.** Asked how small's reviewer
    could make a move guarded by `go-ahead` (P6): "i'm not sure how the need for roles arose... i
    think this might have been artificially manufactured... i'd rather assume collaborators are
    all peers or can better negotiate approval mechanisms outside of a default provisioned
    workflow"; then "the primarily role consideration i have is to make sure a "not the author" role validates an "author/implementer" role for implementations (in a group setting, it should be for requirements/specs, too, to make sure it's not too personalized a need)". Roles came in through an interview's options (slice-001, "Who
    approves?") and bfg's slice process, not from a need. → No `roleChange`, no `RoleName`, no
    `holds-role:` guards. A plan part is approved by any peer but its author ("Any peer but the
    author"); an implementation by a reviewer who isn't its builder; in a group, a requirement by
    someone other than its writer (backlog item 34). A group that wants more negotiates it in its
    own `guardModule`.
14. **The go-ahead is a queue** ("i think the distinction between 1 and 2 is somewhat queue
    based... approval might mean that someone else validates and immediately starts building
    themself vs. validation adds it to a queue of potential work to be picked up"): every part
    approved, a slice is `plans-approved-ready-to-pick-up`; any peer picks it up, the approver
    included, the move to `building`, and becomes its owner. Ready only once what it needs first has
    landed ("roadmaps can be adjusted, but dependencies have to be fulfilled... that's just the
    reality"; backlog item 36). `dalbo next` shows the queue.
15. **Every slice has a plan, with a definition of done** (P7: "every subslice needs at least some
    definition of done, which might be considered a plan component"; "A section in every plan";
    then "definition of done can point to simply be that agent X approves what's been done"): every
    plan template has a required "Definition of done" section, one line at least; approval is
    refused while it's empty. "A part with no plan of its own is approved with its parent" is
    dropped.
16. **Slices started before the workflows** (P8, "Assigned at 003a, by you"): at slice-003a's format
    release, devalbo records a `sliceWorkflow` for each slice already started, small or three-part,
    one command each; its state maps by version 1's table, and from then the file judges its moves.
17. **An approval carries over a merge of the target only if the merge resolved nothing** (P17,
    "Narrow it now"): see "An approval carries to a new head".
18. **Signing by key: a signature as a fact, later** (devalbo, 2026-12-12, of cl-rp1's finding 1 on
    this document, "(b) Signature as a fact, later"): ids stay content only, the author compared
    beside them; a signature comes later as an additive fact (`factSigned`: the fact, the key, the
    signature), changing no fact. Rejected: the author in the id now, every id changed and the
    stores restarted.
19. **Who's asked to review: `mergeReviewAsked` facts** (devalbo, 2026-12-12, finding 2, "reviewAsked
    facts"): whoever hands off records each reviewer asked; `every-review-approves-at-head` waits on
    each one asked. A hand-off into a parent with none asked moves straight to
    `handed-off-awaiting-candidate`. **Amended, 2026-12-12** (the fresh read of 2026-12-12 at `966573e`, devalbo's interview, kept at `slices/slice-003a/reviews/formats/by-fresh-reader.md` on `records`): a hand-off into `main`
    is refused unless at least one review is asked, and `every-review-approves-at-head` refuses when
    none was asked, never passing on nothing approved, **except into a parent**, where none is
    required (the fresh read's second confirmation, 2026-12-12, at `715d6fd`); so only a hand-off into a parent goes without review. P36's whole review of a parent is a `mergeReviewAsked` on the
    parent's hand-off into `main`. Rejected: a count of approvals by target in `workflows.json`.
20. **Version 1's moves kept, as warned moves** (devalbo, 2026-12-12, finding 8, "Keep them, as
    warned moves"): a dropped slice can go back to a state its move names (the amendment below), and a slice can land from before
    `building`, warned by `a-smelly-move`, never refused, as decided 2026-12-07 ("get all moves
    implemented at once"). Rejected: `dropped` final, landing only after `building`. **Amended,
    2026-12-12** (the fresh read of 2026-12-12 at `966573e`, devalbo's interview): the move out of `dropped` names its target state ("this should
    be set when moving, no defaults for a "smelly" action"); nothing is defaulted. And **`final`
    means no unwarned moves out**: a guarded move never leaves a final state; an `a-smelly-move`
    move may. **Amended, 2026-12-13** (slice-003a2b's design): landing from before `building` isn't
    kept (devalbo: "let's be strict and see if that causes problems"), nor added from `building`
    ("No, every step"): a slice lands through every step the file has. The warned moves left are those
    out of `dropped`. And those are two (devalbo: "it's fine for dropped slice to go back to backlog or
    ordered-not-started and have to be moved along to desired state"): to `backlog` and to
    `ordered-not-started`, with no workflow, the slice moved on from there like any other.
21. **The default store, once the JSON store is built: all three in parity** (devalbo,
    2026-12-12, finding 9a, "All three in parity"): every write to SQLite, Evolu and the JSON
    store, reads checked equal; completable across stores, not all or none. Until 003a3 (the JSON
    store; slice-003a is four subslices, 003a1 each store on its own, 003a2 the format release,
    003a3 the JSON store, 003a4 the checks' verdict, in its plan), the pair
    (slice-003a1's plan, "Pair until 003a3"). Rejected: the JSON store alone, parity a tool.
    **Amended, 2026-12-12** (the fresh read of 2026-12-12 at `966573e`, devalbo's interview): "i want to operate all 3 in parallel for parity
    testing, but only the JSON store is what gets persisted... this might be a problem for parity
    testing if a DB becomes unrecoverable, but maybe we should do some type of "daily" backup
    process to try to compensate". All three are written and read in parity; **the JSON store is
    the system of record**, the only one persisted (kept in git); a lost or wrong SQLite or Evolu
    store is rebuilt from it, and a daily backup of each only saves the time to rebuild.
    **Amended, 2026-12-13:** parity is for developing and testing dalbo, never a repo's normal setting
    (devalbo: "having multiple stores other than in a test or dev setting is an anti-pattern"). A repo
    that uses dalbo has one store; this one keeps its stores in parity, as the place dalbo is
    developed. Which one store is the normal one is slice-003a3's to settle ("Wait for the JSON
    store"); until then the first command to make a store is told which.
22. **The JSON store's logs: JSON Lines** (devalbo, 2026-12-12, cl-rp1's 9c, through cl-ops1 msg
    16: "JSON Lines (Recommended)"): one fact a line, appended; a torn last line detected and
    dropped. Rejected: one JSON array a file.
23. **`dalbo next`: roadmap order** (devalbo, 2026-12-12, cl-rp1's question on "For the reviewer" 2, in its msg 7 at `cf8388e`: "Roadmap order"):
    the ready queue as the roadmap orders it, devalbo setting the order. Rejected: oldest approval
    first; roadmap, then age.
24. **A slice in flight and a new workflow version: a deliberate move** (devalbo, 2026-12-12, cl-rp1's
    question on "For the reviewer" 8, in its msg 7 at `cf8388e`: "A deliberate move (Recommended)"): a person records a second `sliceWorkflow`
    for the slice, with the reason; otherwise it stays on the version it started under. Rejected:
    a restart only; moved automatically at its next move.

**cl-rp1's review, round 1 (2026-12-12, on `cf8388e`, `sliks/messages/cl-rp1/msg-7.md`): the rest,
taken as it recommends, for devalbo to overrule in the whole read.** 3: a slice's branch takes from
another (P20), `sliceTakes { repo, slice, branch: BranchName, at }`, a fact of its own so
`sliceStarted` keeps its shape and ids; `every-dependency-landed` passes on `landed-on-main`, or
`landed-on-parent` on a branch the slice takes; item 36's links come later, an additive fact. 4:
`mergeRequested.behindBecause`. 5: `planApproved.commit` is the slice branch's. 6: one additive migration
("The stores' change", below). 7: every field kind round-trips through each store to the same id,
a contract entry for 003a2. 10: archives and checkpoints get facts later, additive;
`records-archived` is skipped into a parent (`stage-skipped-not-needed`). 11: 003a is split in
four, in its plan (`docs/dalbo/plans/slice-003a-format-release.md`). 12: plan parts stay dalbo's
closed set; a repo's own come later, as guards do. 9b: the JSON store writes files and makes no commits; whoever keeps its folder commits `store/` and the pages, by name, with no dalbo running, never the journal (amended by slice-003a3, Design 9). 9d: a slice's history read from its logs (four: the slice's, its decisions', the runs', the candidates'). 13: the leftover names fixed: `SLICE_MOVES` replaced by `dalbo/workflows.json` (lines on the moves and the lifecycle's test), `MoveName` added to the brands, the `Guard`'s `by` renamed `agent`, and the state diagram marked abridged. The three left
open, answered by devalbo through cl-ops1 (msg 16), 22 to 24 above.

## The contract

### Field kinds: text, integer, boolean, null

Today a field holds text or null (`schema.ts`, `columns.ts`). Runs and candidates need counts and
flags, so a field may hold **text, a whole number (`z.number().int()`), a boolean, or null**; no
lists, no objects (a list is facts of its own, as `candidateBranch`); one exception,
`runStarted.targets`, the moon targets as typed, kept as text because nothing queries them. SQLite keeps an integer as
`INTEGER` and a boolean as `INTEGER` 0 or 1; Evolu as its column kinds; JSON as itself. A fact's id
is still `factId(canonicalJson(fact))`, so a number is a number in it, never a string.

Recommended over encoding numbers as text (a count that sorts as text is a bug waiting) and over
JSON-text columns (a list inside a fact can't be queried or joined).

### Brands, reused and new

Reused: `Repo`, `SliceId`, `Agent`, `SliceName`, `Note`, `FactTime` (`sliceSchema.ts`); `Commit`,
`Blob`, `BranchName` (slice-002a). New, each `defaultBranded`:

```ts
FactRef; // a fact's id, as factId gives it, naming another fact
TaskName; // a moon target's project and task, `dalbo:coverage`
Label; // a free label that isn't prose: a machine, a worktree's folder name
StateName; // lowercase letters, digits and dashes, 1–60: a state a repo's workflow defines
MoveName; // what makes a move: a command's words ("slice start", "dalbo handoff"), or an event dalbo sees ("a plan part set")
WorkflowName; // lowercase letters, digits and dashes, 1–60, as StateName: a workflow a repo's file defines (small, three-part)
GuardName; // dalbo's own (every-part-approved) or a repo's, as repo:<name>
```

### Workflows: each repo's own, this repo's the default

A repo's states, its moves, each move's guards, and its workflows are defined in one file on `main`,
`dalbo/workflows.json` at the repo's root, schema-checked when dalbo reads it. dalbo ships this
repo's as the default, used where a repo has none. A slice's state is a `StateName` the file
defines, no longer a list in dalbo's code; a slice records the workflow it started under and the
file's blob then, and its `guardModule`'s blob (`sliceWorkflow`), and is held to both to the end
(the fresh read of 2026-12-12 at `966573e`, devalbo's interview, devalbo: "if they want to change guard module, system of record should reflect it"). A change to the file is
a slice's work, like code.

```ts
// dalbo/workflows.json, its schema (every object strict)
Workflows {
  format: 1,
  about: Note,                                  // what the file is, for people
  states: StateName[],                          // every state, in order
  final: StateName[],                           // no guarded moves out; a warned move may (20)
  added: StateName[],                           // the states slice add may put a slice in
  moves: { from: StateName[],                   // one move from several states, as into dropped
           to: StateName,
           by: MoveName,                         // what makes it: "slice start", "dalbo handoff", "slice set"...
           workflow: WorkflowName | null,        // null: every workflow
           guards: GuardName[],                  // each must pass, in order; the first refusal is the answer
           warnings: GuardName[] }[],            // checked, said, never refusing
  workflows: { [name: WorkflowName]: {
           start: StateName,                     // where slice start puts it; checked equal to its slice start move
           parts: PlanPart[] } },                // the plan parts it needs
  guardModule: string | null,                   // a repo's own guards: a module path, from the root
}
```

**Guards** ("Both"): dalbo's own, each named and tested, and a repo's, named `repo:<name>`,
exported from its `guardModule`. A guard reads **the whole store, read only** (the fresh read of 2026-12-12 at `966573e`, devalbo's interview),
never writes, and passes or refuses with a code and its words. `StoreReader` is the store's `list`
alone; `GuardCode` a `GuardName`'s refusal code, the guard's name in capitals with underscores
(`EVERY_REVIEW_APPROVES_AT_HEAD`):

```ts
type Guard = (
  move: { slice: SliceId; from: StateName; to: StateName; agent: Agent },
  store: StoreReader,
) => { pass: true; words?: Note } | { pass: false; code: GuardCode; words: Note };
```

dalbo's guards, for the default: `design-approved-at-its-blob`, `plans-by-different-authors`,
`each-plan-approved-by-the-others-author`, `every-part-approved-at-its-blob`,
`every-dependency-landed` (each dependency `landed-on-main`, or `landed-on-parent` on a branch this
slice takes, `sliceTakes`; item 36's links; until they're built, it passes with the words "no
dependencies recorded: check by hand (backlog item 36)": a pass may carry words, devalbo,
2026-12-11, of cl-rp1's P23: "i'm OK with adding words for a guard"),
`a-part-changed-since-approval`, `check-passed-at-head`, `every-review-approves-at-head`,
`a-review-by-not-the-builder` (the builder is the `mergeRequested`'s author), `a-review-asks-changes`, `candidate-failed`, `candidate-passed`,
`has-parent`, `has-no-parent`, `a-review-asked` and `no-review-asked` (19, as amended); and `no-open-part`, a warning, never a refusal (devalbo, 2026-12-06). No guard reads a
role: there are none (13). `a-smelly-move`, a warning, on version 1's moves kept (20): out of
`dropped` to the state its move names (20's amendment), and landing from before `building`. Two checks are on a write, not a move: `planApproved` is refused when its
signer wrote any `planPart` for that part (`approver-not-author`) or the part's "Definition of done" is empty
(`has-definition-of-done`). A repo's guard
runs inside dalbo, so a `guardModule` is the repo's code, reviewed like any; the copy that runs is
the one at the blob the slice's `sliceWorkflow` recorded. One blob pins one file, so **a
`guardModule` is a single file**: one importing the repo's other files is refused when dalbo reads
it; a package it imports (from `node_modules`) is allowed, pinned by the lockfile at the slice's
commit, not by the blob (cl-albo1, from the fresh read's confirmation; devalbo, 2026-12-12: "i'm fine with being strict
for guard module, at least to start").

**The default** is this repo's own file, [`dalbo/workflows.json`](../../../../../dalbo/workflows.json),
the contract slice-003a ships and slice-002c's guards run on. Its contents are embedded below; the
copy is kept equal to the file by slice-003a's check that renderings match their sources (until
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
    "designing",
    "planning-build-and-verification",
    "plans-approved-ready-to-pick-up",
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
      "guards": [],
      "warnings": []
    },
    {
      "from": ["ordered-not-started"],
      "to": "backlog",
      "by": "slice set",
      "workflow": null,
      "guards": [],
      "warnings": []
    },
    {
      "from": ["ordered-not-started"],
      "to": "designing",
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
      "from": ["designing"],
      "to": "planning-build-and-verification",
      "by": "slice approve",
      "workflow": "three-part",
      "guards": ["design-approved-at-its-blob"],
      "warnings": []
    },
    {
      "from": ["planning-build-and-verification"],
      "to": "designing",
      "by": "slice set",
      "workflow": "three-part",
      "guards": [],
      "warnings": []
    },
    {
      "from": ["planning-build-and-verification"],
      "to": "plans-approved-ready-to-pick-up",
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
      "to": "plans-approved-ready-to-pick-up",
      "by": "slice approve",
      "workflow": "small",
      "guards": ["every-part-approved-at-its-blob"],
      "warnings": []
    },
    {
      "from": ["plans-approved-ready-to-pick-up"],
      "to": "planning-build-and-verification",
      "by": "a plan part set",
      "workflow": null,
      "guards": ["a-part-changed-since-approval"],
      "warnings": []
    },
    {
      "from": ["plans-approved-ready-to-pick-up"],
      "to": "building",
      "by": "slice pick-up",
      "workflow": null,
      "guards": ["every-part-approved-at-its-blob", "every-dependency-landed"],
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
      "guards": ["every-review-approves-at-head", "a-review-by-not-the-builder"],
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
      "guards": [],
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
        "designing",
        "planning-build-and-verification",
        "plans-approved-ready-to-pick-up",
        "building",
        "handed-off-awaiting-review",
        "handed-off-awaiting-candidate",
        "in-candidate-being-checked",
        "reworking-after-review"
      ],
      "to": "dropped",
      "by": "slice set",
      "workflow": null,
      "guards": [],
      "warnings": []
    }
  ],
  "workflows": {
    "three-part": {
      "start": "designing",
      "parts": ["design", "implementation", "verification"]
    },
    "small": {
      "start": "planning-build-and-verification",
      "parts": ["small-slice-plan"]
    }
  },
  "guardModule": null
}
```

**Not yet in the file above, made in 003a2's plan where the file is built** (cl-rp1's round 2, C;
the fresh read's confirmation, 2026-12-12, at `2ec20da`):

- **Version 1's warned moves** (20, as amended): out of `dropped` to the state the move names, with
  `a-smelly-move` in its `warnings`; not landing from before `building` (20, as amended
  2026-12-13); `final` as 20's amendment reads it.
- **A hand-off to be reviewed needs a review asked** (19, as amended; the fresh read's second confirmation, 2026-12-12, at `715d6fd`): the move from
  `building` and `reworking-after-review` to `handed-off-awaiting-review` gains a new guard,
  `a-review-asked`, refusing a hand-off with no `mergeReviewAsked`, whatever its target. With the
  no-review move below, exactly one of `dalbo handoff`'s two moves passes: into `main` with none
  asked, both refuse; into a parent with none asked, only the no-review move; any hand-off with a
  review asked, only this one.
- **A command's moves from one state are exclusive:** when more than one of the moves a command
  could make passes its guards, the command is refused (`MOVES_AMBIGUOUS`), naming them, and the
  file's own check warns of two moves by one command from one state whose guards could both pass.
- **Guards see the command's own facts:** a move's guards run before anything is written, on the
  store as it is plus the facts the command is about to write (a `mergeReviewAsked` naming the
  `mergeRequested` the same command writes, say), read only; a refusal writes none of them.
- **A hand-off into a parent with none asked** (19): a move of its own, from `building` and
  `reworking-after-review` to `handed-off-awaiting-candidate` by `dalbo handoff`, guarded by
  `check-passed-at-head`, `has-parent` and a new `no-review-asked`, so `a-review-by-not-the-builder`
  never meets a hand-off with no reviews.
- **`every-review-approves-at-head` refuses when none was asked, except into a parent** (19, as
  amended): with no review asked, it passes for a hand-off into a parent, where none is required,
  and refuses into `main`. So the move out of `handed-off-awaiting-candidate`, which it guards, isn't
  closed to a parent's no-review hand-off.
- **A new head while `handed-off-awaiting-review`** (a fix for findings, another look asked, or
  approved with findings): `dalbo handoff` writes a new `mergeRequested` at the new head with no move; the
  state stays, and the reviews asked are asked again at the new head (approvals carried as 17
  says). With no move there's no move's guard, so `dalbo handoff` checks `check-passed-at-head`
  itself, as a check on the write: every hand-off is checked at its head.
- **Landing on `main` only from the top:** the move from `in-candidate-being-checked` to
  `landed-on-main` gains `has-no-parent`, so a subslice's candidate can't take it.

Until a command exists, its move is made with `slice set --state` (given to devalbo, who runs every
dalbo write for now), and the guards are checked by hand.

**Version 1's states:** `planned` is read as `ordered-not-started`; `backlog`, `building`,
`landed-on-parent`, `landed-on-main` and `dropped` keep their names (the fresh read of 2026-12-12 at `966573e`, devalbo's interview); nothing is rewritten. A move
recorded at version 1 (`planned` straight to `building`, `building` back to `backlog`) stays read as
written; the file judges new moves only. `building` no longer moves back to `backlog`: set aside,
it's `dropped`; sent back, it's `reworking-after-review`. At the format release, devalbo records a
`sliceWorkflow` for each slice already started (16); a slice `building` then goes on as any does,
to `handed-off-awaiting-review` by `dalbo handoff`.

```mermaid
stateDiagram-v2
  state "ordered-not-started" as ordered
  state "designing" as designing
  state "planning-build-and-verification" as planning
  state "plans-approved-ready-to-pick-up" as ready
  state "handed-off-awaiting-review" as handedReview
  state "handed-off-awaiting-candidate" as handedCandidate
  state "in-candidate-being-checked" as candidate
  state "reworking-after-review" as rework
  state "landed-on-parent" as onParent
  state "landed-on-main" as onMain
  [*] --> backlog: slice add
  [*] --> ordered: slice add
  backlog --> ordered: slice set
  ordered --> designing: slice start, three-part
  ordered --> planning: slice start, small
  designing --> planning: design-approved-at-its-blob
  planning --> ready: every-part-approved-at-its-blob
  ready --> planning: a part changed
  ready --> building: slice pick-up, every-dependency-landed
  building --> handedReview: dalbo handoff, check-passed-at-head
  handedReview --> handedCandidate: every-review-approves-at-head, by not the builder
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

Abridged: every move is in the file (cl-rp1's round 2, D).

### Closed sets

```ts
PLAN_PARTS = ["small-slice-plan", "design", "implementation", "verification"];
AGENT_KINDS = ["person", "clanker"];
WORK_PARTS = ["build", "checks"]; // workDone.of, 2026-12-13
NO_CHECKS = ["docs-only", "runs-not-recorded-yet"]; // why check is null, 2026-12-13
FINDING_ABOUTS = ["slice", "planPart", "workDone", "workAccepted", "mergeRequested", "candidate"]; // 2026-12-13
FINDING_WEIGHTS = ["holds-the-landing", "rides"]; // 2026-12-13
FINDING_SETTLED_HOWS = ["fixed", "rides", "moved-to-a-slice", "duplicate", "dropped"]; // 2026-12-13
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

**Amended, 2026-12-13, by slice-003a2's plan** (its Design 7): `PLAN_PARTS`' names are the parts'
files' (devalbo, 2026-12-12, of cl-rp1's msg 15: "implementation / verification"), from
`design-contract`, `implementation-plan` and `verification-plan`; the guard
`design-contract-approved-at-its-blob` is `design-approved-at-its-blob`; and the state
`designing-contract` is `designing` (devalbo, 2026-12-12: "Rename to designing"), here and in
`dalbo/workflows.json`.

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
  slice ||--o{ sliceTakes : "the branches it takes from"
  slice ||--o{ planPart : "each part's blob, by its author"
  planPart ||--o{ planApproved : "approved at that blob"
  repo ||--o{ slice : "by its name"
  slice ||--o{ decision : "not in the release"
  decision |o--o| decision : "replaces"
  slice ||--o{ workDone : "a part done, at a commit"
  slice ||--o{ workAccepted : "accepted, at a commit"
  slice ||--o{ mergeRequested : "a branch at a head"
  runStarted ||--o| runEnded : "how it ended"
  runStarted ||--o{ taskRun : "its tasks"
  runStarted |o--o{ mergeRequested : "the check at the head"
  mergeRequested ||--o{ mergeReviewed : "a verdict at the head"
  mergeRequested ||--o{ mergeReviewAsked : "who's asked"
  planPart ||--o{ finding : "about"
  workDone ||--o{ finding : "about"
  mergeRequested ||--o{ finding : "about"
  candidate ||--o{ finding : "about"
  mergeReviewed |o--o{ finding : "raised in"
  finding ||--o{ findingSettled : "settled"
  candidate ||--|{ candidateBranch : "in order"
  mergeRequested ||--o{ candidateBranch : "taken by"
  candidate ||--o{ candidateStage : "merge-built, dependencies-installed, full-check-run, records-archived"
  runStarted |o--o{ candidateStage : "the check stage's run"
  candidate ||--o| candidateEnded : "passed or failed"
  candidate ||--o{ candidateLanded : "landed or refused"
```

**Who's who (slice-002d):**

```ts
agentAdded  { repo, agent: Agent, kind: "person" | "clanker", at }
```

**No roles: peers** (13). dalbo keeps who's who, a person or a clanker, and nothing that grants
or checks a role. The one relation it holds is between an author and whoever validates the work:
never the same agent. Who asked for a slice and who assigned it are the authors of `slice add` and
`slice assign`: history, never permissions. A group that negotiates more (an approver, a sign-off)
writes it as guards in its own `guardModule`.

Only a person adds an agent ("only people should create profiles, not clankers", devalbo,
2026-12-05, carried over). The first `agentAdded` in an empty store adds its own signer, as a
person; after that, only a person already added adds an agent (devalbo, 2026-12-11, of cl-rp1's
P21: "agree, first agent bootstraps itself as a person").

**A slice's workflow and plans (slice-002c):**

```ts
sliceWorkflow { repo, slice, workflow: WorkflowName, workflows: Blob, guards: Blob | null,
                note: Note | null, at }   // the file's and the guardModule's blobs (10 of the fresh read); note: why, on a second (24)
planPart      { repo, slice, part: PlanPart, doc: DocLocation, blob: Blob, planAuthor: Agent, at }   // doc: where the text is
planApproved  { repo, slice, part: PlanPart, blob: Blob, commit: Commit, at }
sliceTakes    { repo, slice, branch: BranchName, at }   // P20: a branch it merged in, a dependency's
```

- `sliceWorkflow` at a slice's start; a second only by a person, with its reason in `note`,
  moving the slice to the file's new version (24), otherwise refused. Every slice has a plan, a
  subslice too, with its "Definition of done" (15): one line may do, as "agent X approves what's
  been done". **Amended, 2026-12-13:** but a purpose subslice, which writes one
  part of its parent's plan and has none of its own (devalbo, of `slice start` on one: "no, explain
  why not").
- `planPart` each time a part's text is set: its blob and who wrote it. `planAuthor` is a field: the
  plan's writer isn't always who records it. **Renamed, 2026-12-13,** from `author` (devalbo:
  "planAuthor"), since every store keeps its own `author` with a fact, who wrote the fact, and it
  overwrote this one (cl-rp1, run). No fact has a field called `id`, `author` or `type`, nor one of
  Evolu's own columns.
- `planApproved`, signed by the approver, on one part at one blob, at the slice branch's commit it was read at, where the plan is; its signer is
  the approver, no field of its own. Refused when its signer wrote **any `planPart` for that part**, or
  the part's "Definition of done" is empty (the fresh read of 2026-12-12 at `966573e`, devalbo's interview; it replaces the fuzzy "primary author" of
  devalbo, 2026-12-11, cl-rp1's P22: any author of the part's text is refused, not only the latest
  or the first). Three-part also holds:
  `design` approved before the others; `implementation` and `verification` by
  different authors, each approved by the other's author.
- Every part approved at its latest blob, the slice is `plans-approved-ready-to-pick-up`: in the
  queue. `slice pick-up` moves it to `building`, by any peer, the approver included, who becomes its
  owner; refused unless every part is still approved at its blob and what it needs first has
  landed. Before it's picked up, a part changed after approval sends it back to planning; after,
  it's a `decision`.

The three-part workflow, by hand until slice-002c builds it, each arrow a fact or a commit:

```mermaid
sequenceDiagram
  autonumber
  actor D as devalbo (asked for it)
  participant A as cl-albo1 (designer)
  participant B as cl-vk7 (builder)
  participant V as cl-rv1 (verifier)
  participant R as dalbo's records
  D->>R: slice add, slice assign (history: who asked, who assigned)
  D->>R: slice start, sliceWorkflow three-part, state designing
  A->>R: planPart design (author cl-albo1)
  D->>R: planApproved design (any peer but its author, first)
  D->>R: state planning-build-and-verification
  par the two plans, by different hands
    B->>R: planPart implementation (author cl-vk7)
  and
    V->>R: planPart verification (author cl-rv1)
  end
  V->>R: planApproved implementation (the other's author)
  B->>R: planApproved verification (the other's author)
  V->>R: state plans-approved-ready-to-pick-up (in the queue)
  B->>R: slice pick-up: state building, owner cl-vk7 (every part approved at its latest blob)
  Note over B,V: from here, a change to a plan is a dialog, not a round of approval
  B->>R: decision (part, new blob), the giver's words
```

The small workflow, one plan and one reviewer who isn't its author; approved, it's in the queue,
and anyone may pick it up, the reviewer straight away:

```mermaid
sequenceDiagram
  autonumber
  actor Q as whoever asked
  participant P as the plan's author
  participant W as the reviewer (not the author)
  participant R as dalbo's records
  Q->>R: slice add
  P->>R: slice start, sliceWorkflow small, state planning-build-and-verification, planPart small-slice-plan
  W->>R: planApproved small-slice-plan (refused if W wrote it, or its definition of done is empty)
  W->>R: state plans-approved-ready-to-pick-up (in the queue)
  W->>R: slice pick-up: state building, owner W (or any peer, later)
```

**Decisions (slice-002b), not in the release** (devalbo, 2026-12-13: "and i agree with those 5 things; integrate them"): `dalbo decide` is parked, so nothing would write it;
a new fact later is only a new table.

```ts
decision { repo, slice, asked: Note, answer: Note, giver: Agent, replaces: FactRef | null,
           part: PlanPart | null, blob: Blob | null, at }
```

`answer` is in the giver's own words. `part` and `blob` name a plan changed by it, after the slice
is picked up. Never edited: a changed mind is a new decision naming the one it `replaces`.

**Runs (slice-003a), from the archive's `runStarted`, `runEnded`, `taskRun`:**

```ts
runStarted { repo, commit: Commit, targets: Note, force: boolean, machine: Label, worktree: Label, at }   // targets: as typed, read by no query
runEnded   { run: FactRef, outcome: CheckRunOutcome, error: Note | null,
             tasks: int, cached: int, savedMs: int | null, at }
taskRun    { repo, run: FactRef | null, task: TaskName, commit: Commit, ms: int, cached: boolean,
             status: Label, startedAt: FactTime | null, at }
```

**Amended, 2026-12-13:** `machine` is a name a person chose (devalbo: "A name you choose"),
`unnamed` until one is set, never the computer's own, since the record may be pushed; `worktree` is
the folder's name alone, never its path.

Dropped from the archive: `pid`, `source` (moon's own runs aren't recorded); `taskCount` and `smell`
(with the smells, later); `owner` (the author).

**Work done, and accepted (slice-003b), added 2026-12-13** (devalbo: "this is more an attestation by the verifier
to the reconciler that the tests should be good at a given commit"; the names "workAccepted?"; then "yes,
approve the new facts and the renames"):

```ts
workDone     { repo, slice, of: WorkPart, branch: BranchName, commit: Commit, check: FactRef | null, noCheck: NoCheck | null,
               open: Note | null, slik: FactRef | null, at }   // of: "build", the builder's; "checks", the verifier's
workAccepted { repo, slice, branch: BranchName, commit: Commit, check: FactRef | null, noCheck: NoCheck | null,
               open: Note | null, slik: FactRef | null, at }   // the verifier's, of the two brought together
```

Each says its signer holds the work good at `commit`; `check` is the run it rests on, `open` what's still open, `slik`
a message that goes with it. `workDone` is of the signer's own part, so it approves nothing; `workAccepted` is never the
builder's. Neither says no: what isn't good goes back as a message. A new commit is a new fact.

**Renamed, 2026-12-13** (devalbo: "handoff and review are a little ambiguous in this context of slice state"; then
"yes, approve the new facts and the renames"): `handOff` is `mergeRequested`, `reviewAsked` `mergeReviewAsked`, `review`
`mergeReviewed`, `reviewFindingFixed` `findingSettled`, and a field naming a `mergeRequested` is `request`. A quote keeps
its word. **The states too,** by slice-003a2b, with `dalbo/workflows.json`: `handed-off-awaiting-review` becomes
`merge-requested-awaiting-review`, and `handed-off-awaiting-candidate` `merge-reviewed-awaiting-candidate`; this page has the old
ones until that's built. The commands, `dalbo handoff` and `dalbo review`, are slice-003b's to name.

**From the schema review, 2026-12-13** (devalbo's answers, `slices/slice-003a2a/schema-review.md` on `records`):

- **A fact about one commit calls it `commit`,** which the rest is relative to ("a commit is a point in logical time and kind
  of anchors these other, relative things"): `mergeRequested`'s was `head`. A second commit keeps a name that says
  what it is: `base`, `targetNowAt`, a candidate's `merge` and `records`.
- **`noCheck` says why `check` is null** ("Add a reason field"), and is null when it isn't: exactly one of the two is set.
- **A finding is a fact, and so is how it was settled** ("How it was settled"; "shouldn't mergeReviewed have a link table to
  findings rather than a raw number?"): `finding` and `findingSettled`, below, in place of `mergeFindingFixed`. `fixed`, with the
  commit; `rides`, for the next touch, with neither; `moved-to-a-slice`, with `movedTo`, never called `slice`, which in every
  other fact is the slice it's about. Only `fixed` lets an approval carry.
- **`mergeReviewed` says where its words are, and which** (devalbo, 2026-12-13: "yes to mergeReviewed gain doc and blob"): `doc`, a `DocLocation`, and `blob`, its exact
  text; both, or neither for a review that's its verdict and note alone.
- **`decision` is left out** of the release (devalbo, 2026-12-13: "and i agree with those 5 things; integrate them", and the four below).
- **`workDone` names the slice itself,** never the purpose subslice the work was on: `of` says whose part.
- **No fact says which dalbo wrote it:** the store's version does.
- **A doc's place is a `DocLocation`, a URI** ("you're assuming file system all the time instead of considering maybe a service
  like S3 could be an option"): a relative one is relative to the repo, a full one may be anywhere, and one with a
  credential in it is refused. `planPart` gains `doc`; `slice.plan` and `sliceStarted.plan` take the same type in place of
  `PlanPath`, their values relative ones already, so no fact and no id changes.
- **The repo has a fact,** so a name that changes is still that repo's:

```ts
repo { repoId: RepoId, name: Repo, at }   // repoId: from its first commit; name: what every other fact's `repo` holds
```

The latest of a `repoId` is its name now. Written by `dalbo init`, when the store has none for this repo or another name. No
location: a git repo is in many places at once ("git repos can be at multiple locations").

**Findings (slice-003b), added 2026-12-13** (devalbo, 2026-12-13: "findings would ideally be linked to a row in a table for a given type, because it's impacting a work in progress"): whatever review, sign-off or check raises one:

```ts
finding        { repo, slice, aboutType: FindingAbout, about: FactRef, raisedIn: FactRef | null,
                 number: int, weight: FindingWeight, summary: Note, at }
findingSettled { finding: FactRef, how: FindingSettledHow, commit: Commit | null, movedTo: SliceId | null,
                 duplicatesFinding: FactRef | null, why: Note | null, at }   // each set for its own `how`; why: the decision, in words
```

- **`about` is the row of the work it affects,** in `aboutType`'s table: never empty, since a finding is about work under way.
  Where there's no row nearer, it's the `slice`'s own. A `FactRef` alone doesn't say its type, and every other field that is one
  names only one type; this names several, so it says which. `slice` is that row's slice.
- **Tending them** (devalbo, 2026-12-13: "part of good discipline/maintenance becomes to review/curate/clean up findings"; then "use duplicatesFinding instead of sameAs"): `duplicate`, with `duplicatesFinding`, the other one, never itself; and `dropped`, not worth doing, whose
  `why` is required. The latest `findingSettled` of a finding stands, so one that rode can be fixed later.
- **`raisedIn`** is the `mergeReviewed` or `workAccepted` it was written with, all or none; null where what raised it isn't a fact: a
  design's review, the reconciling, the daily. `number` is its number there, from 1.

**Handoffs and reviews (slice-003b), from `mergeRequested` and `verdict`:**

```ts
mergeRequested { repo, slice, branch: BranchName, commit: Commit, risk: Risk,
          check: FactRef | null, noCheck: NoCheck | null, behindBecause: Note | null,   // P20: why behind its target
          note: Note | null, at }
mergeReviewAsked   { request: FactRef, reviewer: Agent, why: Note | null, at }   // 19
mergeReviewed      { request: FactRef, base: Commit, commit: Commit, verdict: Verdict,
                     doc: DocLocation | null, blob: Blob | null, note: Note | null, at }   // read: base..commit; doc, blob: the review's text
```

A `mergeReviewed` is its author's; a newer one from the same author on the same handoff replaces it. What
it read is `base..commit`, `base` where the branch meets its target. The words of a review (its
findings, numbered) are its file, `reviews/<part>/by-<reviewer>.md`, until review logs are built
(bfg's slice-390; asked as an amendment in slice-003b); a finding fixed is a `findingSettled`,
by the sender, naming the commit that fixed it.

The verdicts are bfg's four (devalbo, 2026-12-10: "add bfg's fourth verdict"; bfg-mono-repo's
review template, version 4):

- `approved` and `approved-with-findings` approve. The sender settles each finding, and the
  approval carries to the head with the fixes (below), with no new round.
- `approved-with-findings-another-look-asked` doesn't approve yet: its reviewer reads again once the
  findings are settled, and only a later review from them that approves counts.
- `changes-asked` doesn't approve, and sends the slice to `reworking-after-review`.

**An approval carries to a new head** (devalbo, 2026-12-10, asked whether to decide it now: "Decide
now: carry"; bfg's slice-414). A handoff at a new head is a new `mergeRequested`. A review that approved
the old head (`approved`, `approved-with-findings`) counts at the new one when, in the files it read
(those `base..commit` changed), every change between the two heads is in a commit named by a
`findingSettled` of that review, or comes from merging the target in **with nothing resolved**:
the merge's tree is git's automatic merge of its parents (devalbo, 2026-12-10, of cl-rp1's P17,
"Narrow it now"). A merge that resolved a conflict wrote code no reviewer read, so it doesn't carry.
Anything else it read that changed, and it doesn't carry: that reviewer is asked again. A review by
the builder never counts (`a-review-by-not-the-builder`). Worked out when read, never copied
into a new fact. `every-review-approves-at-head` counts carried approvals.

**Sliks (slice-012), added 2026-12-13 to this release** (devalbo: "yes", that the message tool's facts
join it, so the stores change once):

```ts
slik     { repo, from: Agent, number: int, re: FactRef | null, replaces: FactRef | null, text: SlikText, at }
slikTo   { slik: FactRef, to: Agent }   // a fact a receiver
slikSeen { slik: FactRef, by: Agent, at }   // by: the receiver who saw it, in the id (cl-rp1, slice-012's review, 1)
```

**Candidates (slice-003c), from `mergeAttempt`, `mergeStage`, `mergeEnded`, `mergeLanded`:**

```ts
candidate       { repo, onto: BranchName, base: Commit, branch: BranchName, message: Note,
                  retryOf: FactRef | null, at }   // retryOf: the candidate retried; the attempt's number is worked out from it
candidateBranch { candidate: FactRef, request: FactRef, order: int }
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

| Command                               | What it does                                                                                                        | Writes                                                                                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dalbo candidate build <branch>...`   | builds the merge onto the target, runs its stages                                                                   | `candidate`, `candidateBranch`, `candidateStage`, `candidateEnded`, `sliceUpdate` (in-candidate-being-checked; reworking-after-review when it fails) |
| `dalbo candidate show [<candidate>]`  | one candidate in full: its branches, stages and outcome                                                             | nothing                                                                                                                                              |
| `dalbo candidate list`                | every candidate, newest first, with its outcome                                                                     | nothing                                                                                                                                              |
| `dalbo candidate retry <candidate>`   | a new attempt, rerunning from the stage that failed (`retryOf` names the first); it writes no stage before that one | as `build`                                                                                                                                           |
| `dalbo candidate abandon <candidate>` | gives up a candidate that won't land; its slices go to `reworking-after-review`                                     | `candidateEnded` `abandoned-will-not-land`, `sliceUpdate` (reworking-after-review)                                                                   |
| `dalbo candidate land <candidate>`    | fast-forwards the target to a passed candidate, or refuses, changing nothing                                        | `candidateLanded`, `sliceUpdate` (landed-on-main or landed-on-parent)                                                                                |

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
  A candidate made by hand, until slice-003c, is held to the same rule: made once, never committed
  on (devalbo, 2026-12-10, of cl-rp1's P18: "Same rule").
- **Not kept for sure** (devalbo: "there shouldn't be a guarantee they'll stick around"): a
  candidate branch may be deleted once it has landed or been abandoned. The record keeps the hash; a
  landed merge stays reachable through its target, a failed one may be lost.
- **No `next` pointer** (devalbo: "having the concept of "next" while a candidate is being cut leads
  to sloppy"): work starts from a branch named explicitly.

`onto` is `main` or a parent's branch: a subslice lands on its parent through a candidate too.
**What a candidate checks, a direction, its design later** (the fresh read of 2026-12-12 at `966573e`, devalbo's interview): "i think it should be
defined by a "candidate evaluation process" as defined by the set of the packages/areas of code
changes involved... for whole project, a candidate is the complete set of packages/areas". A
candidate's checks are set by the packages and areas its changes touch; into `main`, every
package and area. The process is designed in backlog item 66, for 003c or after; the candidate's
facts and stages stay as below. Each
branch is a `candidateBranch` naming its handoff, so the tip is the handoff's head. A refusal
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
  B->>S: dalbo all at the head: runStarted, taskRun..., runEnded every-check-passed
  B->>S: dalbo handoff: mergeRequested (branch, head, risk, check), state handed-off-awaiting-review
  Rv->>S: dalbo review: review at the head (into main)
  alt changes asked
    S-->>B: state reworking-after-review, then a new head and a new mergeRequested
  else approved-with-findings-another-look-asked
    S-->>B: state stays handed-off-awaiting-review: findings fixed, reviewed again at the new head
  else approved
    S->>S: state handed-off-awaiting-candidate
    C->>D: the candidate's commands
    D->>S: dalbo candidate build: candidate, candidateBranch per handoff, state in-candidate-being-checked
    S->>S: candidateStage merge-built, dependencies-installed, full-check-run (a run), records-archived
    alt passed
      S->>S: candidateEnded passed (merge, records)
      D->>S: dalbo candidate land: candidateLanded target-fast-forwarded-to-candidate
      S->>S: land's own sliceUpdate: landed-on-main or landed-on-parent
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
  built --> installed: run, or recorded stage-skipped-not-needed (no lockfile or package.json changed)
  installed --> checked
  checked --> archived: the full check passed (its run named)
  archived --> [*]: candidateEnded passed; into a parent, recorded stage-skipped-not-needed
  built --> failed: a conflict, naming branch and files
  installed --> failed
  checked --> failed
  archived --> failed: the records conflict
  failed --> [*]: candidateEnded failed
```

`records-archived` takes the place of bfg's record commit: the candidate merges the `records`
branch in, its own log to that point with it, so what lands carries its record. Its last facts
(`candidateEnded`, the `candidateLanded`) are written after, and reach `main` with the next archiving.

### Where each fact is kept in the JSON store (slice-003a; slice-002f's, folded in)

**As built by slice-003a3** (its Design 9, amending what follows): the JSON store is found by its entry in `dalbo-store.json`: its
`root`, the system of record's folder (`docs/dalbo/system-of-record/` on `records` here), with `store/` under it; not by
`dalbo/branches.json`. Its renderings are `slices.md` and each slice's `slices/<slice>/slice.md`, beside `store/`, a purpose
subslice's facts on its slice's page; `roadmap.md` and `agents.md` stay kept by hand for now, and there's no `decisions.md` until
there's a decisions log. What was designed before it, for the record:

`dalbo/branches.json`, at the repo's root, names the branches dalbo keeps its record on (`records`)
and where the store sits on it. **The store is rooted in one directory,** `docs/dalbo/system-of-record/store/`, and holds nothing
but its logs (devalbo, 2026-12-10: "for the JSON store, let's require it to be rooted in a single
directory in the repo"; then, of where: "docs/dalbo/system-of-record/store/"). Its renderings are
written for people outside it, into the system of record beside the documents they go with ("With
the docs"): a slice's `slice.md` and `decisions.md` in `slices/<slice>/` on `records` (the plans are on the slice's branch; a
rendering names where),
`roadmap.md` and `agents.md` at the top. Each names the log it's rendered from. Paths
below are from the store's root.

| Fact                                                                                                                                                                         | Log                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `slice`, `sliceUpdate`, `sliceStarted`, `sliceTakes`, `sliceWorkflow`, `planPart`, `planApproved`, `workDone`, `workAccepted`, `finding`, `findingSettled`, `mergeRequested` | `slices/<slice>/slice.log.jsonl`                                                           |
| `agentAdded`                                                                                                                                                                 | `agents/agents.log.jsonl`                                                                  |
| `repo`                                                                                                                                                                       | `repos/repos.log.jsonl`                                                                    |
| `decision`                                                                                                                                                                   | `slices/<slice>/decisions.log.jsonl`, when a kind that's a decision is added (slice-003a3) |
| `mergeReviewed`, `mergeReviewAsked`                                                                                                                                          | its handoff's slice's `slice.log.jsonl`                                                    |
| `runStarted`, `runEnded`, `taskRun`                                                                                                                                          | `runs/<yyyy-mm-dd>.log.jsonl`, by the run's start                                          |
| `candidate…`, `candidateLanded`                                                                                                                                              | `candidates/<yyyy-mm-dd>.log.jsonl`, by the candidate's start                              |
| any fact with no log of its own (slice-003a3)                                                                                                                                | `days/<yyyy-mm-dd>.log.jsonl`, by the fact's own time, UTC                                 |

A log is JSON Lines (22), one fact a line with its type, id, author and fields, appended to,
never rewritten; a torn last line is detected and dropped. A fact whose log can't be told (a `taskRun` with no run) goes to its day's log.
Beside the logs, `store/journal.jsonl` holds a write whole until it's appended, and `store/pages-stale.jsonl` holds a line
`{"page":"<path>"}` for each page not yet written. Neither is a log (slice-003a3).

One write, three stores in parity, the default once it's built (21); a slice's history is read
from four logs, its slice's, its decisions', the runs' and the candidates', and its `slice.md` reads all four; the JSON store's root, `store/`, lives on `records`, committed in
its one worktree, under the lock, by name: `git commit -- store/…`, never the index, which holds
clankers' uncommitted files (cl-rp1's finding 9b; `records.md`'s checkpoints by name). **Who commits on `records`** (devalbo, 2026-12-10, of cl-rp1's
P13: "devalbo now, dalbo later"): now, clankers write documents there and devalbo commits; as built by slice-003a3,
dalbo writes the files under `dalbo-store.lock`, all or none by its journal; committing them stays the maintainer's, at a
checkpoint. A store's logs are only ever dalbo's to write, never a clanker's by hand.

```mermaid
flowchart LR
  cmd["a dalbo command<br/>(signed: --author, else the session clanker; item 64)"] --> parity["the parity store"]
  parity --> sqlite[("SQLite<br/>~/.local/share/dalbo/&lt;repo-id&gt;/")]
  parity --> evolu[("Evolu<br/>beside it")]
  parity --> json["the JSON store"]
  json --> layout["the layout module<br/>(slice, part, blob → file)"]
  layout --> logs["store/**/*.log.jsonl, appended<br/>in dalbo-mono-repo-records"]
  logs --> render["renderings, outside store/<br/>beside the docs (*.md, never edited)"]
  logs --> commit["committed at a checkpoint, on records"]
  commit --> archive["archived into main<br/>with each landing, or on demand"]
```

## The subslices' contracts

| Subslice   | Builds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Needs first                                            |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| slice-003a | **The format release:** **with the JSON store** (slice-002f's, folded in: the store, in parity; the layout module; renderings; `records migrate`; the link check); the field kinds, the brands, the closed sets, states as `StateName`s read from `dalbo/workflows.json` (the default shipped, its moves checked, no guards yet), every fact above, the stores' change (one additive migration, cl-rp1's P10 and finding 6), a `sliceWorkflow` for each started slice, recorded by devalbo (16); then `dalbo all`, `runs`, `verdict` on the run facts | slice-002a2 landed on slice-002, which slice-003 takes |
| slice-003b | `handoff`, `handoffs`, `review` on `mergeRequested`, `mergeReviewed`, `finding`, `findingSettled`; approvals carried                                                                                                                                                                                                                                                                                                                                                                                                                                  | 003a                                                   |
| slice-003c | the `dalbo candidate` commands (build, show, list, retry, abandon, land) on the candidate facts                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 003b                                                   |
| slice-002b | `decide`, `decisions`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 003a                                                   |
| slice-002c | `slice approve`, `slice pick-up`, plan parts, the workflow engine: dalbo's guards, a repo's `guardModule`, each move's guards checked                                                                                                                                                                                                                                                                                                                                                                                                                 | 002b                                                   |
| slice-002d | `agent add`: who's a person, who's a clanker; no roles (13)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | 002c                                                   |
| slice-002e | the e2e tier, every part's cycle                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | 002d                                                   |

slice-003a builds the format release because it's built first (003a2): **one additive migration**
(cl-rp1's finding 6, signing taken as a later fact, 18): version 1's facts never rewritten, every new
fact a new table, `sliceUpdate.state` still text, every id kept; the JSON store born at version 2. **Amended, 2026-12-13:** `slice_update` is made again by it, since version 1's CHECK on `state`
names the six states and refuses any other; its facts are equivalent, ids and authors the same
(devalbo: "while developing, it's OK to use old data to rebuild so facts are equivalent").
003a2's plan checks Evolu takes new tables on an existing database. Before any subslice's
behaviour, every fact's schema in it, so no later subslice changes the stores (the amendment of
2026-12-07, its "002b builds all three facts' schemas and one migration", moved to the first
subslice built).

**slice-003a's first subslice, 003a1: each store on its own** (devalbo, 2026-12-11: "3a, 1st part is
fine"; of where per-store test sets, the default store and the all-or-none test go). Before the
format release: the feature suite run once per store, a set each (SQLite, Evolu, and the JSON store
when it's built), so a failure names its store ("i don't know that dev parity store is very good for
integration tests... we should probably have 3 sets/scenario outliesn, 1 per store"); the default
store SQLite, the pair chosen on purpose (`DALBO_STORE=parity`), a tool for stressing and comparing
("normal use is maybe a sqlite store and possibly a file system store"; **superseded**: the pair
until 003a3, then all three in parity with the JSON store the system of record, 21 as amended); a contract test every
store passes, a command's facts all written or none (SQLite by a transaction, the JSON store by its
commit; the pair, which can't be all or none across two stores, completable instead: what's missing
said, and finished by a re-run or `facts copy`), with a test step that makes a store refuse a
command's nth write (cl-vk7's finding on slice-002a2: a command refused partway keeps its earlier
facts, and "run it again" can't finish it).
**A fact signed by its author's key, someday; its author compared, now** (devalbo, 2026-12-12,
of cl-rp1's finding 8 on slice-002a, that parity compares ids and not authors: "i think some type
of signing content by author key is the way to go, so this'll have to evolve... let's compare for
now, but be aware that verification with ID would be nice to have"). Now, in slice-002a's fixes:
parity compares a fact's id and its author together, and `facts copy` never signs a fact as its
runner when the fact had no author. Later: a signature as a fact of its own, ids kept content only
(18).

**The default during burn-in, as decided 2026-12-11 (superseded by 21 as amended): the JSON store, with its `.md` renderings** (devalbo, 2026-12-11:
"JSON with .MD renderings store is going to be the default store for burn-in since it's easiest to
inspect with human agent"). Once 003a builds it, it's the store a repo uses unless it chooses
another, while dalbo is being burned in: what's recorded can be read by a person, as files, at any
point. Until it's built, SQLite is the default; the pair stays a tool. **Superseded** by 21 as
amended: the pair until 003a3, then all three in parity, the JSON store the system of record. **As built by slice-003a3:**
this repo's default is `parity` over the three; a repo's own default is one store, and `init` offers the JSON store first.

**What "in parity" means for 003a's store** (cl-rp1's P28 on the second interim landing, its
paragraph struck by the fresh read of 2026-12-12 at `966573e`, devalbo's interview): 21 as amended, and the four-way split in slice-003a's plan;
backlog item 43's separate stores, unaware of each other and checked equal by export, come later.

**slice-002f is folded into slice-003a** (devalbo, 2026-12-11, asked whether the git and files store (slice-002f) moves ahead of slice-003a, folds into it, or stays: "i am ok with folding it in"): the format release ships with the store that keeps the record, git and files first (backlog item 43's order); slice-002f is dropped, its notes and story kept.

The order, each arrow "needs first":

```mermaid
flowchart LR
  a2["slice-002a2<br/>stores in parity"] --> a3a["slice-003a<br/>format release, the JSON store, checks"]
  a3a --> a3b["slice-003b<br/>handoff, review"]
  a3b --> a3c["slice-003c<br/>candidate, land"]
  a3a --> b["slice-002b<br/>decisions"]
  b --> c["slice-002c<br/>approval, workflows"]
  c --> d["slice-002d<br/>agents"]
  d --> e["slice-002e<br/>end to end"]
  a3c --> land3(["slice-003 lands on main"])
  e --> land2(["slice-002 lands on main,<br/>through dalbo candidate"])
  land3 --> land2
```

## Affects

- `packages/dalbo`: `src/facts/` (the schemas, `columns.ts`'s field kinds, the tables of SQLite and
  Evolu, one additive migration), `src/commands/`; owner devalbo, built by cl-vk7. **Risk high:** a saved
  format, and every store.
- `docs/dalbo/slice-lifecycle.md`: its state diagram, held to `dalbo/workflows.json` by a test.
- bfg-mono-repo: reads it through the JSON command (slice-402); clanker-1 reviews this, through
  devalbo.

## For the reviewer: what this decides that wasn't asked

1. Field kinds widened to integer and boolean, not lists (above).
2. No pick-up fact: the signed move to `building` is the record.
3. `building` → `backlog` removed; set aside is `dropped`, sent back is `reworking-after-review`.
4. The format release moves from 002b to 003a, the first subslice built.
5. A subslice lands on its parent through a candidate, as onto `main`; what it checks, by the
   packages and areas it touches (a direction; item 66).
6. Runs and candidates logged by day in the JSON store, not by slice.
7. The archive's `rejected` verdict dropped; bfg's four verdicts taken.
8. A workflow's version is its file's blob, recorded at a slice's start, and the slice held to it.
9. The guards the default names. (Who held `assigner` for `backlog` → `ordered-not-started` and
   `dropped` is gone with the roles: any peer, 13.)
10. An approval's carrying worked out from `base`, the files read, and `findingSettled`; a
    merge of the target in stops it only if it resolved a conflict (17).
11. `slice pick-up`, a command of its own for the move to `building`, setting the owner (14).
