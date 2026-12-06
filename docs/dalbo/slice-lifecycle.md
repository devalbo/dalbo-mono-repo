# A slice's lifecycle

How a piece of work goes in this repo, from an item in the backlog to a slice merged or stopped:
its states, who does each part, and what's done by hand until dalbo does it (devalbo, 2026-12-05:
"the lifecycle of a slice should be documented as part of this work, including mermaid state
diagrams, swimlanes, flowcharts"). The rules behind it are in
[the conduct doc](../AGENT_CONDUCT.md) (§3 git, §13 slices and plans).

## The people and the tools

- **The maintainer** (devalbo) decides: adds slices, answers interviews, approves plans and their
  amendments, runs every dalbo write, and does every git write but a clanker's commits on its own
  branch (making branches, merging).
- **The clanker** building the slice writes its plan from the interview, does the steps, commits
  each on the slice's branch, and keeps the plan's story and verification record.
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
  state "handed-off" as handed_off
  state "in-review" as in_review
  planned --> backlog
  planned --> building
  planned --> dropped
  backlog --> planned
  backlog --> building
  backlog --> dropped
  building --> handed_off
  building --> backlog
  building --> dropped
  handed_off --> in_review
  handed_off --> building
  handed_off --> dropped
  in_review --> merged
  in_review --> building : changes requested
  in_review --> dropped
  merged --> [*]
  dropped --> [*]
```

A slice just added has no state yet, so it isn't drawn: its first `slice set --state` may set any
state. `merged` and `dropped` are final.

**`merged`, not `completed`** (devalbo, 2026-12-05: "merged can imply complete, but also denotes for
subslices that it's still at the mercy of a parent slice"). A slice is merged when its branch is:
into `main` for a slice at the top, into its parent's branch for a subslice. A merged subslice is
only as done as its parent (see [Subslices](#subslices)). Setting the state a slice is already in isn't a move, and is
refused the same way.

### With slice-002, not built yet

slice-002 (slice start and plan approval, with roles) adds an `approved` state between `planned`
and `building`, `slice start` to make the branch and the plan's first commit, and `slice approve`
to tie approval to the plan's git hash. Designed in
[slice-001's plan](plans/slice-001-promote-minimum.md) ("Interview: how a slice begins"); drawn
here as designed, not as built:

```mermaid
stateDiagram-v2
  state "approved (not built)" as approved
  planned --> planned : slice start (not built), the branch and the plan's first commit
  planned --> approved : slice approve (not built), the plan's hash
  approved --> building
  approved --> approved : plan changed since approval, building refused until approved again
  building --> [*]
```

## From the backlog to the end

```mermaid
flowchart TD
  item["An item in the backlog<br/>docs/requirements.md"] --> add["slice add<br/>an id from dalbo, read back"]
  add --> promoted["The item moves to Promoted,<br/>with its id"]
  promoted --> assign["slice assign to a clanker"]
  assign --> branch["The branch slice-NNN-short, from main"]
  branch --> interview["Interview: goal, scope, done-when, open choices"]
  interview --> plan["The plan, on the branch<br/>docs/dalbo/plans/slice-NNN-short.md"]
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
  more -- "no" --> review["The docs review"]
  review --> validate["Validation, as the plan says"]
  validate --> closeout["The closeout, the branch's last commit"]
  closeout --> handed["slice set --state handed-off, then in-review"]
  handed --> merge{"Merged?"}
  merge -- "changes requested" --> building
  merge -- "yes" --> merged["main takes the branch, or the parent's branch for a subslice;<br/>slice set --state merged"]
  building -. "stopped" .-> stopped["The closeout says why;<br/>slice set --state dropped"]
```

## Who does what

```mermaid
flowchart LR
  subgraph maintainer["The maintainer"]
    m1["Adds the backlog item as a slice"]
    m2["Makes the branch"]
    m3["Answers the interview"]
    m4["Approves the plan"]
    m5["Agrees amendments"]
    m6["Runs validation"]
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
    d2["slice assign, slice set: owner, state"]
    d3["slices: what's open, and whose"]
  end
  subgraph git["git"]
    g1["The branch"]
    g2["A commit a step"]
    g3["main, with the plan and its closeout"]
  end
  m1 --> d1
  d1 --> m2
  m2 --> g1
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
  M->>G: git switch -c slice-NNN-short main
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
  M->>M: validation, as the plan says
  M->>D: slice set --state handed-off, then in-review
  M->>G: merge into main
  M->>D: slice set slice-NNN --state merged
