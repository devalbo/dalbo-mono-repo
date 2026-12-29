# slice-046f1: who has the workers now, and whether a check is still running: dalbo view checks, its first part

Branch `slice-046f1-checks-now`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder/src/`; `packages/dalbo/src/`: `catalog`, `adapters`, `pages/views`; `packages/limits/src/packageRules/rules.ts`; `docs/dalbo/features/view-checks.feature`

**State: the first draft, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `aad5fc58`. slice-046f1, `KMxAINnV`. What done means is agreed (ask 235). **Its builder and its reviewer are devalbo's choice,** 2026-12-28: "maybe rp1 can implement that checks query for workers", "instead of smell reduction", "you as albo1 can review/verify". It's never ahead of what slice-049 waits for. Its branch is cut from `main` when its build starts.

## Why this slice

No command says who has this computer's workers, so clankers ask by SQL: cl-rp1 some 80 times in three days. The package that keeps the record gives that query in its own README.

## Interview

- devalbo, 2026-12-28: "manual sql statements is a process/tool smell"; "if you are doing a query with sql frequently, that's a sign that a command should be implemented".
- devalbo, 2026-12-28, of this part and what done means: "yes, but don't prioritize it".

## Goal

Before a long run, whoever starts it knows in one command who has the workers, and a script can wait for a check to end.

## Done when

- [ ] **One command says who has the workers now and who's waiting,** a line a check: whose, which slice, what for, how many.
- [ ] **A script can tell by it whether a slice's check is still there,** by its exit code.
- [ ] **It never says that a check is running whose process has gone.**
- [ ] **It changes nothing, and no check waits for it.**
- [ ] **`packages/shared-dalbo-folder/README.md` names it,** in place of its SQL.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder and verifies it.

### The design

Contract: [checksNow.contract.ts](checksNow.contract.ts). What's printed: [view-checks.feature](view-checks.feature), drafted; its words are settled by it.

1. **A look of its own, `lookAtChecks`,** beside `sharedDalboFolder()` and not through it. That one makes `~/.dalbo` and the record as it opens, and has a connection that writes. This opens the record to read alone, and where there's none it says null.
2. **What's there is told by the locks, not by the record alone.** A killed check's rows stay open till somebody's next change, so by the record it'd be running for as long as nobody starts another. Each run and suite holds a lock on a file of its own while its process is there: one that isn't held is `gone`. Looking at a lock never keeps it from its holder: a look shares it for a moment, and a suite that's taking its own tries for 10 s. A suite started by itself has one file for it and its run.
3. **`dalbo view checks [--exit-code] [<slice>...]`,** a view as the others are, from its catalog entry. It opens no store. In `dalbo` the package is imported in `adapters` alone, behind a port of the context, so a unit test gives it made-up checks.
4. **The slice is by the branch.** A run's row has it, but a suite started by itself asks git nothing, and its row has the folder alone: there the branch is what git has that folder on now. Where neither says a slice, the folder's name is shown.
5. **Waiting** is how many of the check's suites have no workers yet, and how long the first of them has waited.
6. **`--exit-code` is as `poll`'s:** 0 for none there, 1 for one running or waiting, 2 for unable. A slice given narrows both the table and the code. **It can't tell a check that has ended from one that hasn't begun,** and its help says so.
7. **Too slow** is over a second on a computer that isn't busy.
8. **Not here:** how far each check is, the computer's load, and a log of both, which stay slice-046f's; and any history, backlog item 377.

### What it rests on

SQLite is 3.54.1, in Node 26.15.1.

| It relies on                                              | The source says                                                                      | Where                                           | So                                                                                                                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a look makes no suite wait for the record                 | "writers do not block readers and readers do not block writers. This is mostly true" | [SQLite](https://sqlite.org/wal.html), 9        | the record is in WAL mode, so a look can be made at any time. Where it isn't true it's the look that waits, up to 5 s, as this package's reads do today |
| a file's lock goes when its process does, however it ends | only tried, by slice-031h2, whose own tests kill a process and look                  | `packages/shared-dalbo-folder/src/node/life.ts` | one that isn't held is gone (2); CHECKS-04 is the test                                                                                                  |

### What it changes, and what that reaches

- **Adds:** the look, the command, its feature file. **Reworks:** `life.ts`, as far as its look is used by both. **Takes out:** the two lines of SQL in the README, but the view `who_has_what` stays: it's part of format 1, which is never edited.
- **A dependency between our own packages:** `dalbo` on `dalbo-shared-dalbo-folder`, in `PACKAGE_RULES` and `package.json`. Its reviewer approves it. The built dalbo has to carry it.
- **Crosses:** slice-031h4, which changes the same package, and neither waits for the other; slice-060, whose public reads this is one of, if it lands first: it needs no name; slice-063, which has nothing to add, the import being in `adapters`.
- **The guide's pages, and their words:** `commands.md`, `view checks`: "who has this computer's workers now, and who's waiting, a line a check; `--exit-code` for a script: 0 none there, 1 one there, 2 unable; opens no store". `recipes.md`: its row moves to "The work", with cl-rp1's question, whether a check has ended.

## Implementation steps

1. The look, with its tests.
2. The catalog's entry, the port, the view, and the scenarios.
3. The README and the guide.

## Validation

- **Every scenario of `view-checks.feature`,** by the real program, `HOME` a new folder in each. No test looks at this computer's own record.
- **A run whose own process is gone and whose suite is there,** and the other way round: each in its list.
- **Two at once:** looks made without a pause while another process starts a suite and takes its workers: the suite starts, and no look fails.
- **A record that a newer dalbo closed to this one:** refused, naming the folder to update.
- **A row of another project's check:** shown with its folder's name.
- **Nothing written:** the record's last change, and the files of `~/.dalbo`, are the same after a look as before it.
- It can't stop partway: it writes nothing.
- `pnpm check`.

## Timings

The look timed with 1, 5 and 20 suites open, and said at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, by cl-rp1/889; added; drafted, with its builder and reviewer named by devalbo.
- **Next:** its builder reads it, then devalbo approves it with its contract.
