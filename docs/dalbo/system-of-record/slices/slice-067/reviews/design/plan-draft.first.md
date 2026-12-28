# slice-067: one migration adds the rows for check runs, a slice's parents, paused slices, roles and queues

Branch `slice-067-grouped-rows`. Decided by devalbo.

Affects: `packages/facts`: twelve kinds of row; then `store-sqlite`, one migration, and `store-json`, `store-evolu` by the kinds alone; then `packages/dalbo`: what waits for its author's next write, the pages, `runs`

**State: drafted 2026-12-28 (UTC), by cl-albo1, for its readers,** read against `main` at `824fe408`, with its contract. Its rows were agreed by devalbo one group at a time the same day (asks 184, 187, 189 to 193). slice-067, `JuhINqJQ`. Built after slices 062 and 003a4.

## Why this slice

A migration asks everyone to move over at once, and each one is a day's care. Five things wanted soon each need rows of their own. devalbo, 2026-12-28: "anything that requires migrations, i'd rather hold those off and group them up".

## Interview

- devalbo, 2026-12-28, whether these are the right first group: "yes"; whether who does what on a slice goes in too: "yes"; each group's rows: "yes", five times.
- Of the roles: "i think so, but i'm wondering if it makes sense to make these transitions and roles configurable at the workspace level". So a role is a word of the workspace's own list.
- Of the log: "dalbo check could add its info to a log file and that could be salvaged/included in migration on a best effort basis".

## Goal

The store has a place for all five, moved to once, and the slices that use them need no migration.

## Done when

- [ ] **The store can keep each of the five:** a run of the checks as slice-003a4's log has it, with the load and the cores as it began; a parent given and one taken away; a slice paused, by whom and what for, and taken up again; who designs, builds, checks and reviews a slice; and a queue's order, as somebody put it.
- [ ] **Everybody moves over once,** by one `facts migrate`, tried first on a copy of the shared store.
- [ ] **No row there today is changed,** and each is there after, by count and by id.
- [ ] **The log of runs is read in, as well as it can be:** what couldn't be is counted and said, and the log is kept.
- [ ] **A store can be put back as it was** from the backup, and that's been tried.
- [ ] **The commands that use the rows need no migration:** each row is read by whoever designs its command, before this is approved.

**What isn't part of it:** the commands and views that use them, but for `dalbo runs`; slice-035's rows, which change thousands of old ones.

## Design and contracts

### The subslices

This is one. A builder, another for its checks, and a reviewer.

### The design

1. **Twelve new kinds, and no field added to one there is.** A row's id is made from all of it. The eight fields that slice-003a4's fourth version put on `runStarted` and `runEnded` would have given 64 rows new ids, and left the 448 stages and whatever else names a run naming nothing. So a run of the checks has rows of its own beside those two.

   | For                 | Kinds                                                  |
   | ------------------- | ------------------------------------------------------ |
   | a run of the checks | `checkRunStarted`, `checkInRun`, `checkRunEnded`       |
   | a slice's parents   | `sliceParentAdded`, `sliceParentRemoved`               |
   | a slice paused      | `slicePaused`, `sliceResumed`                          |
   | who does what       | `sliceRoleGiven`, `sliceRoleTaken`                     |
   | a queue's order     | `queuePlaceMoved`, `queuePieceAdded`, `queuePieceDone` |

2. **What a workspace may change is a word, and never a list the store knows:** a role, a queue, a check, a step. Such a list is in the table's own rules in SQLite, so a word more would be a migration. It's held to the workspace's list as it's written, and never as it's read. The roles' list is in the workspace's config; with none, it's `designs`, `builds`, `checks`, `reviews`.
3. **What holds now is worked out from the rows,** and nothing is changed or taken away: of two about the same thing the later wins. How each is worked out is in the contract, a line at each kind.
4. **The migration:** twelve tables made; and each table with a `RowKind` in it made again, since its list of kinds is in its rules, its rows copied as they are. The JSON store and Evolu take a new kind by its schema alone. **An older dalbo is refused,** `STORE_DIVERGED`, before it writes, by slice-062's look.
5. **`dalbo check` goes on writing its log, and opens no store** (slice-003a4, Design 4), so a locked store still costs a run nothing. **As a run ends, its rows are put with those that wait for their author's next write,** as a read's `commandRan` is today (slice-013a). So each is in the store under whoever ran it, which Evolu needs: it takes a row from nobody else.
6. **The log is read in by the same way.** `facts migrate`, its config written, puts each run in the log with what waits for its author.
   - A line that can't be read, or a run with no beginning, is passed over and counted, and that's said. The log stays where it is.
   - **A row's id is its content, so one put there twice is one row,** and a `facts migrate` run again adds nothing.
   - A run still going is left out, and goes in as it ends.
   - A clanker that never writes again never has its runs in the store. They're in the log.
7. **A run's rows, from its lines:** `runStarted`, kind `check`; `checkRunStarted`; a `runStageReached` for each stage; a `checkInRun` for each left out or failed; `runEnded`; `checkRunEnded`. **`runEnded` has no word for the two that disagree, or for one that failed with no stage:** it's `unable-to-run` there, and `checkRunEnded` says which.
8. **`dalbo runs` reads the store, what waits, and the log,** each run once, by who, when and which commit. So a run on another computer is there once its rows are in git.
9. **The contract:** [groupedRows.contract.ts](groupedRows.contract.ts).

### What it changes, and what that reaches

- **Adds:** the twelve kinds, the migration, a run's rows from its lines. **Reworks:** what waits for its author, which takes a run's rows as well as a command's; `dalbo runs`; the tests that count 36 kinds. **Takes out:** nothing.
- **Crosses:** slice-062, which has `facts migrate` and is before it; slice-059, whose parents are ids today, and which reads these once slice-058 is there.
- **The guide's pages, and their words:** `data/slices.md`, `data/runs.md` and a new `data/queues.md`, a table a kind from the contract; `data/README.md`, the kinds and the four words that are a workspace's own; `commands.md`, `dalbo runs`: "It reads the store, and the log on this computer for what isn't there yet." `stores.md`: "A run of the checks is in the store at its author's next write."

## Implementation steps

1. The kinds, the migration, and the move tried on a copy of the shared store.
2. A run's rows, what waits, the log read in; then `dalbo runs`.

## Validation

- **The migration on a copy of the shared store:** each row there before is there after, by id, in all three; the count of each kind the same; and the time it took, said.
- **Put back from its backup,** and the dalbo before this one reads it.
- **Each kind written and read in each store,** and each rule across fields refused by its words.
- **The log read in:** two clankers' runs, one cut short, a line that's half there, a stage with no beginning, and one still going; then `facts migrate` once more, which adds nothing. Each clanker's next write puts in its own runs and nobody else's.
- **A word that isn't in the workspace's list:** taken by the store, as it's the command's to refuse.
- **The store locked as a run ends:** the run ends as it did, and its rows wait.
- `pnpm check`.

## Timings

What `poll` and a write take with these kinds there, before and after, on the copy. Each kind is one more table to read.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo; what's in it and its rows agreed the same day; drafted. A run's fields became rows of their own, for the ids.
- **Next:** its readers; then devalbo's approval.
