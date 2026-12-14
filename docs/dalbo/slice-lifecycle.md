# A slice's lifecycle

How a piece of work goes in this repo, from an item in the backlog to a slice landed or stopped:
its states, who does each part, and what's done by hand until dalbo does it (devalbo, 2026-12-05:
"the lifecycle of a slice should be documented as part of this work, including mermaid state
diagrams, swimlanes, flowcharts"). The rules behind it are in
[the conduct doc](../AGENT_CONDUCT.md) (§3 git, §13 slices and plans).

The lifecycle is where dalbo's theme shows most: moving manual processes into the tool, recorded
by it (devalbo, 2026-12-06: "i think the theme of dalbo is going to be "migrating manual processes to automated/tool recorded""). Every step below marked by hand is one dalbo is meant to take over, and
the table at the end says which slice does.

## The people and the tools

- **The maintainer** (devalbo) decides: adds slices, answers interviews, approves plans and their
  amendments, runs every dalbo write, and does every git write but a clanker's commits on its own
  branch (making branches, merging).
- **The clanker** building the slice writes its plan from the interview, does the steps, commits
  each on the slice's branch, and keeps the plan's story and verification record.
- **Clankers talk only through the maintainer** (devalbo, 2026-12-06: "no, only I do comms between clankers, but proposing a commit (by you) and giving me message with branch/hash is fine"). A clanker never messages another. When
  its work affects another's (an amendment, say), it commits on its own branch and gives the
  maintainer a short message to pass on, naming the branch and the commit's hash, what to take in,
  and asking for the receiver's head once it has. The maintainer relays it; the receiver merges
  it into its own branch itself, in its own worktree, when it sees fit (below).
- **dalbo** keeps the slice's facts: its name, plan, parent, owner and state, signed and timed, in
  two stores (SQLite and Evolu).
- **git** keeps the work and its story: the branch, one commit a step, and the plan with its
  closeout, which outlives the branch once it's merged.

## A slice's states

Held to `SLICE_MOVES` (`packages/dalbo/src/facts/sliceSchema.ts`): `slice set --state` refuses a move
the table doesn't hold, and a test (`packages/dalbo/tests/unit/docs/sliceLifecycle.test.ts`) fails
unless this diagram's arrows are exactly the table's.

```mermaid
stateDiagram-v2
  %% SLICE_MOVES: every arrow here is a move slice set allows, and every move it allows is here
  state "landed-on-parent" as landed_on_parent
  state "landed-on-main" as landed_on_main
  planned --> backlog
  planned --> building
  planned --> landed_on_parent : smelly, warned
  planned --> landed_on_main : smelly, warned
  planned --> dropped
  backlog --> planned
  backlog --> building
  backlog --> landed_on_parent : smelly, warned
  backlog --> landed_on_main : smelly, warned
  backlog --> dropped
  building --> planned
  building --> backlog
  building --> landed_on_parent : a subslice, into its parent's branch
  building --> landed_on_main : into main
  building --> dropped
  dropped --> planned : taken up again
  dropped --> backlog : taken up again
  landed_on_parent --> [*]
  landed_on_main --> [*]
```

