# slice-062f: the stores together are made, brought up and copied as one store

Branch `slice-062f-as-one-store`. Decided by devalbo.

Affects: `packages/store-interface`; `packages/store-combined`; `packages/store-sqlite`, `store-evolu`, `store-json`; `packages/dalbo`: `src/adapters`, `src/facts/layout`, `src/facts/migrating`, `src/commands/store`, `src/commands/copying`, `src/cli`, `src/catalog`; `packages/limits`' part rules

**State: the second draft of this part by itself, by cl-albo1, 2026-12-29, read against `main` at `6aed73c1394adde261e31c73e397e38067268b0b`, slice-062e as it's planned, and the two parts before this one. It has cl-vk7's six (913), cl-rv1's six (1051) and cl-rp1's seven (956) on the first; for the three to look at again, then devalbo.** What done means for all three parts is agreed (devalbo, 2026-12-29T13:49:31.450Z). Built after the second part, and before slice-049's second step. It isn't added yet.

## Why this slice

`facts migrate`, `facts copy`, `init` and `facts import` still know there are three stores, and which is which. To bring this repo's store up, a person types a line for each store. slice-049 can't take those commands apart cleanly while they do.

## Interview

- devalbo, 2026-12-29T13:36:18.979Z: "if we need to compensate for the 3 store parity somehow, it can live in a "combined store" type of store package".
- devalbo, the same day: "yes, business/app logic should ask for store features (which is a bit of a smell, but i can't see a way around it for pages for now) if it needs them".
- 2026-12-29T13:49:31.450Z, of what done means: "yes".

## Goal

Any set of stores is made, brought up, copied and read whole by the words that one store is.

## Done when

- [ ] **`facts migrate` brings up the whole store in one run,** and a run that was stopped goes on from where it was.
- [ ] **`facts copy`, `init` and `facts import` ask the same of any store,** one or several.
- [ ] **No command knows which stores there are:** `store-named`'s table has only the rows that stay, each with why.
- [ ] **An upgrade leaves the stores the same as each other,** one that had a gap before it too, and says what it filled.

## Design and contracts

Contracts: [wholeStore.contract.ts](wholeStore.contract.ts), and the kept file's, [migrateKept.contract.ts](migrateKept.contract.ts).

### The subslices

This is one. A builder, a reviewer who isn't the builder, and somebody else for its scenarios.

### The design

1. **`combinedKeeping` is a `StoreKeeping`, given each store's own.** `isThere`: all of them. `madeFor`, `broughtUp` and `rewritten`: each in turn, each author said once. `rowsAsWritten` and `everyRow`: every row once, however many stores have it; one that two stores hold under two authors is refused. `opened`: as the first part has it.
2. **Every store looked after answers two questions more, `missing` and `madeWhole`.** One store by itself has nothing to copy between, and says `one`. So `facts copy` asks the same of any store and prints what it's told.
   - **A lost store is filled apart and put in its place once whole,** as now. That moves from `commands/copying` into the package, with what's left to its own author.
   - **Stopped partway, it throws `CopyStoppedError`,** which moves too and says what it says today: which store, which had theirs, and whether the one that stopped had them. Run again, it goes on.
   - **The pages it leaves are made by the command once the lock is let go,** as now: a store never takes the pages' lock under its own.
   - **It takes away the notes of whatever it made whole,** and an import over a store with a note finishes that first, as any write does.
