# slice-031h6: the shared worker record can be put right by a command

Branch `slice-031h6-worker-reset`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`, its README, `package.json`, AGENTS.md

**State: the second version, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `fb92d93c`. slice-031h6, `xNoj2uTg`, a subslice of slice-031h, before slice-031h4 (devalbo, 2026-12-28: "yes"). Nobody owns it. What done means is agreed (devalbo, 2026-12-28: "yes"). Asked for by devalbo, from the notes of a session with no clanker name; backlog item 363.

## Why this slice

Every test run on this computer asks one record for its workers, whichever worktree's code it runs. A suite that died is tidied by the next one, and a stuck one is ended. But **one row that can't be read stops every suite, for everybody,** and nothing puts that right but somebody mending the file by hand.

**It's likelier than it looks.** Each worktree writes to that one record with its own copy of the code. Seen on 2026-12-28: the record is at format 2, which `main` doesn't know. slice-031h1's folder has made it so, and that slice is held.

## Interview

- devalbo, 2026-12-28: "do we need a way to "reset" the worker count in case bugs happen?"; "yes, write up the worker count reset for albo1".

## Goal

```text
$ pnpm workers:reset
workers:reset: shared.sqlite has a row in suites that can't be read: most: expected a number over 0
workers:reset: put right, at format 1. The old one is in ~/.dalbo/machine/put-aside/2026-12-28T17-40-12Z
workers:reset: how long suites usually take isn't known to this dalbo, so it's learnt again
```

```text
$ pnpm workers:reset
workers:reset: not while these are running
  process 85528  cl-ops1's check: dalbo, scenarios   last sign of life 4 seconds ago: wait for it, or have cl-ops1 end it
  process 85349  not known whose                     nothing for 6 minutes: ask devalbo to end it: kill 85349
