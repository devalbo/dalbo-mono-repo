# slice-062e: no ordinary command, page, message or setting knows which store it has

Branch `slice-062e-no-store-known`. Decided by devalbo.

Affects: `packages/store-interface`; `packages/store-sqlite`, `packages/store-evolu`, `packages/store-json`: each says what a failed write was; `packages/dalbo`: `src/commands/signed`, `src/recording`, `src/pages`, `src/sliks`, `src/workspace`, `src/facts/parity`, `src/adapters`; `packages/limits`' part rules

**State: approved by devalbo, 2026-12-29T16:48:35.088Z, "yes for 62e plan and contract" (ask 270): the sixth draft, by cl-albo1, 2026-12-29, brought up to `main` at `6aed73c1`, signed off by cl-rp1 (950), whose last point is in.** It takes the fifth's place, `f81f1c8c`, which had what cl-rp1 (947) and cl-vk7 (889) found: a store's name is given to a command in an object, so that deciding by it is caught by the compiler too. slice-062e, `cIUIy2C3`, a subslice of slice-062. What done means is agreed (devalbo, 2026-12-29T13:36:55.886Z). Built after slice-062d and slice-070a, and before slice-062f, which does the same for the commands that make, bring up and copy stores.

## Why this slice

A command is meant to run the same on one store, any two or all three. Most do. But where a write fails, where pages are kept, and where a waiting run's row has got to, the code still asks "is it SQLite?" or "is it all of them?". slice-049 takes `dalbo` apart next, and each part moved out would take those questions with it.

## Interview

- devalbo, 2026-12-29T13:23:09.636Z, to cl-ops1: "non-store code should not be aware if they're talking to the single store or 3 store or any combination of pairs store".
- The same day: "where are we on the combined store implementing the store interface soo all calls into a store don't distinguish a store type".
- The same day: "yes, business/app logic should ask for store features (which is a bit of a smell, but i can't see a way around it for pages for now) if it needs them".

- 2026-12-29, about 16:19 UTC, approving that SQLite's list error says its store (ask 267): "i am fine with adding store's name to contract, but we need to detect misuse in future logic like VCS interface".

## Goal

What a command needs to know of its store, it asks the store; and a check fails where one asks which store it is.

## Done when

- [x] **No ordinary command, page, message or setting asks which store it has, or how many:** the same code runs on one, on any two and on all three.
- [x] **What it needs, it asks of any store,** as "do you keep pages, and where?", and a store that doesn't says so.
- [x] **A check fails anywhere that asks.** Till slice-062f, it lets by the commands that make, upgrade and copy stores, by name, and nothing else; `pnpm dalbo:dev`, which makes one, among them.
- [x] **What people see is the same as before.** A refusal, a trouble report and a write's own line still name the stores, in words the store gives.

## Design and contracts

Contract: [storeSays.contract.ts](storeSays.contract.ts).

### The subslices

This is one. A builder, and a reviewer who isn't the builder. The check's tests (6) are written by somebody other than its builder.

### The design

1. **An opened store says how far a write goes: `writesTo`.** Each store says its name and whether it keeps pages. **What it doesn't reach, `lacks`, is added by what opens it, in `facts/`,** from the workspace's config: a store opened alone can't know of others, and its own tests make up no workspace. A command gets all three. `intoOf`, which asks whether the store is `parity`, goes, and so do `kind` and `holds` from `Writer`, but for what slice-062f's commands still take. `sliks tx` asks `pages` in place of looking for the JSON store among the names.
2. **A write that failed is put to the store: `writeFailed(thrown, me)`.** It gives which store refused, where, what each has, and what's to be done. **Asked of the store, and not carried by the error,** since much of what's thrown is SQLite's, Evolu's or the computer's own, and would have to be wrapped at each throw.
   - Each store answers for itself: what `writeWhere` in `signed/faultWhere.ts` has for it moves to its package. **Each package gives that half as a function too, `failedWhere`,** since `facts copy` can fail at a store that's only being made, with none open to ask. `copying/stoppedRefusal.ts` has it by a port in `adapters/`, till slice-062f.
   - **What names no store moves to `store-interface`, beside the words for where:** `SQLITES`, which says only "its one database, nobody's", as `ONE_DATABASE`; `fileWhere`; and `evoluWhere`, which reads `StoreUnreadableError`, there already. `store/refusals.ts`, `init/fileRefused.ts`, `setAside.ts`, `lockedWords.ts` and `evoluRefusal.ts` take them from there.
   - The stores together ask whichever refused, and add what the others have, which `leftBy` works out now.
   - `signed/` keeps what isn't a store's: how many rows of which kind, the row refused, and the command to type. **The store gives the reason, and the command its own words,** so no store knows a command's name.
   - **Two things are never put to a store:** `ConfigInvalid`, the workspace's own, which `signed/` answers first, as today; and what was thrown that's no `Error`, which `signed/` makes one of first. A word off the repo's list and a refused label are put to it, and it says of them what's said today: every store it was for, no place, and run it again.
   - **It's asked only of a write that wasn't kept.** A store can fail as it closes, once the write is in; the command knows that by its own `wrote`, as today, and says it was kept. Asked then, a store could say to run again what's written.