```

## Subslices

A subslice is part of a slice, done apart, often by another clanker at the same time (devalbo,
2026-12-05: "if stuff is parallelizable, i can spin up other clankers and we can do subslices").
`slice add --parent <slice>` gives it the parent's next child id: a letter under a number
(`slice-003a`), a number under a letter (`slice-003a1`). What dalbo holds today is only that: the
id, the parent, and each slice's own state. **The rest of this section is decided but not built**,
except where it says it's still open.

- **A subslice's branch comes from its parent's branch, and merges back into it**, generally
  (devalbo, 2026-12-05: "from parents branch, generally, assuming the plan is to merge the parent
  wholesale into main"). A subslice whose work should go to `main` on its own is the exception, and
  its plan says so.
- **A subslice is `merged` when its branch is merged into the parent's.** Its work then rides with
  the parent: if the parent merges into `main`, so does the subslice's work; if the parent is
  dropped, the subslice's work goes with it, though its state stays `merged`.
- **A parent can be `merged` with a subslice still open, but it's bad form** (devalbo, 2026-12-05:
  "no, but it is probably bad form (maybe require an "are you sure" flag?)"). Proposed: `slice set
  --state merged` on a parent with an open subslice (neither `merged` nor `dropped`) is refused
  unless it's given a flag that says so, naming the open subslices.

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

| When                          | slice-003  | slice-003a                  | slice-003b                  |
| ----------------------------- | ---------- | --------------------------- | --------------------------- |
| Split up                      | building   | building                    | building                    |
| 003a merged into 003's branch | building   | **merged**, riding with 003 | building                    |
| 003b merged into 003's branch | building   | merged                      | **merged**, riding with 003 |
| 003 merged into `main`        | **merged** | merged, and in `main`       | merged, and in `main`       |

### Example 2: nested subslices

A subslice can have its own: slice-004a is split again, into slice-004a1. Each merges one level up.

```mermaid
flowchart BT
  s004a1["slice-004a1<br/>merged into slice-004a's branch"] --> s004a["slice-004a<br/>merged into slice-004's branch"]
  s004a --> s004["slice-004<br/>merged into main"]
  s004b["slice-004b"] --> s004
```

slice-004a1 being `merged` says only that slice-004a has its work. It's in `main` once slice-004a
and then slice-004 are merged too.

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

| When                          | slice-005  | slice-005a            | slice-005b                         |
| ----------------------------- | ---------- | --------------------- | ---------------------------------- |
| 005b stopped                  | building   | building              | **dropped**, its closeout says why |
| 005a merged into 005's branch | building   | **merged**            | dropped                            |
| 005 merged into `main`        | **merged** | merged, and in `main` | dropped, never in `main`           |

### Example 4: a parent dropped after its subslice merged

slice-006a merged into slice-006's branch, and then slice-006 is stopped. slice-006a stays `merged`,
which is true of its branch, but its work never reaches `main`. This is what "at the mercy of a
parent slice" means.

| When                          | slice-006   | slice-006a                         |
| ----------------------------- | ----------- | ---------------------------------- |
| 006a merged into 006's branch | building    | **merged**                         |
| 006 stopped                   | **dropped** | merged, but its work went with 006 |

`slices` would show slice-006a as `merged` under a `dropped` parent. Whether it should say so (as
"merged, parent dropped") is one of the questions below.

### Open questions

Answered by devalbo, 2026-12-05:

1. **From the parent's branch, generally**, as above.
2. **Not refused, but bad form:** an "are you sure" flag, as above.
3. Not clear as asked; asked again: when a parent is dropped after a subslice merged into it (example
   4), the subslice's state still says `merged`, though its work will never reach `main`. Should
   `slices` say so beside it, or is `merged` enough, read with its parent's `dropped`?
4. **`handed-off` and `in-review` are a branch's or a commit's, not a slice's** (devalbo,
   2026-12-05: "state of branch or commit... a branch/commit can always be traced up to a slice, but
   a slice might be in progress, which means that those states wouldn't pertain"). They don't
   belong in `SLICE_STATES`; how they leave it is still to be decided.

## By hand today, and what dalbo will do

| Part                    | Today                                                             | When dalbo does it                                                                 |
| ----------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| The backlog             | `docs/requirements.md`                                            | An informal record in dalbo (the backlog's item 4)                                 |
| The id                  | `slice add`, read back                                            | The same                                                                           |
| The branch              | The maintainer: `git switch -c slice-NNN-short main`              | `slice start` (slice-002), without touching the checkout; `--switch` to move to it |
| The plan's first commit | The clanker, on the branch                                        | `slice start --plan-from <file>` (slice-002)                                       |
| Plan approval           | The maintainer's words, quoted in the plan's state line and story | `slice approve` (slice-002), tied to the plan's git hash                           |
| The clanker's state     | The plan's story                                                  | `agent set` and `agents`, when agent state is promoted                             |
| Hand-off and review     | `slice set --state handed-off`, `in-review`                       | `dalbo handoff`, reviews and findings (the backlog)                                |
| The merge               | The maintainer: a fast-forward of `main`                          | `dalbo candidate` and `dalbo land` (the backlog)                                   |
| A store gone wrong      | Moved aside by hand, the Promoted slices added again              | A restart command (the backlog)                                                    |

## The plan is the branch's story

The plan begins as the interview's answers and the work planned from them, approved before work
starts. As the work goes, the plan keeps what happened: amendments agreed with the maintainer go
into it, with their words; differences go into "What went differently from the plan, and why",
each a requirement realized or a shortcoming discovered, with why and what was learned; and the
story's dated entries say what was done and decided, so a clanker can resume from the last one.
The verification record says how each step was checked, with its commit.

A slice's facts stay in dalbo's store while it's open. At the end, merged or stopped, the closeout
writes them into the plan in full, with the branch's commits, the final check and how it ended, and
it's the branch's last commit. From then on git is the record: the branch can go, and the plan on
`main` says why the slice was made, what was decided, and how it finished.
