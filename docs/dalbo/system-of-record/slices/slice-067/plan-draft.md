# slice-067: one migration adds the rows for check runs, a slice's parents, paused slices, roles, queues and themes

Branch `slice-067-grouped-rows`. Decided by devalbo.

Affects: `packages/facts`: fifteen kinds of row; then `store-sqlite`, one migration, and `store-json`, `store-evolu` by the kinds alone; then `packages/dalbo`: what waits for its author's next write, the pages, `runs`

**State: approved by devalbo with its contract, 2026-12-30T14:32:36.022Z: "yes" (ask 320). The seventh version, 2026-12-30 (UTC), signed off by cl-rp1 (1048), with cl-rp1's question (1045) answered in it: a role given or taken has why and who asked, and a theme who asked, in the row. And with what cl-vk7 (990) and cl-rv1 (1140, 1142) found in the fifth, and cl-ops1 (1559) and cl-rp1 (1041) in the fourth. cl-vk7 and cl-rv1, who found those, have yet to look at the two sentences that answer them: three kinds added, for a place in a queue taken away and for themes** (devalbo, 2026-12-30T13:51:53.837Z: "a theme can have a definition of done as well; add stuff to 67's migration; i am good with these definitions for roadmap, backlog, themes"). The third was approved by devalbo, 2026-12-28 (UTC), the plan and its contract (ask 199), by cl-albo1, agreed by its four readers at the second, with the three things of theirs that rode, words alone; read against `main` at `cf563f06`. Its rows were agreed by devalbo one group at a time the same day (asks 184, 187, 189 to 193). slice-067, `JuhINqJQ`. Built after slices 062 and 003a4.

**Waits on:** slice-071b's day tried by both rules, seen by devalbo, before these rows are built: that's its Done when, agreed 2026-12-30T16:53:58.934Z, and it's in the backlog since 2026-12-31T15:04:30.611Z. **Known cleared** when devalbo has seen it, or says that this goes on without it. (Added 2026-12-31 by cl-albo1, a note and no change of design: until then only slice-071b's plan said so.)

## Why this slice

A migration asks everyone to move over at once, and each one is a day's care. Six things wanted soon each need rows of their own. devalbo, 2026-12-28: "anything that requires migrations, i'd rather hold those off and group them up".

## Interview

- devalbo, 2026-12-28, whether these are the right first group: "yes"; whether who does what on a slice goes in too: "yes"; each group's rows: "yes", five times.
- Of the roles: "i think so, but i'm wondering if it makes sense to make these transitions and roles configurable at the workspace level". So a role is a word of the workspace's own list.
- Of the log: "dalbo check could add its info to a log file and that could be salvaged/included in migration on a best effort basis".

## Goal

The store has a place for all six, moved to once, and the slices that use them need no migration.

## Done when

- [ ] **The store can keep each of the six:** a run of the checks as slice-003a4's log has it, with the load and the cores as it began; a parent given and one taken away; a slice paused, by whom and what for, and taken up again; who designs, builds, checks and reviews a slice; a queue's order, as somebody put it, with a place taken away; and what a slice or an idea is for, a theme, given and taken away.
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

1. **Fifteen new kinds, and no field added to one that has a row.** A row's id is made from all of it. The eight fields that slice-003a4's fourth version put on `runStarted` and `runEnded` would have given 64 rows new ids, and left the 448 stages and whatever else names a run naming nothing. So a run of the checks has rows of its own beside those two. **`rowBlocked` alone gains a field, `blockedTill`:** none has ever been written.

   | For                 | Kinds                                                                      |
   | ------------------- | -------------------------------------------------------------------------- |
   | a run of the checks | `checkRunStarted`, `checkInRun`, `checkRunEnded`                           |
   | a slice's parents   | `sliceParentAdded`, `sliceParentRemoved`                                   |
   | a slice paused      | `slicePaused`, `sliceResumed`                                              |
   | who does what       | `sliceRoleGiven`, `sliceRoleTaken`                                         |
   | a queue's order     | `queuePlaceMoved`, `queuePlaceTaken`, `queuePieceAdded`, `queuePieceEnded` |
   | a theme             | `themeGiven`, `themeTaken`                                                 |

