# slice-062f: the combined store is a package of its own, made, brought up and copied as any store, and finishes a write that was killed

Branch `slice-062f-combined-store`. Decided by devalbo.

Affects: `packages/store-combined`, new; `packages/dalbo`: `src/facts`, `src/adapters`, `src/commands/store`, `src/commands/copying`, `src/cli`, `src/recording`; `packages/store-interface`; `packages/store-sqlite`, `store-evolu` and `store-json`: each answers `facts copy`; `packages/store-tests`; `packages/limits`' part rules

**State: the first draft, by cl-albo1, 2026-12-29, read against `main` at `6aed73c1` and slices 062d and 062e as they're planned, for its readers and then devalbo.** slice-062f, `14a-evJl`, a subslice of slice-062. What done means is agreed (devalbo, 2026-12-29T13:49:31.450Z). Built after slice-062e, and before slice-049's second step.

## Why this slice

Every command each day uses all three stores together, but what holds them together isn't a store: it's code inside `dalbo`, and the commands that make, bring up and copy stores go through them by name. And a dalbo killed between two stores leaves them apart, so every command after it is refused, `STORE_PARITY`, till somebody types `facts copy`.

## Interview

- devalbo, 2026-12-29T13:36:18.979Z: "if we need to compensate for the 3 store parity somehow, it can live in a "combined store" type of store package".
- The same day, of a write killed between two stores: "for 62d, we might have to accept that and maybe compensate somewhere else instead?".
- 2026-12-29T13:49:31.450Z, of what done means: "yes".

## Goal

The stores together are one more store: looked after by the same interface, and putting right by themselves what a stopped write left.

## Done when

- [ ] **The stores together are a store's package of their own,** beside `store-sqlite`, `store-evolu` and `store-json`, and do all that one store does: they're made, brought up to a newer dalbo and copied through the same interface.
- [ ] **`init`, `facts migrate`, `facts copy`, export and import handle "the store",** and name one only where a person did.
- [ ] **A write killed between two stores is finished by the stores themselves,** before the next write, and a line says so. A store that's lost, or a fact that two of them hold differently, is still a person's to look at. Where only an author's own dalbo may finish it, in their Evolu database, everybody else's commands go on meanwhile, with a line that says so.
- [ ] **What slice-062d holds each store to as it's made, brought up and copied, the stores together are held to as well.**
- [ ] **The check of slice-062e lets no command by.**
- [ ] **A store there is today is opened, and brought up, with every fact it had.**

## Design and contracts

Contract: [combinedStore.contract.ts](combinedStore.contract.ts).

### The subslices

Three, one after another, each landed by itself. **The first is this one; the other two are to be added.** Each has a builder, a reviewer who isn't the builder, and somebody else for its scenarios.

1. **slice-062f, the move:** the combined store in its package, and one lock for every set (Designs 1 and 2). Nothing else it does changes.
2. **A write that was stopped is finished** (3 to 5).
3. **Made, brought up and copied as one store;** the commands, and the check's table (6 to 9).

### The design

1. **`packages/store-combined` is given its stores, and imports none of their packages.** `facts/devParityStore.ts` and `facts/parity/` move to it; `adapters/parity.ts` stays as the one place that puts them together. **Two things of `dalbo`'s are cut from it first:** `ConfigInvalid`, which `writes.ts` lets by, becomes a question it's given, "is this for every command?"; and `BodyError`'s type goes to `store-interface`, `bodyError.ts` with it. **It knows a store by what it can do,** one that holds its write open, one that takes its write back, one that's last, and by its name only to say it.
2. **Every set takes the store folder's lock first, then SQLite's.** SQLite with Evolu takes SQLite's alone today, so a dalbo with Evolu alone open isn't waited for: tried by cl-rp1, the pair wrote straight past it (item 205). slice-062d's ninth row of `waits-then-says` is asked of it then.
3. **A write is noted before the first store has any of it, and the note is taken away once the last has it all.** So a gap whose row is in a note is a write that was stopped, and any other gap is one nobody can explain: that's refused, `STORE_PARITY`, as today. **Without a note the two look alike,** and the stores would fill themselves from a store gone wrong.
   - A file for each write in `unfinished/`, in the store's folder: whose write, each row's kind and id, and the stores it was for. The rows aren't in it, since each store has a write whole or not at all.
   - It's synced before the first store writes. It's taken away without a sync: one that comes back after a power cut is of a write every store has, and is taken away again.
   - **It's taken away at the COMMIT that ends `exclusive`, and not at each write,** so a command that writes and then fails, whose rows SQLite undoes and the others keep, is finished like a killed one. So item 206's gap closes too, by what it proposed: the rows are kept everywhere.
   - **A write that was undone in every store has its note taken away.** Where an undo failed, the note stays, and the next write finishes it.
