# slice-033b's implementation: how `records checkpoint`, and the render that shares the lock, are built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How [the design](../../../plans/slice-033b-records-checkpoint.md) (`2f865059`) and its [contract](contract.md) (at `403b5040`) are built. Branch `slice-033b.implementation`, from the slice's branch with slice-033a merged in; it lands with slice-033. Written 2026-12-22 from the code at `925b2285`, and read again the same day against slice-033a's build at `7ea47d0f` brought up to the contract as cl-albo1's msgs 805 to 824 have it, and to cl-rv1's review, msg 349.

## Aligned with the code at hand

- **Soul:** `dalbo`, its principal. Held to there: as slice-033a's plan says; and here above all, no test runs real git, and a page is never half written.
- **Capability:** git run by hand, in a scratch repo, for case 23: allowed there, never in a test. A copy of the shared store for the timings: a read, copied to a scratch folder.
- **Understanding:**
  - **Where the minute goes:** `everyPage` calls `pageText(page, rows)` twice a page, three times for one it writes, and each call parses every row of the store again (`slikRowsOf`, or `viewsOf`). `pagesTouched` parses them once.
  - **The whole render is under one hold:** `everyPage: (check) => locked(() => everyPageIn(…))`.
  - **The stale list is written whole** from what one render refused (`named(ops, files, left)`), so a name put there by a write in between would be lost, once writes can come in between.
  - **A write names its pages stale before its facts, and takes the names out after,** under the lock throughout. So a name in the list means a write that stopped partway, or a page kept by hand.
  - **The judging is a command's,** `judgedFor`: a look, then `judge` against the repo's id and the stores it opens. `openJson` is given only what came of it, so `stillCurrent` has to be made where both are known.
  - **`judgedFor` looks for a rebuild stopped partway first,** `partwayIn`, which no `StoreVersion` says. So `stillCurrent` is `judgedFor` asked again, whole, and gives `STORE_PARTWAY` as an open does.
  - **What the staging can't afford under its hold:** timed on the records' own store, 13,656 rows and 1,995 pages, with the machine at load 83: the logs read 0.04 s, the pages the rows touch worked out 0.34 s, every page's file read 0.34 s. The last two together would pass the half second.
  - **And git's own part,** in a scratch repo of the records' files, load 56 to 59: `add` of 300 changed files 0.49 s, of 2,000 3.1 s; `write-tree` 0.15 to 0.4 s; `status` 0.04 s. The last twelve commits on `records` hold 3 to 211 files, but for one of 1,696. So a checkpoint after every page has changed holds the lock for seconds; no other does. Most of it is git writing each file's object: written ahead of the lock, `hash-object -w`, the same `add` took 0.09 s and 0.59 s. The design stays (cl-albo1's msg 813): half a second is an ordinary checkpoint's, some 200 files.
  - **The pages to leave out are found among those git says have changed,** a few, so no other page's file is read under the hold. Not in the stale list: a page somebody makes their own between the render and the staging isn't named there (cl-rv1/349#5).
  - **A write killed partway leaves `<file>.writing`,** beside what it was writing and before its rename (`node/fileOps.ts`), so `store/` can hold more than its logs, the journal and the stale list (cl-rv1/349#1).
  - **A journal a newer dalbo left is taken for torn, and removed, its facts with it** (cl-rp1/245#1): so `stillCurrent` comes before every replay. **`openJsonStore` replays one too, as it opens and before each `list`,** after the command judged and perhaps after a wait for the lock: before any hold the contract names, and `pages render` and a checkpoint go through it.
  - **The JSON store's root is a real path,** `init` makes it so, and so is git's top, so a page's path from the top is the one with the other taken off its front.
  - **`printRendered` orders by path already,** so pages found in byte order change nothing printed.
  - **Seemed wrong, now settled** (cl-albo1's msg 774): the folders over their limits, moved by the patch; and a write killed before its pages, which the staging now finishes, case 27.

## Where it lives

| Module                                                              | Holds                                                                                | Depends on                    |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------- |
| `src/facts/json/pages/pagesWritten.ts`, `pageWords.ts`              | moved: a write's pages, `written`, `mayWrite`'s use                                  | as now                        |
| `src/facts/json/pages/pagesMade.ts`                                 | `pagesMade`: the rows gone through once                                              | `src/pages/`                  |
| `src/facts/json/pages/nextOfTurn.ts`                                | `nextOfTurn`, pure                                                                   | the contract                  |
| `src/facts/json/pages/pagesShared.ts`                               | `everyPageShared`, `staleSettled`                                                    | the three above, the journal  |
| `src/facts/json/pages/pagesStaged.ts`                               | `stagingOver`: what the staging does before git, under its hold                      | `pagesShared.ts`              |
| `src/commands/store/judged.ts`                                      | `stillCurrentBy`, `StoreMovedOn`                                                     | `judgedFor`                   |
| `src/commits/checkpoint.contract.ts`, `checkpointWords.contract.ts` | the contract's                                                                       | facts' brands                 |
| `src/commits/checkpoint.ts`                                         | `recordsCheckpoint`: the steps                                                       | `Checkpoints`, the JSON store |
| `src/commits/checkpointRefusals.ts`                                 | each refusal's words, a name shown on one line, ten and the count of the rest        | the contract                  |
| `src/commits/checkpointCli.ts`                                      | the parser, what it prints                                                           | the catalog                   |
| `src/commits/gitCheckpoints.ts`                                     | `gitCheckpoints`, over `Processes`: the table's commands, a function each            | `Processes`                   |
| `src/commits/gitStatus.ts`                                          | `status --porcelain=v2 -z` read into the branch, what's staged, what's changed: pure | the contract                  |
| `tests/helpers/git/`, `tests/helpers/pages/`                        | `memoryCheckpoints` and its `GitByHand`; `manyPages`                                 | the contract                  |

**Counts,** with both patches applied by `git apply`: `src/facts/json` 11, its `pages/` 6, `src/commits` 5 and then 8, `src/adapters` 12 as now, `src/commands/store` 12 as now, so `stillCurrentBy` goes in `judged.ts`, `tests/helpers` within its most. `tests/unit/facts/json` is at 12, so `pages.test.ts`, `pageWords.test.ts` and `pagesWritten.test.ts` go in its own `pages/`, with my new ones, in part 1. `gitCheckpoints` is exported from `commits/checkpoint.ts`, where the contract has it, and written in a file of its own.

## The functions

```ts
pagesMade: (rows) => readonly PageMade[];
nextOfTurn: (seen: TurnSeen, sharing: RenderSharing | null) => TurnNext;
everyPageShared: (ports: SharedRenderPorts, files, check) => Promise<PagesFound>;
staleSettled: (ops, files, { written, refused }) => Promise<void>;
/** The judging an opener opened by, asked again; `StoreMovedOn` with its refusal when it's refused. */
stillCurrentBy: (judging: () => Promise<CommandResult<unknown>>) => StillCurrent;
/** `JsonStore.staging`: under the lock, `stillCurrent` asked, a journal replayed, the stale pages written; then `body`, still held. */
staging: <R>(body: (staged: PagesStaged) => Promise<R>) => Promise<R>;
/** Every page the rows make now, the sliks' only with `sliksPages` on. */
interface PagesStaged { readonly pages: readonly PagePath[] }
/** Pure: no file of the store's own but its logs, none ending `.writing` at the root or under it, no page in `kept`. */
mayStage: (files: JsonFiles, top: FilePath, kept: ReadonlySet<ChangedFile>) => MayStage;
/** One turn: under the lock, pages of one folder written till it says stop. */
turnTaken: (ports, files, made: Made, left: readonly PageMade[], emptyTurns) => Promise<TurnDone>;
/** git's status, pure. A name is a `ChangedFile`, any character in it. */
statusOf: (output: ToolOutput) => GitStatus;
/** Those of `changed` under a path asked for that `may` allows. */
pickedOf: (changed, paths, may) => readonly ChangedFile[];
gitCheckpoints: (processes: Pick<Processes, "run">) => Checkpoints;
recordsCheckpoint: (ctx, from, args, asked) => Promise<CommandResult<CheckpointMade>>;
```

- **`nextOfTurn`, whole,** the first that holds: the logs changed, and `emptyTurns` 2: `make them held`; the logs changed: `make them again`; none left: `done`; `sharing` null: `write a page`, whatever the folder, since a hold given is one go (cl-rp1/250#2); none left in this folder: `let go`; no page written yet this turn, or under `holdAtMost`: `write a page`; else `let go`. **A page refused, kept by hand or not writable, is done with:** out of `left` and `leftInFolder` as a written one is, or its folder would never end.
- **`staging` is the store's own,** on the one the render was made through: it's opened, judged and recorded once, and its `locking` takes the folder's lock again. It keeps the logs' text and the pages of the last render: the text the same, the pages are those; changed, they're worked out again from the rows. With `sliksPages` off the sliks' pages aren't among them, as the render doesn't look at them then: one is staged only inside a folder named.
- **`pickedOf` by a set and a file's parent folders,** not each path against each change: a checkpoint asks for some 1,800 pages.

## The parts, in order

Each a commit or more, each compiling, its unit tests at 100%.

0. **The stubs, with the folder moves in them:** the patch applied over slice-033a's, `sizes`, `exclusions` and `secrets-scan` run.
1. **The pages made at once.** `pagesMade`: `slikRowsOf` and `viewsOf` once, the slices' rows grouped by their page's slice, each query given those in place of every row. `pageText` stays, over the same queries, so the two can't differ. `everyPage` uses it, still under one hold. **Timed alone here,** `pages render --check` on a copy of the shared store, before and after, and its answer the same.
2. **`staleSettled`,** and `everyPage` through it: names taken out and put in, the list read again. **A page named and found right already counts as written** (cl-rv1/349#2): its name goes in the first turn that finds the logs the same, and with no page to write a turn is taken for the names alone.
3. **`--check` let go early:** the rows and the pages read under one hold, compared after.
4. **The render that shares the lock.** `nextOfTurn` as a table of cases; then `everyPageShared`: under a hold, `stillCurrent` asked, a journal replayed, the logs' text and the rows read, let go; the pages made and compared; a turn a folder. Each turn asks `stillCurrent`, replays a journal, compares the logs' text, then writes. The page a turn is writing is read again before it's written, as `written` does now, so one kept by hand since is seen.
   - **`stillCurrent` is each opener's own judging, asked again,** and goes by `StoreChoice` to the JSON store, beside `held`. Everything that opens one, searched for:
     - **`withOpened`,** which every command but these goes through: `judgedFor`.
     - **`facts copy`,** both ways, under its hold and not: `judgedToCopy`, since it has to go on with a store lost, where `judgedFor` refuses it (cl-rp1/250#1).
     - **`facts import` and `facts export`,** which open a store they've just built apart, or put in place under the lock: one that passes.
   - **It's asked before every replay:** each hold above, `--check`'s, the staging's, and `openJsonStore`'s own as it opens and lists. A unit test each, with a journal this dalbo can't read: still there, the same, after the refusal (case 8). An ordinary write's own replay is backlog item 214's, and stays as it is.
   - **`StoreMovedOn` is caught in `withOpened` and in `copyFacts`,** each giving its `refusal`: so every command says it the same. A write never meets it here: it replays by its own way, item 214's, which will need `writeTo` and `saidAsItIs` (`parity/writes.ts`) to let it through too.
   - **`facts copy`'s two unit tests** (case 8): a store lost and a journal there, filled as now; the store moved on, refused, the journal still there. `nextOfTurn`'s table has the row for a hold given with none left in the folder.
   - **`sharing`** is null when the store was opened under a hold, and `SHARED_LOCK` otherwise.
   - `timings.ts`' `everyPage` label stays; slice-033a's four say the holds.
5. **git for a checkpoint.** `statusOf` and `pickedOf`, pure; then a function a row of the contract's table, and `memoryCheckpoints` beside them, driven by a `GitByHand`; cl-rv1's G-SAME holds it and the stand-in to one set of cases, so the fake can't drift. Busy is `index.lock` in stderr with an exit not 0. **Nothing picked, no `add`.** Any other exit is thrown with git's words.
6. **`records checkpoint`.** In the contract's order:
   1. The store judged, `JSON_STORE_REQUIRED`; the top by `ctx.code.repoRoot`, from the JSON store's root.
   2. `state`: `NOT_ON_RECORDS`, `CHECKPOINT_MERGING`, `CHECKPOINT_STAGED`. `changed`: `PATH_NOT_CHANGED`.
   3. The pages rendered, sharing the lock.
   4. **`store.staging`,** which takes the lock again: `stillCurrent` asked, which throws `StoreMovedOn` with nothing replayed, written or staged (case 8); a journal replayed; the pages named stale written, as the next write would, one kept by hand left, one that can't be written said and left stale (case 27). Then, still held: `state` again, refusing for the branch and a merge as well as for what's staged, since a commit with no paths would finish a merge begun meanwhile (cl-rv1/349#3); `stage`. Let go.
      - **Staged:** `store/`, as a folder, so a log removed is staged as removed; `by-hand.md`; its `pages`; what was asked for.
      - **Left out by `mayStage`, even inside a folder named:** what's under `store/` and isn't a log; any `.writing` at the root or under it; and a page kept by hand, unless named by itself: those of `changed(pages)` whose file `mayWrite` refuses, read before `stage` is asked. The first two, named by themselves, are `PATH_NOT_CHANGED` in step 2.
      - **Each page said once:** `said` is once a command already, by its words (`saidOnce`), but one page can fail for two reasons, so the store keeps the pages it has spoken of.
      - **A root in no git repo,** or not under the top git gives, is thrown, saying both.
      - **A unit test of its own that this is under the lock** (the reconciliation's G1): `stage` asked while a write waits, and the write let in only once it has answered. No scenario shows it.
      - **And one a file `stage` is given,** for a `.writing` of each kind: the journal's, the stale list's, a log's and a page's, each left out, and `mayStage` a table of names.
   5. `commit`, given the tree. `changed`: nothing taken out. `refused` or `busy`: `unstage`, and what it said.
   - Its own run waits in the pending file, as a read's: it writes no fact.
7. **Its words:** the entry, the parser, each refusal, `RENDERED_LINE` only when a page was written.
8. **No stub left:** nothing in `src` calls `notBuilt`, held by a check.
9. **By hand,** in scratch folders: case 23, real git, 50 checkpoints while another process writes; case 24, on a copy of the shared store. A script of each kept in the slice's `checks/`.
10. **The docs, and the hand-off.** The whole `pnpm check`, `main` and the slice's branch merged in.

**The order's why:** 1 alone, so its time is read alone. 2 before 4: the list written whole is a fault only once the lock is let go.

## Words, in docs

| Doc                                                                                         | What                                                                                                                                                                           | Part |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| `docs/guide/commands.md` (`records`)                                                        | `records checkpoint`: built, its options, refusals and odd values; `pages render` shares the lock, and refused partway may have written some pages, where it wrote none before | 4, 7 |
| `docs/guide/processes/records.md` (`records`), Checkpoints                                  | the block is one command; "no dalbo command running" goes, for a checkpoint alone                                                                                              | 10   |
| `docs/guide/stores.md` (`records`)                                                          | the render's turns, what holds the lock throughout, and what a render refused partway leaves                                                                                   | 4    |
| `packages/dalbo/README.md`                                                                  | the command; `src/facts/json/pages/`, `src/commits/`                                                                                                                           | 1, 7 |
| `AGENTS.md`: "committing `store/` and the pages is the maintainer's, with no dalbo running" | the last words, once it lands: cl-albo1's file, so the words go to them                                                                                                        | 10   |
| The data pages, the concepts                                                                | none to change: no fact is added                                                                                                                                               |      |

`records-checkpoint.feature` is cl-rv1's.

## Before handoff

- **Searched for what it changes:** every test naming `everyPage`, `everyPageIn`, `rewritePages`, `pages-stale`; the integration and property tests that render; `Context` or a `JsonStore` made by hand anywhere but the fake (`adapters/timings.ts`, `tests/seams/looks/partsInMemory.ts`); each caller of `openJson`, nine now; the catalog's counts of commands and codes.
- **Each suite at each part that touches the pages,** property and scenarios too.
- **Tried by hand** besides 23 and 24: a render of a copy of the shared store while another process writes to it, each write's wait printed, none near ten seconds; a render killed partway, then another.
- **Timings:** `pages render --check` (57.4 s before) and `pages render`; the staging's hold, with the logs the same and with them changed since the render, `stillCurrent`'s own time in it and at each turn (cl-rp1/250#3), and git's `add`, of some 200 files and of every page; the whole command. On a machine at rest, its load said beside each.
- **The risk:** part 4 lets writers in where none could be. What holds it: a turn that finds the logs changed writes nothing, and every page a write touches is that write's own. The one I'd ask cl-rv1 to read first.
