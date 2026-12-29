# slice-046f1: who has the workers now, and whether a check is still running: dalbo view checks, its first part

Branch `slice-046f1-checks-now`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder/src/`; `packages/dalbo/src/`: `catalog`, `adapters`, `pages/views`; `packages/limits/src/packageRules/rules.ts`; `docs/dalbo/features/view-checks.feature`

**State: approved by devalbo, "yes", 2026-12-28 (UTC), with its contract; the second draft, signed off by its builder, by cl-albo1,** read against `main` at `aad5fc58`. slice-046f1, `KMxAINnV`. What done means is agreed (ask 235). **Its builder and its reviewer are devalbo's choice,** 2026-12-28: "maybe rp1 can implement that checks query for workers", "instead of smell reduction", "you as albo1 can review/verify". It's never ahead of what slice-049 waits for. Its branch is cut from `main` when its build starts.

## Why this slice

No command says who has this computer's workers, so clankers ask by SQL: cl-rp1 some 80 times in three days. The package that keeps the record gives that query in its own README.

## Interview

- devalbo, 2026-12-28: "manual sql statements is a process/tool smell"; "if you are doing a query with sql frequently, that's a sign that a command should be implemented".
- devalbo, 2026-12-28, of this part and what done means: "yes, but don't prioritize it".

## Goal

Before a long run, whoever starts it knows in one command who has the workers, and a script can wait for a check to end.

## Done when

- [x] **One command says who has the workers now and who's waiting,** a line a check: whose, which slice, what for, how many. CHECKS-NOW-01, 02, 03, 07.
- [x] **A script can tell by it whether a slice's check is still there,** by its exit code. CHECKS-NOW-05, 08, 11.
- [x] **It never says that a check is running whose process has gone.** CHECKS-NOW-04; `checksNow.test.ts`; `lookAtOnce.test.ts`, whose process is killed.
- [x] **It changes nothing of the record, and no check waits for it.** CHECKS-NOW-06; `changesNothing.test.ts`; `lookAtOnce.test.ts`, where suites start as looks are made without a pause.
- [x] **What it can't see it says, by exit 2,** and never as "nothing is running". CHECKS-NOW-09, 10; `notSeen.test.ts`.
- [x] **`packages/shared-dalbo-folder/README.md` names it,** in place of its SQL.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder and verifies it.

### The design

Contract: [checksNow.contract.ts](checksNow.contract.ts). What's printed: [view-checks.feature](view-checks.feature), drafted; its words are settled by it.

1. **A look of its own, `lookAtChecks`,** beside `sharedDalboFolder()` and not through it. That one makes `~/.dalbo` and the record as it opens, and has a connection that writes. This opens the record to read alone, and where there's none it says so. It throws nothing: what it can't read is an answer too, as the contract has it.
2. **What's there is told by the locks, not by the record alone.** A killed check's rows stay open till somebody's next change, so by the record it'd be running for as long as nobody starts another. Each run and suite holds a lock on a file of its own while its process is there: one that isn't held is `gone`. **The record is read, then the locks, then the record again,** and `gone` is what's open both times: one that ended well in between isn't, and by the other order one that began would be (cl-rp1/892#2). Looking at a lock never keeps it from its holder: a look shares it for a moment, and a suite that's taking its own tries for 10 s. A suite started by itself has one file for it and its run.
3. **`dalbo view checks [--exit-code] [<slice or folder>...]`,** a view as the others are, from its catalog entry. It opens no store. In `dalbo` the package is imported in `adapters` alone, behind a port of the context, so a unit test gives it made-up checks.
4. **The slice is by the branch.** A run's row has it, but a suite started by itself asks git nothing, and its row has the folder alone: there the branch is what git has that folder on now. Where neither says a slice, as of a candidate or a reviewer's folder, the folder's name is shown. **What's typed is whatever that column shows,** so a candidate can be waited for (892#8).
5. **Waiting** is how many of the check's suites have no workers yet, and how long the first of them has waited. A check with no suite yet, at its static checks, runs with 0 workers and waits for none (892#4).
6. **`--exit-code` is as `poll`'s:** 0 for none there, 1 for one running or waiting, 2 for unable. A slice given narrows both the table and the code. **It can't tell a check that has ended from one that hasn't begun again,** and its help says so.
   - **A name the record has never had a check of is refused,** `CHECK_NOT_KNOWN`. The record keeps every run, so one typed wrong is told from one that has ended, and no store is opened for it (892#9). On a computer with no record at all, every name is one it has never had (cl-rp1/895).
   - **What it can't see is refused:** `CHECKS_NEED_NEWER` for a record a newer dalbo has closed to this one, and `CHECKS_UNREADABLE` for the record, a row or a lock that can't be read, naming the file and why. A lock's file that isn't there any more is nobody's. `isHeld` takes any error for "not held", which is right for tidying, where the process is looked at too; this look has its own rule (892#6, #7).
7. **Too slow** is over a second on a computer that isn't busy.
8. **Not here:** how far each check is, the computer's load, and a log of both, which stay slice-046f's; and any history, backlog item 377.

### What it rests on

SQLite is 3.54.1, in Node 26.15.1.

| It relies on                                              | The source says                                                                                                                | Where                                           | So                                                                                                                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a look makes no suite wait for the record                 | "writers do not block readers and readers do not block writers. This is mostly true"                                           | [SQLite](https://sqlite.org/wal.html), 9        | the record is in WAL mode, so a look can be made at any time. Where it isn't true it's the look that waits, up to 5 s, as this package's reads do today |
| a file's lock goes when its process does, however it ends | only tried, by slice-031h2, whose own tests kill a process and look                                                            | `packages/shared-dalbo-folder/src/node/life.ts` | one that isn't held is gone (2); CHECKS-NOW-04 is the test                                                                                              |
| a read leaves the record as it was                        | only tried, by cl-rp1 (892#3), Node 26.15.1: a read-only connection makes `-shm` and `-wal` beside a WAL file, and leaves them | `reviews/design/by-cl-rp1.md`, 3                | the rows and the last change are the same, and those two files may be there: a test of the rows                                                         |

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

- **Every scenario of `view-checks.feature`,** by the real program, `HOME` a new folder in each. No test looks at this computer's own record, and none asks git: a slice told by the folder's branch is a unit test's, on the context made up for it (892#5).
- **A run whose own process is gone and whose suite is there,** and the other way round: each in its list.
- **Two at once:** looks made without a pause while another process starts a suite and takes its workers: the suite starts, and no look fails. **And one that ends well between the record and its lock,** a unit test that ends it there: it's in neither list.
- **A lock's file that can't be opened, for its permissions:** exit 2. One taken away as it's looked at: nobody's.
- **A record that a newer dalbo closed to this one:** refused, naming the folder to update.
- **A row of another project's check:** shown with its folder's name.
- **Nothing written:** the record's rows and its last change are the same after a look as before it, and no file is new but SQLite's own `-shm` and `-wal`.
- It can't stop partway: it writes nothing.
- `pnpm check`.

## Timings

What the package adds to the start of a command that isn't this one: nothing, as it's loaded when the view asks. The look timed with 1, 5 and 20 suites open, and said at the hand-off.

Measured on 2026-12-29 (UTC), on a busy computer (load 34 of 14 cores), 50 looks each: 0.5 ms with 1 suite open, 0.8 ms with 5, 2.4 ms with 20, the longest 11 ms. The whole command, built, 0.7 s, nearly all of it dalbo's own start. In the built dalbo the package is a file of its own, loaded when the view asks.

## Verification record

| Step | Commit                                     | Verified by                                                                                                                                                      | Came back                                                           |
| ---- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1, 2 | `db604721f4d5750b58facd7499fb8b518d213ca7` | the builder: its 14 scenarios pass; in two copies made from it, 18 faults planted one at a time, 8 in the look and 10 in the command, each caught by a unit test |                                                                     |
| all  | `130f702cf64448b2cb9cad1fc4e0066d23867d05` | the builder: `pnpm check`, whole, passed, run `KT3kSVHdVf5irGOPv6SvVA`: 3,067 unit tests of `dalbo`, 317 and 47 of the package, 972 scenarios                    | three failures of the first run, and one of the second, each mended |

## What went differently from the plan, and why

- **`packages/shared-dalbo-folder` is one of dalbo's own folders now** (`OWN_FOLDERS`), as each package it depends on is: a change there that isn't committed makes a dalbo one that isn't released. The plan hadn't said so.
- **A folder typed finds its checks though the SLICE column has their slice** (Design 4 has only what the column shows). Tried on this computer: `dalbo-mono-repo-049a --exit-code` gave 0 while that folder's check was running, listed as `slice-049a`. The name wasn't refused, since a suite started there by itself says no branch, so a script would have gone ahead. CHECKS-NOW-11.
- **The workers in use are the computer's, whatever is typed:** "0 of 13 workers in use" under one check, with all 13 taken by others, reads as if they were free.
- **A suite started by itself whose own process is there isn't in `gone` for its run's lock:** it has one lock for both, the suite's (Design 2), so a run is there while its command or any of its suites is.
- **A suite gone of a check that's there has a line of its own,** "1 suite has gone without a word", which the scenarios don't have.
- **CHECKS-NOW-09 and 10 write the record's path with `…`,** the form these files have for a path that differs each time; 10 has all of what's printed.
- **"This computer lets 13 workers run" is by the settings' own limit,** so on a computer with fewer than 13 cores those scenarios would say fewer.
- **`recording/reader.ts` has no plain type now, and its row is off the list:** one of its lines was edited to bring a count down, and an edited file comes down to none.
- **`rows.ts` of the package's test helpers is in its new `shared-test/`,** with `checksOnDisk`, for dalbo's tests to make a record by.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, by cl-rp1/889; added; drafted, with its builder and reviewer named by devalbo.
- **2026-12-28, the second draft:** cl-rp1/892's seven and two questions. The first is in `reviews/design/`.
- **2026-12-28:** signed off by its builder, the contract and the scenarios with it (cl-rp1/895).
- **2026-12-28:** approved by devalbo, and handed to cl-ops1's build queue. Its dependency is approved by its reviewer.
- **2026-12-29:** built, its first use the same evening: who has the workers, asked by its builder with no SQL.
- **Next:** its review, by cl-albo1.
