# A slice's lifecycle

How a piece of work goes in this repo, from an item in the backlog to a slice landed or stopped. **The guide's processes
are its one home** (slice-029, Design 3; devalbo, 2026-12-20: "A pointer to the guide"): this page is a map to them, and
the states `slice set` moves a slice through, which a test holds to the code. The guide is written on `records`, under
`docs/guide/`, and comes onto `main` with each archive of the records; read it there for what's current.

Until 2026-12-20 this page told the whole of it, and from 2026-12-15 it fell behind the guide (backlog item 165): its
old text is in git, at `2fd0f64` and before.

## From the backlog to the end

| Stage                                                | Where it's written                                                                                                                                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Who does what                                        | [roles](../guide/processes/roles.md): the user, the slice owner, the planner and plan reviewer, the builder, the verifier and the reconciler, the scribe                                    |
| Planned: the design, then the plans, apart           | [planning](../guide/processes/planning.md): 1 the design, 2 the implementation and the verification apart and at once, 3 brought together; its Exceptions, for maintenance with no halves   |
| Started                                              | [planning](../guide/processes/planning.md), then `slice start`, which records the start, writes the plan and prints the branch's git commands ([the command catalog](../guide/commands.md)) |
| Building                                             | [building](../guide/processes/building.md): 1 built and its checks written, apart, 2 brought together, 3 signed off, 4 merged into the slice's branch                                       |
| Handed off, reviewed, the candidate, landed          | [merging](../guide/processes/merging.md): 1 hand off, 2 review ([reviews](../guide/processes/reviews.md)), 3 the candidate, 4 land                                                          |
| Closed out: the closeout and the retro               | [merging](../guide/processes/merging.md), 5: the plan reviewer writes `closeout.md` and `retro.md`, from each peer's `retro-notes/by-<agent>.md`, kept as the slice goes                    |
| Messages between clankers, the board                 | [messages](../guide/processes/messages.md): all of it through the maintainer                                                                                                                |
| The records: checkpoints and archives                | [records](../guide/processes/records.md)                                                                                                                                                    |
| What a slice, subslice, hand-off and review each are | [concepts](../guide/concepts.md): [Slice](../guide/concepts.md#slice), [Subslice](../guide/concepts.md#subslice)                                                                            |

What's still by hand, and what dalbo takes over next, is each process's "Stands" in [the processes' index](../guide/processes/README.md#the-processes),
and [the backlog](../requirements.md).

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
  its parent (see [Subslice](../guide/concepts.md#subslice)). A slice at the top has no parent, and is refused it.
- **`landed-on-main`**: a slice whose branch is merged into `main`. A subslice can be too, when its
  plan sends it there on its own.

**Hand-off and review aren't a slice's states** (devalbo, 2026-12-05: "state of branch or
commit... a branch/commit can always be traced up to a slice, but a slice might be in progress,
which means that those states wouldn't pertain"). A hand-off is of a branch's head, a commit, and a
review is of that commit; each traces up to its slice, which stays `building` meanwhile. They come
back as facts about commits (the backlog: hand-offs, reviews and findings).
