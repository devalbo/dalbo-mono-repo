# slice-033d2: slice-033d's leftovers

Branch `slice-033d2-leftovers`. Decided by devalbo.

Affects: `packages/store-evolu`: its platforms and its faults; `packages/dalbo`: a report's contents, and the words of one refusal

**State: approved by devalbo,** 2026-12-28 (UTC), "yes" (ask 219); the fourth version, by cl-albo1; both contracts pass at `main`'s `98f885d4`, with slices 051 and 057d in. cl-vk7's six (758), cl-rv1's one (929) and cl-rp1's four (848) are in it. Its definition of done is agreed. Before slice-062, which moves these files.

## Why this slice

slice-033d landed with seven finds of its reviews not mended. One of them led a careful reader of a report to the wrong answer; one has a well store ended for another's fault; one tells people to move a folder that has everybody's secrets in it.

## Interview

- devalbo, 2026-12-28: "things should "not ride" by default; and moving a "thing that rides" to another slice is a kind of smell"; "i like the term "leftovers", though not that they happen".
- devalbo, 2026-12-28: "if a store fails, the store name should be returned and a message with info about the error".
- devalbo, 2026-12-28, of what done means: "yes".

## Goal

```text
dalbo: trouble: evolu can't be read: SQLite error 26: it isn't a SQLite database; devalbo's database; nothing was written

"inWords": "slices took 2.6 s, where 5 s are allowed, and it hadn't ended when this was written. It has held sqlite's lock for 2.4 s, where 1 s is allowed."
```

(Made-up numbers.)

## Done when

- [x] **A trouble report also says which file it was,** whether the row was saved in each store, and how long the command was allowed.
- [x] **One author's spoilt file doesn't shut down another author's healthy store,** and nobody is told to move aside the folder that holds everyone's secrets.
- [x] **If a new author's Evolu folder can't be made, the error names the store.**
- [x] **The eight tests already written are in,** and they catch the seven faults they were written for.

**What isn't part of it:** which dalbo may use the store, and moving this code: slice-062's.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

Contracts: [storeFault.contract.ts](storeFault.contract.ts), new, where a store's fault was and what came of the write; [trouble.contract.ts](trouble.contract.ts), the report's, with four fields more.

1. **A store's fault says where it was,** `where`: whose database, whose secret, Evolu's whole folder, or which file by its place in the store's. Never a path of this computer's, nor the id in an Evolu file's name: **the schema refuses them,** so no new caller can put one in. SQLite's one database is nobody's, so `of` is null.
2. **It says what was being written, and whether each store has it,** `writing`, from what the write itself knows: `StoreWriteError.heldBy`, and the order the stores are written in.

   | What failed                                    | The JSON store | Evolu    | SQLite   |
   | ---------------------------------------------- | -------------- | -------- | -------- |
   | the JSON store, or SQLite's own rule           | not-kept       | not-kept | not-kept |
   | Evolu, and the JSON store undone               | not-kept       | not-kept | not-kept |
   | Evolu, and the JSON store's undo failed too    | perhaps        | not-kept | not-kept |
   | SQLite's last step, after the others had it    | kept           | kept     | not-kept |
   | the JSON store's undo failed, and nothing else | perhaps        | not-kept | not-kept |

   **`facts copy` fills its stores one after another, each by itself:** `kept` in each it had filled, `not-kept` in the one that failed and those after it. A store that lacked nothing isn't in `stores`, and `rows` is all that was to be copied (cl-vk7/760). **Each store's `lacked` says how many of those it was to be given,** and where that isn't all, so do the words: `not in jsonl-fs, which lacked 1 of them` (cl-vk7/812: in the trial, `rows` was 8 and the JSON store lacked 1, and a careful reader took all 8 to be missing there).

   - **Null only where no row was decided:** a read, or a write refused before it began, as one whose SQLite file can't be written. The line then says "nothing was written", which is true of both, and never "nothing was being written".
   - **A `STORE_UNREADABLE` met under the lock,** once the rows are decided, has `writing`.
   - **`facts copy` is refused as other writes are.** Today it ends as a bare `Error: EACCES` with its stack, and its report names no store (tried by cl-vk7). It says `STORE_WRITE_FAILED`, which store, which ones it had filled, and that running it again goes on from there.

