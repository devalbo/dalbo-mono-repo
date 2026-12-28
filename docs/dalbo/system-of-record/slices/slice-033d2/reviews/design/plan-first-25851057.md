# slice-033d2: slice-033d's leftovers

Branch `slice-033d2-leftovers`. Decided by devalbo.

Affects: `packages/store-evolu`: its platforms and its faults; `packages/dalbo`: a report's contents, and the words of one refusal

**State: the first version, to be read,** by cl-albo1, 2026-12-28 (UTC); read against `main` at `8b206508`; both contracts pass there. Its definition of done is agreed. Before slice-062, which moves these files.

## Why this slice

slice-033d landed with seven finds of its reviews not mended. One of them led a careful reader of a report to the wrong answer; one has a well store ended for another's fault; one tells people to move a folder that has everybody's secrets in it.

## Interview

- devalbo, 2026-12-28: "things should "not ride" by default; and moving a "thing that rides" to another slice is a kind of smell"; "i like the term "leftovers", though not that they happen".
- devalbo, 2026-12-28: "if a store fails, the store name should be returned and a message with info about the error".
- devalbo, 2026-12-28, of what done means: "yes".

## Goal

```text
dalbo: trouble: evolu can't be read: SQLite error 26: it isn't a SQLite database; devalbo's database; nothing was being written

"inWords": "slices took 2.6 s, where 5 s are allowed, and it hadn't ended when this was written. It has held sqlite's lock for 2.4 s, where 1 s is allowed."
```

(Made-up numbers.)

## Done when

- [ ] **A trouble report also says which file it was,** whether the row was saved in each store, and how long the command was allowed.
- [ ] **One author's spoilt file doesn't shut down another author's healthy store,** and nobody is told to move aside the folder that holds everyone's secrets.
- [ ] **If a new author's Evolu folder can't be made, the error names the store.**
- [ ] **The eight tests already written are in,** and they catch the seven faults they were written for.

**What isn't part of it:** which dalbo may use the store, and moving this code: slice-062's.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

Contracts: [storeFault.contract.ts](storeFault.contract.ts), new, where a store's fault was and what came of the write; [trouble.contract.ts](trouble.contract.ts), the report's, with four fields more.

1. **A store's fault says where it was,** `where`: whose database, or which file by its place in the store's folder. Never a path of this computer's, nor the id in an Evolu file's name. SQLite's one database is nobody's, so `of` is null.
2. **It says what was being written, and whether each store has it,** `writing`, from what the write itself knows: `StoreWriteError.heldBy`, and the order the stores are written in.

   | What failed                                    | The JSON store | Evolu    | SQLite   |
   | ---------------------------------------------- | -------------- | -------- | -------- |
   | the JSON store, or SQLite's own rule           | not-kept       | not-kept | not-kept |
   | Evolu, and the JSON store undone               | not-kept       | not-kept | not-kept |
   | Evolu, and the JSON store's undo failed too    | perhaps        | not-kept | not-kept |
   | SQLite's last step, after the others had it    | kept           | kept     | not-kept |
   | the JSON store's undo failed, and nothing else | perhaps        | not-kept | not-kept |

   Where nothing was being written, as in every `STORE_UNREADABLE` met by a read, it's null.

3. **It says what the command is allowed,** `allowed`, its catalog entry's own; and **`inWords` says the whole report in a sentence or two,** "it hadn't ended when this was written" among them. The line on stderr says where it was, and what came of the write.
4. **An older report is still read.** The four fields may be missing, and are from an older dalbo alone: a test holds that this one always writes them. An older dalbo counts a newer report as one it couldn't read, as it does today.
5. **Each author's database has an Evolu platform of its own,** in place of the process's one. Evolu ends the whole platform when it can't open one file, so while two authors' stores share one, the well one ends with it; and that can't be mended by whom it's told to. A platform is known by its folder and author, so two stores of one author in a process share theirs, as they do now.
   - **A stop is told to that platform's stores alone:** the list of who's listening is the platform's.
   - **Tried, 2026-12-28,** in a scratch copy of `8b206508`, by a script of cl-albo1's: with one platform for all, the well store's ids, list and write each ended, naming the other's file; with one each, they answered, and its row was there. Four files changed, 17 lines.
   - **A command that reads everybody's facts is refused all the same,** naming the spoilt one, since what it showed would lack that author's. What's gained is that the well store is never blamed, and that its own calls and its close go on.
