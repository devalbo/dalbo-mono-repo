# slice-033b's verification: what shows a checkpoint commits the store whole, and a render lets others in

**Its kind first:** a feature, `records checkpoint`, and maintenance under it: `pages render` made fast and made to share the lock, with nothing it prints or
writes changed. So the checks are of what's in the commit; of what's left after each refusal; and of the render, that its pages are the same, that others
get in, and that no older page is ever written over a newer.

Template: verification, version 9, 2026-12-21T14:30Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the plan `2f865059` and [the contract](contract.md) `e22c9a1f`, its code `69bcefb7`, words
`007b1161` and stubs `f362d549`, cases 1 to 27. Not from the implementation plan, which I haven't read. The tests were read at slice-033's build, `925b2285`.
It's built on slice-033a, whose reconciled head is merged in before the build; this was read against that at `269797c4`, and is read again at the head that's signed off.

## The tests already in the area, read

- **Replaced:** none.
- **Extended:**
  - `tests/integration/steps/standInGit.ts`, which answers `ls-files` alone, for the secrets scan. It gains an index, by the contract's table of commands; what it
    answers now stays word for word.
  - `tests/integration/commandsRecorded.test.ts`, R1, which runs every command `help` names, on a SQLite store: `records checkpoint` with what it needs to end. It's
    refused `JSON_STORE_REQUIRED` **before git is asked anything**, or a test would run real git. So a `git` that fails the test if it's run goes first on R1's `PATH`.
- **Leveraged as they are, and to pass unchanged:**
  - `pages-render.feature`, PAGES-01 to 07 and F1 to F4b: what's written, what's named, a page kept by hand, `--check`, the flags. What `pages render`
    prints and its exits don't change, so nothing here may.
  - `unit/facts/json/pagesWritten.test.ts` and `pages.test.ts`: the pages' text, the stale list, the write check.
  - `tests/integration/jsonPages.test.ts`: a page folder read-only, then caught up.
  - `facts-import.feature`: pages rendered under import's own hold, which is `sharing` null.
  - `jsonStoreBroken.test.ts`, J3 and J7: a journal replayed; commands at once.
- **To read, the builder's:** `unit/facts/json/jsonStoreStops.test.ts`, `unit/pages/flags.test.ts` and `unit/adapters/timings.test.ts`, which call `everyPage`.

## What's new, and where it's tested

| What the design adds or changes                                             | Covered already, by   | Where it's best tested, and why                                                   |
| --------------------------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------- |
| `PagesMade` gives what `pageText` gives (case 1)                            | golden pages, a few   | Property: rows by seed, every kind of page                                        |
| The lock let go, taken again; others get in (2 to 4, 7, 26)                 | none                  | The units', `NextOfTurn` a table; and P-RENDER, for orders nobody lists           |
| A write stopped during a render: its old page still named stale (5)         | stops, with no render | Property: every operation, not the few somebody thinks of                         |
| `--check` beside a write (6); the store moved on (8)                        | none                  | The units'                                                                        |
| One commit, what's in it, what isn't (9, 10, 22)                            | none                  | Integration: the binary, real files, the stand-in's index                         |
| A write partway, whole in the commit; one after the staging, not in it (11) | none                  | Integration: a second dalbo, held on purpose                                      |
| Ten refusals, and what each leaves (12 to 21)                               | the form              | Integration, one each; second looks, the units'                                   |
| `Checkpoints`: git's adapter and its fake in memory                         | none                  | Seams: one set of cases for both, or the units rest on a fake that isn't like git |
| Each command's words and exits (25)                                         | none                  | The units', scripted; the seams' for what they come to                            |

## Holes in the existing tests

None found that this slice should fill. **Said, not a hole:** no test runs real git, so nothing in `pnpm check` shows the stand-in is like it. H1 and H2 do, by hand.

## Acceptance criteria

From the plan's "Done when":

- **A write at the same time is in whole, or not at all:** CHECK-11a and 11b; H1.
- **The lock held for the staging alone, under half a second:** CHECK-11b, whose `slice add` could never get in if the lock were held to the commit; H3 for the time.
- **`--check` under 2 s, the same answer:** PAGES-06, P-PAGES; H3.
- **A write during a long render gets the lock before it ends:** the units', case 2; P-RENDER.
- **A write killed during a render: its page still named stale:** P-RENDER.
- **A commit refused leaves nothing staged:** CHECK-21. **Each refusal:** CHECK-12 to 21.
- **The docs:** read against the build at sign-off.