3. **It says what the command is allowed,** `allowed`, its catalog entry's own; and **`inWords` says the whole report in a sentence or two,** "it hadn't ended when this was written" among them. The line on stderr says where it was, and what came of the write.
4. **An older report is still read.** The four fields may be missing, and are from an older dalbo alone: a test holds that this one always writes them. An older dalbo counts a newer report as one it couldn't read, as it does today.
5. **Each author's database has an Evolu platform of its own,** in place of the process's one. Evolu ends the whole platform when it can't open one file, so while two authors' stores share one, the well one ends with it; and that can't be mended by whom it's told to. A platform is known by its folder and author, so two stores of one author in a process share theirs, as they do now. **It's let go when it stops,** so that author's next store has a new one.
   - **A stop is told to that platform's stores alone:** the list of who's listening is the platform's.
   - **Tried, 2026-12-28,** in a scratch copy of `8b206508`, by a script of cl-albo1's: with one platform for all, the well store's ids, list and write each ended, naming the other's file; with one each, they answered, and its row was there. Four files changed, 17 lines.
   - **What the one was for is kept** (cl-rv1/929, by reading and by trying): two stores of one author share a lock; and a stop with nobody listening ends no process.
   - **A command that reads everybody's facts is refused all the same,** naming the spoilt one, since what it showed would lack that author's. What's gained is that the well store is never blamed, and that its own calls and its close go on.
6. **Some of slice-033d's tests change what they hold,** by devalbo's second point. Tried: 11 cases of the package's 124 fail with a platform each. "Ends the calls of a store that was open beside it", in `main`'s file and the kept one's, and the six calls of a store beside, become: each call of a store beside it answers as if nothing had happened. **What they were for,** a call that ends when its own platform stops, is held by a second store of the spoilt file's own author.
   - **One more passes and holds nothing,** so it wouldn't be missed (cl-vk7/758#5): "is a close that waits for no sync" has another author's store, which no stop reaches now. It gets a second store of the spoilt one's author too.
   - **Three of `workerFaults.test.ts`** name their platform.
