# 013: Slices as bfg has them: ids and sub-ids, dependencies, assignment, and no estimates

**Status:** Built · **Date:** 2026-12-03 · **Code:** `src/commands/sliceIds.ts`,
`src/commands/sliceGraph.ts`, `src/commands/sliceWrites.ts`, `src/commands/roadmap.ts` · **User
docs:** [usage.md](../usage.md#coordination-and-comms),
[coordination.md](../coordination.md#from-facts-to-the-board) · **Builds on:** 005

dalbo is becoming a roadmap and task tool as well as a checker. The reviewer, 2026-12-03:

> i want slices assigned, but i don't want estimates (either points or time) to be associated... i
> do want dependencies and subslices (with IDs and subIDs) to be first class citizens like bfg mono
> repo does

bfg-mono-repo keeps its work items in `docs/roadmap.md` and says how they work in
`docs/work-items.md`. Its rules, and where dalbo stood before this change:

| bfg's rule | dalbo before | dalbo now |
| ---------- | ----------- | -------- |
| A top-level item is `slice-` and three digits, the next number, never reused | Any digits, typed by hand | dalbo takes the next number. An id has three digits at least |
| A child adds a letter per level (`slice-007a`, `slice-007ab`) | Allowed, not enforced; `--parent` was free | dalbo takes the parent's next letter. The parent is read from the id |
| An item not split is its own one task; a split item is done when its parts are | — | A parent is blocked by its open children |
| Dependencies are prose ("After slice-082", "build waits on slice-082") | `waits-on` to any text | `waits-on` to a slice that was added, with no loops; each slice shows what it waits on, what it blocks, and whether it's ready |
| An item has a clanker | `--owner` on `slice set` | `slice assign`, and `dalbo roadmap [--agent a]` |
| An item starts with an estimate | — | **No estimates, ever** (below) |

## Ids and sub-ids

```mermaid
flowchart TB
  s7["slice-007<br/>the item"] --> s7a["slice-007a<br/>its first part"]
  s7 --> s7b["slice-007b<br/>its second"]
  s7a --> s7a1["slice-007a1"]
  s7a --> s7a2["slice-007a2"]
  s7a2 --> s7a2a["slice-007a2a"]
  s8["slice-008<br/>added next"]
```

- **`dalbo slice add --name "…"`** takes the next top-level id: one more than the highest number any
  slice in this repo has had, added, updated, linked or placed. A dropped slice keeps its number,
  so the number says when a slice came in, not where it is in line.
- **`dalbo slice add --parent slice-007 --name "…"`** takes slice-007's next child, the other kind
  from its last level. Under a number, the first free letter: `slice-007a`, then `slice-007b`;
  after `z` it's refused (`SLICE_INVALID`): a slice split 26 ways is better split a level down.
  Under a letter, the first free number from 1, past 9 if need be: `slice-007a1`, …,
  `slice-007a12`. Its parent must have been added.
- **Levels alternate a letter and a number** (devalbo, 2026-12-05, adopting bfg's scheme of the
  same day: "i like this alternating letter/number subslice ID scheme (273, 273c, 273c2, ...)").
  Until then every level was a letter (`slice-007ab`). Only the new shape is accepted (devalbo,
  2026-12-05: "i only want new slice ID pattern/shape"); no slice in dalbo's stores had the old
  one. A number level never starts with 0. If deep or wide trees run into trouble, that's worked
  through when it happens.
- **An id can still be given** (`dalbo slice add slice-042 --name "…"`), to bring in bfg's items as
  they're numbered there, or to rename a slice. Its parent comes from its id, so `--parent` is only
  for asking for a new child. A `--parent` that doesn't match the id is refused.
- **Ids are `slice-` and three digits or more, then their levels.** The pattern is defined once,
  as `SLICE_ID` in `src/facts/coordSchema.ts`. Past `slice-999` comes
  `slice-1000`.

## Dependencies

A slice waits on another (`dalbo slice link slice-012 --waits-on slice-007`). Both must have been
added, and the wait must not close a loop.

```mermaid
flowchart LR
  s12["slice-012"] -->|"waits on"| s7["slice-007"]
  s7 -->|"waits on (implicitly)"| s7a["slice-007a"]
  s7 -->|"waits on (implicitly)"| s7b["slice-007b"]
  s7a -. "waits on slice-012?<br/>refused: a loop" .-> s12
```

- **A parent waits on its children**, implicitly: a split slice is done when its parts are. So a
  child can never wait on its own ancestor, and the loop check counts these edges. A refused wait
  names the loop (`slice-007a → slice-012 → slice-007 → slice-007a`).
- **Each slice shows** what it waits on (`waitsOn`), what waits on it (`blocks`), its children,
  and what it's blocked by now (`blockedBy`): its waits not yet completed, then its children not
  completed or dropped. **Ready** means open (not completed or dropped) and blocked by nothing.
- **A dropped dependency still blocks.** If what a slice waited on was dropped, that's for someone
  to decide: remove the wait (`--remove`), or drop the slice too. A dropped child doesn't block,
  because it was a part that turned out not to be needed.
- **`affects`** (a package or area) is unchanged: any text, since it names code, not a slice.

## Assignment and the roadmap

- **`dalbo slice assign <slice> <agent>`** says who builds it. The slice must have been added.
  It's the same `sliceUpdate` owner as `slice set --owner`, so the history of who had it stays.
- **`dalbo roadmap [--agent a]`** is what's still to do: open slices (an agent's own with
  `--agent`), in the roadmap's order, then by id, each "ready" or "blocked by …", with whose it is.
  An agent asking "what next?" takes its first ready one.

```text
$ dalbo roadmap
1.  slice-002  blocked by slice-001  clanker-c7  next
    slice-001  blocked by slice-001a  unassigned  base
      slice-001a  ready  unassigned  part
```

## Renamed: the roadmap (2026-12-03)

The reviewer: "we can call it the roadmap and it's just ordered slices", and "we need to be able to
report on it, we don't necessarily have to store it if it can be inferred". So `dalbo backlog` is
`dalbo roadmap`, the placement fact is `roadmapPlaced`, and:

- **Order is stored only where it was placed.** The rest is inferred: each slice after what it
  waits on, a parent after its children, then by number.
- **`dalbo next [--agent a]`** gives the first ready slice: an agent's own, else one nobody has.
- **`dalbo report roadmap`** reports it: what's next, how many are open, ready and blocked, and each
  slice with its position and whether that was placed or inferred.
- The slice *state* `backlog` (bfg's "not yet ordered or specified") is unchanged.

## No estimates

**Decided (2026-12-03): no slice has an estimate**, in points or in time. dalbo never asks for one
and has nowhere to keep one. What's next is decided by order and readiness. bfg's habit of
acknowledging an item "with a branch and an estimate" isn't carried over.

This is about slices only. 008's `dalbo estimate` (roadmap Phase 10) predicts how long a **check
run** will take, from the timing history of runs like it. That's a fact about the machine and the
code, not about a piece of work, and it stays proposed.

## What didn't change

- **No new facts, and no migration.** Ids, parents, waits and owners were already `slice`,
  `sliceLink` and `sliceUpdate` facts. The rules live in the commands, and a slice's view is folded
  from its facts on every read, as before (005).
- **States are as they were:** `planned backlog building handed-off in-review completed dropped`.

## Costs and limits

- **No unassigning.** An update's null owner means "leave it as it was", so there's no way to say
  "nobody" yet. Assign it to its next owner instead.
- **Rules apply to new writes.** A store written before this change could hold a wait that's now
  refused. The board still shows it, and `--remove` still works.
- **26 children a level.** That's bfg's limit too.

## Questions for the reviewer

1. **Should a sub-slice inherit its parent's owner** when it's added, as bfg's sub-branches run
   under their parent's clanker?
2. **Should `dalbo roadmap` show a parent at all** once it's split, or only its ready parts?