```

## Done when

- [ ] **One command puts the record right when it's broken,** and says what it did.
- [ ] **It works where the record can't be read at all,** and without dalbo's store.
- [ ] **While any suite is running it refuses,** and names each.
- [ ] **The old record is kept, never deleted,** so the bug can be found. _Suggested to us as "moved aside"; it's copied, since moving it isn't safe: Design 1._
- [ ] **A suite that fails because the record can't be read names this command.**

## Design and contracts

Contract: [reset.contract.ts](reset.contract.ts). Whole, one slice, signed once.

1. **The old record is copied aside, and the same file is written again. It's never moved.** Both were tried on throwaway files, 2026-12-28 (`rough/`):

   | Tried                                                            | What came of it                                                                                                                                                          |
   | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
   | The file moved, and a new one put in its place                   | **a process that had the old one open took up the new one's `-wal`,** which SQLite finds by its name. It then read the new record's changes with the old file under them |
   | The same file, emptied and made again in one transaction         | two that had it open went on in the new record, each saw the other's rows, and `integrity_check` says ok                                                                 |
   | One that isn't SQLite: cut to nothing, then made again           | the same, with a process that had it open beside it                                                                                                                      |
   | One with torn pages, by `drop`                                   | SQLite stops, "disk image is malformed"                                                                                                                                  |
   | The same, by its list of tables (cl-vk7/764, `trial-by-cl-vk7/`) | made again with the lock held all through, for pages torn in three places; and two that had it open wrote in it after                                                    |

2. **In this order,** and stopped at any line it can be run again:
   - It takes a lock of its own: `~/.dalbo/machine/resetting`, beside the record and not in `running/`, where an older worktree's code would look at it. It stays there, empty, on purpose. A second one waits, and then says that the first has done it.
   - It looks for who's running (3). Any at all, and it refuses.
   - **It copies `shared.sqlite`, `-wal` and `-shm`, before SQLite has opened any of them:** opening one that isn't SQLite took its `-wal` away. `cp` copies them, since a file that's opened and closed by `node:fs` loses the locks this one has on it. **To `<time>-partial`, renamed once it's whole,** so one cut short is never taken for a copy (cl-rp1/855#5).
   - It opens the record and begins a change, so any start waits. **A record that's closed to this dalbo is refused here,** as every other opening does: where `oldestAllowed` can be read and is over what this one knows, it says to merge `main`. An older worktree would let in again what a newer one had shut out (cl-vk7/764#2, cl-rp1/855#3).
   - **It looks for who's running again; then it empties the record by its list of tables, `sqlite_schema`, and makes it,** all in that one transaction, and tidies the file after. That reads no table's pages, so a torn one doesn't stop it and the lock is never let go. One way, for a row that can't be read and for torn pages alike (cl-vk7/764#1).
   - **It's made at this dalbo's format, and says which.** Today's is at 2, by slice-031h1's folder, and `main` knows 1.
   - **It writes `shared.view.json` last, from the new record:** else it would name runs that the record hasn't, and, since changes count from 1 again, could be taken for the new one's.
   - **Where SQLite can't begin at all,** as with a file that isn't SQLite or one whose list of free pages is torn, it lets go, looks again, takes the `-wal` and `-shm` away, cuts the file to nothing, makes it, and looks once more.
3. **Who's running is told by the locked files in `running/`, and by nothing in the record.** A run and a suite each hold theirs from before their first change until their process ends, however it ends, and in every worktree since slice-031h2. So one that starts while this looks either is seen, or hasn't changed anything yet: it waits, and then starts in the new record.
   - **The look is this command's own, and one it can't look at is running** (cl-rp1/855#2): only a file that's gone, or that opens and isn't locked, is nobody's. The one there is, `isHeld`, says "nobody's" for any error, as too many files open. That's harmless as it tidies; here it would reset the record under a suite that's running.
   - **What each is comes from the record, or from `shared.view.json`,** or it's said by its process alone.
   - **One gap is left, and it's small:** the last line of 2, for a file whose list of free pages is torn and whose tables are whole. A suite that starts in just that moment is found by the last look, and named. It needs its own test. In a file that isn't SQLite, none can start.
4. **There's no way past the refusal, and it never asks a clanker to end another's process** (cl-ops1/1208#2). Of each it says whose it is, and whether it's stuck by `workers:tidy`'s own measure: one that shows signs of life, "wait for it, or have <whose> end it"; one that doesn't, "ask devalbo to end it", with the command. `tidy` itself reads the record, so it can't help when that's broken.
5. **It puts right one that reads well too,** and says that it found nothing wrong: a fault may be one that nobody looks for. All that's lost is history, which is in the copy.
6. **Wrong numbers for a suite that's still going aren't this command's.** They last till it ends, and are freed then. One worker given out twice can't be: its number is the table's key.
7. **Usual times are copied, a row at a time by their schema,** by a dalbo that knows them. `main`'s doesn't yet, so it says so; they're learnt again, and are in the copy.
8. **`pnpm workers:reset`, in this package's own `bin/`,** beside no dalbo command. It's run from the main checkout, as any that has it will do. **It exits 0 where it put it right or another did, and 1 where it refused** (cl-ops1/1208#3).
9. **A suite that can't read the record says:** what's wrong, as now, and "**this record is every project's on this computer, so no suite starts for anyone**: `pnpm workers:reset` puts it right, once nothing is running". Else a clanker looks for the fault in its own branch first (cl-ops1/1208#1). Said of a row, a table that isn't there and a file that isn't SQLite. **Not of a full disk, a folder that can't be written, or a newer dalbo's record,** where a reset would mend nothing.
10. **The copies are a person's to delete,** once the bug is found: 7 MB each today, and rare. The README says so.
11. **`MACHINE_FOLDER`'s comment is put right:** it says all in the folder "can be deleted at any time". It can't be while anything runs: it would give those workers out again.

**Left for devalbo:** `~/.dalbo/machine/workers-1/`, one file of 107 bytes from 24 December, which no code on `main` names (cl-rp1/855#6). Asked by itself, and not this slice's to delete.

### Who may run it

Any clanker, when a suite's message names it (cl-ops1/1208, asked as one who'd run it). They tell devalbo what it said, **with the kept folder's name,** since that's what the bug is found from. It refuses where it could hurt anybody, and keeps what was there.

### Two at once

| At once                                    | What comes of it                                                                                                                                    |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| two resets                                 | the second waits, then says the first has done it, and does nothing                                                                                 |
| a suite that starts before the second look | seen, and the reset refuses; the record is as it was                                                                                                |
| a suite that starts after it               | waits for the change, then starts in the new record, however long it had the file open                                                              |
| a reset killed partway                     | before the change is kept, nothing has happened but a copy; between a cut and a making, suites fail and name this command, and run again it ends it |

### What it changes, and what that reaches

- **Adds:** a command, its folder `src/reset/`, a line in a message. **Reworks:** a comment. **Takes out:** nothing. No dependency, and no new format: a worktree's older code reads the new record as it reads any.
- **It's built on slice-057d,** which moves this package's files and takes away dead suites' journals. **Its place: before slice-031h4,** the next to change how workers are given out (devalbo, 2026-12-28: "yes"). slice-031h5 changes nothing in the record, so either may go first.
- **The pages, and their words.** This package's README, by cl-rp1: "**When every suite fails, saying the record can't be read:** `pnpm workers:reset`, from the main checkout. It makes the record again. While any suite runs it refuses, and names each: wait for it, or have whoever started it end it. What's lost is history: which suites ran, and how long each kind usually takes, which is learnt again. The old record is kept in `~/.dalbo/machine/put-aside/`, to find what went wrong. Nothing deletes it: do that by hand once you have." AGENTS.md's commands, by cl-ops1 at the landing: "`pnpm workers:reset` # the shared worker record made new when it's broken; refuses while any suite runs, and keeps the old one". No page of the guide.

## Implementation steps

1. Who's running, by the files alone, and one it can't look at.
2. The copy, the rewriting, the view, and the cut.
3. The command, its words, and the suites' message.
4. The README and the comment.

## Validation

All on a home of the test's own, and never `~/.dalbo`.

- **A row that can't be read; a table that's gone; a file that isn't SQLite; one with torn pages; one of no bytes; none at all:** put right each time, the old one kept to the byte, and a suite then starts.
- **A real suite running, for each of those:** refused, named, and the record as it was to the byte. A run with no suite yet, too.
- **Each row of "Two at once",** with real processes, each stopped at each step; the torn file's gap among them.
- **A running suite's file that can't be looked at,** as with no leave to read it: refused, by its process.
- **A record that needs a newer dalbo:** refused, and as it was to the byte. One at a newer format that allows this one: made at this one's, said so, and the newer dalbo then starts a suite in it.
- **The view** shows the new record's change and no old run.
- **Killed as it copies:** only a `-partial` is there, and it's never named as the copy.
- **Pages torn in each of cl-vk7's places,** with a suite trying to start all the while: it never begins till the new record is there.
- **A process that has had the record open since before,** and starts its suite after: it's in the new record, and so is one that starts beside it.
- **No worker is ever given to two:** counted over many starts with resets among them, in the stress cases.
- **An older worktree's code** starts a suite in the new record.
- **The message:** in each of the three it names the command; for a full disk and a newer record, it doesn't.
- `pnpm check`.

## Timings

Under a second where nothing runs. The second look is while starts wait, so that part is under 100 ms.

## Verification record

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, and this version written. Moving the file aside was tried, and isn't safe.
- **2026-12-28:** added as slice-031h6.
- **2026-12-28:** what done means agreed by devalbo, "yes".
- **2026-12-28, the second version:** cl-ops1/1208, cl-vk7/764 and cl-rp1/855, all of them. The first is `reviews/design/plan-first.md`.
- **Next:** its readers; then devalbo's approval.