3. **`facts migrate` works out once what every store is to hold, keeps that in a file, and brings each store to it.** In one run, under one hold of the folder's lock:
   1. **Read:** every row of every store that's there, one that's current already among them, as it was written, before anything is changed; and the rows of any kept file that a stopped run left.
   2. **Worked out:** all of them together, each once, with the old ones written anew. That's what every store is to hold. **A row that has a `migrated` label already, from any store or kept file, isn't labelled again,** since a label's id has its runner in it, and two runners would leave two (cl-rv1/1051#2).
   3. **Asked:** each store says which of those it can't take, before any is changed: Evolu, a row whose author has no database on this computer, or one over its size. **One that it lacks is left, and said. One that it holds in its old form is refused,** and nothing has been changed (cl-vk7/913#6).
   4. **Kept:** the file, whole, always, though there's nothing old to write anew: every row, which stores had it, and which stores were lost. So a file that's there says plainly that a run stopped, and nobody looks for a backup to tell (cl-rv1/1051#6).
   5. **Each older store in turn:** backed up where it is today, brought up, then given what it lacks of 2 and rid of what's gone, all or none in each database; then its version is written, **but for the last of the older ones'.** A current store is given the same, with nothing to bring up.
   6. **A lost store** is made and filled from the others, as `facts copy` does it, and its version written.
   7. **The last version is written.** Then the notes are seen to, and the kept file goes last of all.
   - **So a run that's stopped is only run again:** it reads the kept file, and gives each store what it still lacks. It needn't know how far any store had got, nor which rows it once had: that's kept only to say what was filled. A row that a migration's dropped table had is in the file.
   - **Why it's worked out once.** A row that names another by its id is written anew only where that other is there to be read. By each store from its own rows, as now, one that lacks a message keeps a label with the old id, and the others have the new: two rows for one, in every store, for good.
   - **Why the last version waits.** A set with one older store is refused to every other command, so nobody opens it till it's whole.
   - **The notes:** one whose rows are in every store goes. One that a row is still left for is written again as `ended`, by the row's new id, since a read trusts it (cl-rv1/1051#5).
   - **Stopped in 7,** with every store current and the kept file there: the next run does the rest of 7. **The pages** are left to be made as any write leaves them, before the last version is written, so whoever writes next makes them where this run couldn't.
4. **In Evolu it writes to each author's database that's here,** a gap's rows too, as it does today for those it writes anew: the ids are what their own `facts copy` would give (cl-vk7/913). `facts copy` goes on filling its runner's alone.
5. **`DALBO_STORE` still brings up one, where a person names it.** All of 3 is the same, but that only that store is changed. The kept file stays till the run that brings up the last.
6. **Two at once:** the second waits for the lock, and finds it current. A run stopped, then run by three at once: one goes on, and the others find it current.
7. **The way up from version 1 goes: the review, `--reviewed` and the rebuild.** It's for a store from before 2026-12-13. This computer has one store that dalbo reads, long past it, and no other repo has had one; of six runs of `facts migrate` that dalbo has kept, none used it. Kept, its review would have to be made for several stores at once. Six files, some 800 lines, and their tests go. **What `facts import` reads an old export with stays.** _For devalbo to say yes to._
   - **An older store is refused with the way on,** `STORE_TOO_OLD`, and `IMPORT_OLDER` names the same page (cl-rp1/956#15, #16):

     ```text
     dalbo: STORE_TOO_OLD: the store at <folder> was last written by a dalbo from before 2026-12-13, and this one can't bring it up
       nothing was changed: dalbo at commit <hash> can, and then this one goes on from there
       how, step by step: docs/guide/stores.md, "A store from before 2026-12-13"
     ```

   - **Those steps are done once by hand before the code goes:** a version-1 store in a throwaway folder, brought up by the dalbo of that commit, and then by this one.
8. **`store-named`'s table has four rows left:** `src/adapters`, which puts the stores together; `src/facts/layout/config.ts`, the config's form, where a person names them; `recording/usage`'s two files, where it's a lock's name; and `bin/dev.ts`. What `init` offers, and what `--store` takes, come from the config's form.
9. **What `facts migrate` says: what it says today of each store, and then what's new.** _To be tried on people before it's approved._ **Kept as it is,** each store in turn: `backed up evolu to <path>`, with `it holds the store's secrets, as the store does: yours to delete once you've checked it`; `sqlite: current, added 20261222200353_facts`; `evolu: current, for cl-a, cl-b`; the JSON store's `every row read, no backup, its history being git's`; a backup that a stopped run cut short, and the one to keep; the list, once there are over three. **After the stores, once:** `rewrote 2 rows an older dalbo wrote`, each old id with its new one. **New:**

   | When                                       | What                                                                                                                                                                                                                                    |
   | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | gaps were filled                           | `evolu lacked 12 rows the others had, and has them now: 9 slikSeen, 2 rowLabelled, 1 sliceAdded`, then the first three by name, and `and 9 more`                                                                                        |
   | a row was left                             | `facts copy`'s words, with the command, then what waits: `sliceAdded slice-014 isn't in evolu, and it's cl-b's`, `cl-b copies it: pnpm dalbo facts copy --author cl-b`, `till then every command on this store is refused`              |
   | one is left, and a note explains it        | the same, but `till then cl-b's next write finishes it, and other commands go on`                                                                                                                                                       |
   | a store was lost                           | `sqlite's file was gone: it's made again, and filled from evolu and jsonl-fs`                                                                                                                                                           |
   | stopped, run again                         | `a run that stopped at 17:20 is finished`, then the lines of what this one did                                                                                                                                                          |
   | an older store, to any command             | `STORE_OLDER`'s words of today, with one line to type: `pnpm dalbo facts migrate --author <you>`                                                                                                                                        |
   | a row that two stores have as two authors' | `STORE_PARITY: sliceAdded slice-014 is cl-a's in sqlite and cl-b's in jsonl-fs, so one of them has gone wrong`, `nothing was changed: find which is right, then start the other again: docs/guide/stores.md, "When a store goes wrong"` |

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `missing` and `madeWhole` to every store, `combinedKeeping`, `STORE_TOO_OLD`. **Reworks:** `facts migrate`, `facts copy`, `init`, `facts import`. **Takes out:** `STORE_REQUIRED` of `facts migrate` on several stores; `--reviewed`; `oneAtATime`, `reviewing.ts`, `rebuilding.ts`, `rebuildZips.ts`, `review.ts`, `rebuild.ts`, and `steps.ts` but for `REWRITES`; `commands/copying`'s `between.ts`, `filling.ts` and `held.ts`, moved.
- **No new row and no migration.** The kept file is one for a run and not one for each store, `dalbo-store-migrating.json`. Those that an older dalbo's stopped run left, one a store, are read and taken away with it.
- **What people see changes:** one line to type in place of three, and 9's words.
- **Crosses:** slice-062e's `StoreNamed` and its table; slice-062b's kept file; the second part's notes.
- **The guide's pages, and their words:** `docs/guide/stores.md`, a section, "A store from before 2026-12-13", written from the steps as they were done by hand; and: "`dalbo facts migrate` brings up the whole store, however many stores it's kept in, and leaves them the same as each other." `docs/guide/commands.md`: `facts migrate` without `--reviewed`; `STORE_TOO_OLD`, and `IMPORT_OLDER`'s new words. `docs/guide/packages.md`: "`store-combined` is a store like any other: made, brought up, copied and opened by the same words."

## Implementation steps

1. The way up from version 1: its steps done once by hand and written down, then the code taken out, by itself.
2. `missing` and `madeWhole` in each store, and `facts copy` moved on to them.
3. `combinedKeeping`; `init` and `facts import` on it.
4. `facts migrate` in one run. 5. The table's rows taken out.

## Validation

- **`facts migrate` on each set of two and on all three,** killed after each single step of 3 and run again: every store has the same rows, each old id its one new one, one `migrated` label for each, and the config at this version.
- **A gap before it, with a note and with none:** of a message that others name, of a label that names one, and of a row that isn't rewritten. After it, no store lacks one, no row has an old id, and the line says what was filled. Seen to fail with each store worked out from its own rows.
- **A row whose author has no Evolu database here:** lacked by Evolu, it's left and said, the rest is brought up, and the last version is written; a read after it isn't refused where a note explains it, and is where none does. Held there in its old form, it's refused, and nothing is changed. A row that's over Evolu's size once it's written anew: the same two.
- **One label for each row written anew,** whoever ran what: a store that an older dalbo finished as cl-a, and this run by cl-b; and two kept files, by two people.
- **An answer that SQLite alone had,** the run killed after its migration dropped the table and before anything was written anew: it's in every store.
- **A store that's current already, with a label that names an old id:** put right.
- **A store lost before it's run,** each of the three: said, and filled.
- **Killed in 7,** after the last version, after the notes, and before the kept file goes: the next run ends it, and the pages are right.
- **SQLite alone older, the others current:** its version is the one that waits.
- **Each thing `facts migrate` says today,** Evolu's secrets first, is still said.
- **A row that two stores hold under two authors:** refused before anything is changed.
- **Three at once,** on an older store and on one that a run was stopped in: one does it.
- **Every other command, between two stores of a run that stopped:** `STORE_OLDER`, naming the one line to type.
- **`DALBO_STORE` named, one after another:** the same end as one run.
- **What an older dalbo's stopped run left, its kept file for one store:** finished.
- **`facts copy`:** its scenarios as they're written, on every set; stopped after each store, what it says is what it said; on one store, `one`.
- **A store from before 2026-12-13:** `STORE_TOO_OLD`, and nothing in it changed.
- **An import over a store with a note.**
- **`store-named`:** its four rows, and a name put back in `facts migrate` that fails.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each package changed; `property` and `integration` in `dalbo`; the feature files of `store-tests`; and the scenarios of `facts migrate`, `facts copy`, `facts import`, `facts export`, `init`, `store-held` and `common`, on every set.

## Timings

`facts migrate` and `facts copy` on a throwaway copy of 10,000 rows, on all three, before and after: kept and shown, holding nothing up. Every store's rows are in memory at once, where today it's one store's: how much, kept and shown.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29:** split from slice-062f's first draft, whose Designs 6 to 10 these were; what its readers found is in [for-the-draft.md](for-the-draft.md), and is in here.
- **2026-12-29:** the first draft by itself. New in it: the rewrite is worked out once, from every store's rows; the last version waits till the stores are whole. It's `../reviews/design/third.first.md`.
- **2026-12-29:** the second draft. The first gave each store "the new form of the rows it had", which a stopped run couldn't tell (cl-vk7, cl-rv1). Now each is given what it lacks of one whole, which is kept.
- **Next:** the three look at the second draft; then devalbo, for 7 apart.