3. **A gap says who can copy it over: `copiedBy`.** Anybody, or the fact's author alone, as Evolu's is. `copierOf` asks that, and no longer whether it's missing from Evolu.
4. **`StoreUnwritableError` says which store it's of.** It's SQLite's alone today, and `lockedWords.ts` says so for it. A list that differs is the other: slice-062d gives it its store, and `setAside.ts` reads it here.
5. **Where the workspace's records are is one question, `recordsFolderOf`,** in `facts/layout`, answered from the store's config: a folder, or none. Settings, message boxes and the checkpoint ask it. It's the JSON store's root today, and only that function knows so. **The store that keeps pages is opened by one port, `openPages`,** or there's none; it opens that store alone, as now, so another store's damage stops no page. `pages render`'s refusal keeps its words.
6. **The check, `store-named`, is a rule of `part-rules`.** Outside the folders its table lets by, these fail, each with its line: a store's name as a value (`"sqlite"`, `"evolu"`, `"parity"`, `"jsonl-fs"`, `JSONL_FS`); a call to `openJson`, `openSqlite` or `openEvolu`; and `jsonRootOf`, `jsonRootIn` or a judged store's `jsonRoot`, which ask for the JSON store with no name written, so that `recordsFolderOf` stays the only one that knows. **What it can't see is `stores.length === 1`,** which asks how many: that's held by review, and the one place that asks it outside the table, `refusedFault.ts`, goes. **A name as a key fails too,** `{ sqlite: … }`, since a table by store decides by it; but in `recording/usage`'s two files, where `sqlite` is a lock's name, a row that stays. **A name within a sentence passes.** A kind of problem is named `sqlite` too, SQLite's own error number, and is in reports already: `recording/trouble/problems.ts` puts words to it, and that moves to `store-interface`, beside the kinds of problem, so the rule needs no exception. The table's rows, each with why:

   | Let by                                                               | Till       | Why                                                                                   |
   | -------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------- |
   | `src/adapters`, `src/facts`                                          | slice-062f | they open the stores, and hold the stores together, which slice-062f makes a package  |
   | `src/commands/store`, `src/commands/copying`                         | slice-062f | they make, bring up and copy stores; and every command opens its store by `judged.ts` |
   | `src/cli/initCli.ts`, `src/cli/factsCli.ts`, `src/cli/migrateCli.ts` | slice-062f | they say what those did                                                               |
   | `src/recording/usage/lockTimes.ts`, `lockTimings.contract.ts`        | it stays   | `sqlite` is the name of a lock there, and not of a store                              |
   | `bin/dev.ts`                                                         | it stays   | it types `init` as a person would, and somebody has to say which store to make        |

   **The compiler catches what has no name written,** as `STORE_FILES[store]`: every store's name that a command is given, by `writesTo` and `writeFailed`, is a `StoreNamed`, an object, so a comparison with a word, a `switch`, `includes` and a lookup by it are refused. **Two of them are never compared with each other by `===` either,** since two objects read apart are never the same, and that compiles: `namedInBoth`, in `store-interface`, gives what's in both of two lists, by `shown` (cl-rp1/950). That's how slice-066 has it for version control. An error's own `store` stays text, and only the store's package and `facts/` read it, to answer `writeFailed`; the two errors said for every command, of 4, give it on as a `StoreNamed`. **Left for a review:** taking the text out, `shown`, and picking at its letters. _Not taken from slice-066:_ unit tests under a made-up name, since a report's form takes only the stores there are.

   `builtKindOf`, in `commands/storeChoice.ts`, is `facts import`'s alone, and moves to `commands/store`.