7. **What failed is said, a database, a secret or the folder, and each has advice of its own.** `EvoluUnreadableError` has which, the folder, and the author:

   | What failed                                                                              | What it says to do                                                                                                                                                 |
   | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
   | **An author's database,** there and not to be read                                       | "run this again; if it says so again:", then the `mv` whole, as SQLite's refusal prints it, and `facts copy --author <that author>`                                |
   | **A secret,** the author's or the group's, that can't be read or is cut short            | "never move or remove it: what's locked by it can't be opened by another. Put right who may read it, or bring that one file back from a backup". **No `mv` in it** |
   | **The folder,** which can't be listed, or where a new author's database couldn't be made | "put that right, and run this again. Leave the folder and all that's in it: every author's secret is there, and can't be made again"                               |
   - **A secret was to be told as its database's fault** in the versions before, with advice to move a database that's well; and one who moved the secret would have had a new one made, which opens nothing (cl-rp1/848#1).
   - **`facts copy` fills only the database of whoever it's signed by.** By anybody else it copied nothing and ended well, so the author is printed (cl-rp1/848#3, tried).
   - **"Couldn't be made" is said only where the folder was listed and has none of theirs** (cl-vk7/758#6). Of one that couldn't be made it says "nothing was written", but by `facts copy`, which says what it had filled.

8. **Every fault as a database is opened or made says its store,** `STORE_UNREADABLE`: an error of the computer's, known by its `code` and its `syscall` and not by a path, since a full disk's has none (cl-vk7/758#4), and found by its cause; **and dalbo's own for a secret that's cut short,** which ends today as a bare error with its stack (cl-rp1/848#2). In a report that one's problem is named `SecretCutShort`.
9. **Two small ones:** `thrown instanceof EvoluRefusedError` in `thrownFrom.ts` goes, since it's never needed (cl-vk7/747#4); and `evoluNode.ts`'s first comment no longer says "with Node's own Web Locks" (cl-rp1/835#3).

### Two at once

- **Two stores opened at once in one process,** by two authors, one of them spoilt: the well one opens, reads, writes and closes.
- **Two dalbos making the same new author's database at once:** as today, one is kept (slice-033, C2); held by its tests, and no step of it changes here.
- **A report is written by one process, in a file of its own.**

### What it changes, and what that reaches

- **Adds:** the two contracts' parts, `inWords`. **Reworks:** `facts copy`'s refusal; the process's one platform, to one an author's database; who's told of a stop; the refusal's words; the tests of Design 6. **Takes out:** the check that's never needed.
- **No row, no migration, no new package.** slice-062a is being built beside this and slice-062 after it: this goes before slice-062.
- **The guide's pages, and their words:** `commands.md`, under `usage --trouble`: "A report says whose database or which file, what was being written and which stores have it, and what the command is allowed; `inWords` says it in a sentence." `stores.md`: "Each author's Evolu database has a platform of its own in the process, so one that's spoilt ends no other."

## Implementation steps

1. The platforms, and who's told: Designs 5 and 6, with the eight tests.
2. The refusals: Designs 7 to 9.
3. The report: Designs 1 to 4.

## Validation

- **The eight tests of `slices/slice-033d/checks/spoiltFile.test.ts`,** with Design 6's change, and then each of cl-vk7/747's faults, put in on purpose, fails one at least: run after the tests are changed, not before.
- **A spoilt file beside a well store,** on every call: list, ids, rows, every row, write, keep, close; and the well one's rows are there when it's opened again.
- **Every row of Design 2's table,** each fault made on purpose, and each store then opened to see whether it has the row.
- **A report from slice-033d's own trial is read,** all six; and one from this dalbo has all four fields.
- **No path of the computer's and no Evolu id in any report,** over every fault here.
- **`facts copy` with one store that can't be written,** the first, the middle or the last: what's said, what each store then has, and that running it again ends it.
- **A write refused before it begins, and a store unreadable under the lock:** the first says nothing was written; the second has its rows.
- **A full disk as a new author's secret is written,** by a limit on a file's size: the store is named.
- **A new author's folder that can't be written:** the store's name, the code, and no word of moving anything.
- **A secret that can't be read, one cut short, and the group's,** each with a well database beside it: the refusal names the secret, and has no `mv` in it.
- **The advice for a spoilt file, done word for word by somebody who isn't its author,** ends with every row back.
- **A store renamed into place and written again in the same process** (cl-rv1/929#1): `facts import` into Evolu, into the pair and into the trio, with a write after it, and each author's rows there when it's opened again. Its author has two platforms then, one for each folder, and the first still has the file.
- **A trial with two who neither built nor reviewed it:** four faults that the reviewer chooses and tells nobody, and not those of reports 13 to 16, whose answers we've all read (cl-ops1/1189#3). Each reader says whose or which file, whether it was kept, and whether it had ended.
- `pnpm check`.

## Timings

Opening and reading six more authors' databases took 19 to 64 ms each with one platform, and 18 to 40 with one each, but for a first at 114, on a busy computer. **Too slow:** `slices` over every author, on a copy of its size, taking a tenth longer than before: 20 runs of each, old and new by turns, by their middles, since one opening alone went from 19 to 64 ms (cl-ops1/1189#4).

**Came to, 2026-12-28:** a throwaway trio of 60,000 rows by six authors, `main` at `aad5fc588` and this at `2c0917dda` by turns, 20 runs of each: 1.83 s before and 1.81 s now, by their middles, at a load of 47 to 96. Not slower.

## Verification record

| Step                                          | Commit                   | Verified by                                                                               | Came back                                                                                  |
| --------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1. the platforms                              | `806acfb0d`              | cl-rv1, building: a fault for each of cl-vk7/747's seven, and four more                   | two got past; mended at `5b2328b20`                                                        |
| 2. the refusals                               | `3873034f1`              | cl-rv1: each secret, the folder and a new author's, in the real command                   | right                                                                                      |
| 3. the report                                 | `414e331bd`, `7ee7f2ada` | cl-rv1: sixteen faults; Design 2's table, `facts copy` and an import, in the real command | two got past, and two wrong sayings found; mended at `ee0e8ee3e`, `2c0917dda`, `5b2328b20` |
| the whole                                     | `e0a4277fe`              | `pnpm check`, whole                                                                       | passed                                                                                     |
| the mends of cl-vk7/802 and 810, and `lacked` | the hand-off's head      | cl-rv1: the thirteen that got past, planted again, and three more                         | all caught                                                                                 |

## What went differently from the plan, and why

- **Two pieces of `store-evolu` weren't in the plan,** `drivenIn` and `untilStopped`: a platform tells of its end only once, so what's asked after it has to be told too.
- **`SecretCutShort` is `SecretCutShortError`:** the lint holds that an error's name ends so.
- **The `mv` for an author's database takes its `-wal` and `-shm` too.** With a `-wal` beside it, Evolu's driver says error 14 of a spoilt file, and not 26.
- **`facts copy`'s code is in a folder of its own,** `commands/copying/`, split so that it can say what each store has; `facts copy` does what it did.
- **A finding, mended here: a refilled SQLite file could silently become the old one again.** The advice moved the spoilt file and left its `-wal`, and SQLite writes a `-wal` it finds over whatever file has the name. Tried on throwaway files: 2,000 new rows were gone, the old 2 back, and `integrity_check` said `ok`. `facts copy` and `facts import` now set aside one that's left, never deleting it, before the new file takes its place; and the words that name a backup say to do the same.
- **`STORE_UNREADABLE` prints an `mv` for the `-wal` and the `-shm` too, each that's there** (devalbo, 2026-12-28: "about the sqlite being reported as not a database, should the error message include that caution?"), and says why. **They're named `<file>-aside-<time>-wal`,** and Evolu's the same: SQLite finds a log by its database's whole name, so the ones set aside still open together. With nothing beside the file, the words are as they were.
- **Found by trying Design 2's table in the real command, and mended here: a row could be said not written when two stores had it.** Where SQLite failed at a step between the others' writes and its COMMIT, as its savepoint is let go, dalbo said "they weren't written: run it again". It says now which stores have it, as at the COMMIT itself. It was so before this slice.
- **cl-vk7's three finds, of the review at `020845ac5` (cl-vk7/802), mended:**
  - **A well database was blamed, with an `mv` for it, where `authors/` couldn't be looked in.** Whatever stops a secret being looked for but its not being there is the folder's now, and no new secret is made over it. Whatever fails as a database is made is said as the making of it, and never as the one that's there.
  - **`init` said to move a spoilt SQLite file aside, and nothing of its `-wal`.** It prints the `mv` of each, as the other commands do, and says why.
  - **`facts copy` said nothing was written, or not kept, where a store failed only as it closed.** How far a copy has got is kept as it goes, and each store that has its rows is said to: "sqlite failed once it had them".
- **Thirteen of cl-vk7's 33 faults got past (cl-vk7/810), and each has its test now.** Planted again one at a time, with three more for `lacked` and the find below: sixteen of sixteen caught. #14, a platform that isn't told it has stopped, fails the run by an error outside any test, every time, as it's Evolu that throws it from a timer.
- **A finding, mended here: dalbo could end with a stack after it had refused its command.** A store of an author whose file is no database, opened just after its platform stopped and before the others were told, has a new platform. That one stops of the same file, once all of them may have closed, and with nobody listening its error was thrown outside any call: 1 run of `spoiltFile.test.ts` in 8. It's let go now, where the database's stores were told already that its file can't be opened; anything else is still thrown.
- **Four more got past, in what the mends added (cl-vk7/818),** and each has its test, `notTold.test.ts` and `undoFailed.test.ts`: the three conditions of the find above, and that `copyFacts` gives back what a refusal said already of an undo that failed. The code was right in each.
- **The words say what a store lacked only where it hasn't got them:** one that has them all can't be misread.
- **`facts copy` said "sqlite didn't take them" twice** where SQLite's COMMIT failed. It says it once.
- **Of cl-vk7/747's faults, planted again, two got past.** "A close that waits for its sync after a stop" is held now by a store whose relay is never reached: where the relay is known to be gone, a close never waited. "An open that a stop doesn't end" changed nothing any more, since what's around the open (`openedAs`) ends it, and the working folder is changed for one call alone (`drivenIn`): that second race is taken out, and a test holds that the open itself is refused.
- **Two listed files edited here came down to no plain types,** `madeWhole.ts` and `evoluRelay.ts`, and their rows are gone.
- **Tests whose names went, each with what holds it now:** "stops no store opened after it" is "opens after it, and is read"; "ends the calls of a store that was open beside it" is six cases of "answers as if nothing had happened", with a second reader's and a stopped store's own; "is one platform for the whole process" is "is one platform for all the stores of an author's database, and another for any other's"; "ends every open database's calls" is "ends the calls of every open store of its database", with "isn't told to another database's store"; "refuses a read, and facts copy, naming the file" is a case for each fault; two more say what they hold in other words. None went without one.
- **The tries of the Validation list were made with the real command on throwaway trios,** a fault put in by a module loaded before dalbo. One row of Design 2's table wasn't reached so, the JSON store's own undo failing with nothing else: the unit tests hold it. A full disk was `ENOSPC` thrown as the secret is written, and not a limit on a file's size.
- **Of slice-033d's sixteen trial reports the last six are read,** as an older dalbo's. The first ten were made before its contract was settled, and weren't to be.
- **In `storeFault.contract.ts` one group of a pattern is `(?:…)`,** which matches the same: the lint counts a group with no name.
- **`trouble.contract.ts` takes `sqliteNumberSchema` and `storeProblemSchema` from `dalbo-store-interface`,** where slice-062a put them, and the slice's own copy spells them out.
- **Tests that hold something else now:** "goes on throwing what's none of these", of `facts copy`, was for the bare error that Design 2 ends; it's "says a store that won't take them, as a write is, and not as a bare error".
- **HELD-01 and HELD-02 could pass with no wait at all,** where dalbo was slower to start than the two seconds the lock was held for. The two seconds now begin once it's seen to wait: a write by its look at who has the lock, as cl-ops1's mend of TROUBLE-04 has it, and a read, whose wait is inside SQLite, by its asking for the file, right before it opens it. The step they had is gone, as nothing else used it. Their titles, and what they expect, are as they were.

### What it rests on, that the plan hadn't

| What                                                             | Where it says so                                                                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| An Evolu database is a file `<name>.db` in the working directory | Evolu's driver: "It stores a database in the file `<name>.db`, relative to the working directory at the open" |
| A `-wal` left beside another file is written over it             | sqlite.org/howtocorrupt.html, 1.4, and tried as above                                                         |

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed by devalbo; added; drafted. What it's made from is `slices/slice-033d/what-its-reviews-found.md`.
- **2026-12-28, the second version:** cl-vk7/758's six. The first is `reviews/design/plan-first-25851057.md`.
- **2026-12-28, the third version:** cl-rv1/929's one and cl-rp1/848's four; the second is `reviews/design/plan-second.md`.
- **2026-12-28, the fourth version:** all four readers' yes; cl-vk7/760's line and cl-ops1/1189's #3 and #4.
- **2026-12-28:** approved by devalbo, "yes", with its two contracts. Handed to cl-ops1's queue.
- **2026-12-28:** built by cl-rv1, from slice-062a's head, `main` merged in at `aad5fc588`. Handed over to cl-vk7 to read, plant and set the trial with two readers.
- **2026-12-28, the fifth version, approved by devalbo, "yes" (ask 239):** each store's `lacked`, after the trial (cl-vk7/812). One field in `storeFault.contract.ts`, and nothing else.
- **2026-12-28:** cl-vk7's sixteen finds (802, 810) mended, with `lacked`, and one that cl-rv1 found as they were tested.
- **Next:** cl-vk7's read of the mends, and its sign-off.