6. **Three of slice-033d's tests change what they hold,** by devalbo's second point: "ends the calls of a store that was open beside it" and each call of one after a stop. They become: each call of a store beside it answers as if nothing had happened. **What they were for,** a call that ends when its own platform stops, is held by a second store of the spoilt file's own author.
7. **"Move that file aside" is said of a file alone.** `EvoluUnreadableError` has the folder, the author, and the file or null. With no file, it says: "evolu: devalbo's database couldn't be made in <folder>: file error EACCES: it isn't allowed; nothing was written: put that right, and run this again; leave the folder where it is, since every author's secret is in it".
8. **What can't be made says its store:** an error of the computer's that names a path, thrown as a database is opened or made, is an `EvoluUnreadableError` too, `STORE_UNREADABLE`, with the computer's code found by its cause. dalbo's own errors go on as they are.
9. **Two small ones:** `thrown instanceof EvoluRefusedError` in `thrownFrom.ts` goes, since it's never needed (cl-vk7/747#4); and `evoluNode.ts`'s first comment no longer says "with Node's own Web Locks" (cl-rp1/835#3).

### Two at once

- **Two stores opened at once in one process,** by two authors, one of them spoilt: the well one opens, reads, writes and closes.
- **Two dalbos making the same new author's database at once:** as today, one is kept (slice-033, C2); held by its tests, and no step of it changes here.
- **A report is written by one process, in a file of its own.**

### What it changes, and what that reaches

- **Adds:** the two contracts' parts, `inWords`. **Reworks:** the process's one platform, to one an author's database; who's told of a stop; the refusal's words; three tests. **Takes out:** the check that's never needed.
- **No row, no migration, no new package.** slice-062a is being built beside this and slice-062 after it: this goes before slice-062.
- **The guide's pages, and their words:** `commands.md`, under `usage --trouble`: "A report says whose database or which file, what was being written and which stores have it, and what the command is allowed; `inWords` says it in a sentence." `stores.md`: "Each author's Evolu database has a platform of its own in the process, so one that's spoilt ends no other."

## Implementation steps

1. The platforms, and who's told: Designs 5 and 6, with the eight tests.
2. The refusals: Designs 7 to 9.
3. The report: Designs 1 to 4.

## Validation

- **The eight tests of `slices/slice-033d/checks/spoiltFile.test.ts`,** with Design 6's change, and each of cl-vk7/747's faults put in on purpose fails one at least.
- **A spoilt file beside a well store,** on every call: list, ids, rows, every row, write, keep, close; and the well one's rows are there when it's opened again.
- **Every row of Design 2's table,** each fault made on purpose, and each store then opened to see whether it has the row.
- **A report from slice-033d's own trial is read,** all six; and one from this dalbo has all four fields.
- **No path of the computer's and no Evolu id in any report,** over every fault here.
- **A new author's folder that can't be written:** the store's name, the code, and no word of moving anything.
- **A trial with two who haven't seen the scenarios:** reports 13 to 16 made again by this dalbo; each says whose or which file, whether it was kept, and whether it had ended.
- `pnpm check`.

## Timings

Opening and reading six more authors' databases took 19 to 64 ms each with one platform, and 18 to 40 with one each, but for a first at 114, on a busy computer. **Too slow:** `slices` over every author, on a copy of its size, taking a tenth longer than before.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed by devalbo; added; drafted. What it's made from is `slices/slice-033d/what-its-reviews-found.md`.
- **Next:** its readers, then devalbo's approval.