4. **It's finished under the lock, before the next write.** Each noted row is asked for by its id in every store; whichever lack it are given it, the JSON store first, as a write goes; then the note goes. A write that no store had any of leaves only a note, which goes with nothing said. **Two at once:** the second waits for the lock, and finds no note.
   - **An author's rows in Evolu wait for that author.** Anybody's next write finishes the other stores, and the note stays for that one. Till then nobody is refused for it: each command goes on and says so in a line.
   - **A read writes nothing.** Where it finds a gap that a note explains, it gives the row, from whichever store has it, and says that the next write finishes it. That's the same answer it will give afterwards.
   - **A note that can't be read finishes nothing:** its gap is refused as one nobody can explain, and names the file.
   - **Opened alone,** by `DALBO_STORE`, a store neither makes a note nor finishes one. A write into one store alone leaves a gap with no note, refused after as today.
   - **An older dalbo knows nothing of notes:** it's refused as today, and its `facts copy` fills the gap. The next write by this one finds the rows everywhere, and takes the note away.
5. **What's said, on stderr, a line each.** _To be tried on people before it's approved:_

   | When                                   | The line                                                                                          |
   | -------------------------------------- | ------------------------------------------------------------------------------------------------- |
   | a write finished one                   | `dalbo: a write of cl-b's that was stopped is finished: 2 facts, now in sqlite too`               |
   | it waits for its author                | `dalbo: a write of cl-b's that was stopped isn't in evolu yet: cl-b's next write finishes it`     |
   | a read met one                         | `dalbo: a write of cl-b's that was stopped isn't in every store yet: the next write finishes it`  |
   | a commit fails after the others stored | in place of the advice to run `facts copy`: `it's kept, and the next write puts it in sqlite too` |

6. **`combinedKeeping` is a `StoreKeeping`, given each store's own.** `isThere`: all of them. `madeFor`, `broughtUp`, `rewritten`: each in turn, each author once. `rowsAsWritten` and `everyRow`: every row, once, however many stores have it; where they differ and no note says why, refused. `opened`: as Design 1.
7. **Two questions more on every store looked after: `missing` and `madeWhole`.** One store by itself is missing itself or nothing, and has nothing to copy between, which it says. So `facts copy` asks the same of any store, and prints what it's told. **A lost store is filled apart, and put in its place once whole,** as now; that moves from `commands/copying` into the package.
8. **`facts migrate` brings up "the store", all of it, in one run.** Today it refuses three stores together, and has a person type a line for each. Each is backed up, brought up, and its version written in the config before the next begins, so a run that's stopped goes on from there. `DALBO_STORE` still names one where a person wants one.
9. **The way up from version 1 is taken out: the review, `--reviewed` and the rebuild,** for devalbo to approve. It's for stores from before the migration that rebuilds. This computer has one store that dalbo reads, and it's past it; no repo but this one has had a store of the new dalbo; `dalbo usage` has six runs of `facts migrate`, none with `--reviewed`. Its two stores would each have to be named in it, through some 1,000 lines. An older store is refused in words, naming the last dalbo that brings one up.
10. **`store-named`'s table comes to four rows that stay:** `src/adapters`, which puts the stores together; `src/facts/layout/config.ts`, the config's own form, where a person names them; `recording/usage`'s two files, where it's a lock's name; and `bin/dev.ts`. What a command is told of a store is a `StoreNamed`, so deciding by it doesn't compile. `init`'s choices and `--store`'s words come from the config's form.

### What it rests on

