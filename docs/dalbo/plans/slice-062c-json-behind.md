# slice-062c: all of the JSON store's code is behind an interface to a store

Branch `slice-062c-json-behind`. Decided by devalbo.

Affects: `packages/store-interface`; `packages/store-json`; `packages/facts`: where a store is; `packages/dalbo`: the 36 files below, and `adapters`; `packages/limits`, `packages/lint` and `packages/vitest-preset`: slice-063's list.

**State: approved by devalbo, "yes", 2026-12-28 (UTC), and its last step, 9 below, "yes", 2026-12-29 (UTC); the fifth draft, with its three contracts, by cl-albo1,** read against `main` at `98f885d4` and slice-062b as it was approved. slice-062c, `fO1CgsCz`, a subslice of slice-062. What done means is agreed (devalbo, 2026-12-28: "yes"). Whose the pages are is decided (3). Built once slice-062b's first step is committed.

## Why this slice

It's the last of the three stores. Once it's done, `dalbo` can say what every store owes in one outline (slice-062d), and slice-049 can take parts out of `dalbo` without a store's package going with them.

## Interview

- devalbo, 2026-12-28: "actually, it might be better to get the evolu and json store implementations all behind the interface before 49 starts".
- The same day, of what done means: "i'm not sure about #5...", then "yes" to the four without it.

## Goal

`dalbo` asks the JSON store by the same interface as the other two, and `adapters` alone knows which it is.

## Done when

- [x] **No file of `src/` or `bin/` outside `adapters` uses the JSON store's package.** _Shown by:_ a search, which finds `adapters/facts.ts` and `adapters/node/fileOps.ts` alone; and `part-rules`, which refused an import of it planted in `commands/store/judged.ts`.
- [x] **It's asked through `StoreKeeping`,** as the others are. What doesn't fit is put right in the interface. _Shown by:_ `packages/store-json/src/keeping/jsonKeeping.ts`, with `tests/unit/keeping/` there; and `at`, `CopiesItself` and `KeepsPages` in `packages/store-interface`.
- [x] **Its rows in `part-rules.approved.json` are gone, and the list with them:** what the table doesn't allow fails, and no list lets it by. _Shown by:_ the file and what read it are gone; and `packages/limits/tests/unit/partRules/command.test.ts`, where a list that names the use is put back, and it's refused still.
- [x] **Nothing dalbo does is changed,** but which of two bad lines `facts migrate` names first. _Shown by:_ 18 commands and 14 files on throwaway trios, `main`'s dalbo and this one's, all the same; the features; and `twoBadLines.test.ts` for the one that changes.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't them.

### The design

1. **The 36 files take five kinds of thing.** A file that takes two is counted by the first:

   | What they take                     | Files | Such as                                              | Where it goes                                                 |
   | ---------------------------------- | ----- | ---------------------------------------------------- | ------------------------------------------------------------- |
   | what a page is, and which came out | 11    | the ten of `pages/`; `commands/store/import`         | what a page says, and what a store that keeps them offers (3) |
   | where the store is                 | 10    | `facts/layout/config`, `cli/initCli`, `init/asked`   | `dalbo-facts`, beside `JSON_STORE_FILES` (4)                  |
   | its two errors                     | 9     | `signed/storeRefusals`, `signed/reached`, `refusals` | `store-interface`, by names any store can have (5)            |
   | what a checkpoint may commit       | 3     | the three of `commits/`                              | asked of the store: what is this path (6)                     |
   | how it's written and rewritten     | 3     | `parity/writes`, `migrating/rewrite`, `store/judged` | `store-interface`: a write that can be undone (7)             |

2. **Three things of `StoreKeeping` don't fit, and are put right for all three,** in [storeKeeping.contract.ts](storeKeeping.contract.ts), slice-062b's changed. What only some stores do is in [someStores.contract.ts](someStores.contract.ts):
   - **`copiedTo` is an interface of its own, `CopiesItself`,** as `KeepsItsList` is. The JSON store has no backup: its history is git's. Not a copy nobody asks for, nor one that throws;
   - **a row as it was written says where it is,** `at`, its log and line, null for a database. `MIGRATE_ROW_INVALID` names the log and the line, and `rowsAsWritten` would lose them;
   - **`rowsAsWritten` gives a row of a kind it wasn't asked for, too, where it meets one.** A log holds every kind together, and one of no kind any dalbo had is refused today, not passed over. **And it finishes a write that was stopped before it reads,** as `rewriteJson` does, or those rows are lost and `rewritten`'s journal goes over theirs.

   The rest fits. `madeFor` makes its folder, whoever it's for; `broughtUp` has nothing to do, and gives none; `rewritten` is all its logs at once, by its journal, so it needs no `rewriteKept`. **The hold it's opened under, and what says it's still current, are given as its keeping is made,** as the wait and the timing are.