## Unit coverage, and the kinds past it

The implementation brings the unit tests to 100% of what it adds and changes. Theirs to show: cases 2 to 4, 6 to 8, and 25 to 27; `CheckpointPath` and
`CheckpointSubject`, each odd value of the contract's table; the refusals' words, ten files and `and <n> more`, an odd name shown; `STORE_LOCKED` at the staging, and the
second looks of `NOT_ON_RECORDS`, `CHECKPOINT_MERGING`, `CHECKPOINT_STAGED` and `GIT_BUSY`; case 7's name taken out with no page written. Past them:

- **Integration:** a new feature, `docs/dalbo/features/records-checkpoint.feature`, on the sets with a JSON store, but where it says. Steps in
  `tests/integration/steps/records/checkpointSteps.ts`, the stubs' own file.
- **Seams:** `tests/seams/checkpoints.test.ts`, G-SAME.
- **Property:** `tests/property/pagesMade.test.ts`, P-PAGES; `tests/property/renderShares.test.ts`, P-RENDER.
- **e2e:** none in `pnpm check`: the objective, a real checkpoint, needs real git. H1.
- **Conformance, browser, repo:** none.
- **Things at once, and kills:** CHECK-11a and 11b, each printing both sides' output when it fails; P-RENDER's stops, at an operation.

## The stand-in git

- **It answers the contract's table, and nothing else:** any other words fail the scenario, naming them. So does a path given to `commit`.
- **It keeps, in files of its own:** what was last committed, the index with each file's contents, each call as it came. `status` compares the three: the index, the
  last commit and the folder. `write-tree` is a hash of the index. `commit` runs "the hook", then keeps the tree as committed.
- **It can be told, before a run:** the branch; a merge; `index.lock` held; a hook's words; and one thing to do between the staging and the commit, at the second
  `write-tree`: stage a file, or run a `slice add`.

## A checkpoint (integration, `records-checkpoint.feature`)

- **CHECK-09:** a document named and another changed and not named: one commit, its subject; it has the document, every log, every page and `by-hand.md`, and hasn't
  the other; nothing is staged after; the line printed.
