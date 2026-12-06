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
  note left of planned
    A slice added has no state yet.
    Its first slice set may set any state.
  end note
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
  in_review --> completed
  in_review --> building : changes requested
  in_review --> dropped
  completed --> [*]
  dropped --> [*]
```

`completed` and `dropped` are final. Setting the state a slice is already in isn't a move, and is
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
  merge -- "yes" --> completed["main takes the branch;<br/>slice set --state completed"]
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
  M->>D: slice set slice-NNN --state completed
```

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