3. **A page is two things, and only the second is a store's** (devalbo, 2026-12-28: "yes"). A page is a markdown file dalbo writes beside the facts, as `slices/slice-057j/slice.md`; not what a command prints.
   - **What it says: `PagesOfRows`,** facts in and markdown out, for whichever store they came from. It's `dalbo`'s code, as now, and what it's typed by goes to `store-interface` in a file of its own, [pagesOfRows.contract.ts](pagesOfRows.contract.ts), that names no store and no file being kept. So a command can print a page with no JSON store there; none does yet, which is backlog item 370;
   - **Keeping it as a file: `KeepsPages`,** an interface a store may offer, beside `KeepsItsList`: `everyPage`, `pagesLeft`, `staging` and `fileIs`. The JSON store alone gives it. The sentence said where a page can't be written, `leftWords`, is `dalbo`'s, given to the store as it's made, since both say it. When one is written, the page lock and what a killed write left stay as they are, in its package. About 60 lines of types move for both, and nothing that runs.
   - **Not a package of pages that any store is given:** about 1,100 lines that run would move, the order of the two locks among them, for pages without a JSON store, which nobody has asked for. It can follow without changing `dalbo`'s page code again.
4. **Where the store is, is `dalbo`'s config to say,** so `JsonRoot` goes to `dalbo-facts`, where `JSON_STORE_FILES` is, and the config reads with no store's package. The folder printed by `init` and `facts copy` is made from the two.
5. **Its errors keep apart from Evolu's.** `StoreUnreadable` becomes `LineUnreadable`, with all it has: the root, the log, the line and why. **Not** slice-062b's `StoreUnreadableError`, as the last draft had it: five places take this one to mean a line of a log, and would tell whoever's Evolu database can't be read to put a line back from git (cl-vk7/789). So each of them catches what it does now. **`JournalLeftError` becomes `StoreUndoFailed`,** with the store's name: the store's own write failed, and so did its own undo. Each refusal says word for word what it says now.
6. **A checkpoint asks the store what a path is:** `a-log`, `its-working-file`, or `neither`. The journal, the stale list and a half-written `.writing` are the second. So the names of the store's files stay with it, and which are committed stays in `commits/`. **The root is the config's to say,** and the logs' folder is `JSON_STORE_FILES`' name for it, where `alwaysStaged` writes `store` by hand today.
7. **A write that another store's failure undoes is `WriteUndoingStore`'s,** beside slice-062a's `WriteHoldingStore`: `locking`, `writeHeld` and `keepHeld`, each giving its `undo`. The trio asks for one of each, so a store that can't do it doesn't compile there. `StillCurrent` goes with it.
8. **`codeSpan`, `said` and `valueSaid` go to `dalbo`'s `pages/`.** Nothing in the store uses them. **`sliceFolderOf` goes to `dalbo-facts`,** beside `parentOf`: which folder a slice's rows are in is said by its id, and the store and the pages both ask.
9. **slice-063's list is taken away, once it's empty** (devalbo, 2026-12-29, on approving it: "we'll need to revoke this allow at some point"). Its 44 uses are slice-062b's 8 and this one's 36, so the last step here is where it's empty. `part-rules.approved.json` goes, with what reads it, `--today`, and its row among the approved lists. In slice-063's contract, `partListSchema` and `PartList` go, and `PartRulesReport` is `(looked, table) => CheckReport`. **What's left to let a use by is the table alone,** `PART_TABLE`, with `mayWorkOut` for a file that loads by a path it works out. Each is code, so a change to it is a contract's, and devalbo's to approve.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **One thing is said in another order:** where a store has two bad lines, one that isn't a row at all is named before one of a wrong kind, though that's in an earlier log, since the rows are all read before any is judged (cl-rp1/879#6). Both are still refused, one at a time, with nothing changed.
- **`PageRow`'s values are JSON's,** where they were `unknown`, as `store-interface` has no smells.
- **Reworks:** `StoreKeeping` in the three of 2, and so what SQLite and Evolu give; the 36 files; `adapters`.
- **Adds:** `CopiesItself`, `KeepsPages`, `PagesOfRows` moved, `WriteUndoingStore`, `LineUnreadable`, `StoreUndoFailed`. **Takes out:** the store's names from `dalbo`; slice-063's list, and what reads it.
- **Tests:** those of what moves go with it, with their titles and what they expect. `dalbo`'s own tests may still use the store's package, to set one up.
- **Crosses:** slice-033d2, which changes the refusals and moves `factsCopy`: on `main` first, and the 36 counted again then. slice-062b, whose interface it changes: beside it after its first step, joined before either's hand-off. slice-063's list, which it empties and takes away. slice-057m, which cleans `pages/` and `commits/`: whichever is second counts again.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`, beside slice-062a's line: "All three stores give it." `docs/guide/stores.md`: "What only some stores can do, a list of migrations, a copy of itself, pages, a write undone, is an interface of its own, and a store gives the ones it has." In `docs/guide/style-guide.md`, slice-063's line ends at "held by `part-rules`." `packages/store-json`'s README: "What `dalbo` asks of it is in `packages/store-interface`."

## Implementation steps

1. The interface: 2, 5 and 7, with SQLite's and Evolu's side of 2.
2. Where the store is (4), and the words of pages (8): moves alone.
3. The JSON store's side, and the files that take its errors and its writes.
4. Pages (3) and the checkpoint (6).
5. The plain strings and numbers of each file edited, to none, and the docs.
6. With slice-062b in, and the list empty: the list taken away (9), in a commit of its own.

## Validation

- **By a search,** `dalbo-store-json` is in no file of `src/` or `bin/` outside `adapters`.
- **Every test passes with the title and the expectation it had,** and `pnpm tests:kept` finds none gone.
- **On a throwaway trio, before and after:** `init`, writes, `facts migrate` from an old one, `facts copy`, `facts export` and `import`, `pages render --check`: the same printed, and the same bytes in every log and page.
- **A row that doesn't read, and a line that isn't JSON:** `MIGRATE_ROW_INVALID`, the log and the line named.
- **A migrate stopped after its journal is written,** and run again: the same logs as one that wasn't.
- **Two at once:** a write and a `pages render`, and a write and a checkpoint, as slice-033's tests have them; none lost, and no half-made write staged.
- **Evolu refusing in a trio:** the JSON store's write undone. **That undo failing too:** `StoreWriteError`, saying that the JSON store may hold them, in today's words.
- **The JSON store's own write failing, and its own undo:** `StoreUndoFailed`, in today's words for `JournalLeftError`.
- **A write stopped after its journal, then `facts migrate`:** its rows are there.
- **An Evolu database that can't be read,** through `facts copy` and an ordinary command: said as Evolu's, and never as a line of a log.
- **A page's text is made from SQLite's rows alone,** with no JSON store, the same as the file's: a test, as nothing asks it yet.
- **The trio given a store that can't undo its write** doesn't compile: a test of types.
- **With the list gone,** an import of a store's package planted in `commands` is refused by `part-rules`; and with a `part-rules.approved.json` that names it put back, it's refused still.
- `pnpm check`.

## Timings

None: nothing it does is changed. `DALBO_TIMINGS=1` on `slices` and on a write, before and after, said at the hand-off.

Twelve runs of each by turns, on one throwaway trio, at `8a78b56b4`, the middle one, in ms: `slices` 526 by `main`'s and 556 by this one's; `slice add` 650 and 706. The least were 394 and 386, 526 and 496. Of a `slices`, the stores took 91.0 and 90.4. The machine was busy, and the difference is less than one run's from the next.

## Verification record

| Step      | Commit      | Verified by | Came back                                                                                                                 |
| --------- | ----------- | ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| 1         | `959f0f426` | cl-vk7      | the interface, with SQLite's side of it                                                                                   |
| 2         | `f2a31ec8b` | cl-vk7      | moves alone                                                                                                               |
| 3, 4      | `716a485a0` | cl-vk7      | `dalbo` names the JSON store in its adapters alone                                                                        |
| 5         | `05f43df84` | cl-vk7      | the docs, a page from SQLite's rows alone, and the trio's store that can undo                                             |
| all but 6 | `8e265cb8a` | cl-vk7      | `dalbo`: integration, 336; property, 101; twelve features, 269 passed and 679 for other set-ups. The stores together, 357 |
| all but 6 | `8a78b56b4` | cl-vk7      | the 47 static checks; `pnpm quick`: 4,441 unit tests, 100% covered. Only a unit test changed since the row above          |
| 6         | `82a15dd59` | cl-vk7      | the list taken away, on the join with slice-062b and the next candidate's branch                                          |
| the join  | `119f40ac6` | cl-vk7      | slice-062b's last mends merged in; what's run on the head to land is in its hand-off                                      |

**Faults planted: 33, one at a time, in throwaway copies of `a60c27148`, `79e89aa2e` and `534b1f823`.** 31 fail a test, six of them, #5, #8, #9, #11, #19 and #29, only once one was written. **#22,** migrate given no hold, is refused by the type check. **#33,** `pages render` asking what's configured by another way, changes nothing `dalbo` does with today's stores, so it has no test: the one written for it was wrong, failed on the right code, and is taken out.

## What went differently from the plan, and why

- **The two errors' names end in `Error`,** `LineUnreadableError` and `StoreUndoFailedError`, where the contract had `LineUnreadable` and `StoreUndoFailed`: the lint asks that an error's `name` is its class's, and that a class of one ends so. slice-062's `StoreListDiffersError` did the same. For the contracts on `records`.
- **A page row's values are `FieldValue`, a field's,** where the contract had JSON's type: that one's lists and objects can be changed, which the lint refuses, and no fact has either, as `fieldKindOf` throws on a field that isn't text, a number, or yes or no.

- **Four tests' titles are gone,** where Validation had none going:
  - `migrate.test.ts`, "refuses one holding a row this dalbo doesn't read": two now, a row of no kind and a line that isn't JSON, by real lines of a log where the fake made the refusal up;
  - `store-json`'s `jsonRewrite.test.ts`, "is refused for %s, its line named and nothing written": moved to `tests/unit/keeping/`, with the code, its title kept. Of its three cases, the row the rewriter can't read is in `dalbo`'s `rewrites/jsonRewrite.test.ts`, as `dalbo` judges that now;
  - `store-json`'s `pageWords.test.ts`, "write none for nothing, …, and anything else as its JSON": moved to `dalbo` with the words (8), without its last part, as no field is anything else;
  - `store-sqlite`'s `sqliteKeeping.test.ts`, "once it's brought up from nothing": "once it's made for somebody to write" now, by `madeFor`, which is what makes a store.
- **`dalbo-store-json` uses `dalbo-store-interface`,** which the plan doesn't name: a package of ours, for its reviewer to approve.
- **A line that's in the JSON store's logs twice gives its row once,** `eachOnce.ts`, where it gave it twice, and a page showed it twice: found in cl-rp1's review, and the contracts on `records` say so. Two lines with one id and different fields are both given still, and nothing says so: backlog item 387.
- **No whole `pnpm check` on the join,** where step 6 had one: the candidate's comes straight after it (cl-ops1/1331).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed; the first draft, from every import of the 36.
- **2026-12-28:** what a page says is apart from keeping it as a file, by devalbo: "yes".
- **2026-12-28, the second draft:** its contracts, over slice-062b's as approved; `pagesLeft` and `sliceFolderOf`, which the first had missed.
- **2026-12-28, the third draft:** cl-vk7/789's four and cl-rv1/963's three. `CopiesItself` and `at` stay in this slice, as slice-062b is approved.
- **2026-12-28, the fourth draft:** cl-rp1/879's four.
- **2026-12-28:** approved by devalbo, "yes", walked through the three contracts first.
- **2026-12-29, the fifth draft, approved by devalbo, "yes" (ask 243):** slice-063's list taken away as the last step (9), by devalbo's word on approving it, as cl-vk7 proposed (824). Nothing else is changed. The one approved is `reviews/design/plan-fourth-approved.md`.
- **2026-12-29:** built, all but step 6, and handed to cl-rp1 by the short list.
- **2026-12-29:** joined with slice-062b and the next candidate's branch, and step 6 done; cl-rp1's findings mended (cl-vk7/854, 857), and slice-062b's last mends merged in.
- **Next:** cl-rp1's yes to the joined head, then the candidate.
