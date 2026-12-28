# slice-062: a good store is never called broken because it was being written

Branch `slice-062-good-store`. Decided by devalbo.

Affects: `packages/store-interface` (new): what's asked of a store; `packages/store-sqlite`: its open, its reads and its writes, and what `dalbo` did to its file; `packages/dalbo`: 15 files that use SQLite's package, the look, the judging, the stores' opening order, `facts migrate`, `init`; `packages/limits`: the new package's row

**State: the seventh version, in place of the sixth, for its readers: Designs 11 and 12, the steps and `storeKeeping.contract.ts` alone,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `2b366c8a`. All four agree the rest, their last find in. slice-062, `aPOVht5b`. **slice-061 lands before it** (devalbo, 2026-12-28, to cl-ops1: "yes"), as both change `transactions.ts` and `sqliteReads.ts`: this one takes it in with `main`. Its branch is cut when its build starts.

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

- [ ] **A good store is never called broken because it was being written,** and its list is never short.
- [ ] **One that's really broken is told,** by the first command that opens it.
- [ ] **A dalbo older or newer than the store is refused before it writes to any of its stores,** at the first write and at each one after.
- [ ] **No file of dalbo's outside `adapters` uses SQLite's package,** 15 today, and none opens its file: they're given an interface that doesn't name it.
- [ ] **Nothing opens SQLite's file by `immutable=1`, `readonly_shm` or a copy to learn its version,** and the code that did is gone.

## Design and contracts

### The subslices

This is one. A builder, another for its tests, and a reviewer.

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
10. **The contracts:** [sqliteList.contract.ts](sqliteList.contract.ts), and [storeKeeping.contract.ts](storeKeeping.contract.ts) for 11.
11. **All of SQLite goes behind an interface, first, in a commit that changes nothing it does.** `StoreKeeping`, in a package of its own, `packages/store-interface`, is what's asked of a store that's looked after: is it there, its list, make it or bring it up, copy it, its old rows, write them again, open it. `store-sqlite` gives it, and `adapters` alone puts the two together. The 15:

    | Files of `packages/dalbo/src/`                                                                     | What becomes of the use                                                                                           |
    | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
    | `facts/layout/`: `migrations`, `look`, `make`, `bringUp`, `backup`; `facts/migrating/readOld`      | what opens, makes, copies or reads the file moves to `store-sqlite`; what's of several stores, or Evolu's, stays  |
    | `recording/run`, `commands/signed/reached`, `commands/store/rebuildRefusals`, `signed/lockedWords` | `StoreUnwritable` and `isForEveryCommand` move to `store-interface`: neither is about SQLite                      |
    | `facts/parity/writes`                                                                              | takes `WriteHoldingStore`, and the same move                                                                      |
    | `facts/layout/lock`                                                                                | is given its lock by `adapters`, as a `LockPort`, which is there already                                          |
    | `facts/v1/stores`, `facts/v1/sqliteTables`                                                         | version 1's rows are read by `rowsAsWritten`, given version 1's kinds; its tables go to the tests, which make one |
    | `recording/usage/lockTimings.contract`                                                             | the types of what moved go with it                                                                                |
    - **Version 1's is to be tried before the rest is moved:** today its rows come through a store opened with version 1's schema, from a copy. If `rowsAsWritten` gives other rows, or another order, its two files move to `store-sqlite` as they are.
    - **The package has what's asked of a store, and no store:** contracts, their schemas and the errors any of them throws. It uses `dalbo-brands`, `dalbo-facts` and `zod`; the stores' packages and `dalbo` use it, and it uses none of them, by its row in `PACKAGE_RULES`. Called an interface and not adapters, since the stores' packages are the adapters, and `packages/dalbo/src/adapters` is where one is chosen.
    - **What `facts` has of a store already stays there for now,** `FactStore`, the locks and where a store is, 14 files and 1,146 lines. It goes to the new package in a slice of its own, by a command, since it changes one import line in each file that uses it, on every branch under way. Two ties to undo then: the kinds of fact use `repoIdSchema`, which stays, and `lockTiming` goes with the locks.
    - **The interface names no kind of store,** so the JSON store and Evolu's can give it later: 34 and 9 files use theirs, and that's after slice-063, whose list has them.
    - **The tests that make a SQLite file go on using its package,** in `tests/` and `packages/store-tests`.
    - **A file that's moved or edited comes down to no plain string or number,** `readOld`, 12, and `rebuildRefusals`, 17, among them.

