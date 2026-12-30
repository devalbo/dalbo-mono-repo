# slice-062h: `facts migrate` brings every store up in one run

Branch `slice-062h-migrate-in-one-run`. Decided by devalbo.

Affects: `packages/store-interface`; `packages/store-combined`; `packages/store-sqlite`, `store-evolu`, `store-json`; `packages/dalbo`: `src/adapters`, `src/facts/layout`, `src/facts/migrating`, `src/commands/store`, `src/commands/copying`, `src/cli`, `src/catalog`; `packages/limits`' part rules

**State: the fourth draft of this part by itself, by cl-albo1, 2026-12-29, read against `main` at `6aed73c1394adde261e31c73e397e38067268b0b`, slice-062e as it's planned, and the two parts before this one. It has cl-vk7's six (913), cl-rv1's six (1051) and cl-rp1's seven (956) on the first, and on the second cl-rv1's five (1053), cl-vk7's four (916, agreed with those in) and cl-rp1's two (961, signed off with those in). cl-rv1's two on the third (1056) are in, and cl-rv1 is done with it once they are. cl-vk7's last, a wording of 9's (919), is in. Agreed by all three. Approved, Design 7 with it (devalbo, to cl-albo1, 2026-12-29T18:38:55.032Z: "yes", ask 287). Its contract's new end, each store with what it can do, approved after that (devalbo, 2026-12-30T01:25:19.401Z: "yes", ask 300); it's read against slice-062e's `2f858501726777df1908eb118722cbf9eded3bb4`.** **It needs slice-062g built first:** the notes in 3 are that one's. What done means for all three parts is agreed (devalbo, 2026-12-29T13:49:31.450Z). Built after the second part, and before slice-049's second step. It's added, `g2SnUyei`.

## Why this slice

`facts migrate`, `facts copy`, `init` and `facts import` still know there are three stores, and which is which. To bring this repo's store up, a person types a line for each store. slice-049 can't take those commands apart cleanly while they do.

## Interview

- devalbo, 2026-12-29T13:36:18.979Z: "if we need to compensate for the 3 store parity somehow, it can live in a "combined store" type of store package".
- devalbo, the same day: "yes, business/app logic should ask for store features (which is a bit of a smell, but i can't see a way around it for pages for now) if it needs them".
- 2026-12-29T13:49:31.450Z, of what done means: "yes".

## Goal

Any set of stores is made, brought up, copied and read whole by the words that one store is.

## Done when

- [x] **`facts migrate` brings up the whole store in one run,** and a run that was stopped goes on from where it was.
- [x] **`facts copy`, `init` and `facts import` ask the same of any store,** one or several.
- [x] **No command knows which stores there are:** `store-named`'s table has only the rows that stay, each with why.
- [x] **An upgrade leaves the stores the same as each other,** one that had a gap before it too, and says what it filled.

## Design and contracts

Contracts: [wholeStore.contract.ts](wholeStore.contract.ts), and the kept file's, [migrateKept.contract.ts](migrateKept.contract.ts). `wholeStore.needs.patch` is the change the first needs in `StoreKeeping`'s file: an unreadable line says which store it's from.

### The subslices

This is one. A builder, a reviewer who isn't the builder, and somebody else for its scenarios.

### The design

1. **`combinedKeeping` is a `StoreKeeping`, given each store's own.** `isThere`: all of them. `madeFor`, `broughtUp` and `rewritten`: each in turn, each author said once. `rowsAsWritten` and `everyRow`: every row once, however many stores have it; one that two stores hold under two authors is refused. `opened`: as the first part has it.
2. **Every store looked after answers two questions more, `missing` and `madeWhole`.** One store by itself has nothing to copy between, and says `one`. So `facts copy` asks the same of any store and prints what it's told.
   - **A lost store is filled apart and put in its place once whole,** as now. That moves from `commands/copying` into the package, with what's left to its own author.
   - **Stopped partway, it throws `CopyStoppedError`,** which moves too and says what it says today: which store, which had theirs, and whether the one that stopped had them. Run again, it goes on.
   - **The pages it leaves are made by the command once the lock is let go,** as now: a store never takes the pages' lock under its own.
   - **It takes away the notes of whatever it made whole.** An import never meets one: `facts import` refuses a folder that has a store in it (cl-vk7/995).