7. **A waiting run's row waits till a write lacks no store.** Its line keeps the field it has, the stores still to reach, so an older dalbo and a newer one read each other's files.
   - **After a write, what's left is what the row still lacked and this write lacks too,** by `namedInBoth`; for a row that had reached none, all that this write lacks. So written alone into each store in turn, it's done at the last, as today.
   - **One thing is mended by it:** a row waiting for a store the workspace has since given up waits for ever today. That store is in no write's `lacks`, so the row is let go.
   - **A run and its measures each keep their own,** as today: a run may be in every store while its measures are in none.
   - **A row that has reached some is written again whole:** its id is the same, so where it is already it adds nothing.
   - **It's scrubbed as it's taken only while no write of it was kept,** as now. Where a write failed with some stores having it, it's put back so and scrubbed again: its id stays, since scrubbing twice gives what once does. `twice.test.ts`, which came with the relay's mend, holds that for nine lines; **this slice adds the general one,** the leak test's own lines, some with arguments left out, scrubbed twice by `scrubbedRow`, each time read afresh. **What that leaves out:** a newer dalbo whose scrub has changed may give such a row another id, and it's there twice. That's so today, and needs a failed write and a new dalbo between.

**Not here:** what makes, brings up and copies stores, and `judged.ts` and `refusals.ts` in `commands/store/`, through which every command opens its store. They ask for names in 13 lines, and opening is what slice-062f changes.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `writesTo` and `writeFailed` on every opened store; `openPages`; `recordsFolderOf`; the rule and its table. **Reworks:** the eight files of `signed/`, `signing.ts`, `render.ts` and `txCli.ts` that name a store; `problems.ts`' words, moved; what's written in the pending file, its form as it was. **Takes out:** `intoOf`, `writeWhere`, `leftBy`, `storesRefusing`, and the two questions of `Writer`.
- **Shares with slice-066,** which may be built beside it: `recording/run.ts`, `commands/storeAccess.ts`, `commits/checkpoint.ts`, `adapters/ports.ts` and `adapters/node.ts`, and `limits`' table of parts. A few lines in each, for different reasons: whichever is second merges.
- **No row, no migration, no word on the screen.** 68 scenarios have one of a store's refusal codes in them, and 148 name a store or a code: none is changed.
- **Crosses:** slice-070a, in `packages/store-json`, after it. slice-062d, whose scenarios ask the same interface: after it, and `writeFailed` is asked in its `trouble-names-the-store`.
- **Gives slice-062f:** the table of 6, to be emptied but for the two rows that stay; and the stores together answering as one store does.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`: "Outside the stores, no code asks which store it has: what it needs, it asks the store (`writesTo`, `writeFailed`), and `store-named` holds that." `docs/guide/stores.md`: "A store's name is printed, and never compared." `packages/store-interface`'s README: the two, and what each has to answer. AGENTS.md, of `part-rules`: "nor names a store as a value, but where its table lets it, till slice-062f".

## Implementation steps

1. The contract in `store-interface`; each store's `writesTo` and `writeFailed`, with unit tests; then the stores together's.
2. `signed/` asks them; `intoOf` and the rest go.
3. Pages, the records folder, the two errors, the gap's `copiedBy`.
4. The pending file.
5. The rule last, its tests written first by somebody else; then the docs.

## Validation

- **Nothing printed changes: a script runs `main`'s dalbo and the branch's beside each other,** on throwaway stores of each of the seven kinds, one store, each pair and all three. It compares all that's printed, the exit, and the trouble report with its ids and times taken out. The scenarios can't show it by themselves: 38 of the 42 lines that begin a store's refusal have a `…` in them (cl-rv1/1027).
  - **Where nothing fails:** `slices`, `slice add`, `sliks tx`, `label`, `pages render`, `records checkpoint` and `config`, each once. The checkpoint is given the scenarios' stand-in for git.
  - **Where a write fails, the cases come from the code:** each error class that the stores' packages, `facts` and `facts/parity` throw is in the table of cases, or in a list of those that a write can't meet, with why. A test holds that, so a new one fails till it's put in one of the two. Among them: a commit that failed after the others stored, and in SQLite alone; an undo that failed; the one store there is that may have it, which is told to look first; an Evolu secret gone; a log's bad line; a store closed to it, each kind; a store that's locked; a row that's refused; a word off the repo's list; a refused label; and the two that are never put to a store, `ConfigInvalid` and what's no `Error`.
  - **One difference is meant:** for a word off the repo's list and a refused label, on one store alone, a trouble report's `where` is null, where it was the database (cl-rv1/1066, cl-albo1/2462).
  - The branch is compared with its base, `935c4dc8`, and not with `main`, which hadn't slice-062d yet.
  - **A store that fails as it closes, its write kept, isn't asked,** and the refusal says it was kept.
  - **The hand-off gives the script, the commit of `main` it was run beside, how many cases there were, and that none differed.** No `.feature` file is in the change.
- **A row scrubbed twice by `scrubbedRow`, read afresh each time, is the same,** for the leak test's own lines, some with arguments left out, by seeds. **It's seen to fail at `4b79a59d4d69f758e48a243e57c41e69d0adef5f`,** before the relay's mend: a trial by `scrubLine` found 8 in 6,000 there and none after it, and with every argument given it found none in either (cl-vk7/888).
- **The pending file:** a row that reached some stores is written again, and is there once, by its id, in each; one in no store is scrubbed as it's taken, and one in some isn't. Written alone into each of three stores in turn, it's gone at the third. One that waits for a store since given up is gone at the next write. A run that's in every store, its measures in none: the measures wait, and the run doesn't. A write that failed with one store having it, then run again: it's in each once. An older file is read; and `main`'s dalbo reads a newer one. **Two of one author's writes at once,** with a row waiting: it's there once, and none is lost. Stopped between the write and the settling: the same.
- **Deciding by a name given, each refused by the compiler,** in a file of types the check compiles: `===` with a word, `switch`, `includes`, and `STORE_FILES[store]`.
- **The rule, each way:** a name as a value; a name as a key; `JSONL_FS`; a port that opens one; each of the three that ask for the JSON store's root; a name in a sentence, let by; a folder in the table, let by; and a row of the table that lets by a folder with nothing in it fails, so slice-062f can't leave one behind.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each of the six packages; `property` and `integration` in `dalbo`; slice-062d's four feature files in `packages/store-tests`, which hold every store and every set to what it owes; and the scenarios that name a store or a store's code, 148 in 19 files by a count at `a3ebef87`, and what `trouble.feature` has gained since, on every set of stores, their files run whole where that's plainer. **Every other scenario is the landing's check's** (cl-ops1/1376).

## Timings

`dalbo slices` and `sliks tx`, before and after, the middle of seven, kept and shown.

## Verification record

| Step                    | Commit                 | Verified by                                                                                                                             | Came back   |
| ----------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| 1 to 4                  | `7502b383`, `492c7251` | cl-rv1: the units of each package, whole coverage; the comparisons of the old dalbo and the new                                         | nothing yet |
| 5                       | `de9afa10`, `e6cc823a` | cl-vk7's 27 tests, written before the code was read; cl-rv1's 18 planted faults, 17 caught, and the 18th showed a line that did nothing | nothing yet |
| `main` merged in        | `c12a4c7b`             | cl-rv1: every static check, and the hand-off's list                                                                                     | nothing yet |
| Review's mends          | `1eef1084`             | cl-rv1: cl-rp1's four faults (990) planted again, all four caught by a test for each                                                    | four tests  |
| The candidate merged in | `e7306d82`             | cl-rv1: every static check, `quick`, units with coverage of `dalbo` and `limits`, `property` and `integration` of `dalbo`               | nothing yet |

**The comparison:** its scripts, and what came of each, are in `slices/slice-062e/comparison/` on `records`. On real stores, `935c4dc8` beside `de9afa10`: 1,370 commands, none different. In memory, every error at every store: 4,800 cases, 24 different, all of them the one that's meant.

**Times,** the middle of seven by turns, on a busy machine: `slices` 1.12 s before and 0.83 s after; `sliks tx` 1.44 s and 1.12 s.

## What went differently from the plan, and why

- **Deciding by a name is held by `expectTypeOf`,** in `named.test.ts`, and not by a file of `@ts-expect-error`: each of those is a code smell, and that package has none.
- **The checkpoint and `pages render` ask `openPages`,** whose store has its folder, and not `recordsFolderOf`: they open the store anyway. Settings and message boxes ask `recordsFolderOf`.
- **The check found a place the plan hadn't named,** `commands/signed/setAside.ts`, which made SQLite's path itself. Its caller, in `commands/store`, gives it the path now.
- **`ruleOutput.ts` reads two rules in one run of the lint.** It took one rule alone before; each reader names the rules beside its own, so one switched off is still refused.
- **`ProblemSaid` is out of `trouble.contract.ts`:** nothing used it once its words moved to `store-interface`.
- **Split or moved for their size:** the parser's nodes to `partRules/nodes.ts`; `builtKindOf` to `commands/store/init/builtKind.ts`; `leakLines.ts` out of `scrubLeaks.test.ts`; the three parts of `storeNamed/rule.ts`.
- **slice-066's `starts-git` names the rules beside its own too,** none, since `ruleOutput.ts` asks it of each reader: found by the typecheck as the candidate was merged in, and not by git.
- **20 titles of tests went, in four groups,** each to where its code went:
  - `where Evolu's fault was`, and `where a write was refused`, in `dalbo`'s `faultWhere.test.ts`: each store's own now, in `says.test.ts` of `store-evolu` and `store-sqlite`, and `failedWhere.test.ts` of `store-json`. That a path of the computer's is never given is in `store-interface`'s `where.test.ts`.
  - `what each store has of a write that failed`: `dalbo`'s `facts/parity/says.test.ts`, and `store-interface`'s `oneStore.test.ts`.
  - `stores and rows as a refusal names them`: the stores, in `facts/storesSaid.test.ts`. The row's test is as it was, under `rows as a refusal names them`.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29:** split from slice-062f by devalbo; what done means agreed; [the notes](for-the-design.md) and their counts; this draft and its contract.