12. **Then the mend is in one place:** Design 2 is all in `store-sqlite`, and what's left of the look is the config and `isThere`.

### What it changes, and what that reaches

- **Moves:** all of SQLite's in Design 11, no behaviour changed. **Adds:** a query of eight rows at each open, read and write of SQLite's store. **Reworks:** the look, `judge`, the open, `facts migrate`, `init`. **Takes out:** most of `migrations.ts`, and an open of the file before each command.
- **Crosses:** slice-033d1, whose holder is told for the look's wait, which goes. slice-060, whose reads for no one say what an open does: this one's query is in it. slice-063's list is shorter by what goes: 43 pairs in 39 files, of 58 in 46, and none of SQLite's. slices 033d and 045d, if they use any of the 15: whichever lands second takes the other in.
- **A case that changes:** a file past its config counts as current today, and is older till `facts migrate` is run. A scenario of slice-003a2c may hold it.
- **The guide's pages, and their words:** `commands.md`, "What every command that opens the stores may be refused": "A store's version is its config's before it's opened, and SQLite's own list is asked as it's opened, and at each read and write: a dalbo that doesn't know it is refused before it writes to any store." And `STORE_UNREADABLE`, `STORE_MISSING` and `STORE_OLDER`, as Design 4 has them. `stores.md`, the same sentence.

## Implementation steps

Each is a commit reviewed by itself, or a few, and all land together.

1. **The move,** Design 11: version 1's tried, then the package with the interface, then the 15. No test's title or what it expects is changed.
2. **The mend,** Designs 1 to 4, 7 and 8: its test first, failing.
3. **`facts migrate` finished from its backup,** Designs 5 and 6.

## Validation

- **The move alone:** every test passes with only its imports changed; `dalbo-store-sqlite` is in no file of `src/` or `bin/` outside `adapters`, by a search; and on one throwaway store of each kind, `init`, a write, `facts migrate` from an old store, and `facts copy` print what they did before it.
- **Version 1's rows** read both ways from the same file: the same rows, in the same order.
- **Each row of the table,** by a real file, on SQLite alone, the pair and the trio: refused, and every store as it was, a journal left in the JSON store among them.
- **An older dalbo that has the store open,** a newer one's `facts migrate` stopped before the config, then the older one's read and its write: both refused, no store written.
- **A `facts migrate` stopped at each point,** then run again: after the backup; after the migrations, with an older dalbo's `slikAnswers` in the store, which is there afterwards as a `slikRelatesTo`; after the rewrite; twice over; by one dalbo, then finished by a newer one with a migration more; stopped after the rewrite and finished by another author, the right backup taken and each row labelled once; with the backup gone; and with an earlier run's of the same version in its place.
- **The same stops, begun from an old file put back** under a current config: the answer is there afterwards.
- **A config this dalbo doesn't know,** over a file it does: refused, and the config as it was.
- **An empty file, and somebody else's:** refused, and byte for byte as it was.
- **An old file put back,** to the end: `facts migrate`, `STORE_PARITY`, `facts copy`, and every row there.
- **A write begins only on a list that's held:** the check taken out of `transacted`, and out of a read, each fails a test.
- **A process that writes, checkpoints, closes and opens without pause, and commands beside it:** none refused, for as many reads as gave one before (cl-ops1's trial).
- **cl-vk7's `mid-read-by-cl-vk7.ts`:** has nothing left to catch, and is run once to show it.
- **Refused by the config, the folder is byte for byte as it was.**
- `pnpm check`.

## Timings

One open of the file fewer a command, and a small query more at each read and write. Said at the hand-off, by `DALBO_TIMINGS`, before and after.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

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
- **Next:** its readers, on Designs 11 and 12, the steps and `storeKeeping.contract.ts`; devalbo's approval.
