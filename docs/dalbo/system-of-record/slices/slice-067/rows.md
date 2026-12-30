# slice-067's rows, a first draft

By cl-albo1, 2026-12-28 (UTC), read against `main` at `2d92c82a`. For devalbo, field by field, before a contract is made of it. Each row has its author, its time and its repo as every row does.

## 1. A run of the checks

On `runStarted`: slice-003a4's seven, approved 2026-12-28, `checkedBefore`, `leftOut`, `cache`, `filesUncommitted`, `runFor`, `startedCommand` and `typedInFolder`; and two more, from slice-034's list:

| Field         | What it says                                       | Null where      |
| ------------- | -------------------------------------------------- | --------------- |
| `loadAtStart` | the computer's load as it began                    | it can't be had |
| `coreCount`   | its cores, since a load means nothing without them | the same        |

On `runEnded`: `treeMoved`. A row that's there today has null in each.

**Agreed by devalbo, 2026-12-28,** "yes" (ask 189); the last two are on slice-003a4's log as well, so a run read in from it has them.

## 2. A slice's parents

**Agreed by devalbo, 2026-12-28,** "yes" (ask 190).

| Row                  | Fields                     |
| -------------------- | -------------------------- |
| `sliceParentAdded`   | the slice, the parent, why |
| `sliceParentRemoved` | the slice, the parent, why |

`sliceAdded` keeps the parent it was written with. A parent now is that one and those added, less those taken away, the latest of each winning. Which branch it starts from is on `sliceStartedOnBranch` already.

## 3. A slice paused

**Agreed by devalbo, 2026-12-28,** "yes" (ask 191).

| Row            | Fields                                                                         |
| -------------- | ------------------------------------------------------------------------------ |
| `slicePaused`  | the slice; why, in words; what it waits for, a row by its kind and id, or null |
| `sliceResumed` | the pause; why, or null                                                        |

- **A mark beside the state, and no state more** (item 353). Quiet is worked out, never kept.
- **It goes by itself** where what it waits for is a slice that has landed, by slice-059's answer, with no row written.
- **Not `rowBlocked`,** which is there: that says one slice needs another before it can start, slice-020's. A pause may wait for something that's no row, a decision or a quiet hour.

## 4. Who does what on a slice

**Its rows agreed by devalbo, 2026-12-28,** "yes" (ask 192).

In the group by devalbo, 2026-12-28: "yes" (ask 187).

A slice has one owner, and often none, so nothing can say whose turn it is or what a clanker is on.

| Row              | Fields                                                         |
| ---------------- | -------------------------------------------------------------- |
| `sliceRoleGiven` | the slice, the role, the agent, why, who asked                 |
| `sliceRoleTaken` | the slice, the role, the agent it's taken from, why, who asked |

- **The role is a word of the workspace's own list, and never a set the store knows** (devalbo, 2026-12-28: "i'm wondering if it makes sense to make these transitions and roles configurable at the workspace level"). So a role added or renamed needs no migration. The list is in the workspace's config, each with what it does; left out, it's the guide's four: `designs`, `builds`, `checks`, `reviews`. A command refuses a word that isn't in it; a row written under an older list is still read. A slice may have two of one, so taking one away names who.
- **The moves between states** need no row here: they're the workspace's `dalbo/workflows.json`, designed on 2026-12-23 (`slices/slice-002c/workflows.amendment.md`; item 356).
- **The owner stays** what it is, whoever sees the slice through.

## 5. A queue's order

What's in a queue is worked out: requests not answered, designs and heads handed over, slices one has a role on. Three things can't be, and are rows (item 354):

| Row               | Fields                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `queuePlaceMoved` | whose queue, an agent's or the build or the design queue; what's moved, by its kind and id; what it now comes after, or null for the top |
| `queuePieceAdded` | whose queue; the piece, in words; for work that's no slice and no message                                                                |
| `queuePieceDone`  | the piece                                                                                                                                |

**Blocked** in a queue is `rowBlocked` where it's by a row, and a pause for a whole slice, so it needs none of its own.

## 6. A theme, and a place taken away

By devalbo, 2026-12-30T13:51:53.837Z (ask 316).

| Row               | Fields                                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `queuePlaceTaken` | whose queue; what's taken from its place, by its kind and id; why, and who asked, or null: `queuePlaceMoved` has these two as well |
| `themeGiven`      | the theme, a slice; what's tied to it, by its kind and id; why                                                                     |
| `themeTaken`      | the same, untied; why                                                                                                              |

## To settle

Nothing: 5, the queues, was agreed by devalbo, 2026-12-28, "yes" (ask 193). **[The contract](groupedRows.contract.ts) is what's built to;** where this page differs, that one's right: a run's new fields are rows of their own there, so no run kept already has its id changed.