2. **What a workspace may change is a word, and never a list the store knows:** a role, a queue, a check, a step, how far a slice that's waited for has to have come. Such a list is in the table's own rules in SQLite, so a word more would be a migration. It's held to the workspace's list as it's written, and never as it's read. The roles' list is in the workspace's config; with none, it's `designs`, `builds`, `checks`, `reviews`.
3. **What holds now is worked out from the rows,** and nothing is changed or taken away: of two about the same thing the later wins, and of two at the same time the one with the greater id. How each is worked out is in the contract, a line at each kind.
4. **The migration:** fifteen tables made; and each table with a `RowKind` in it made again, since its list of kinds is in its rules, its rows copied as they are: seven tables, 261 ms for the 80,341 rows there are, by cl-rv1's trial on a scratch store. The JSON store and Evolu take a new kind by its schema alone, and `RUN_KINDS` takes the run's three, or the JSON store would keep them away from their run. **An older dalbo is refused,** `STORE_DIVERGED`, before it writes, by slice-062's look.
5. **`dalbo check` goes on writing its log, and opens no store** (slice-003a4, Design 4), so a locked store still costs a run nothing. **As a run ends, its rows are put with those that wait for their author's next write,** as a read's `commandRan` is today (slice-013a). **They're in files of their own name beside those:** a dalbo from before this drops for good, and for everybody, a line it can't read there; one of another name it never touches (cl-vk7/726#1). So each is in the store under whoever ran it, which Evolu needs: it takes a row from nobody else.
6. **The log is read in by the same way.** `facts migrate`, its config written, puts each run in the log with what waits for its author.
   - A line that can't be read, or a run with no beginning, is passed over and counted, and that's said. The log stays where it is.
   - **A row's id is its content, so one put there twice is one row,** and a `facts migrate` run again adds nothing.
   - **Every field is from the log's lines,** the times above all, by one function that `dalbo check` uses too. And a run whose `loggedAs` is in the store, or among those just taken from what waits, is passed over, since a scrub changed later would make another row of it.
   - A run still going is left out, and goes in as it ends. **One that never ended** goes in as `stopped`, at the time of its last line, as its author's next `dalbo check` begins or here. **It's told from one still going by whether its process is there,** as slice-003a4's Design 5 has it, by the shared record of this computer: one author often has two going at once, in two folders. One begun on another computer is left alone.
   - **A write takes 20 runs at most,** and leaves the rest for the next, so that a long log holds nobody up.
   - A clanker that never writes again never has its runs in the store. They're in the log.
7. **A run's rows, from its lines:** `runStarted`, kind `check`; `checkRunStarted`; a `runStageReached` for each stage; a `checkInRun` for each left out or failed; `runEnded`; `checkRunEnded`. **`runEnded` has no word for the two that disagree, or for one that failed with no stage:** it's `unable-to-run` there, and `checkRunEnded` says which. **Its free text is scrubbed** as it's put with what waits and as it's taken, `startedWords` a word at a time, since these rows go into git.
8. **`dalbo runs` reads the store, what waits, and the log,** each run once, by `loggedAs`: the id on the screen, in a hand-off, and on its report's folder. So a run on another computer is there once its rows are in git.
9. **A pause is for what was under way and stopped.** A slice that can't start before another is slice-020's `rowBlocked`; both say how far that other has to have come, `landed` or `handed-off`. A pause may say whom it waits for as well, so that a view can say whose move it is.
10. **A theme is a slice labelled `theme`,** by the label row there is, so tagging one needs nothing here. What it's for, and what's in the backlog and on the roadmap, is [the idea](../slice-046/roadmap.idea.md) agreed by devalbo; the commands are its own slice's.
11. **The contract:** [groupedRows.contract.ts](groupedRows.contract.ts).

### What it rests on

| It relies on                                                       | The source says                                                                                                                                                                                                                                                                    | Where                                                            | So                                                                                                                     |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| a table's list of kinds, a rule of its own, isn't changed in place | "The only schema altering commands directly supported by SQLite are the "rename table", "rename column", "add column", "drop column" commands shown above. However, applications can make other arbitrary changes to the format of a table using a simple sequence of operations." | sqlite.org/lang_altertable.html, read 2026-12-30; ours is 3.54.1 | each table with a `RowKind` is made again and its rows copied, as in 4, and that's tried on a copy of the shared store |
| that copy leaves every row as it was                               | only tried, by cl-rv1: seven tables, 80,341 rows, on a scratch store                                                                                                                                                                                                               | `rows.md`, and 4 above                                           | a test has it: the first in Validation, which compares every row by its id, in all three stores                        |

Nothing more is offered for this job, by that page.

### What it changes, and what that reaches

- **Adds:** the fifteen kinds, the migration, a run's rows from its lines. **Reworks:** what waits for its author, which takes a run's rows as well as a command's; `scrubCheck --pending` and the views that read what waits; `dalbo runs`; the tests that count 36 kinds. **Takes out:** nothing.
- **Crosses:** slice-020, whose `rowBlocked` gains a field: **it's built after this one,** since a row of it written before would have another id after; its contract is put right with this; slice-062, which has `facts migrate` and is before it; slice-059, whose parents are ids today, and which reads these once slice-058 is there.
- **No page is rendered of the three new kinds,** till the commands that show them are designed. In the JSON store they're in `days/`, a kind in one folder whole, as `queuePlaceMoved` is: `themeSliceId` isn't a `sliceId`, so a theme's rows aren't beside its slice's.
- **The guide's pages, and their words:** `data/slices.md`, `data/runs.md` and a new `data/queues.md`, a table a kind from the contract; `data/README.md`, the kinds and the four words that are a workspace's own; `commands.md`, `dalbo runs`: "It reads the store, and the log on this computer for what isn't there yet." `stores.md`: "A run of the checks is in the store at its author's next write."

## Implementation steps

1. The kinds, the migration, and the move tried on a copy of the shared store.
2. A run's rows, what waits, the log read in; then `dalbo runs`.

## Validation

- **The migration on a copy of the shared store:** each row there before is there after, by id, in all three; the count of each kind the same; and the time it took, said.
- **Put back from its backup,** and the dalbo before this one reads it.
- **Each kind written and read in each store,** and each rule across fields refused by its words.
- **The log read in:** two clankers' runs, one cut short, a line that's half there, a stage with no beginning, and one still going; then `facts migrate` once more, which adds nothing. Each clanker's next write puts in its own runs and nobody else's.
- **A dalbo from before this, run where a run's rows wait:** it writes its author's own, and every one of those is there after.
- **The same run put in by `dalbo check` and by `facts migrate`:** one row each. A scrub changed between the two, both waiting before the first write: still one.
- **A second run begun while the first goes, by one author in two folders:** the first is in the store once, as it ended.
- **A secret in what a run was for, and in a word it was started with:** in no store and no file of git's.
- **A pause and its end:** in one log of the JSON store. A run's rows: all in `runs/`.
- **The largest backlog the log has, by one author:** each write's hold, timed, with 20 runs in it.
- **A queue's order, by the contract's words, in every store:** two agents at once, one putting A after B and the other B after A, at the same time and in both orders of their ids: an order, and the same one. And A, then B after A, then C after B; A finishes and B is taken away: C is the top.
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
- **2026-12-28 (UTC):** read by all four. The second version: files of their own for what waits; `loggedAs`; the scrub; `waitsTill`, `blockedTill` and `waitsForAgent`; a piece of work dropped; `sliceResumed` with its slice; every field from the log.
- **2026-12-28 (UTC):** agreed by all four (cl-rv1/892, cl-rp1/811, cl-ops1/1103, cl-vk7/734). The third version has what rode: a run waiting twice, one still going told from one that never ended, and a pause that waits for a slice and an agent both.
- **2026-12-28 (UTC):** approved by devalbo: "yes".
- **2026-12-30 (UTC), the fourth version:** a place in a queue could be moved and never taken away, found by cl-albo1 from devalbo's words on the roadmap; and themes. The third is `reviews/design/`'s, `*.third.approved.*`.
- **2026-12-30 (UTC), the fifth version:** a place moved or taken says why and who asked, in its own row; how what's said by mistake is undone; which page is a theme's done, and what alone ends one.
- **2026-12-30 (UTC), the sixth version:** how a queue's order is worked out from its moves is said, since two at once could have made a ring, and the ordinary case, the top finishing, had no answer; and any queue may name an agent, so that two more of slice-071's four shapes need no migration (cl-vk7/990, cl-rv1/1140). No field is changed.
- **2026-12-30 (UTC), the seventh version:** `roleBecause` and `askedByAgent` on both role rows, for the reason a queue's place has its two (cl-rp1/1045), and `askedByAgent` on both of a theme's.
- **2026-12-30T14:32:36.022Z:** approved by devalbo, the plan and its contract.
- **Next:** then its build, once slice-049 is going.