- **2026-12-29, the second draft:** who says `lacks`; what's left of a waiting row, exact in place of longer; a run and its measures apart; a row scrubbed twice; no `writeFailed` of a write that was kept. The first is `reviews/design/plan-draft.first.md`.
- **2026-12-29, the third:** the Validation alone: what's printed is compared, by one script, and the hand-off's scenarios are named. The second is `reviews/design/plan-draft.second.md`. **The fourth:** the test that holds a row scrubbed twice, and three lines of cl-rv1's (cl-vk7/887, cl-rv1/1031). The third is `reviews/design/plan-draft.third.md`.
- **2026-12-29, the fifth:** `facts copy`'s way to ask where; `bin/dev.ts`'s row; the three that ask for the JSON root; what's never put to a store; lines with arguments left out (cl-rp1/947, cl-vk7/889). The fourth is `reviews/design/plan-draft.fourth.md`.
- **2026-12-29, the sixth:** `StoreNamed`, and a name as a key, by devalbo's word on ask 267.
- **2026-12-29:** signed off by cl-rp1 (950), and what it asked is in: `namedInBoth`. The fifth is `reviews/design/plan-draft.fifth.md`.
- **2026-12-29T16:48:35.088Z:** approved by devalbo, with its contract. In cl-ops1's build queue.
- **2026-12-29T20:27:42.663Z:** started by devalbo's word, built by cl-rv1 on slice-062d's head, `main` merged in once that had landed.
- **2026-12-29T20:55:13.730Z:** the check's contract approved by devalbo.
- **2026-12-29T22:39:36Z:** read by cl-rp1 (990): the code right, four tests wanted; written, and the candidate merged in with slice-066's steps 1 to 4.
- **Next:** cl-rp1's second look, at those four and the merge.
