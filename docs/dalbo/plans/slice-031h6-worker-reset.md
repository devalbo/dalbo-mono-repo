# slice-031h6: the shared worker record can be put right by a command

Branch `slice-031h6-worker-reset`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`, its README, `package.json`, AGENTS.md

**State: approved by devalbo, "i approve 31h6 plan/contract"; the fourth version, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `98f885d4`. slice-031h6, `xNoj2uTg`, a subslice of slice-031h, before slice-031h4 (devalbo, 2026-12-28: "yes"). Nobody owns it. What done means is agreed (devalbo, 2026-12-28: "yes"). Asked for by devalbo, from the notes of a session with no clanker name; backlog item 363.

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

- [x] **One command puts the record right when it's broken,** and says what it did. _Proof: `integration/reset/command.test.ts`, the real command on 14 broken records; `unit/reset/said.test.ts`._
- [x] **It works where the record can't be read at all,** and without dalbo's store. _Proof: the same, for a file that isn't SQLite's, one of no bytes and none at all, in homes with no store in them._
- [x] **While any suite is running it refuses,** and names each. _Proof: `integration/reset/command.test.ts`, beside a real suite; `unit/reset/stopped.test.ts`, for each broken record._
- [x] **The old record is kept, never deleted,** so the bug can be found. _Proof: `unit/reset/reset.test.ts`, to the byte; `integration/reset/killed.test.ts`, killed at 20 moments._ _Suggested to us as "moved aside"; it's copied, since moving it isn't safe: Design 1._
- [x] **A suite that fails because the record can't be read names this command.** _Proof: `unit/say/broken.test.ts`._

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

   **By `backup()` of a new record onto the old file, all of it is one way** (cl-rv1/943 and 945; tried again by cl-albo1, `rough/one-way.mjs.txt`): a row that can't be read, pages torn from the second or from the seventh on, and a list of free pages torn past its first link. Each time `integrity_check` said ok after, a process that had the file open took a worker in the new record, and a newcomer saw it. **And it can look before it's done:** between its pages, with SQLite's lock held, a start was refused, and a look that found somebody stopped it, the file as it was to the byte. So the change by `sqlite_schema`, and the tidying after that cl-vk7/765 found can't be left out, aren't needed.

   **What of that is promised, and by whom, is in "What it rests on" below.**

   **SQLite has a reset of its own, and Node can't reach it:** its `SQLITE_DBCONFIG_RESET_DATABASE`, then `VACUUM`, "works even for a badly corrupted database file" ([its page](https://www.sqlite.org/c3ref/c_dbconfig_defensive.html)). `node:sqlite` at 26.15.1 has no way to set it, and a library that has isn't worth adding for this. If Node gains it, it's the better way.

2. **In this order,** and stopped at any line it can be run again:
   - It takes a lock of its own: `~/.dalbo/machine/resetting`, beside the record and not in `running/`, where an older worktree's code would look at it. It stays there, empty, on purpose. A second one waits, and then says that the first has done it.
   - It looks for who's running (3). Any at all, and it refuses.
   - **It copies `shared.sqlite`, `-wal` and `-shm`, before SQLite has opened any of them:** opening one that isn't SQLite took its `-wal` away. `cp` copies them, since a file that's opened and closed by `node:fs` loses the locks this one has on it. **To `<time>-partial`, renamed once it's whole,** so one cut short is never taken for a copy (cl-rp1/855#5).
   - **A record that's closed to this dalbo is refused,** as every other opening does: where `oldestAllowed` can be read and is over what this one knows, it says to merge `main`. An older worktree would let in again what a newer one had shut out (cl-vk7/764#2, cl-rp1/855#3). Asked again under the lock.
   - **It makes a new record whole, under a name of its own,** with the usual times in it. Nobody else opens that one.
   - **It puts the new one over the old by SQLite's `backup()`, a page at a time. Once it has the lock it looks again for who's running, and one is enough to stop it,** which leaves the record as it was. So nobody starts between the look and the change. **That look is synchronous, all of it:** Node doesn't wait for what `progress` gives back, so an `async` one that found somebody was passed over, and the record emptied (cl-vk7/772#2).
   - **It never waits for ever:** `backup()` does, for a process in the middle of a change. After 30 seconds it says the record is busy, `record-busy`, and ends, having changed nothing. **They stop counting as `progress` is first called,** since it has the lock from there, and one left running could end the process as the last page goes in (cl-vk7/772#3).
   - **Where nothing was changed, the copy it had made is taken away again,** since the record it's of is still there.
   - **It's made at this dalbo's format, and says which.** Today's is at 2, by slice-031h1's folder, and `main` knows 1.
   - **It writes `shared.view.json` last, from the new record:** else it would name runs that the record hasn't, and, since changes count from 1 again, could be taken for the new one's.
   - **Where it's stopped before `progress` was called once,** the file can't be written over as it is: SQLite says "file is not a database", or "malformed", as of one that's been cut short; or its header has another page size than ours. Then it looks for who's running again, cuts the file to nothing, takes its `-wal` and `-shm` away, and puts the new one over that. By cl-vk7's trial all six such were put right so (772#1). **Any other error is said, and nothing is changed.**
   - **Nobody can start on such a file.** One that had it open since before may hold it still: then it's `record-busy` too, **and says that the file is empty now, where its copy is, and to run this again** once that has ended (cl-ops1/1222). The look after the cut says the same if it finds somebody, and never `refused`, which would leave out that the file is empty (cl-vk7/774).
3. **Who's running is told by the locked files in `running/`, and by nothing in the record.** A run and a suite each hold theirs from before their first change until their process ends, however it ends, and in every worktree since slice-031h2. So one that starts while this looks either is seen, or hasn't changed anything yet: it waits, and then starts in the new record.
   - **The look is this command's own, and one it can't look at is running** (cl-rp1/855#2): only a file that's gone, or that opens and isn't locked, is nobody's; **and one that can't be looked at counts only while there's a process of its number,** or it would refuse every reset for ever once that had ended (cl-rp1/858#8). The one there is, `isHeld`, says "nobody's" for any error, as too many files open. That's harmless as it tidies; here it would reset the record under a suite that's running.
   - **What each is comes from the record, or from `shared.view.json`,** or it's said by its process alone.
4. **There's no way past the refusal, and it never asks a clanker to end another's process** (cl-ops1/1208#2). Of each it says whose it is, and whether it's stuck by `workers:tidy`'s own measure: one that shows signs of life, "wait for it, or have <whose> end it"; one that doesn't, or whose file can't be looked at, "ask devalbo to end it", with the command. `tidy` itself reads the record, so it can't help when that's broken.
5. **It puts right one that reads well too,** and says that it found nothing wrong: a fault may be one that nobody looks for. **No history is lost:** it's in the copy, whole. The new record starts without it, and nothing puts the two together (devalbo, 2026-12-28: "won't the history stick around because of the copied old records?").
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

| At once                                    | What comes of it                                                                                                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| two resets                                 | the second waits, then says the first has done it, and does nothing                                                                                                                   |
| a suite that starts before the lock is had | seen by the look under it, and the reset refuses; the record is as it was                                                                                                             |
| a suite that starts once it's had          | waits for the change, then starts in the new record, however long it had the file open                                                                                                |
| a reset killed partway                     | before the change is kept, nothing has happened but a copy; of a file that isn't SQLite, between the cut and the new one, suites fail and name this command, and run again it ends it |

### What it rests on

SQLite is 3.54.1 and Node 26.15.1. The first four were looked up after the trial and not before it, which is why there's such a table now.

| It relies on                                                   | The source says                                                                                                                                                                                                    | Where                                                            | So                                                                                                                                       |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| nobody starts while we look                                    | "The first call to sqlite3_backup_step() obtains an exclusive lock on the destination file. The exclusive lock is not released until either sqlite3_backup_finish() is called or the backup operation is complete" | [SQLite](https://www.sqlite.org/c3ref/backup_finish.html)        | the look is in `progress`, after the first page                                                                                          |
| stopping leaves the record as it was                           | "If sqlite3_backup_step() has not yet returned SQLITE_DONE, then any active write-transaction on the destination database is rolled back."                                                                         | the same page                                                    | a throw, when somebody's running                                                                                                         |
| a throw in `progress` stops it                                 | Node's page is silent. Its own test: "backup fails when progress function throws"                                                                                                                                  | `test/parallel/test-sqlite-backup.mjs`                           | a test of ours too, since a page that's silent promises nothing                                                                          |
| `progress` is called before it's done                          | "if (remaining_pages != 0) {"                                                                                                                                                                                      | `src/node_sqlite.cc`, `AfterThreadPoolWork`                      | a new record of one page would never be looked at: it's refused before it starts, by a test                                              |
| the look isn't awaited                                         | "USE(fn->Call(env()->context(), Null(env()->isolate()), 1, argv));", its answer thrown away                                                                                                                        | the same function                                                | the look is synchronous, by a test where it finds somebody                                                                               |
| a busy record is tried for ever                                | "if (backup_status_ == SQLITE_BUSY \|\| backup_status_ == SQLITE_LOCKED) { this->ScheduleWork(); return; }"                                                                                                        | the same function                                                | a timer of 30 seconds, stopped at the first `progress`                                                                                   |
| both have one page size                                        | "the destination database is using write-ahead-log journaling and the destination and source page sizes differ", for `SQLITE_READONLY`                                                                             | SQLite's page, above                                             | another size in the header goes the way of the cut                                                                                       |
| a file cut short can't be written over                         | "if( nPage>nPageFile ){", then "rc = SQLITE_CORRUPT_BKPT;"                                                                                                                                                         | `src/btree.c`, line 3435                                         | the cut, first                                                                                                                           |
| a damaged file that isn't cut short may be written over        | only tried, by cl-rv1, cl-vk7 and cl-albo1                                                                                                                                                                         | `rough/one-way.mjs.txt`, `trial-by-cl-vk7/`, `trial-by-cl-rv1/`  | each way of damage is a test; any error is said; the copy is made first                                                                  |
| not used: SQLite's own reset, `SQLITE_DBCONFIG_RESET_DATABASE` | "works even for a badly corrupted database file"                                                                                                                                                                   | [SQLite](https://www.sqlite.org/c3ref/c_dbconfig_defensive.html) | tried 2026-12-29 by cl-albo1, on Node 26.15.1: `node:sqlite` has nothing that sets it, neither a method of `DatabaseSync` nor a constant |

### What it changes, and what that reaches

- **Adds:** a command, its folder `src/reset/`, a line in a message. **Reworks:** a comment. **Takes out:** nothing. No dependency, and no new format: a worktree's older code reads the new record as it reads any.
- **It's built on slice-057d,** which moves this package's files and takes away dead suites' journals. **Its place: before slice-031h4,** the next to change how workers are given out (devalbo, 2026-12-28: "yes"). slice-031h5 changes nothing in the record, so either may go first.
- **The pages, and their words.** This package's README, by cl-rp1: "**When every suite fails, saying the record can't be read:** `pnpm workers:reset`, from the main checkout. It makes the record again. While any suite runs it refuses, and names each: wait for it, or have whoever started it end it. The new record starts empty: which suites ran before, and how long each kind usually takes, are in the old one, and the times are learnt again. The old record is kept in `~/.dalbo/machine/put-aside/`, to find what went wrong. Nothing deletes it: do that by hand once you have." AGENTS.md's commands, by cl-ops1 at the landing: "`pnpm workers:reset` # the shared worker record made new when it's broken; refuses while any suite runs, and keeps the old one". No page of the guide.

## Implementation steps

1. Who's running, by the files alone, and one it can't look at.
2. The copy, the new record put over the old, the view, and the file that isn't SQLite.
3. The command, its words, and the suites' message.
4. The README and the comment.

## Validation

All on a home of the test's own, and never `~/.dalbo`.

- **A row that can't be read; a table that's gone; a file that isn't SQLite; one with torn pages; one of no bytes; none at all:** put right each time, the old one kept to the byte, and a suite then starts.
- **A real suite running, for each of those:** refused, named, and the record as it was to the byte. A run with no suite yet, too.
- **Each row of "Two at once",** with real processes, each stopped at each step. **One that has the record open and holds no file yet,** with the record torn in each way: it starts in the new one.
- **`integrity_check` is ok after each,** a free list torn past its first link among them, and it goes on being so over a thousand starts.
- **A file cut short,** at half its pages, to its first, and in the middle of one; **and its page size, or its format's number, changed in the header:** put right each time.
- **The look finds somebody at the first page:** it stops there, and the record is as it was. The look written as `async` fails this.
- **A backup slower than 30 seconds, once it has the lock,** isn't ended by the timer.
- **A cut file that one who had it open still holds:** `record-busy`, with its copy named, and put right when it's run again. **Meanwhile neither the holder nor a newcomer is given a worker** (cl-rv1/947, `trial-by-cl-rv1/while-busy.mjs.txt`).
- **Where nothing was changed,** no copy is left.
- **A new record of one page is refused before it starts;** and a throw in `progress` leaves the old as it was, on whichever Node we're on.
- **A process in the middle of a change:** `record-busy` within 30 seconds, and nothing changed.
- **A running suite's file that can't be looked at,** as with no leave to read it: refused, by its process; and once that process has ended, no longer.
- **A record that needs a newer dalbo:** refused, and as it was to the byte. One at a newer format that allows this one: made at this one's, said so, and the newer dalbo then starts a suite in it.
- **The view** shows the new record's change and no old run.
- **Killed as it copies:** only a `-partial` is there, and it's never named as the copy.
- **Pages torn in each of cl-vk7's and cl-rv1's places,** with a suite trying to start all the while: it never begins till the new record is there.
- **A process that has had the record open since before,** and starts its suite after: it's in the new record, and so is one that starts beside it.
- **No worker is ever given to two:** counted over many starts with resets among them, in the stress cases.
- **An older worktree's code** starts a suite in the new record.
- **The message:** in each of the three it names the command; for a full disk and a newer record, it doesn't.
- `pnpm check`.

## Timings

Under a second where nothing runs. The second look is while starts wait, so that part is under 100 ms.

## Verification record

By its builder, cl-rp1, 2026-12-29. Its reviewer is named by cl-ops1.

| Step    | Commit     | Verified by                                                                                                              | Came back                                                                                         |
| ------- | ---------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| 1 to 4  | `f3fc07be` | cl-rp1: the 47 static checks, `pnpm quick`, 404 unit tests with coverage at 100%, 78 integration tests, `pnpm dead-code` | all passed; dead code as the last daily's                                                         |
| 1 to 4  | `e7495306` | cl-rp1: 24 faults, one at a time in throwaway copies                                                                     | 20 failed a test, one of them by a slip in how it was planted                                     |
| 2 and 3 | `63537eef` | cl-rp1: that one, the four missed and one more, planted again                                                            | five of six fail a test. The sixth, the `-wal` left after the cut, changes nothing a test can see |
| mends   | `1c33de6e` | cl-rv1: cl-vk7/882's four; 410 unit tests with coverage at 100%, 79 integration tests; and each mend's fault planted     | all passed, and each fault fails a test                                                           |

## What went differently from the plan, and why

- **Copied by `node:fs`, not `cp`** (Design 2): a lint rule holds child processes to a list. `cp` was for the locks this process has, so nothing is copied while it has any: the look under the lock reads the record by SQLite, where it is.
- **What a person is told to run is `kill -9`,** not `kill`: a process that's been stopped takes no gentler signal.
- **"Stuck" goes by the time of the suite's own file,** two minutes or more, as there's one look here and not `workers:tidy`'s one a second.
- **A suite that's called stuck is said so with a doubt** (cl-vk7/882, #4): its file's time stands still while the computer sleeps, so just after, one that's well looks stuck. The line says to run it again in a minute if that may be why, and then to ask devalbo. A second look some seconds later would tell them apart, and every refusal would wait for it.
- **Whether another reset has just done it** is told by a copy that wasn't there and a record that reads well.
- **A free list torn past its first link** is `ok` by SQLite's own check, and fails once those pages are wanted (page 486, tried 2026-12-29). So the reset says nothing wrong was found, and puts it right.
- **Taking away the `-wal` after the cut** (Design 2) is in, and no test shows it's needed: with it left there, every test passes, since SQLite takes one away itself beside an empty file.
- **No worker given to two** is counted in this package's integration tests, 24 starts with 12 resets among them, and not in the stress cases, which are `packages/dalbo`'s. The use after a reset is 300 runs, not a thousand starts.
- **An older worktree's code** was tried by hand, `main`'s at `a3ebef87e`, in a home of its own: refused before the reset, 9 workers after. No test of it is kept, since a test has one worktree's code.

- **A record whose schema format SQLite hasn't** was put right by nothing at first, and no suite named the command (cl-vk7/882, #1): SQLite says number 1 of it, as it does of much else. It's known by its words now.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, and this version written. Moving the file aside was tried, and isn't safe.
- **2026-12-28:** added as slice-031h6.
- **2026-12-28:** what done means agreed by devalbo, "yes".
- **2026-12-28, the second version:** cl-ops1/1208, cl-vk7/764 and cl-rp1/855, all of them. The first is `reviews/design/plan-first.md`.
- **2026-12-28, the third version:** one way for every fault but a file that isn't SQLite, and the look under its lock; cl-rv1/943 and 945, cl-vk7/765, cl-rp1/858. The second is `reviews/design/plan-second.md`.
- **2026-12-28, the fourth version:** cl-vk7/772's three and cl-ops1/1222's one, and what it rests on, in the sources' words. The third is `reviews/design/plan-third.md`.
- **2026-12-28:** yes to the fourth from cl-rv1 (947) and cl-vk7 (774), whose one line is in; cl-ops1's yes was to the third, with one find, taken; cl-rp1's to the version their finds were of. Read against `main` at `98f885d4`.
- **2026-12-28:** approved by devalbo, with its contract. Before it, the words about history were put right: it's in the copy, and isn't lost.
- **2026-12-29:** built by cl-rp1, by devalbo's word, 2026-12-29T14:35:04.037Z: "yes, start 31h6 for rp1". It was read against `main` at `a3ebef87e`, and still fits.
- **Next:** planted faults, and its hand-off to cl-ops1, who names its reviewer.