| It relies on                                        | The source says                                                                                                                  | Where                           | So                                                             |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| a file put in place by a rename is never half there | "rename() guarantees that an instance of new will always exist, even if the system should crash in the middle of the operation." | `man 2 rename`, macOS           | a note is there whole, or not there                            |
| a synced file is on the disk                        | only tried                                                                                                                       | Node 26.15.1, `FileHandle.sync` | as the JSON store's journal does; a test stops after each step |

Nothing more is offered for this job, by our own three stores, at `6aed73c1`: none can hold a write of another's.

### What it changes, and what that reaches

- **Adds:** the package, its rows in `PACKAGE_RULES` and `PART_TABLE`; the notes; `missing` and `madeWhole` on each store. **Reworks:** `writes.ts`, `looks.ts` and `shortReads.ts`, which ask the notes; the commands of 7 to 9. **Takes out:** `commands/copying/between.ts` and `filling.ts`, moved; the refusal that has `facts migrate` run once a store; the way up from version 1, if devalbo says so.
- **A file more in the store's folder, `unfinished/`,** and no row and no migration. It's left out of a backup, and nothing in git has it.
- **What people see changes in four places,** each a scenario's own words: the lines of 5; `STORE_PARITY` after a kill, which goes; `facts migrate` on three stores; and `facts copy`'s advice after a commit that failed. Every other word stays.
- **Crosses:** slice-062e, whose table, `writeFailed` and pending rows it rests on, after it. slice-062d, whose four files gain the rows for sets. slice-049's second step, after it.
- **The guide's pages, and their words:** `docs/guide/stores.md`: "The stores together are a store too, `packages/store-combined`. A write that was stopped between two of them is finished by the next write; you're told, and there's nothing to do." `docs/guide/commands.md`, `facts migrate`: "brings the store up, every store it's made of, in one run". `docs/guide/packages.md`: the package's row.

## Implementation steps

1. The two cuts, then the move, a commit each, no test changed but by its imports.
2. The folder's lock for SQLite with Evolu. **slice-062f ends here.**
3. The second: the notes; finishing; the read; the lines.
4. The third: `madeWhole` and `missing`; `combinedKeeping`; then `facts copy`, `init`, export and import, `facts migrate`, a commit each, the table down with each.

## Validation

- **The move:** every test there is passes with its imports alone changed, and slice-062d's scenarios for sets with nothing changed.
- **Stopped at each step,** by a kill after each single file operation and each store's write, on each of the four sets: the next write finishes it, each store has the same rows, and one line is said. Stopped as it finishes: the next one does. A power cut's order as well: the note's removal lost.
- **Two at once, after a kill:** both write; the stopped write is finished once, and neither is refused. **A read beside a write that's finishing:** never refused, never half the rows.
- **Another author's gap in Evolu:** three commands of somebody else's go on, each with its line; the author's next write ends it.
- **What isn't finished:** a gap with no note; a note that can't be read; a row that two stores hold under two authors. Each is refused as today.
- **Every store there is today:** each kind and each set, made by `main`'s dalbo, opened and brought up by the branch's, its rows the same by an export of each.
- **The guarantees of slice-062d for making, bringing up and copying,** asked of the four sets.
- **Before each part's hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each package changed; `property` and `integration` in `dalbo`; the feature files of `store-tests`; and the scenarios of `facts copy`, `facts migrate`, `init`, export, import, `store-held`, `trouble` and `common`, on every set. **slice-049's second step is built on the third,** so its last head has a whole `pnpm check` too.

## Timings

A note costs 9 ms, the middle of 200, 11 ms at the 95th, by a trial on this computer at a load of 9. **A write is at most 15 ms slower,** `slice add` and `label`, the middle of seven each, turn about with `main`. A read asks for the notes only where it finds a gap, so `slices` is no slower.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29:** split from slice-062e by devalbo; what done means agreed; its notes, `../slice-062/no-store-known.idea.md`.
- **2026-12-29:** this draft and its contract; a note's cost tried.
- **Next:** read by cl-vk7, cl-rv1 and cl-rp1; the lines of 5 tried; then devalbo's approval, and the two others added.