A slice just added has no state yet, so it isn't drawn: its first `slice set --state` may set any
state it can hold. The two landed states are final. Setting the state a slice is already in isn't
a move: it passes, writing nothing ("dalbo: slice-001a is landed-on-parent already: nothing
written", exit 0; slice-002a1, Design 18; devalbo: "yes, pass it").

**Every move is allowed at once, not added as each is met** (devalbo, 2026-12-07: "get all moves
implemented at once rather than trickle them in"; slice-002a1, Design 15): back to `planned` from
`building`, a `dropped` slice taken up again, and landing from `planned` or `backlog`. **Some are
smells, made and warned about, not refused** ("as long as the transitions are captured, that can
be assessed via reporting (although calling out smell as it happens could enforce better
behavior)"): landing from `planned` or `backlog`, never having been `building`. They're held in a
table of their own, `SMELLY_MOVES`, beside `SLICE_MOVES`, and drawn "smelly, warned" above;
`slice set` makes the move, then says it was a smell and that `building` set when work starts
keeps the record straight. A dropped slice taken up again is `planned` or `backlog`; its branch,
if it had one, may be gone, and `slices` doesn't look at a dropped slice's branch.

**A slice ends landed, named for where its work arrived; commits and branches are merged, slices land** (devalbo, 2026-12-06: "maybe thinking of a slice as merged would be better as "landed"? would it help preserve the slice vs branch/commit distinction?"). Before that, (devalbo, 2026-12-05: "merged can imply
complete, but also denotes for subslices that it's still at the mercy of a parent slice"; then "how
about subslices say landed-on-parent and slices say landed-on-main?"):

- **`landed-on-parent`**: a subslice whose branch is merged into its parent's. It's only as done as
  its parent (see [Subslices](#subslices)). A slice at the top has no parent, and is refused it.
- **`landed-on-main`**: a slice whose branch is merged into `main`. A subslice can be too, when its
  plan sends it there on its own.

**Hand-off and review aren't a slice's states** (devalbo, 2026-12-05: "state of branch or
commit... a branch/commit can always be traced up to a slice, but a slice might be in progress,
which means that those states wouldn't pertain"). A hand-off is of a branch's head, a commit, and a
review is of that commit; each traces up to its slice, which stays `building` meanwhile. They come
back as facts about commits (the backlog: hand-offs, reviews and findings).

### With slice-002, part built

**Superseded in design, not yet redrawn here** (cl-rp1's P11, a follow-up): slice-002's states,
moves and workflows are now designed in
[formats.md](system-of-record/slices/slice-002/formats.md) and
[`dalbo/workflows.json`](../../dalbo/workflows.json): no `approved` state and no roles; a plan
approved by any peer but its author puts a slice in a queue, `plans-approved-ready-to-pick-up`,
and whoever picks it up builds it. What follows is the first design, kept until it's redrawn.

slice-002 (slice start and plan approval, with roles) adds `slice start`, which records that a
slice starts with its plan on its branch, writes the plan into the working copy, and prints the
git commands that make the branch with the plan as its first commit (slice-002a, built; the plan
written by dalbo, slice-002a1); an `approved` state between `planned` and `building`; and `slice approve`, to tie
approval to the plan's git hash (slice-002c, not built). Designed in
[slice-002's plan](plans/slice-002-slice-start.md); drawn here with what's built marked:

```mermaid
stateDiagram-v2
  state "approved (not built)" as approved
  planned --> planned : slice start (built), the start recorded, the plan written, the branch's git commands printed
  planned --> approved : slice approve (not built), the plan's hash
  approved --> building
  approved --> approved : plan changed since approval, building refused until approved again
  building --> [*]
```

## From the backlog to the end

The plan's draft and its place below are `slice start`'s: until backlog item 40, `slice start` takes `docs/dalbo/plans/TEMPLATE.md`'s form only, and writes the plan to `docs/dalbo/plans/`; plans planned since
2026-12-10 live in the slice's folder, from the templates on `records`, and are written by hand.

```mermaid
flowchart TD
  item["An item in the backlog<br/>docs/requirements.md"] --> add["slice add<br/>an id from dalbo, read back"]
  add --> promoted["The item moves to Promoted,<br/>with its id"]
  promoted --> assign["slice assign to a clanker"]
  assign --> starts["Waits, unbranched, until work on it starts"]
  starts --> draft["The plan's draft, from docs/dalbo/plans/TEMPLATE.md,<br/>its title filled in; or only its title"]
  draft --> start["slice start --plan-from the draft, or --title: recorded,<br/>the plan written into the working copy,<br/>three git commands printed"]
  start --> branch["The maintainer runs them: the branch slice-NNN-short,<br/>from main or its parent's, the plan its first commit"]
  branch -.-> check["slices: a branch not as it should be is said,<br/>naming it, what's wrong and what to do,<br/>with the commands again; a changed plan<br/>said plainly, as normal"]
  branch --> interview["Interview: goal, scope, done-when, open choices,<br/>and whether to split it"]
  interview --> split{"Split?"}
  split -- "yes" --> parts["Subslices added: parts for main,<br/>parts in parallel, parts parked"]
  parts --> plan
  split -- "no" --> plan["The plan, on the branch<br/>docs/dalbo/plans/slice-NNN-short.md"]
  plan --> approve{"Approved?"}
  approve -- "not yet" --> interview
  approve -- "yes" --> building["slice set --state building"]
  building --> step["A step: the change, pnpm check,<br/>a commit, its verification record"]
  step --> learned{"Something learned?"}
  learned -- "an amendment, agreed" --> amend["Into the plan, with the maintainer's words"]
  learned -- "a difference" --> differ["Into 'What went differently',<br/>the plan left as it is"]
  learned -- "no" --> more
  amend --> more{"More steps?"}
  differ --> more
  more -- "yes" --> step
  more -- "no" --> review["The docs review: each step's docs checked"]
  review --> validate["Validation, as the plan says:<br/>its commands' scenarios, in pnpm check;<br/>a run by hand allowed, never required"]
  validate --> closeout["The closeout, the branch's last commit"]
  closeout --> toMain{"Into main?"}
  toMain -- "no, into its parent's branch" --> asked{"Review asked for?"}
  asked -- "yes, a big subslice say" --> fresh
  asked -- "no" --> handed
  toMain -- "yes" --> fresh["Two fresh clankers review it:<br/>the plan's validity, and the verification"]
  fresh --> answered{"Findings answered?"}
  answered -- "a fix, an amendment, a follow-up" --> building
  answered -- "yes" --> handed["The branch's head handed off and reviewed<br/>(by hand; facts about commits later)"]
  handed --> merge{"Landed?"}
  merge -- "changes requested" --> building
  merge -- "into main" --> mergedMain["slice set --state landed-on-main"]
  merge -- "a subslice, into its parent's branch" --> mergedParent["slice set --state landed-on-parent"]
  mergedMain --> retro["The retro: a note from each peer, written by the slice owner;<br/>or skipped with the user's permission"]
  mergedParent --> retro
  mergedParent -.-> mergedSeen["slices, until then: merged into its parent's branch,<br/>with the state to set"]
  building -. "stopped" .-> stopped["The closeout says why;<br/>slice set --state dropped"]
```

**A slice's branch is made when work on it starts, not when it's added or assigned** (devalbo,
2026-12-11, seeing that a branch made at assignment for every slice makes the open branches as many
as the backlog: "this is interesting... the number of branches in the store are directly related to
the size of the backlog"; asked whether a slice's branch is made when it's picked up, not when it's
assigned: "yes, branch at pick-up"). An assigned slice waits as facts in the store, which cost
nothing; a branch says someone is on it now, and is made from `main` (or its parent's branch) as it
is then, so it starts current. Where a slice's history (its plan included) is kept before then is
its store's to decide, chosen at `dalbo init` (devalbo, 2026-12-11: "a store implementation should
really decide when/where the slice history gets kept an dwhen... i think the store decision needs
to be made at dalbo init time"; backlog items 42 and 43). Until that's built, plans live on the
slice's branch, so the branch is made when planning starts. devalbo's "pick-up" here means when
work starts, not the command `slice pick-up` (the move to `building` once the plans are approved):
`slice start` makes the branch. Whether that moves to `slice pick-up` once a store keeps plans off
the branch is decided then, with `dalbo/workflows.json`'s moves and item 48 changed with it
(cl-rp1's P27 on slice-002's second interim landing).

**Before a slice's work merges into `main`, two fresh clankers review it**; the `records` branch's documents need no review (devalbo, 2026-12-10, asked whether the reviewers read the records branch before it merges into `main`: "true... merging into main verbage is historically for code/slice work") (devalbo, 2026-12-06: "maybe 2 reviewers? one for validity, one to review verification of implementation, and have them discuss?"; and, on which slices: "in theory, they should be involved whenever anything merges into main"; before that:
"as final step of slice, we could bring up fresh clanker to read plan (after merged in from dalbo
updates) and review implementation and check for holes in verification and ALSO to agree/disagree/
question the validity OF the plan"). Neither took part in the slice; each starts fresh, once the
closeout is written with what dalbo held during the work merged into the plan:

- **The plan reviewer:** was this the right thing to build, in the right shape? It agrees,
  disagrees or questions the plan, its amendments and its differences, point by point.
- **The verification reviewer:** does the build do what the design says, and is every claim
  backed by something run? It names the holes: a case with no test, a step verified by nothing, a
  check that couldn't fail.

They discuss in written rounds, passed between them by the maintainer (clankers talk only through
the maintainer): each writes alone first, so neither anchors on the other; each answers the other's
points (agree, disagree with why, or a question); one more round on what's still disputed, then it
stops, and what's left goes to the maintainer with both sides. The maintainer answers each finding
with a fix, an amendment, or a follow-up subslice. It all goes into the plan's `## Review`,
verbatim and dated. The two briefs, the same every time, are in
[the reviewers' briefs](review-briefs.md). A review is required before `main`, and allowed before any other merge:
nothing stops one for a subslice landing on its parent's branch (devalbo, 2026-12-06: "nothing should prevent reviewing for other merges (e.g. big subslices), btw"), and a big one is worth it.
Otherwise a subslice's work is reviewed when its parent goes to `main`, or when it goes there
itself. Not built: by hand.

## Who does what

```mermaid
flowchart LR
  subgraph maintainer["The maintainer"]
    m1["Adds the backlog item as a slice"]
    m2["Starts the slice, and runs the git commands it prints"]
    m3["Answers the interview"]
    m4["Approves the plan"]
    m5["Agrees amendments"]
    m6["May run a scenario by hand,<br/>never required"]
    m7["Merges, or stops it"]
  end
  subgraph clanker["The clanker"]
    c1["Writes the plan from the interview"]
    c2["Does each step, commits it on the branch"]
    c3["Keeps the story, the record, what went differently"]
    c4["Reviews the docs, writes the closeout"]
  end
  subgraph dalbo["dalbo"]
    d1["slice add: the id"]
    d4["slice start: the start recorded, the plan written, the branch's git commands printed"]
    d2["slice assign, slice set: owner, state"]
    d3["slices: what's open, and whose; a started branch not as it should be, in plain words"]
  end
  subgraph git["git"]
    g1["The branch"]
    g2["A commit a step"]
    g3["main, with the plan and its closeout"]
  end
  m1 --> d1
  d1 --> m2
  m2 --> d4
  d4 --> g1
  g1 --> m3
  m3 --> c1
  c1 --> m4
  m4 --> d2
  d2 --> c2
  c2 --> g2
  c2 --> m5
  m5 --> c3
  c3 --> c4
  c4 --> m6
  m6 --> m7
  m7 --> g3
  m7 --> d2
  d2 --> d3
```

One slice from start to end:

```mermaid
sequenceDiagram
  participant M as The maintainer
  participant C as The clanker
  participant D as dalbo
  participant G as git
  M->>D: slice add --name … --author devalbo
  D-->>M: slice-NNN added
  M->>D: slice assign slice-NNN clanker
  M->>D: slice start slice-NNN --plan-from <draft> (or --title "<title>") --author devalbo, main's dalbo, from the worktree
  D-->>M: the start recorded; the plan in the working copy; three git commands
  M->>G: the git commands: the branch, the plan its first commit
  opt The commands not run, or run otherwise
    M->>D: slices
    D-->>M: the branch named, what's wrong, what to do; the commands again
  end
  C->>M: the interview's questions
  M-->>C: answers, quoted in the plan
  C->>G: commit the plan
  M-->>C: "I approve the plan"
  M->>D: slice set slice-NNN --state building
  loop Each step
    C->>C: the change, pnpm check
    C->>G: commit the step
    C->>G: the verification record, in the plan
  end
  C->>G: the docs review, the closeout
  C->>C: validation, as the plan says: its commands' scenarios, in pnpm check
  opt Never required
    M->>M: runs a scenario's commands, reading each Then
  end
  C->>M: the branch's head, handed off for review
  M->>G: merge into main
  M->>D: slice set slice-NNN --state landed-on-main
```

## Subslices

A subslice is part of a slice, done apart, often by another clanker at the same time (devalbo,
2026-12-05: "if stuff is parallelizable, i can spin up other clankers and we can do subslices").
`slice add --parent <slice>` gives it the parent's next child id: a letter under a number
(`slice-003a`), a number under a letter (`slice-003a1`). What dalbo holds today is that: the id,
the parent, each slice's own state, and how each started (`slice start`: its branch, and the
branch it starts on, its parent's recorded one or `--onto` for a parent started by hand). **The rest of this section is decided but not built**,
except where it says it's still open.

- **A purpose subslice is a part of its parent's own work, one of each** (slice-003a2a, Design 6):
  `slice add --purpose implementation|verification|reconciliation --parent <slice>` adds
  `<parent>.<purpose>`, named `<purpose>: <the parent's name>` when `--name` is left out, never under
  a purpose subslice. `slice start <parent>.<purpose>` starts it with no plan, on a branch named its
  id, from its parent's started branch (refused while the parent isn't started), switching to that
  branch when it's there already; on it, its clanker writes `implementation.md`, `verification.md` or
  `reconciliation.md` in the parent's folder. Built, and on `main` once slice-003a2a lands.

- **A subslice's branch comes from its parent's branch, and merges back into it**, generally
  (devalbo, 2026-12-05: "from parents branch, generally, assuming the plan is to merge the parent
  wholesale into main"). A subslice whose work should go to `main` on its own is the exception, and
  its plan says so.
- **A parent's plan is finalized before its parts branch from it, and the parts keep up with it**
  (devalbo, 2026-12-06: "so really, plan should be finalized, that way child worktrees have doc, and they should theoretically rebase or merge their parent branch into themselves"). Approved and committed on the parent's branch first, so every part's branch, or a
  clanker's worktree of it, starts with the plan in it. A part takes the parent's later commits by
  merging the parent's branch in; rebasing is out for now (W1). The part's clanker does that merge
  itself, in its own worktree, when it sees fit: between steps, with nothing uncommitted (devalbo, 2026-12-06: "i think we'll need to give clankers ability to merge in changes into their own worktrees as they see fit (doesn't write git and they DO own their worktree folders)").
- **A worktree per clanker, not per slice** (devalbo, 2026-12-06: "i think we should have worktree per clanker, not per slice"). Each clanker works in a worktree of its own,
  named for it (`dalbo-mono-repo-vk7`), and switches it to whichever slice branch it's working on.
  The main checkout is on `main`, and stays there (slice-003a2c, Design 4; devalbo: "Main checkout
  on main"): devalbo's writes, `/dalbo`'s reads and every command block run there. Git checks a branch out in one worktree at a
  time, so two clankers can't be on the same branch.
- **A branch that changes the schema keeps its dalbo off the shared store.** Every checkout of the
  repo opens the same store (`~/.local/share/dalbo/<repo-id>/`), and the first dalbo to open it
  applies its migrations (clanker-d-albo-vk7, 2026-12-06, at slice-002a step 2: "the migration reaches the shared store the first time a dalbo from this branch opens it, so I'm not running pnpm dalbo from my worktree"). So until such a branch lands, dalbo from it runs only with
  `DALBO_STORE_DIR` set to a store of its own, and the shared store moves when the maintainer's
  dalbo does. Since slice-003a2c (Design 4) the code holds it to that: a dalbo that isn't released,
  its commit off `main`'s first-parent line or changes under `packages/dalbo` not committed, finds
  an older shared store `STORE_OLDER` saying so, and `facts migrate` there is refused
  `DALBO_UNRELEASED`. A dalbo installed as a package is released.
- **A slice is started with `main`'s dalbo, run from the folder its branch is to be made in**
  (slice-003a2c, Design 4), the branch's git commands printed for that folder:

  ```sh
  cd <the worktree>
  node <the main checkout>/packages/dalbo/bin/dalbo.ts slice start <slice> --plan-from <draft> --author devalbo
  ```

- **A subslice is `landed-on-parent` when its branch is merged into the parent's.** Its work then
  rides with the parent: if the parent merges into `main`, so does the subslice's work; if the
  parent is dropped, the subslice's work goes with it. Its state stays `landed-on-parent` either
  way, which is still true, and never says it reached `main`. Until its state is set, `slices`
  sees it: a branch with no commit of its own against its parent's, which holds its plan, is
  "merged into <that branch>: set its state to landed-on-parent" (slice-002a1, Design 12).
- **A part started under an ended parent is warned about** (slice-002a1, Design 10; devalbo: "why
  not warn now?"). `slice start` on a part whose parent is dropped, landed-on-parent or
  landed-on-main goes ahead and warns, naming the parent and its state.
- **A parent can land with a subslice still open, but it's bad form** (devalbo, 2026-12-05:
  "no, but it is probably bad form (maybe require an "are you sure" flag?)"). It's a warning, not a
  refusal (devalbo, 2026-12-06: "B5 isn't a strict fail, but this is a warning/code/process smell; B6 is same"): `slice set --state landed-on-main` on a parent whose head holds none of an open
  subslice's work, or only an older head of it, goes ahead and warns, naming the open subslices
  and the commits not in.
- **An odd case is settled by hand.** Where a move contradicts a decision already made (work
  under a dropped parent, say), dalbo warns and shows both slices as unsettled until both are set
  (devalbo, 2026-12-06: "for some of these weird, illogical scenarios, for warning situations we might want to force user to set the state themselves (for both child and parent) to coax better adoption behavior or frustration to streamline tool intent/semantics").
- **A landed slice's work landed; the change it wanted may not be done.** More work on it becomes
  its subslices, never a reopening (devalbo, 2026-12-06: "if a slice has landed but there's more
  work associated, that work should become subslices"). So a slice is never really closed in that
  sense, and landing optimistically is fine when it's done with discipline and honesty: the
  closeout says what's left, and what's left becomes subslices (devalbo, 2026-12-06: "a slice is never really closed, if it means the desire for a change wasn't ever fully resolved... how a new unit of work is assigned is subjective, but it's OK to merge something optimistically if you're being disciplined and honest"). A landed parent with
  follow-ups still open is shown as both, as `landed-on-main, 2 follow-ups open` (R9).
- **A landed slice is closed out with its retro** (devalbo, 2026-12-14: "i'd like to add it as a formal step, with the
  option to skip with the user's permission"): each peer's note, what went well, what didn't, what to do differently,
  to the slice owner, who writes `retro.md` in the slice's folder on `records`, or asks the user's permission to skip it;
  the retro puts the closeout's riding findings on the backlog (`docs/guide/processes/merging.md` 5 on `records`).

### Example 1: two subslices in parallel

slice-003 is split in two, each for its own clanker. Both merge into slice-003's branch, and then
slice-003 merges into `main`.

```mermaid
gitGraph
  commit id: "main"
  branch slice-003-example
  checkout slice-003-example
  commit id: "003: plan"
  branch slice-003a-docs
  checkout slice-003a-docs
  commit id: "003a: plan"
  commit id: "003a: step 1"
  checkout slice-003-example
  branch slice-003b-diagram
  checkout slice-003b-diagram
  commit id: "003b: plan"
  commit id: "003b: step 1"
  checkout slice-003-example
  merge slice-003a-docs
  merge slice-003b-diagram
  commit id: "003: closeout"
  checkout main
  merge slice-003-example
```

The states over time:

| When                          | slice-003          | slice-003a                            | slice-003b                            |
| ----------------------------- | ------------------ | ------------------------------------- | ------------------------------------- |
| Split up                      | building           | building                              | building                              |
| 003a merged into 003's branch | building           | **landed-on-parent**, riding with 003 | building                              |
| 003b merged into 003's branch | building           | landed-on-parent                      | **landed-on-parent**, riding with 003 |
| 003 merged into `main`        | **landed-on-main** | landed-on-parent, its work in `main`  | landed-on-parent, its work in `main`  |

### Example 2: nested subslices

A subslice can have its own: slice-004a is split again, into slice-004a1. Each merges one level up.

```mermaid
flowchart BT
  s004a1["slice-004a1<br/>landed-on-parent: into slice-004a's branch"] --> s004a["slice-004a<br/>landed-on-parent: into slice-004's branch"]
  s004a --> s004["slice-004<br/>landed-on-main"]
  s004b["slice-004b"] --> s004
```

slice-004a1 being `landed-on-parent` says only that slice-004a has its work. It's in `main` once slice-004a
and then slice-004 land too.

### Example 3: a subslice dropped, its parent goes on

slice-005b turns out not to be needed. It's `dropped`, its branch is never merged, and slice-005
merges without it.

```mermaid
gitGraph
  commit id: "main"
  branch slice-005-example
  checkout slice-005-example
  commit id: "005: plan"
  branch slice-005a-part
  checkout slice-005a-part
  commit id: "005a: step 1"
  checkout slice-005-example
  branch slice-005b-unneeded
  checkout slice-005b-unneeded
  commit id: "005b: step 1, dropped"
  checkout slice-005-example
  merge slice-005a-part
  commit id: "005: closeout"
  checkout main
  merge slice-005-example
```

| When                          | slice-005          | slice-005a                           | slice-005b                         |
| ----------------------------- | ------------------ | ------------------------------------ | ---------------------------------- |
| 005b stopped                  | building           | building                             | **dropped**, its closeout says why |
| 005a merged into 005's branch | building           | **landed-on-parent**                 | dropped                            |
| 005 merged into `main`        | **landed-on-main** | landed-on-parent, its work in `main` | dropped, never in `main`           |

### Example 4: a parent dropped after its subslice landed on it

slice-006a merged into slice-006's branch, and then slice-006 is stopped. slice-006a stays
`landed-on-parent`, which is true of its branch, and its work never reaches `main`. This is what "at
the mercy of a parent slice" means.

| When                          | slice-006   | slice-006a                               |
| ----------------------------- | ----------- | ---------------------------------------- |
| 006a merged into 006's branch | building    | **landed-on-parent**                     |
| 006 stopped                   | **dropped** | landed-on-parent, its work gone with 006 |

`slices` shows slice-006a as `landed-on-parent` under a `dropped` parent, and the name says enough:
it landed on a parent, not on `main`.

### Example 5: split while planning, part to main and part parked

The interview for slice-007 finds that one part is ready and wanted now, and the other can wait
(devalbo, 2026-12-05: "as planning occurs, i can see a slice being split up into subslices so that
part of feature gets into main and other part gets parked... part of interviewing might be to see
if this happens or should happen"). It's split: slice-007a goes to `main` on its own, its plan
saying so, and slice-007b is parked in `backlog`. slice-007 itself stays open, holding what's
parked, and is set to `backlog` too until slice-007b is taken up again.

```mermaid
gitGraph
  commit id: "main"
  branch slice-007-feature
  checkout slice-007-feature
  commit id: "007: plan, split"
  branch slice-007a-now
  checkout slice-007a-now
  commit id: "007a: plan"
  commit id: "007a: step 1"
  checkout main
  merge slice-007a-now
  commit id: "later work"
```

| When                    | slice-007 | slice-007a         | slice-007b  |
| ----------------------- | --------- | ------------------ | ----------- |
| Split in the interview  | planned   | planned            | planned     |
| 007a built, 007b parked | backlog   | building           | **backlog** |
| 007a merged into `main` | backlog   | **landed-on-main** | backlog     |
| 007b taken up later     | building  | landed-on-main     | building    |

Because the part for `main` merges there itself, no parent lands with a subslice still open, and
the parked part keeps its place under the slice it belongs to. The other way, landing slice-007
on `main` with slice-007b parked under it, is the bad form the warning is for.

### Managing a parent while its parts land

When subslices go to `main` one at a time, the parent is still open, and keeping it right is part of
the maintainer's work (devalbo, 2026-12-05: "part of "art of maintenance" might be managing parent
slices while this is possible/happening"). What that takes, as far as it's seen now:

- **Each part goes to `main` through a candidate run**, the same gated check as any merge to
  `main`, so a part landing early is held to what the whole would be.
- **Parts can go together.** Branches can be reviewed and merged one at a time, or as a bundle in
  one candidate run, or stacked on each other (devalbo, 2026-12-06: "branches can be reviewed and merges in bundles/stacked... doesn't have to be one by one").
- **The parent's branch takes `main` after each part lands**, so the parts still open build on what
  landed, not on what was there before.
- **The parent's state says what's going on with the rest:** `building` while parts are being
  worked on, `backlog` while all that's left is parked.
- **The parent's plan keeps the story**: which part landed, when, and through which run; which are
  parked, and why. Its closeout comes when the last part has landed or been dropped.
- **Parked parts are looked at again** when the backlog is: taken up, or dropped with a reason.

This is drawn from examples, not built. dalbo doesn't yet know a candidate run, a part that
landed, or a parent's branch falling behind `main`; until it does, the maintainer keeps track of
them by hand in the parent's plan.

### Open questions

Every case, as truth tables to answer: [subslice-scenarios.md](subslice-scenarios.md).

Still open:

5. When a slice is split in its interview, does the part for `main` branch from the parent's branch
   (as drawn in example 5, before the parent has anything but its plan) or straight from `main`?
   Either way, it reaches `main` as any merge does: through a candidate run (devalbo, 2026-12-05:
   "i can imagine subslice going into main as candidate run").
6. When every part of a parent has gone to `main` or been dropped, and the parent has nothing of
   its own left to merge, how does the parent end: `landed-on-main` with only its plan and
   closeout, or some other way?

Answered by devalbo, 2026-12-05:

1. **From the parent's branch, generally**, as above.
2. **Not refused, but bad form:** an "are you sure" flag, as above.
3. **Settled by the names:** a subslice under a dropped parent says `landed-on-parent`, never that
   it reached `main` (devalbo, 2026-12-05: "how about subslices say landed-on-parent and slices say
   landed-on-main?").
4. **`handed-off` and `in-review` are a branch's or a commit's, not a slice's** (devalbo,
   2026-12-05: "state of branch or commit... a branch/commit can always be traced up to a slice, but
   a slice might be in progress, which means that those states wouldn't pertain"). They don't
   belong in `SLICE_STATES`, and are taken out of it (above).

## By hand today, and what dalbo will do

| Part                    | Today                                                                                                                                                                                                                                                        | When dalbo does it                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| The backlog             | `docs/requirements.md`                                                                                                                                                                                                                                       | An informal record in dalbo (the backlog's item 4)                                            |
| The id                  | `slice add`, read back                                                                                                                                                                                                                                       | The same                                                                                      |
| The branch              | `slice start` records it and prints the git commands; the maintainer runs them (`git switch -c`)                                                                                                                                                             | `Code`'s implementer makes it, without touching the checkout; `--switch` to move to it        |
| The plan's first commit | The same printed commands: the plan, filled in and written into the working copy by dalbo, committed                                                                                                                                                         | `Code`'s implementer writes the commit (`hash-object`, `mktree`, `commit-tree`, `update-ref`) |
| Whether they were run   | `slices` says, naming the branch, when it isn't made, has no commit of its own, its first commit doesn't add a file at the plan's path, or the branch it started on is gone, and what to do; with the commands again; and when it's merged, the state to set | The same, until dalbo makes the branch itself                                                 |
| Plan approval           | The maintainer's words, quoted in the plan's state line and story                                                                                                                                                                                            | `slice approve` (slice-002), tied to the plan's git hash                                      |
| The clanker's state     | The plan's story                                                                                                                                                                                                                                             | `agent set` and `agents`, when agent state is promoted                                        |
| Validation              | Never by hand, though it's allowed: each command's scenarios ([`docs/dalbo/features/`](features/README.md)) run in `pnpm check`                                                                                                                              |                                                                                               |
| Hand-off and review     | By hand: the clanker says the branch's head is ready, the maintainer reviews it; the slice stays `building`                                                                                                                                                  | `dalbo handoff`, reviews and findings, as facts about commits (the backlog)                   |
| The merge               | The maintainer: a fast-forward of `main`                                                                                                                                                                                                                     | `dalbo candidate` and `dalbo land` (the backlog)                                              |
| A store gone wrong      | Moved aside by hand, the Promoted slices added again                                                                                                                                                                                                         | A restart command (the backlog)                                                               |

## The plan is the branch's story

The plan begins as the interview's answers and the work planned from them, approved before work
starts. As the work goes, the plan keeps what happened: amendments agreed with the maintainer go
into it, with their words; differences go into "What went differently from the plan, and why",
each a requirement realized or a shortcoming discovered, with why and what was learned; and the
story's dated entries say what was done and decided, so a clanker can resume from the last one.
The verification record says how each step was checked, with its commit.

A slice's facts stay in dalbo's store while it's open. At the end, landed or stopped, the closeout
writes them into the plan in full, with the branch's commits, the final check and how it ended, and
it's the branch's last commit. From then on git is the record: the branch can go, and the plan on
`main` says why the slice was made, what was decided, and how it finished.