- **CHECK-10:** a page as an older template wrote it: `pages rendered again: 1`, and the commit has it as dalbo writes it now, by its contents.
- **CHECK-11a:** a `slice add` held partway, its journal written: the checkpoint waits; the commit holds that slice, in its log and its pages.
- **CHECK-11b:** a slice added as the checkpoint commits: added, exit 0; the commit holds nothing of it; the next checkpoint's does.
- **CHECK-12 to 21,** the contract's order, each with its words, exit 2, no commit made, and what's left: `JSON_STORE_REQUIRED` (SQLite's set and Evolu's), `NOT_ON_RECORDS`
  (another branch; none), `CHECKPOINT_MERGING`, `CHECKPOINT_STAGED` (that file still staged, nothing more), `PATH_NOT_CHANGED` (one not there; the journal by name),
  `STORE_LOCKED` (at the render), `GIT_BUSY`, `CHECKPOINT_NOTHING` (a second checkpoint with nothing between; no page changed), `CHECKPOINT_CHANGED` (all still
  staged), `COMMIT_REFUSED` (the hook's words; nothing staged).
- **CHECK-22:** the folder holding the store named: the commit has neither the stale list, there because a page beside it is kept by hand, nor `journal.jsonl.writing`,
  nor a page's `.writing`, each left by a write killed as it wrote that file. Each `.writing` by name is `PATH_NOT_CHANGED`. The journal itself is replayed and gone by then, so its being left out is G-SAME's, by `may`, and the units'.
- **CHECK-27,** case 27 from outside: a page left named stale by a write that couldn't write it, the folder writable again: the commit has that page as the rows make it now. One kept by hand is left out of the commit; named by itself, it's in it.
- **CHECK-27b,** the same page's folder still not writable at the checkpoint: exit 0, the page said once in the whole command though the render and the staging both
  meet it; the commit has the facts, and that page as it was; it's still named stale, and the next write once it can be written mends it.
- **CHECK-23,** past the contract's cases, its table's: a removed document, in the commit as removed; a name with a space and one beginning `:`, each that very file.

## git's adapter and its fake (seams, G-SAME)

One set of cases over `Checkpoints`, driven by a `GitByHand`, for the adapter on the stand-in, whose `GitByHand` I write, and for `memoryCheckpoints`: a new, a changed and a removed file staged; a folder; a file in a folder
also named; one `may` refuses, inside a folder asked for and by its own name, left out; nothing picked, with another file changed, gives `nothing` and stages nothing; a name with a line break not asked for,
passed over, asked for by its folder, staged; the tree the same until something else is staged, then `changed`, all still staged; busy at the staging; refused, then
`unstage`. The lists in byte order.

## The pages (property)

- **P-PAGES (case 1):** rows by seed, of every kind that touches a page, some about slices or messages not held: `PagesMade` gives the pages `pagesTouched` names, less
  those `pageText` gives null for, put in byte order, each text what `pageText` gives.
- **P-RENDER (cases 2 to 5, 8):** by seed, over files in memory, a stepped clock that each write moves on, and a lock that lets a write in whenever it's free. During one
  render, writes land, one of them stopped after some file operation, and the store may move on. The laws:
  - the render ends, by a limit on turns;
  - every page is whole. When the render ends well, each is what the rows make at the end, or named stale. When it's stopped, by the store moved on, that holds for the pages a write touched: one out of date
    before the render may still be, and named nowhere;
  - a page kept by hand is never written, and one that can't be is left as it was; each is said once, named stale, and never keeps the render from ending;
  - no page is ever replaced by one made from fewer rows;
  - no hold of the render's, the writes' own aside, lasts longer than `holdAtMost`, one page more and the stale list, but the one that makes the pages held;
  - a write that waits is let in before the render ends, where there's more than one turn;
  - a store that moved on gives `StoreMovedOn` with the refusal `stillCurrent` threw, whichever it was, and nothing is written after it's seen; so too when it
    moves on between the render and the staging, with nothing staged by git's fake; and a journal the newer dalbo left, a field more on its last line, is still there after, as it was, whichever hold saw it, the first too. That one goes in by `recordsCheckpoint`, over a fake context, so it holds however the staging is built.
    **It counts what its seeds met,** and fails when one was never met: turns that found the logs changed; those that made the pages held; writes stopped; stores moved on, with a journal left and without; names taken out with no page to write.

## The step sentences

The contract's, as they stand; the rest are `pages-render.feature`'s and slice-033's. None more needed that I can see.

## By hand, once

- **H1 (case 23):** real git, a scratch repo made for it: 50 checkpoints while another process writes; each commit's files put in a folder of their own, a JSON store over them, and `pages render --check` there: every log read, nothing stale, so
  a write's facts without its pages is caught. No journal, stale list or `.writing` file in any.
- **H2, the stand-in against real git:** the same calls, from the contract's table, to both, over one scratch folder with a file of each kind and each odd name, and once through a link to it, git's top being the real path: the same exits, and the
  same read out of each. A difference is the stand-in's to put right, or the table's.
- **H3 (case 24),** on a copy of the shared store: `pages render --check` under 2 s, its answer the same as `main`'s; the staging's longest hold by slice-033a's times, under half a second for some 200 files changed;
  and for every page changed, timed and said.
- **H4, each fault planted at sign-off:** `add --all` (G-SAME); the lock held to the commit (CHECK-11b); the journal not left out (G-SAME); `store/` staged whole, a `.writing` file with it, and a page's `.writing` let through (CHECK-22); a journal replayed before `stillCurrent` is asked (P-RENDER, the units'); the staging outside the lock (the units'); the second `write-tree` gone
  (CHECK-20, `CHECKPOINT_CHANGED`); the pages named stale not written at the staging (the units', 27); no `unstage` (CHECK-21); the logs not compared at a turn, and the stale list written whole (P-RENDER); a page made by an index that
  misses a kind (P-PAGES); the lock let go within a page (P-RENDER).

## What it changes that it didn't say

To be read at sign-off. What I'd look for:

- `pages render` can now leave some pages written when it's refused partway: anyone who took a refusal as "nothing written".
- `everyPage`'s callers: `facts import` and the timings' line of that name.
- A command that runs `git commit` itself: the repo's hooks run, with dalbo's environment.

## What "done" means

- Every check above built, passing on the head handed off; each seen failing at `not built yet`, and on a planted fault.
- PAGES-01 to F4b pass with no change to what they say.
- The seams and both properties tried on a stand-in I write from the contract, before the hand-off.
- H1 and H2 run before the sign-off, since they alone touch real git.
- The sign-off in the slice's `reviews/sign-off/by-cl-rv1.md`, naming each run.

## Amendments

1. **2026-12-22, from cl-albo1's msg 775,** before the hand-off: case 27; the checkpoint in `src/commits/`; no new helper in `tests/helpers` itself: `manyPages` in `tests/helpers/pages/`. CHECK-27's page may be written by the render before the
   staging is reached, so it shows what the commit holds, and the unit test alone shows which step wrote it.
2. **2026-12-22, from cl-albo1's msg 782,** before the hand-off: the staging judges the store's version under its hold before it writes a page (case 8), so P-RENDER may move the store on there too; that moment
   can't be made from outside the command, so no scenario has it. A page that can't be written is said once and the checkpoint goes on (case 27): CHECK-27b. Faults to plant at the sign-off: the version judged by the
   render alone; that page dropped from the stale list; said twice.
3. **2026-12-22, from cl-albo1's msg 802,** before the hand-off: the plan at `2f865059`, whose state alone changed; the contract, code and stubs are as they were. `adapters/node.ts` and `ports.ts` will be at their size
   limits, so no check here asks for anything more in either. A checkpoint's own run waits in a file of its own since slice-033a, so CHECK-09 finds the store clean after it by git's `status`, and never by the pending file's name.
4. **2026-12-22, from cl-vk7's msg 310 and cl-albo1's msgs 806 and 808,** after the hand-off, `763afc12`: the contract at `00eaeb8e`. **Put right:** CHECK-27, a page kept by hand left out; CHECK-22, which couldn't fail for the journal; P-RENDER's
   second law, too wide for a render rightly stopped, and its longest hold; P-PAGES' pages and their order; G-SAME driven by `GitByHand`; the stand-in's top folder a real path. **Added:** case 8's `STORE_PARTWAY`, the units' to make, P-RENDER holding that
   whatever `stillCurrent` threw is what's given; the staging outside the lock, in H4, for cl-vk7's unit test; and, from my reading of cl-vk7's plan, pages kept by hand and not writable in P-RENDER, and the `.writing` file in CHECK-22.
5. **2026-12-22, from cl-rp1's msg 246 and cl-albo1's msgs 814, 816 and 818,** after the hand-off, `556864dc`: the contract at `e6227c7b`, agreed by cl-rp1. `may` in place of `but`; a page's `.writing` in CHECK-22, and each by name; H3's half second for an
   ordinary checkpoint; the second looks at the branch and a merge, the units'; `stillCurrent` asked before a journal is replayed, so P-RENDER leaves some of a newer dalbo's (#1). **From cl-rp1's review:** P-RENDER counts what it met (#3), and H1 holds each commit's pages to its logs (#4).
6. **2026-12-22, as the checks were built,** before the hand-off: the stand-in git is in `tests/helpers/git/standIn/`, not in `standInGit.ts`, which stays as it was for the secrets scan; the properties are in `tests/property/json/`, with
   `jsonListsBack.test.ts` moved in beside them, `tests/property` being at its limit. **CHECK-17** also holds that no page changed, since a render that took no lock passed it. **CHECK-23** has a name with a `*` too. **Not shown by any check of mine:** git busy at `git commit`
   itself, after the look at the tree, which no `GitByHand` can bring about: case 25's scripted answers. **T-TOLD's row** for a hold passed in, promised in slice-033a and never built there, is here.
7. **2026-12-22, from H4 at `37fa2a9c`,** after the hand-off: **CHECK-27b** said more than it checked. Its last write touched the page it says is mended, so a page dropped from the stale list passed; it's a write to another slice now. And it counts how often
   the page is said. With `oncePerPage` alone taken out it still passes, rightly: `saidOnce` drops the same words said again in a command, so what `oncePerPage` adds, words that differ, is the unit test's.
