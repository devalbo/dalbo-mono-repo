# slice-062f: the stores together are made, brought up and copied as one store

Branch `slice-062f-as-one-store`. Decided by devalbo.

Affects: `packages/store-interface`; `packages/store-combined`; `packages/store-sqlite`, `store-evolu`, `store-json`; `packages/dalbo`: `src/adapters`, `src/facts/layout`, `src/facts/migrating`, `src/commands/store`, `src/commands/copying`, `src/cli`, `src/catalog`; `packages/limits`' part rules

**State: the first draft of this part by itself, by cl-albo1, 2026-12-29, read against `main` at `6aed73c1394adde261e31c73e397e38067268b0b`, slice-062e as it's planned, and the two parts before this one. For cl-vk7, cl-rv1 and cl-rp1 to read, then devalbo.** What done means for all three parts is agreed (devalbo, 2026-12-29T13:49:31.450Z). Built after the second part, and before slice-049's second step. It isn't added yet.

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

Contract: [wholeStore.contract.ts](wholeStore.contract.ts).

### The subslices

This is one. A builder, a reviewer who isn't the builder, and somebody else for its scenarios.

### The design

1. **`combinedKeeping` is a `StoreKeeping`, given each store's own.** `isThere`: all of them. `madeFor`, `broughtUp` and `rewritten`: each in turn, each author said once. `rowsAsWritten` and `everyRow`: every row once, however many stores have it; one that two stores hold under two authors is refused. `opened`: as the first part has it.
2. **Every store looked after answers two questions more, `missing` and `madeWhole`.** One store by itself has nothing to copy between, and says `one`. So `facts copy` asks the same of any store and prints what it's told.
   - **A lost store is filled apart and put in its place once whole,** as now. That moves from `commands/copying` into the package, with what's left to its own author.
   - **Stopped partway, it throws `CopyStoppedError`,** which moves too and says what it says today: which store, which had theirs, and whether the one that stopped had them. Run again, it goes on.
   - **The pages it leaves are made by the command once the lock is let go,** as now: a store never takes the pages' lock under its own.
   - **It takes away the notes of whatever it made whole,** and an import over a store with a note finishes that first, as any write does.
3. **`facts migrate` brings up all of it, in one run, under one hold of the folder's lock:**
   1. every store's rows are read as they were written, before anything is changed, and put together, each once;
   2. **the rewrite of old rows is worked out once, from all of them,** and kept in one file, as slice-062b keeps each store's today;
   3. each store in turn is backed up where it is today, brought up, and given the new form **of the rows it had,** and no others;
   4. its version is written in the config, **but for the last one's;**
   5. the stores are made whole, and what was filled is said;
   6. the last one's version is written, the kept file goes, and so do the notes there were.
   - **Why the rewrite is worked out once.** A row that names another by its id is written again with the new one, and only where the other is there to be read. Worked out by each store from its own rows, as now, a store that lacks a message keeps a label with the message's old id, while the others have the new one: two rows for one, in every store, for good. No run has done it: none had a gap. The second part's note is a gap that's to be expected.
   - **Why the last version waits.** A store with one part older is refused to every other command. So nobody opens it till it's whole, and a run that's stopped anywhere is known by its config, and goes on.
   - **Notes need no new ids:** what they were for is done by step 5, by comparing.
4. **What step 5 fills.** Anybody's rows, in SQLite and the JSON store; **in Evolu, each author's who has a database on this computer,** as step 3 writes to each already. `facts copy` goes on filling its runner's alone. A row whose author has no database here is left, and said, as `facts copy` does. _For the three to say if that's right._
5. **`DALBO_STORE` still brings up one, where a person names it.** The rows are read from all of them all the same, and step 5 is done by the run that brings up the last.
6. **Two at once:** the second waits for the lock, and finds it current. A run stopped, then run by three at once: one goes on, and the others find it current.
7. **The way up from version 1 goes: the review, `--reviewed` and the rebuild.** It's for a store from before 2026-12-13. This computer has one store that dalbo reads, long past it, and no other repo has had one; of six runs of `facts migrate` that dalbo has kept, none used it. Kept, its review would have to be made for several stores at once. Six files, some 800 lines, and their tests go. An older store is refused in words, `STORE_TOO_OLD`, naming the last commit of `main` that brings one up. **What `facts import` reads an old export with stays.** _For devalbo to say yes to._
8. **`store-named`'s table has four rows left:** `src/adapters`, which puts the stores together; `src/facts/layout/config.ts`, the config's form, where a person names them; `recording/usage`'s two files, where it's a lock's name; and `bin/dev.ts`. What `init` offers, and what `--store` takes, come from the config's form.
9. **What `facts migrate` says,** a line for each store, then what was filled. _To be tried on people before it's approved:_

   | When                | What                                                                                                                                       |
   | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
   | each store          | `sqlite: brought up to 20261222200353_facts, backed up first at <path>`; `jsonl-fs: brought up to 20261222200353_facts, its history git's` |
   | a gap was there     | `evolu lacked 1 row the others had, and has it now: sliceAdded slice-014`                                                                  |
   | a row was left      | `evolu still lacks 1 row of cl-b's, who has no database here: cl-b's facts copy puts it in`                                                |
   | stopped, run again  | the lines of what this run did, and `sqlite: brought up already, by the run that stopped`                                                  |
   | all of them current | as today                                                                                                                                   |

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `missing` and `madeWhole` to every store, `combinedKeeping`, `STORE_TOO_OLD`. **Reworks:** `facts migrate`, `facts copy`, `init`, `facts import`. **Takes out:** `STORE_REQUIRED` of `facts migrate` on several stores; `--reviewed`; `oneAtATime`, `reviewing.ts`, `rebuilding.ts`, `rebuildZips.ts`, `review.ts`, `rebuild.ts`, and `steps.ts` but for `REWRITES`; `commands/copying`'s `between.ts`, `filling.ts` and `held.ts`, moved.
- **No new row and no migration.** The kept file is one for a run and not one for each store. One that an older dalbo's stopped run left is still read, for its store.
- **What people see changes:** one line to type in place of three, and 9's words.
- **Crosses:** slice-062e's `StoreNamed` and its table; slice-062b's kept file; the second part's notes.
- **The guide's pages, and their words:** `docs/guide/stores.md`: "`dalbo facts migrate` brings up the whole store, however many stores it's kept in, and leaves them the same as each other." `docs/guide/commands.md`: `facts migrate` without `--reviewed`; `STORE_TOO_OLD` and what to do. `docs/guide/packages.md`: "`store-combined` is a store like any other: made, brought up, copied and opened by the same words."

## Implementation steps

1. The way up from version 1 taken out, by itself, once devalbo has said yes to it.
2. `missing` and `madeWhole` in each store, and `facts copy` moved on to them.
3. `combinedKeeping`; `init` and `facts import` on it.
4. `facts migrate` in one run. 5. The table's rows taken out.

## Validation

- **`facts migrate` on each set of two and on all three,** killed after each single step of 3 and run again: every store has the same rows, each old id its one new one, one `migrated` label for each, and the config at this version.
- **A gap before it, with a note and with none:** of a message that others name, of a label that names one, and of a row that isn't rewritten. After it, no store lacks one, no row has an old id, and the line says what was filled. Seen to fail with each store worked out from its own rows.
- **A row whose author has no Evolu database here:** left, and said, and the rest is brought up.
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
- **2026-12-29:** the first draft by itself. New in it: the rewrite is worked out once, from every store's rows; the last version waits till the stores are whole.
- **Next:** cl-vk7, cl-rv1 and cl-rp1 read it; then devalbo, for 7 apart.
