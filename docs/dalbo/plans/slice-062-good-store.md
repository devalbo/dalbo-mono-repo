# slice-062: a good store is never called broken because it was being written

Branch `slice-062-good-store`. Decided by devalbo.

Affects: `packages/store-sqlite`: its open, its reads and its writes; `packages/store-interface`: a store's list held to; `packages/dalbo`: the look, the judging, the stores' opening order, `facts migrate`, `init`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the eighth version, agreed by all four readers, 2026-12-28 (UTC), by cl-albo1, read against `main` at `2b366c8a`. slice-062, `aPOVht5b`. **Its first step is slice-062a,** [its plan](../slice-062a/plan-draft.md), which lands first. Then slice-033d, which changes three files of `store-sqlite` that this does. slice-061 lands before it too (devalbo, 2026-12-28, to cl-ops1: "yes"). Its branch is cut when its build starts.

## Why this slice

A command that reads the store's version as another writes the file can be told `isn't a SQLite database`, and to `mv` the store aside (item 305), or be given a list that's short and believe it (cl-rv1/817#1; cl-vk7 has it on `main` 5 times of 5). It's been on `main` since 2026-12-22, and failed slice-055d's candidate.

## Interview

- devalbo, 2026-12-28: "do we know why it's possible for that error to occur?"; of the mend of it, "i guess i'm wondering why we need to be reading version at all"; and to this, "i think so".
- **Why it occurs.** The look at the version may change nothing in the folder, so it doesn't open the file as SQLite does by default. It promises SQLite that nobody will write it, and another dalbo does.
- **Why the version is wanted:** many dalbos, of many versions, share one store. One that doesn't know the store's version has to stop before it writes.
- **Why it was read from the file:** where SQLite's list and the config disagree, the list is right (slice-003a2c, Design 1). But the config has SQLite's version as well, written last and whole, and it's all that Evolu's and the JSON store's have.
- **Tried by cl-albo1,** 40 s on a throwaway file, one process writing, checkpointing, closing and opening without pause, 30,720 writes. `ordinary-read/`, beside this.

  | The list read           | Reads   | Right   | Short | Error 11 |
  | ----------------------- | ------- | ------- | ----- | -------- |
  | the ordinary way        | 219,043 | 219,043 | 0     | 0        |
  | `immutable=1`, no stamp | 289,377 | 287,503 | 348   | 1,526    |

- **2026-12-28, devalbo, of the fix:** "would all the fix stay in the sqlite store code or would it bleed out into other code areas?"; then "as part of slice 62, can we move all the code to go behind the interface so that the changes to separate contracts from implementation have a leg up?"; and, told that 6 of the 15 files could go now and 9 later, "hopefully none!!!", taken as: none is left outside. Of where the interface goes: "i think it'd be better to have a clear store-adapters type of package that holds the store interface"; before, the same day: "should we add a store contracts package so that business logic can't touch the stores directly?"

## Goal

dalbo says a store is broken only when it is, since it never reads one without SQLite's locks.

## Done when

- [x] **A good store is never called broken because it was being written,** and its list is never short.
- [x] **One that's really broken is told,** by the first command that opens it.
- [x] **A dalbo older or newer than the store is refused before it writes to any of its stores,** at the first write and at each one after.
- [x] **Nothing opens SQLite's file by `immutable=1`, `readonly_shm` or a copy to learn its version,** and the code that did is gone.

## Design and contracts

### The subslices

| Part                                      | What it is                                                        | State                                   |
| ----------------------------------------- | ----------------------------------------------------------------- | --------------------------------------- |
| [slice-062a](../slice-062a/plan-draft.md) | all of SQLite's code behind an interface, nothing it does changed | approved; first                         |
| slice-062 itself                          | the mend, and `facts migrate` finished from its backup            | after it, and after slices 033d and 061 |

A builder, another for its tests, and a reviewer.

### The design

1. **Before a store is opened, its version is the config's, for all three alike.** The look reads `dalbo-store.json` and whether each store's files are there. It opens no store, so a refusal leaves the folder as it was.
2. **SQLite's own list is held to this dalbo's wherever its file is used,** by the store's package itself, so no caller can forget. The same: on. Otherwise it's refused, nothing read or written, in the words of the table.
   - **As it's opened,** on the connection just opened, by a way that makes no file where there's none, and before any pragma that writes: `journal_mode = WAL` puts 4,096 bytes in an empty file, and changes somebody else's (cl-rp1/785#9).
   - **In each write, just after `BEGIN IMMEDIATE`,** and so under the lock that a migration needs. This mends a fault of today's: with `DALBO_STORE=sqlite` nothing looks again before a write (cl-rv1/826#1).
   - **In each read, in the read's own transaction,** so the list and the rows are of one moment (cl-ops1/1038).
3. **SQLite is opened before the other stores.** Opening the JSON store replays a stopped write's journal, and Evolu's first read brings its tables up, so a dalbo that's refused would have written already (cl-rp1/778#5).
4. **`stillCurrent`, asked under the folder's lock before a journal is replayed, asks the config and then the open connection's list** (cl-rv1/826#1, cl-rp1/778#6). `facts migrate` needs that lock too, so nothing moves on after.

   | The file's list           | How it comes about                         | Refused as                                                                                                                                                           |
   | ------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | shorter than this dalbo's | an old file put back, its config not       | `STORE_OLDER`: `facts migrate`, and then, over several stores, `STORE_PARITY` and `facts copy`                                                                       |
   | longer, or another's      | a newer dalbo brought it up since the look | `STORE_DIVERGED`, no longer saying to move the store aside                                                                                                           |
   | none of dalbo's at all    | an empty file, or somebody else's          | `STORE_MISSING`, by `facts migrate` too, or it'd make an empty store and hide that the facts are gone                                                                |
   | no file                   | taken away since the look                  | `STORE_MISSING`                                                                                                                                                      |
   | can't be read             | a broken file, or not SQLite's             | `STORE_UNREADABLE`: SQLite's words; move the file, its `-wal` and its `-shm` together; then fill it from the others, or, where it's the one store, the newest backup |

   A file that can't be opened or written for its permissions stays `STORE_WRITE_FAILED`.

5. **`facts migrate` and `init` ask the file, not the config,** by an ordinary connection. They're what puts the two right. `facts migrate` holds the folder's lock; `init`'s first look is before it has it, and its second under it.
   - **A config whose version this dalbo doesn't know is refused first,** `STORE_DIVERGED`, naming it, before the file is asked. Else an older dalbo, on an old file put back, would write a newer config down to its own (cl-ops1/1055#1).
   - **An old file put back, its config ahead of it:** `facts migrate` first writes the file's own version in the config, SQLite's entry alone, and then backs up and goes on. So a stop leaves what every stop leaves, and the next run finishes it; without that, file and config would both be current, and the old rows gone unsaid (cl-rp1/785#8, cl-rv1/848#1). Other dalbos are told `STORE_OLDER` meanwhile, which is so.
   - **No config, and a file:** `init` judges it, as now.
6. **A file that's past its config was left by a stopped `facts migrate`, and its old rows may be gone from it.** SQLite's migrations are kept before the old rows are written again, and one of them drops a table (cl-vk7/697#1). Today that's found current, and nobody's told. So the config isn't written till the rewrite is known to be done:
   - **The old rows are taken from the backup that run made,** rewritten, and what the file lacks is written. A rewritten row's id is its content, so where it was done already there's nothing to write. **Only a row the file hasn't got is written and labelled `migrated`:** a label's id has its author in it, so one finished by somebody else would label every row twice, in SQLite alone (cl-vk7/705#1). Then the config.
   - **Where the file is still behind this dalbo as well,** the migrations it lacks are added first, and the old rows are from that backup all the same.
   - **Which backup: the newest whole one whose own SQLite file has the config's version.** The config copied beside it can't say, since a second run's backup has the old config and the new file. **It says which it took, and its time.**
   - **An older run's backup isn't taken for this one's** (cl-rv1/848#2): each row the file has has to be in the backup too, but those the rewrite makes and **every `migrated` label of one, whoever signed it**: a label's id has its author in it, so one left by a run that somebody else finishes isn't among those this run would make (cl-rv1/853#1, cl-vk7/711#1). Nobody can have written since the stop, so one that isn't there means the wrong backup, and it's as with none.
   - **With no such backup it's refused,** `MIGRATE_FAILED`, no config written: over several stores, move the SQLite file aside, and `facts copy` fills it once the others are brought up; where it's the one store, it says that rows may be missing and which migrations were added.
   - **Not one transaction for the two,** which would leave no such moment: Drizzle's `migrate` begins its own. And not a copy put in the file's place: a dalbo that has the old file open would go on writing to it.
7. **`facts import` asks only whether anything's there.** So does the message boxes' read, which wants the config alone and takes `configOf`.
8. **Taken out:** `tryList`, `listOfCopy`, the stamps, the momentary errors' tries, and their tests. Waiting for SQLite's lock is as any open's.
9. **Left as it is, and said:** a file put in the place of one that's open, of the same version or another, isn't seen by the connection that has the old one. Moving a store's files while a dalbo runs isn't safe today either.
10. **The contracts:** [storeList.contract.ts](storeList.contract.ts), a store's list held to, in `store-interface`; [migrateTodo.contract.ts](migrateTodo.contract.ts), `dalbo`'s own; over the move's [storeKeeping.contract.ts](../slice-062a/storeKeeping.contract.ts), whose `opened` gives a `ListHeldStore` from here on.
11. **After the move the mend is in one place:** Design 2 is all in `store-sqlite`, and what's left of the look is the config and `isThere`.

### What it rests on

SQLite is 3.54.1, in Node 26.15.1; Drizzle is `drizzle-orm` 1.0.0-rc.6. Read 2026-12-28, after the approval: nothing here changes the design.

| It relies on                                                     | The source says                                                                                                                                                                                                                                                                         | Where                                                                                                             | So                                                                                                                                                    |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `immutable=1` is what breaks today's look                        | "SQLite always opens immutable database files read-only and it skips all file locking and change detection"; and if "that file changes anyhow, then SQLite might return incorrect query results and/or SQLITE_CORRUPT errors"                                                           | [SQLite](https://sqlite.org/uri.html), `immutable`                                                                | both faults are what it says: a short list, and error 11. Nothing opens it so any more                                                                |
| a list and the rows read in one transaction are of one moment    | "that reader continues to see an unchanging "snapshot" of the database file as it existed at the moment in time when the read transaction started"                                                                                                                                      | [SQLite](https://sqlite.org/isolation.html), WAL mode                                                             | each read asks the list in its own transaction (2)                                                                                                    |
| after `BEGIN IMMEDIATE` nobody else can migrate till it ends     | "IMMEDIATE causes the database connection to start a new write immediately, without waiting for a write statement"; and "only one simultaneous write transaction"                                                                                                                       | [SQLite](https://sqlite.org/lang_transaction.html), 2.1 and 2.2                                                   | each write asks the list just after it (2)                                                                                                            |
| an ordinary open beside others may find it busy, and has to wait | "When the last connection to a particular database is closing, that connection will acquire an exclusive lock for a short time"; "the second connection might get an SQLITE_BUSY error"; and the same as one that crashed is recovered                                                  | [SQLite](https://sqlite.org/wal.html), 9                                                                          | the list is asked with the open's own wait (8); a case for each of the two. In the trial, 219,043 reads beside one closing and opening, none refused  |
| an open can be told to make no file                              | "read-only, read-write, read-write and created if it does not exist": `mode=rw` is the second                                                                                                                                                                                           | [SQLite](https://sqlite.org/uri.html), `mode`                                                                     | the list is asked so, before any pragma (2)                                                                                                           |
| reading a WAL store writes beside it                             | "The opening process must have write privileges for "-shm" wal-index shared memory file associated with the database, if that file exists, or else write access on the directory"                                                                                                       | [SQLite](https://sqlite.org/wal.html), 1                                                                          | an ordinary read may make a `-shm` and a `-wal`: so the look, which may change nothing, opens no store (1); no permission is `STORE_WRITE_FAILED` (4) |
| two that write and checkpoint at once don't break the file       | "It is fixed in version 3.51.3 (2026-03-13) and later", of the WAL-reset bug, which could                                                                                                                                                                                               | [SQLite](https://sqlite.org/wal.html), 11                                                                         | ours is later. **A Node with an older SQLite would have it**                                                                                          |
| Drizzle's `migrate` is one transaction, of its own               | "Applies the migrations that the database doesn't have yet, all or none of them, in a transaction"                                                                                                                                                                                      | `drizzle-orm`, `sqlite-core/async/session.js`, above `migrateAsync`; `migrateSync`, ours, runs the same `migrate` | the rewrite can't be in it, so what's stopped between the two is finished from the backup (6)                                                         |
| a connection that can write changes the file as it closes        | "When the last connection to a database closes, that connection does one last checkpoint and then deletes the WAL and its associated shared-memory file"; and "a read-only WAL-mode database file can be opened if the -shm and -wal files already exist or those files can be created" | [SQLite](https://sqlite.org/wal.html), 6 and 2.2                                                                  | where there's a `-wal`, the list is asked first on one that only reads. **Come to in the build**                                                      |
| `journal_mode = WAL` writes to an empty file                     | only tried, by cl-rp1 (785#9): 4,096 bytes                                                                                                                                                                                                                                              | this plan, 2                                                                                                      | the list is asked first; a test on an empty file, whose bytes are the same after                                                                      |

### What it changes, and what that reaches

- **Adds:** a query of eight rows at each open, read and write of SQLite's store. **Reworks:** the look, `judge`, the open, `facts migrate`, `init`. **Takes out:** most of `migrations.ts`, and an open of the file before each command.
- **Crosses:** slice-033d1, whose holder is told for the look's wait, which goes. slice-060, whose reads for no one say what an open does: this one's query is in it. slice-033d, whose `sqliteFile.ts`, `sqliteWrites.ts` and `transactions.ts` this changes again: after it.
- **A case that changes:** a file past its config counts as current today, and is older till `facts migrate` is run. A scenario of slice-003a2c may hold it.
- **The guide's pages, and their words:** `commands.md`, "What every command that opens the stores may be refused": "A store's version is its config's before it's opened, and SQLite's own list is asked as it's opened, and at each read and write: a dalbo that doesn't know it is refused before it writes to any store." And `STORE_UNREADABLE`, `STORE_MISSING` and `STORE_OLDER`, as Design 4 has them. `stores.md`, the same sentence.

## Implementation steps

1. **The mend,** Designs 1 to 4, 7 and 8: its test first, failing.
2. **`facts migrate` finished from its backup,** Designs 5 and 6.

## Validation

- **Each row of the table,** by a real file, on SQLite alone, the pair and the trio: refused, and every store as it was, a journal left in the JSON store among them.
- **An older dalbo that has the store open,** a newer one's `facts migrate` stopped before the config, then the older one's read and its write: both refused, no store written.
- **A `facts migrate` stopped at each point,** then run again: after the backup; after the migrations, with an older dalbo's `slikAnswers` in the store, which is there afterwards as a `slikRelatesTo`; after the rewrite; twice over; by one dalbo, then finished by a newer one with a migration more; stopped after the rewrite and finished by another author, the right backup taken and each row labelled once; with the backup gone; and with an earlier run's of the same version in its place.
- **The same stops, begun from an old file put back** under a current config: the answer is there afterwards.
- **A config this dalbo doesn't know,** over a file it does: refused, and the config as it was.
- **An empty file, and somebody else's:** refused, and byte for byte as it was.
- **An open as the last connection closes, and one as a crashed one's file is recovered:** each waits, and is given the whole list; neither is told the store is broken.
- **An old file put back,** to the end: `facts migrate`, `STORE_PARITY`, `facts copy`, and every row there.
- **A write begins only on a list that's held:** the check taken out of `transacted`, and out of a read, each fails a test.
- **A process that writes, checkpoints, closes and opens without pause, and commands beside it:** none refused, for as many reads as gave one before (cl-ops1's trial).
- **cl-vk7's `mid-read-by-cl-vk7.ts`:** has nothing left to catch, and is run once to show it.
- **Refused by the config, the folder is byte for byte as it was.**
- `pnpm check`.

## Timings

One open of the file fewer a command, and a small query more at each read and write. Said at the hand-off, by `DALBO_TIMINGS`, before and after.

**Measured 2026-12-28,** fifteen of each by turns, on throwaway stores of SQLite alone, the load at 40, so a difference of some tens of ms is noise:

| Command     | `main`, median (least) | This slice, median (least) |
| ----------- | ---------------------- | -------------------------- |
| `slices`    | 549 ms (479)           | 525 ms (444)               |
| `slice add` | 550 ms (497)           | 578 ms (505)               |

## Verification record

| Step                        | Commit                    | Verified by                                                                                                                                                                                       | Came back                                              |
| --------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1. the mend                 | `81e0b960d`, and this one | cl-rv1, building: six faults; each row of Design 4's table by a real file on SQLite alone, the pair and the trio, a stopped write's journal in the JSON store; an older dalbo with the three open | one got past, and is held now                          |
| 2. `facts migrate` finished | `8c777f5d2`               | cl-rv1: ten faults; MIGRATE-15 to 19                                                                                                                                                              | four got past, and are held now                        |
| the whole                   | this commit               | cl-rv1: all sixteen faults caught; units of `dalbo`, `store-sqlite`, `store-interface` and `store-evolu`, coverage at 100%                                                                        | passed; the whole `pnpm check` is said at the hand-off |
| cl-vk7/835's two            | this commit               | cl-rv1: MIGRATE-20 and 21, three `facts migrate`s at once by three authors, from a stopped run and from an old file put back; the folder's lock taken out of `facts migrate`                      | MIGRATE-20 fails then, with 13 labels in place of 7    |

## What went differently from the plan, and why

- **`ListDiffers` carries what was wrong with a file that can't be read** (`problem`), as slice-033d2 added to `ListFound`, and the error is `StoreListDiffersError`: a class of an error's name ends `Error` here. Both are to go in the contract on `records`.
- **Seven test files went with what they tested** (Design 8), and these hold what's still so:

  | Gone                                         | What it held                                                                                                                          | Held now by                                                                          |
  | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
  | `read.test.ts`                               | the list of a store that's closed, open elsewhere, stopped with its `-wal` left, or empty; what's no database; a busy store beside it | `found.test.ts`, each of them; `openedBusy.test.ts`, two more ways for it to be busy |
  | `filesLooked.test.ts`                        | no copy left, a file's stamp, files that move as they're read; this dalbo's migrations are the folders alone                          | the last by `known.test.ts`; the rest by nothing: no copy, no stamp                  |
  | `copyRead.test.ts`, `replacedAsRead.test.ts` | a copy's read, and a file replaced as its list was read                                                                               | nothing: no copy is made, and the list is read in a transaction                      |
  | `notWritable.test.ts`                        | a file that can't be written isn't called broken                                                                                      | `notHad.test.ts`, the same                                                           |
  | `retried.test.ts`                            | which errors were tried again, and that a held lock is said as one                                                                    | the lock by `notHad.test.ts`; the tries are gone, and the open waits as any does     |
  | `waitTold.test.ts`                           | the look's own wait, told                                                                                                             | nothing: the look opens no store, so has no wait                                     |

- **A step of ALL-23 changed.** "the store has a migration dalbo doesn't know" put it in SQLite's file alone. The config's is judged first now, so the step leaves both as a newer dalbo does.
- **Files were split for their size,** by what they're about: `commands/store/refusing/`, `helpers/fakeFolder/`, `steps/storeVersions/` and `facts/migrating/rewrites/`. The three rewrite tests in the last are moved, not changed.
- **`failed` gives a refusal, typed as one,** so what's always a refusal needs no case for a success.
- **Where there's a `-wal` beside the file, the list is asked first on a connection that only reads,** which Design 2 hadn't. The whole check found it: `facts copy`'s test of a spoilt file had its `-wal` gone by the time the refusal named what to move. The last connection to close that can write puts the `-wal` into the file and deletes it, so one that's refused wasn't left as it was: a spoilt file took the last writes with it, and an old one put back beside a newer `-wal` was written over. `facts migrate` and `init` ask the same way. The list is held again on the connection that's given. Where there's no `-wal` it's asked the one way, as designed: there's nothing to lose, and one that only reads leaves an empty `-wal` and a `-shm` behind. Planted out of each, it's caught, by files as long as a real store's: SQLite leaves a `-wal` alone where the file is far shorter than it says.
- **A test that failed 2 runs in 6 after the whole check had passed,** `openedBusy.test.ts`: the program beside it came to the file with no wait for its lock and ended, and `startedIn` waited for it till the test's limit. The program waits as long as dalbo does now, and `startedIn` refuses one that ends before it's ready, which `helperProcess.test.ts` holds. 16 runs of 16 passed since.
- **One more fault got past, found as slice-062b was built:** a stopped run whose old rows all went with a table that a migration dropped, its new rows not written. The code was right, and `stoppedBackup.test.ts` holds it now.
- **Two integration tests changed:** P10 has SQLite opened first and closed last (Design 3), and `sqliteFacts` reads a version-1 store's rows as they are, since no store opens on its list.
- **Titles gone outside those seven files, and why:** "are run by makeSqliteStore alone: a file is opened as it is", which now says that one that isn't there is refused, and none is made; "opens %s and the JSON store, as the config names them, and no third", renamed, with SQLite first; and the look's own of SQLite's list ("reads the config, SQLite's own list and Evolu's folder", "takes SQLite's list over what the config says of it", "takes a SQLite file with no list in it as one that lacks every migration", "says SQLite's words for a file it can't read", "is missing, unreadable or unlisted", "Evolu by the config, SQLite by its own list"), since the look opens no store: `listDiffers.test.ts` and `ownList.test.ts` hold them where the file is opened. Two more are only renamed: "isn't tried again where it failed for another reason", and "is a lock's or a file that can't be written", which has the list's refusal too.
- **`rebuildRuns.ts`, a listed file, is down to no plain type,** and what runs `facts migrate` in it is `fakeFolder/migrateRuns.ts`, for its imports.
- **Five of the sixteen faults planted got past,** and each has its test now: a journal replayed without SQLite's list being asked again, rows of a finished rewrite written again, the older of two backups taken, a backup matched by its migration's name with another's SQL, and what a store's close said lost behind the list's refusal.
- **cl-vk7's `mid-read-by-cl-vk7.ts` proves less than the plan hoped.** Its rows that spoil the file truly are told as unreadable, number 11, which is right. The one that writes in the gap as the `-wal` is looked at never ran: nothing looks at the `-wal` any more, so there's no gap to write in.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24:** seen by cl-rv1 (624), item 305. **2026-12-28:** its cause found and made to happen by cl-ops1 (1017); added by devalbo.
- **2026-12-28, the second version:** the stamp before the choice (cl-rv1), whether they moved in the whole wait (cl-ops1), and cl-vk7's way to make each happen. The first is `reviews/design/plan-first-50bea199.md`.
- **2026-12-28, the third version:** devalbo asked why the version is read at all, so the way of reading goes, in place of its mend. The second is `reviews/design/plan-second-04ddc609.md`.
- **2026-12-28, the fourth version:** the list held at each read and write, SQLite opened first, and a stopped `facts migrate` finished from its backup. The third is `reviews/design/plan-third-33c76adf.md`.
- **2026-12-28, the fifth version:** an old file put back is made to look like any stopped run, a config that isn't known is refused first, and no row is labelled twice. The fourth is `reviews/design/plan-fourth-343c5d3a.md`.
- **2026-12-28:** all four agree it; every `migrated` label is passed over as the backup is judged. As it was read: `reviews/design/plan-fifth-71350088.md`.
- **2026-12-28, the sixth version:** devalbo asked for all of SQLite's code behind the interface; it's moved first, by itself. The one before is `reviews/design/plan-fifth-mended-9eb02b61.md`.
- **2026-12-28, the seventh version:** the interface is in a package of its own, at devalbo's word; nobody had read the sixth, `reviews/design/plan-sixth-04f8af42.md`.
- **2026-12-28, the eighth version:** the move is a subslice by itself, at cl-ops1's word, and the readers' last finds are in the two. The seventh is `reviews/design/plan-seventh-6998b2ec.md`.
- **2026-12-28, 04:21 UTC:** approved by devalbo, the move with it, and handed to cl-ops1's build queue.
- **2026-12-28:** "What it rests on" added, as cl-ops1/1258 asked; the design is as it was approved.
- **Next:** its build, after slices 062a, 033d and 061.