3. **`facts migrate` works out once what every store is to hold, keeps that in a file, and brings each store to it.** In one run, under one hold of the folder's lock:
   1. **Read:** every row of every store that's there, one that's current already among them, as it was written, before anything is changed. With them, what an older dalbo's stopped run left: its kept file, or where it kept none, its backup, found as today (`stoppedBackup.ts`), since a dropped table's rows may be there and nowhere else (cl-rv1/1053#5). **Where this run's own kept file is there already, a run stopped, and all is read again all the same:** a row that's in no part of it, neither one it has nor one that comes of those, was written to one store alone since, by `DALBO_STORE` or by an older dalbo. It's added, and the file kept whole again before anything is changed (cl-rv1/1056#1).
   2. **Worked out:** all of them together, each once, with the old ones written anew. That's what every store is to hold. **A row that has a `migrated` label already, from any store or kept file, isn't labelled again,** since a label's id has its runner in it, and two runners would leave two (cl-rv1/1051#2).
   3. **Asked:** each store says which of those it can't take, by who runs it, before any is changed: Evolu, a row whose author has no database on this computer, but for the runner, who is given one, and where a stopped run is gone on with, whoever began it too, since its labels are theirs (cl-rv1/1145); or one over its size, which any author's open database can say, or one made apart and thrown away where Evolu is lost (cl-vk7/916). **One that it lacks is left, and said. One that it holds in its old form is refused,** and nothing has been changed (cl-vk7/913#6).
   4. **Kept:** the file, whole, always, though there's nothing old to write anew: every row, which stores had it, which stores were lost, and which version each is being brought to.
   5. **Each store in turn, the current ones first:** given what it lacks of 2 and rid of what's gone, all or none in each database. An older one is backed up where it is today, and brought up, before that. **A lost one** is made and filled from the others, as `facts copy` does it. **Each one's version is written as it's done, but for the last to be written, an older store's or a lost one's.**
   6. **The notes are seen to, and the pages left to be made** as any write leaves them.
   7. **The last version is written,** and then the kept file goes.
   - **So a run that's stopped is only run again:** it reads the kept file, and gives each store what it still lacks. It needn't know how far any store had got. `in`, which stores had a row, stays as it was when the row was first found, so what's said to have been filled is the same however often it's stopped (cl-rv1/1053#4).
   - **Why the last version waits, and 6 comes before it.** A set with one older store is refused to every other command on the whole set, so nobody opens it till all is whole, and whoever tries is told to run this again. After the last version nobody is told, so nothing may be left to do then but to take away the file (cl-rv1/1053#1).
   - **A kept file met later, with every store that the config has now at the version it names:** that run had finished, or the last older store was taken out of the config by hand, when all but the notes was done; so the file goes and nothing is said. One for other versions than this run's gives its rows and its labels, and not its runner, who didn't run this one (cl-vk7/916#2, cl-rv1/1053#2).
   - **Why it's worked out once.** A row that names another by its id is written anew only where that other is there to be read. By each store from its own rows, as now, one that lacks a message keeps a label with the old id, and the others have the new: two rows for one, in every store, for good.
   - **The notes:** one whose rows are in every store goes. One that a row is still left for is written again as `ended`, by the row's new id, since a read trusts it (cl-rv1/1051#5).
4. **In Evolu it writes to each author's database that's here,** a gap's rows too, as it does today for those it writes anew: the ids are what their own `facts copy` would give (cl-vk7/913). `facts copy` goes on filling its runner's alone.
5. **`DALBO_STORE` still brings up one, where a person names it.** All of 3 is the same, but that only that store is changed, and the kept file stays. **The run that would write the last version brings every store to the whole first,** and not the one named alone: a current one may still have a label with an old id, and `facts copy` would make two rows of that (cl-rv1/1053#3). It says so.
6. **Two at once:** the second waits for the lock, and finds it current. A run stopped, then run by three at once: one goes on, and the others find it current.
7. **The way up from version 1 goes: the review, `--reviewed` and the rebuild.** It's for a store from before 2026-12-14. This computer has one store that dalbo reads, long past it, and no other repo has had one; of six runs of `facts migrate` that dalbo has kept, none used it. Kept, its review would have to be made for several stores at once. Six files, some 800 lines, and their tests go. **What `facts import` reads an old export with stays.** Approved by devalbo (ask 287).
   - **An older store is refused with the way on,** `STORE_TOO_OLD`, and `IMPORT_OLDER` names the same page (cl-rp1/956#15, #16):

     ```text
     dalbo: STORE_TOO_OLD: the store at <folder> was last written by a dalbo from before 2026-12-14, and this one can't bring it up
       nothing was changed: dalbo at commit <hash> can, and then this one goes on from there
       how, step by step: docs/guide/stores.md, "A store from before 2026-12-14"
     ```

   - **Those steps are done once by hand before the code goes:** a version-1 store in a throwaway folder, brought up by the dalbo of that commit, and then by this one.
8. **`store-named`'s table has these rows left:** `src/adapters`, which puts the stores together; `src/facts/layout/config.ts`, the config's form, where a person names them; `recording/usage`'s two files, where it's a lock's name; `bin/dev.ts`; and `src/workspace/shipped/builtHere.contract.ts`, which was to stay already. **No row can wait for this slice any more:** `tillSchema` loses `slice-062h`. And `REWRITE_KEPT_FILES` goes, unchanged, from `rewriteKept.contract.ts` to `adapters/node/migrating/rewriteFiles.ts`, the one that uses it (cl-rv1/1146). What `init` offers, and what `--store` takes, come from the config's form.
   - **What answers in a name's place is `StoreOfFolder`,** given by `adapters`: each store of a folder by itself, with where it's kept, who can copy a row into it, its backup, its list and its pages, null where it hasn't one. The stores together aren't one of these. **Each place that goes by a name today, and what answers it, is in [for-the-next-version.md](for-the-next-version.md),** by file and line; the search is each comparison with a store's name in dalbo's `commands`, `cli`, `facts` and `adapters` (cl-vk7/953 and 954, cl-rp1/999 and 1004).
   - **One line that `facts copy` prints is reworded:** `…isn't in sqlite, and has no author, so it won't take it as anyone's`, the same for every store.
9. **What `facts migrate` says: what it says today of each store, and then what's new.** _To be tried on people before it's approved._ **Kept as it is,** each store in turn: `backed up evolu to <path>`, with `it holds the store's secrets, as the store does: yours to delete once you've checked it`; `sqlite: current, added 20261222200353_facts`; `evolu: current, for cl-a, cl-b`; the JSON store's `every row read, no backup, its history being git's`; a backup that a stopped run cut short, and the one to keep; the list, once there are over three. **After the stores, once:** `rewrote 2 rows an older dalbo wrote`, each old id with its new one. **New:**

   | When                                          | What                                                                                                                                                                                                                                                                                                                      |
   | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | gaps were filled                              | `evolu lacked 12 rows the others had, and has them now: 9 slikSeen, 2 rowLabelled, 1 sliceAdded`, then the first three by name, and `and 9 more`                                                                                                                                                                          |
   | a row was left                                | `facts copy`'s words, with the command, then what waits: `sliceAdded slice-014 isn't in evolu, and it's cl-b's`, `cl-b copies it: pnpm dalbo facts copy --author cl-b`, `till then a command that reads rows of its kind is refused`                                                                                      |
   | one is left, and a note explains it           | the same, but `till then cl-b's next write finishes it, and other commands go on`                                                                                                                                                                                                                                         |
   | a store was lost                              | `sqlite's file was gone: it's made again, and filled from evolu and jsonl-fs`                                                                                                                                                                                                                                             |
   | stopped, run again                            | `what was begun at 17:20 is finished`, then the lines of what this one did                                                                                                                                                                                                                                                |
   | an older store, to any command                | `STORE_OLDER`'s words of today, with one line to type: `pnpm dalbo facts migrate --author <you>`                                                                                                                                                                                                                          |
   | a row that two stores have as two authors'    | `STORE_PARITY: sliceAdded slice-014 is cl-a's in sqlite and cl-b's in jsonl-fs, so one of them has gone wrong`, `nothing was changed: find which is right, move the other's file out of <folder>, and run this again: it's made anew from the rest`, `how to find which: docs/guide/stores.md, "When a store goes wrong"` |
   | a row left that's too big                     | `slikWritten cl-b/12 isn't in evolu: it's over the size evolu takes, whoever copies it`, then `a command that reads rows of its kind is refused, and dalbo has no way on for this yet`, and no command. Where a note explains the row, the first line alone, since other commands go on                                   |
   | one held in its old form, its author not here | `evolu holds sliceAdded slice-014 as an older dalbo wrote it, and it's cl-b's, who has no database on this computer`, `nothing was changed, and dalbo has no way on for this yet`, since nothing syncs an older store (cl-vk7/919)                                                                                        |
   | the same, too big once written anew           | `evolu holds slikWritten cl-b/12 as an older dalbo wrote it, and written anew it's over the size evolu takes`, `nothing was changed, and dalbo has no way on for this yet`                                                                                                                                                |

   **How they're said,** asked by cl-rp1 as the scenarios were written (1014):
   - **Where:** all of it on stdout; the first line of each begins `dalbo: `, and the rest are two spaces in, as `facts migrate` prints today.
   - **For one row:** `evolu lacked 1 row the others had, and has it now: 1 sliceAdded`.
   - **The kinds, most first;** two with as many, in the order dalbo lists its kinds, so that the line is the same each time.
   - **A refusal about several rows** has a line for each of the first three, then `and 9 more`, and then what to do, once.
   - **The exit is 0 where a row was left for its author:** the run did all it could, and every store is at the new version. What waits is said.
   - **Evolu lost, with several authors' databases:** it says that Evolu is made again, and then one `facts copy` line for each other author, however many rows are theirs.
   - **What was lost, by its own word:** `sqlite's file was gone`; `evolu's folder was gone`, and the same for `jsonl-fs`.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `missing` and `madeWhole` to every store, `combinedKeeping`, `STORE_TOO_OLD`. **Reworks:** `facts migrate`, `facts copy`, `init`, `facts import`. **Takes out:** `STORE_REQUIRED` of `facts migrate` on several stores; `--reviewed`; `oneAtATime`, `reviewing.ts`, `rebuilding.ts`, `rebuildZips.ts`, `review.ts`, `rebuild.ts`, and `steps.ts` but for `REWRITES`; `commands/copying`'s `between.ts`, `filling.ts` and `held.ts`, moved.
- **No new row and no migration.** The kept file is one for a run and not one for each store, `dalbo-store-migrating.json`. Those that an older dalbo's stopped run left, one a store, are read and taken away with it.
- **What people see changes:** one line to type in place of three, and 9's words.
- **Crosses:** slice-062e's `StoreNamed` and its table; slice-062b's kept file; slice-062g's notes, till 2026-12-29 the second part's; it's built after that one.
- **The guide's pages, and their words:** `docs/guide/stores.md`, in "When a store goes wrong": "A row that two stores have under two authors: the JSON store's log is in git, so its history says who wrote it, and when." And a section, "A store from before 2026-12-14", written from the steps as they were done by hand; and: "`dalbo facts migrate` brings up the whole store, however many stores it's kept in, and leaves them the same as each other." `docs/guide/commands.md`: `facts migrate` without `--reviewed`; `STORE_TOO_OLD`, and `IMPORT_OLDER`'s new words. `docs/guide/packages.md`: "`store-combined` is a store like any other: made, brought up, copied and opened by the same words."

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
- **Killed between the notes and the last version,** with an `ended` note for a row that was written anew: every other command says to run it again, and that ends it, the pages too. **Killed before the kept file goes,** and the file met by the next version's run: it goes, and nothing is said of a stopped run.
- **A row written to one store alone between two runs,** with `DALBO_STORE` into the one that's brought up, and by an older dalbo, a label by an old id, into the one that isn't: after the last run every store has both, and no row has an old id.
- **What's said was filled,** by one run, and by the same run stopped after each step and run again: the same.
- **An older dalbo's stopped run that left a backup and no kept file:** the dropped table's rows are in every store.
- **A runner who has never written to Evolu here:** their labels are taken.
- **SQLite alone older, the others current:** its version is the one that waits.
- **Each thing `facts migrate` says today,** Evolu's secrets first, is still said.
- **A row that two stores hold under two authors:** refused before anything is changed.
- **Three at once,** on an older store and on one that a run was stopped in: one does it.
- **Every other command, between two stores of a run that stopped:** `STORE_OLDER`, naming the one line to type.
- **`DALBO_STORE` named, one after another:** the same end as one run; and with SQLite older and named, and a current JSON store that has a label with an old id: that label is put right.
- **What an older dalbo's stopped run left, its kept file for one store:** finished.
- **`facts copy`:** its scenarios as they're written, on every set; stopped after each store, what it says is what it said; on one store, `one`.
- **A store from before 2026-12-14:** `STORE_TOO_OLD`, and nothing in it changed.
- **An import over a store with a note.**
- **A store of a made-up name:** one whose backups hold secrets is told of as Evolu's are, as it's brought up and where it's lost; and one kept by author, with no author yet, says `for no author yet`.
- **`store-named`:** its four rows, and a name put back in `facts migrate` that fails.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each package changed; `property` and `integration` in `dalbo`; the feature files of `store-tests`; and the scenarios of `facts migrate`, `facts copy`, `facts import`, `facts export`, `init`, `store-held` and `common`, on every set.

## Timings

`facts migrate` and `facts copy` on a throwaway copy of 10,000 rows, on all three, before and after: kept and shown, holding nothing up. Every store's rows are in memory at once, where today it's one store's: how much, kept and shown.

Taken 2026-12-30 (UTC), once each, on 10,000 older rows in all three stores, 2,004 of them written anew; 3 test workers beside it, load 13 to 15:

|                                        | Before, at `03329a0a8`                                                                 | After, at `c6fc5e573` |
| -------------------------------------- | -------------------------------------------------------------------------------------- | --------------------- |
| `facts migrate`, every store           | SQLite 1.7 s, Evolu 3.2 s, JSON 33.3 s, then `facts copy` 1.8 s: 40 s in four commands | 30.5 s in one         |
| The most memory at once                | 403 MB, `facts copy`'s; `facts migrate`'s was 333 MB                                   | 624 MB                |
| `facts copy` after it, nothing to copy | 1.1 s, 418 MB                                                                          | 1.3 s, 344 MB         |
| `facts migrate` again, all current     | not timed                                                                              | 0.9 s, 272 MB         |

## Verification record

| Step | Commit      | Verified by                             | Came back                                                                                                                          |
| ---- | ----------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `37bfcec63` | cl-rv1, building                        | the way up from version 1 out; its steps done once by hand first                                                                   |
| 2    | `ad0924729` | cl-rv1, building                        | `facts copy`'s scenarios as they were                                                                                              |
| 3    | `cfe733a09` | cl-rv1, building                        | `init`'s and `facts import`'s too                                                                                                  |
| 4    | `fbcde05a5` | cl-vk7, reading it partway (cl-vk7/995) | six finds, all mended; the stores' packages read again, nothing (cl-vk7/1014)                                                      |
| 4    | `97810509e` | cl-rp1's scenarios                      | three faults, mended; 22 scenarios put right by cl-rp1 (1057)                                                                      |
| 5    | `095901acb` | cl-rv1, building                        | 39 faults planted, one not caught, its test written                                                                                |
| all  | `707c2f803` | cl-vk7 (1019)                           | one fault, what a lost store lacks not all said where somebody else finishes the run; four tests missing; mended by cl-vk7's patch |

## What went differently from the plan, and why

- **`DALBO_STORE` naming a store that's done says it's current,** and never that a stopped run is finished. The kept file stays between runs that name one store each, so its being there doesn't show that a run stopped. Found as it was timed, by running it twice.
- **What a backup holds is said by the store's own answer.** At first it went by whether each author has a part of their own.
- **`facts copy` takes the folder's lock every time,** and Evolu's wait for its relay, up to 5 s, is inside it.
- **The notes' step reads every store once more,** and opens Evolu with the relay, as `facts copy` does.
- **A run finished by somebody else gives each store two rewrites,** so that the labels are given as whoever's they are.
- **An unreleased dalbo is refused only where a store is older,** and before any row is read.
- **Step 5 was 173 namings in 29 files,** and had been taken for some 18 files. It moved `look.ts` and `make.ts` from `src/facts/layout/` to `src/adapters/opening/`, and brought a port, `inFolder`: what each store kept in the folder answers before there's a config.
- **Two contracts changed for step 5,** agreed by cl-albo1 (2615): Design 8 has both.
- **`importRows.ts` has one import line changed,** and keeps its nine plain types. That line should have been a commit of its own, and went in with step 2's.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29:** split from slice-062f's first draft, whose Designs 6 to 10 these were; what its readers found is in [for-the-draft.md](for-the-draft.md), and is in here.
- **2026-12-29:** the first draft by itself. New in it: the rewrite is worked out once, from every store's rows; the last version waits till the stores are whole. It's `../reviews/design/third.first.md`.
- **2026-12-29:** the second draft. The first gave each store "the new form of the rows it had", which a stopped run couldn't tell (cl-vk7, cl-rv1). Now each is given what it lacks of one whole, which is kept.
- **2026-12-29:** the third draft: the notes and the pages before the last version, and the kept file says which versions it was for. The second is `../reviews/design/third.second.md`.
- **2026-12-29:** the fourth draft: a run that goes on reads the stores again. The third is `../reviews/design/third.third.md`.
- **2026-12-29:** cl-vk7's answer: a row held in its old form, its author not here, has no way on yet. A way that might work, nobody has tried: the dalbo that last wrote the store, run here with the relay. It takes two computers.
- **2026-12-29:** approved, 7 with it (devalbo, to cl-albo1, 2026-12-29T18:38:55.032Z: "yes").
- **2026-12-29:** added as slice-062h (`g2SnUyei`), 18:40:48 UTC. It was slice-062f's third part till then, and is called that above and in the messages.
- **2026-12-30 (UTC):** the contract's new end, for software principle 21, found by cl-rp1 and cl-vk7, and approved (devalbo, 2026-12-30T01:25:19.401Z: "yes", ask 300). As it was: `../reviews/design/third.approved-2026-12-29.md`, and its contract beside that.
- **2026-12-30 (UTC):** how each of 9's lines is said, seven things cl-rp1 asked as its scenarios were written (1014). Words alone.
- **2026-12-30 (UTC):** begun by cl-rv1. The day in `STORE_TOO_OLD` is 2026-12-14, and was a day early: version 1 was written until slice-003a2 came to `main`, 2026-12-14 05:49 UTC (cl-rv1/1115). A word alone.
- **2026-12-30 (UTC):** its first step is done, the way up from version 1 out. `copiedSchema` and `leftSchema` have the row's fields too, since `facts copy` says a row by its slice today and the words stay: found by cl-rv1 (1118), approved by devalbo, 2026-12-30T03:46:07.592Z, "yes" (ask 306). The contract as it was approved is in `reviews/design/`.
- **2026-12-30 (UTC):** a row that's too big says that commands which read its kind are refused, as one waiting for its author does: asked by cl-vk7 (1014), read in the code by cl-albo1 at `38e7fcabe484edf8a72bde4e2bc2561105033d8d`, and tried by nobody. Words alone. A way on for such a row is backlog item 439.
- **2026-12-30 (UTC):** built, cl-rp1's scenarios mended and merged in, and its hand-off's checks run.
- **2026-12-30 (UTC), after its hand-off:** two things in words, for whichever change is next to it (ask 330). **A run that finishes says `what was begun at 17:20 is finished`,** and not that one stopped: the kept file is there after runs that each named a store too, and can't tell which it was (cl-rv1/1148). **`facts migrate`'s help still says "a store brought to this dalbo, in place" and "DALBO_STORE names the store it brings, one a run",** in `factsCommands.ts`: it's to say `every store brought to this dalbo, in one run` and `DALBO_STORE names one, to bring it up by itself` (found by cl-albo1, reading the landing page). The plan had `src/catalog` among what it changes, and never said which words.
