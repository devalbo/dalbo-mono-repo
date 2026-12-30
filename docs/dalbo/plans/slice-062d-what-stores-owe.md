# slice-062d: what every store owes is one scenario outline, run on each through the interface

Branch `slice-062d-what-stores-owe`. Decided by devalbo.

Affects: `packages/store-tests`; `packages/vitest-preset`'s tags; `packages/store-interface`: `shared-test/`, `README.md`; `packages/dalbo/tests/`: `tags`, `unit`; the guide's pages on tests

**State: approved by devalbo, 2026-12-29T15:03:33.932Z, "yes" (ask 264): the fifth draft, by cl-albo1, 2026-12-29, read against `main` at `a3ebef87`, signed off by cl-rp1 (942), its last point in: the stores together are held to it too (cl-ops1/1343), it takes out what nothing uses (cl-ops1/1339), and cl-rp1/933's eight are in.** The third was approved by devalbo, "yes", 2026-12-28 (UTC), with its contract and `quickpickle` 1.12.0, agreed by all three readers, read against `main` at `aad5fc58` and slice-062c as it was approved. slice-062d, `jknvnaEO`, a subslice of slice-062. What done means is agreed (devalbo, 2026-12-28: "yes"). Built after slice-062c, and before slice-049's build.

## Why this slice

A command never asks which store it has, so each has to behave the same. What they owe is in about 60 TypeScript cases and in each store's own tests, each in its own way, and nothing says which command leans on what. slice-049 takes `dalbo` apart next, and has to be able to take the stores as given.

## Interview

- devalbo, 2026-12-28: "once we have all the stores behind the single interface, we should be able to create a scenario outline that exercises all the stores to the same basic expectations which we require from our different command/storage/read requirements".
- The same day: "we might be able to reorganize some test responsibilities if we can take stressed store behavior as a given".
- 2026-12-29T13:23:09.636Z, to cl-ops1: "non-store code should not be aware if they're talking to the single store or 3 store or any combination of pairs store".
- Of a guarantee: "it's basically a guarantee of some type of behavior"; "ideally, that behavior would be kept/maintained from a principle or "expectations from tool"".
- Of tests that say a thing twice: "i'm not overly worried about having some duplication".

## Goal

Anyone can read, on one page, what dalbo's stores guarantee, and each store is held to it, a new one from its first day.

## Done when

- [x] **Each guarantee of a store is listed, with its words in full and what it comes from,** a principle or what a tool promises. _`packages/store-interface/shared-test/storeGuarantees.ts`, 26._
- [x] **Each has a scenario,** run on each store by itself; what only some offer, on those. _39 outlines, 142 rows; `test-tags` fails where one has none (tried)._
- [x] **Two at once, and one killed partway, are among them.** _STORE-04, 05 and 36; STORE-01, 16, 20 and 39._
- [x] **Each scenario names the commands that need it,** and each command's needs of a store are there. _`neededBy` in the list, held to the catalog by `packages/dalbo/tests/unit/catalog/storeNeeds/`._
- [x] **The store in memory passes it too,** for all it offers. _A row of memory's in each outline of `every-store`._
- [x] **So do the stores together, all three and each pair,** which is what every command uses each day: as far as these guarantees go, a command can't tell which it has. _`stores-together` and `stores-together-on-disk`._
- [x] **It's run before a landing whenever a store or the interface has changed,** a short stress among it. _In `store-tests`' `integration`, whose inputs are each store's `src/`; a whole run gives 10 tries more, the daily 30._
- [x] **The TypeScript cases there are now are mapped to the scenarios first:** each to the one that says the same, or to none. _`also-in:` and `guarantee:` on each, held by `test-tags`._

## Design and contracts

### The subslices

This is one. A builder, who writes the list, the steps and the tags; and whoever verifies, who writes the scenarios from the table in 2.

### The design

1. **A guarantee is a row of a list, as code,** by [guarantees.contract.ts](guarantees.contract.ts): its words in full, what it leaves out, where it comes from, and who needs it. **The stores' list is `packages/store-interface/shared-test/storeGuarantees.ts`,** given by that package's `./shared-test`: what a store owes is the interface's to say, only tests read it, and `dalbo`'s tests can reach it there. In `packages/store-tests`, which depends on `dalbo`, they couldn't without a ring (cl-vk7/798#1).
2. **The stores' guarantees,** 26 of them. On **every store**, memory too:

   | Name                      | In full                                                                                                                                               | Needed by                    |
   | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
   | `as-it-was-written`       | A fact of any kind comes back with every field as it was written                                                                                      | every read                   |
   | `written-once`            | The same fact written twice is there once                                                                                                             | every write                  |
   | `same-id`                 | The same fact by the same author has the same id in whichever store                                                                                   | every write, `facts-copy`    |
   | `kept-as-given`           | A fact brought from another store, given to its author's own store, keeps its id, its author and its time, and one that's there already is left alone | `facts-copy`, `facts-import` |
   | `one-each`                | The same words by two authors are two facts, each its author's                                                                                        | every write                  |
   | `refused-changes-nothing` | A write that's refused leaves the store as it was                                                                                                     | every write                  |
   | `one-moment`              | What's read together is as it was at one moment, never half of a write                                                                                | every read                   |
   | `every-fact-once`         | Every fact the store holds is given once, whoever wrote it                                                                                            | `facts-export`               |

   On **every store on disk:**

   | Name                      | In full                                                                                          | Needed by               |
   | ------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------- |
   | `kept-whole`              | A write is kept whole or not at all, even if dalbo is killed partway                             | every write             |
   | `kept-for-later`          | What was written is there when the store is opened again                                         | every read              |
   | `others-seen`             | What one dalbo has written, another sees the next time it reads                                  | every read              |
   | `one-writer-at-a-time`    | Two dalbos that each read and then write never decide by the same reading                        | every write             |
   | `waits-then-says`         | A dalbo that can't have the store waits, and then says so and has written nothing                | every write             |
   | `made-once`               | Two dalbos making the same store at once end with one, and neither fails                         | `init`                  |
   | `made-after-a-stop`       | A store whose making was stopped partway is made whole by the next dalbo that asks               | `init`                  |
   | `looking-makes-nothing`   | Asking whether a store is there makes and changes nothing                                        | every read              |
   | `brought-up-keeps-all`    | A store brought up to a newer dalbo still has every fact it had                                  | `facts-migrate`         |
   | `old-rows-as-they-were`   | An older dalbo's rows are given as they were written, before anything is changed                 | `facts-migrate`         |
   | `rewritten-whole`         | Old rows are written again whole, and where that was stopped, the same asked again ends the same | `facts-migrate`         |
   | `trouble-names-the-store` | A store that can't be read or written says which store it is and why, and is unchanged           | every read, every write |

   On **those that offer it:**

   | Name                | In full                                                                                                                     | Stores        | Needed by                   |
   | ------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------- |
   | `copied-whole`      | A copy made while others write opens, and has whole writes only                                                             | SQLite, Evolu | `facts-migrate`             |
   | `knows-its-version` | A store that keeps a list of its migrations says which it has had                                                           | SQLite        | every read                  |
   | `held-open`         | A write held open is undone if what's done meanwhile fails                                                                  | SQLite        | every write                 |
   | `taken-back`        | A finished write can be taken back, and leaves the store as it was                                                          | JSON          | every write                 |
   | `pages-follow`      | Once a write is done, each page it touches says what the facts say, or is said to be behind and put right by the next write | JSON          | `pages-render`, every write |

   On **the stores together,** all three and each of the three pairs, the four sets that `devParityStore` makes:

   - **From the first two tables, what a command asks of whatever store it has:** `as-it-was-written`, `written-once`, `same-id`, `kept-as-given`, `one-each`, `refused-changes-nothing`, `one-moment`, `kept-for-later`, `others-seen`, `one-writer-at-a-time`, `waits-then-says` and `trouble-names-the-store`. Twelve, each with four rows more, or as many as the table below says.
   - **`kept-whole` isn't one,** since a dalbo stopped between two stores leaves the write in one of them. In its place, of these four alone:

   | Name               | In full                                                                                                                                                                  | Needed by   |
   | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
   | `together-or-told` | If a write is stopped partway, by a kill or a failure, each store has it whole or not at all, and where they differ, the next to read those facts is told which lacks it | every write |

   What it leaves out: it doesn't put them right, which `facts copy` does till slice-062f; and a reader of other kinds of fact isn't told.
   - **Which store of a set is in trouble is said, and it matters** (933#4), so three of them have more rows than one a set:

     | Guarantee                 | Its rows for the sets                                                                                                                                                                                                                                                                                                                                          |
     | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
     | `refused-changes-nothing` | one for each of the three sets with Evolu, by another author's row given to be kept: Evolu is asked last and refuses it, so the others have something to take back (tried by cl-rp1). **SQLite with the JSON store has none:** the JSON store, asked last there, refuses no fact by itself, and what it does with a broken file is `trouble-names-the-store`'s |
     | `waits-then-says`         | one for each store of each set, held by itself: eight. **The ninth, Evolu held in SQLite with Evolu, isn't kept today,** as that pair takes SQLite's lock alone: item 205, mended in slice-062f                                                                                                                                                                |
     | `trouble-names-the-store` | one for each store of each set, broken by itself: nine; and the stores that weren't broken are as they were                                                                                                                                                                                                                                                    |

   - **The other seven aren't asked of them:** making a store, bringing it up and copying it are done to each store by itself, and `every-fact-once` is a store's own export.

   **What five of them leave out, said beside them:** `kept-as-given`, that Evolu refuses another author's row, on purpose, and so does a set with Evolu in it, where SQLite and the JSON store take one; `waits-then-says`, of SQLite with Evolu, that a dalbo with Evolu alone open (`DALBO_STORE=evolu`, or `facts copy`) isn't waited for; `rewritten-whole`, that it's all or none in each database, and Evolu has one an author; `refused-changes-nothing`, that a write that was done, in a command that then fails, is undone by SQLite alone, and the other two keep it, which in a set is `together-or-told`'s; `one-moment`, that it's of what's read together, by `readTogether`, and two lists asked for one after the other promise nothing.

   **A guarantee that a store turns out not to keep** is told to cl-albo1 as it's found: its words are put right, or the store is. None is left out quietly.

3. **They're scenarios, in four feature files by the tests,** one for each table of 2, in `packages/store-tests/tests/features/`: `every-store`, `stores-on-disk`, `what-some-offer` and `stores-together`. A file is one worker's, so 120 rows in one would take one and a half to two minutes, by cl-rp1's estimate, however many workers there are. [Six are drafted](every-store.feature), in one file, for how they read. Each is a `Scenario Outline` with a row a store, **and its title is the store and then the guarantee's words,** `<store>: A write is kept whole…`, so a failure says what's broken and in which store, with no short name to look up, and the four files are the pages that list them. Without the store in it, quickpickle gives every row one name (cl-rp1/883).
4. **Which stores a scenario is on is held to what they offer.** One map in the tests says what each store offers; a test reads the feature's tables beside it, so a store that's added fails in every outline it isn't a row of.
5. **They ask the interface, and run no command.** A store is made by its own `StoreKeeping`. Where there are two dalbos, or one is killed, the other is a process of its own, as `packages/store-tests` has already; Evolu's two in one process would learn of each other by themselves. **A step reads and writes by `readThenWrite`, as a command does,** and never by a list inside a held write: in a set, a list that finds a gap there would wait for the lock it's under (933#7, by reading).
6. **Two new tags.** `guarantee:store/kept-whole`, on each test that tries it, scenario or TypeScript. `also-in:<test-id>`, on a TypeScript case that says the same as a scenario. `test-tags` refuses a name that's in no list, a scenario whose title isn't its words, after `<store>: `, and an `also-in:` to a test there isn't. The preset has the form and the check, and is given the lists by `testTags.ts`, so it knows of no store.
   - **A guarantee with no scenario is said by its name alone,** with no file or line, as a command with no `quick+` scenario is (798#3).
   - **A TypeScript test may have several of either tag,** both being in `SEVERAL`: `reading` says the same as four. **A scenario has one `guarantee:`,** counting its Rule's and its Feature's, and two is a fault, since its title can be only one's words (798#5).
   - **Its title has to be read first:** the tags' check reads a file, a line and tags today. `taggedSchema` gains `title`, null for what has none, and `GherkinNode` its `name` (798#2).
7. **Who needs a guarantee is in the list, and not a `command:` tag on the scenario:** every read needs seven, so each scenario would carry some thirty tags, and `command:slices` would run them all. **Each command's needs are there** by a test in `packages/dalbo/tests/unit/`, beside the catalog. What a command opens is told by its `reads` and `writes`, so the test holds those to something else than themselves (798#4):
   - **By its scenarios:** a command with a scenario tagged `store-setup:` anything but `none` has to say in the catalog that it reads or writes a store. `view conflicts` and `view roadmap` have no such scenario on `main` today: each gets the tag on one it has, or the two are held by their own words alone, and the test names them.
   - **By which words count:** "the repo's stores" and "the repo's JSON store" are a store. "The JSON store's pages" and "the asks' files, under the JSON store's root" aren't. Any other line with "store" in it fails, till it's put in one of the two.
   - **By name:** one in `neededBy` that's no command of the catalog, nor `every-read` or `every-write`, fails, so a renamed command leaves no row behind.
8. **Killed partway: which places matters more than how many** (cl-rv1/965). A write is over in a few milliseconds, so places chosen by time nearly all miss it. **In a check there are three, each by what's seen:** before it begins, and nothing is there; once its journal or its `-wal` is seen to grow, and it's there whole or not at all; after it's answered, and all of it is there. **`pnpm check:all` adds 10 by time and the daily 30,** spread over how long the write takes, where only whole or none is asked. **For the sets the places are others,** since those three can all miss the moment between two stores (933#2): once the first store has the write and the next hasn't, and once every store but SQLite has it, each seen in the stores and not timed. **And a failure:** in each set with SQLite, a command that has written and then fails. That's the short stress, and the two at once are tried as many times. **A computer that loses its power isn't covered:** `kept-whole` says so in what it leaves out.
9. **When they're run:** in `packages/store-tests`' own `integration`, whose inputs are every store's package and the interface's. So it's in every check, taken from the cache unless one of them has changed.
10. **The map comes first,** before a scenario is written: each TypeScript case gets a `test-id:`, and `also-in:` where one of 2 says the same. By file, as read now:

    | Cases                                             | Say the same as                                                                      | Stay for                                             |
    | ------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------- |
    | `shared-test`'s `reading`, `authors`, `kinds/`    | `as-it-was-written`, `written-once`, `one-each`, `kept-for-later`                    | every field of 36 kinds, which a scenario can't list |
    | its `writes`, `batches`, `keeping`                | `refused-changes-nothing`                                                            | each way to be refused                               |
    | its `holding`                                     | `others-seen`, `one-writer-at-a-time`, `waits-then-says`                             | a list that begins during a write                    |
    | `read-then-write/`: `meeting`, `holding`, `whole` | `one-writer-at-a-time`, `one-moment`                                                 | what comes between a read and its lock               |
    | its `stopped`                                     | `kept-whole`                                                                         | a stop after each single file operation              |
    | its `apart`, `undone`, `refused`                  | `together-or-told`, in part                                                          | what each store has after each way to fail           |
    | each store's own keeping tests                    | `brought-up-keeps-all`, `rewritten-whole`, `copied-whole`, `trouble-names-the-store` | how that store does it                               |

**Not here:** how the stores are kept in step, as what each has once one refuses, which stays in the TypeScript cases. Taking a test out. The commands' scenarios off the four sets of stores, a slice after this one.

### What it rests on

Evolu is `@evolu/common` 8.30.0. Each row goes into the list as where a guarantee comes from. The JSON store's journal is our own code, so its guarantees come from principles and are tried.

| It relies on                                                             | The source says                                                                                                                                    | Where                                                                                       | So                                                                                                                                                                                                     |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| SQLite keeps a write whole                                               | "either all database changes within a single transaction occur or none of them occur"                                                              | [SQLite](https://sqlite.org/atomiccommit.html), 1                                           | `kept-whole`                                                                                                                                                                                           |
| a SQLite reader sees one moment                                          | "that reader continues to see an unchanging "snapshot" of the database file as it existed at the moment in time when the read transaction started" | [SQLite](https://sqlite.org/isolation.html), of WAL mode                                    | `one-moment`, where our store is in that mode: the builder says so from its code                                                                                                                       |
| Evolu writes in one transaction                                          | "the transaction is committed unless the callback throws"                                                                                          | `@evolu/common`, `src/Sqlite.ts`, `transaction`                                             | `kept-whole`, by SQLite's words above                                                                                                                                                                  |
| not used: quickpickle's `@concurrent`                                    | "Tags to run in parallel, using Vitest's `test.concurrent` implementation."                                                                        | quickpickle 1.12.0, `README.md`, its settings                                               | tried 2026-12-29: four rows of a second each took 1.3 s, and 4.4 without. But each row starts a dalbo or two, so more would run than the workers the suite has been given; four files stay inside them |
| Evolu's queries read together                                            | "The queries share one read transaction"                                                                                                           | `@evolu/common`, `src/local-first/Db.ts`, its worker's `Query`                              | `one-moment`; the same comment says an I/O error ends it, so that's what it leaves out                                                                                                                 |
| added 2026-12-29: Drizzle's migrations read what's done before they lock | "Applies the migrations that the database doesn't have yet, all or none of them", and its code reads the list, then begins the transaction         | `drizzle-orm` 1.0.0-rc.6, `sqlite-core/async/session.js`; `up-migrations/sqlite-program.js` | of two makers at once the second is told the tables are there: `migrated` runs them once more                                                                                                          |
| added: a new file is turned to WAL by one at a time                      | no words found: tried, one of two was told it was busy at once in 72 of 200 stores, whatever wait it was given                                     | `packages/store-sqlite/tests/unit/keeping/migrations/madeAtOnce.test.ts` holds it           | `connectedTo` waits for the other by a transaction, and asks again                                                                                                                                     |
| added: Node turns foreign keys on                                        | "If `true`, foreign key constraints are enabled", "@default true"                                                                                  | `@types/node`, `sqlite.d.ts`, `enableForeignKeyConstraints`                                 | dalbo's own `PRAGMA foreign_keys` says the same twice, and no test can tell it's gone                                                                                                                  |

### What it changes, and what that reaches

- **Adds:** the list, with `packages/store-interface`'s `./shared-test`; the feature and its steps; two tags and four faults of `test-tags`, and what it says of a guarantee that nothing tries; the test of 7. **A dependency, for devalbo to approve: `quickpickle` 1.12.0 in `packages/store-tests`,** a dev one, as `dalbo` and `lint` have it, approved by cl-rp1 as a reviewer; and `dalbo-store-interface` there, our own. **Reworks:** the TypeScript cases' tags; `taggedSchema`, `GherkinNode` and what reads a feature, for its title. **Takes out:** the exports of step 6.
- **Crosses:** slice-057k and slice-057l, which clean test helpers: whichever is second merges. slice-047d, in the tags' files.
- **What it costs a check** is said at the hand-off: about 140 rows, some 50 with a second process, in four files. _Amended: no time is expected of it (devalbo, 2026-12-29T17:38:22.569Z: "we SHOULD NOT be setting timing expectations for how long test suites run from the outset!!!!"). What it takes is seen, and kept._
- **Gives slice-062f:** the ninth row of `waits-then-says`, and `together-or-told`, which it makes stronger.
- **The guide's pages, and their words:** `docs/guide/test-design.md`: "A scenario is for a command's behaviour, not for finding a store that differs" goes, and in its place: "What every store owes is in the four features of `packages/store-tests`, a scenario for each guarantee, run on each store through the interface. A command that leans on something it hasn't adds it there first. A fault in a command that turns out to be a store's gives it a new one." Its tags' table: `guarantee` and `also-in`. `docs/guide/concepts.md`: "**Guarantee:** a behaviour that something promises to whoever uses it, so that they needn't check it themselves." `docs/guide/gherkin.md`: a guarantee's scenario has the store and its words as its title; **and it's the one kind whose steps nobody can run by hand,** as they ask a store through its interface and no command does just that. Its rows have their `id` column and its scenarios their `@test-id:`, as any. `packages/store-interface`'s README: "What a store has to do is in the features of `packages/store-tests`, `every-store.feature` first."

## Implementation steps

1. The map: a `test-id:` on each TypeScript case, and the table in 10 gone through, case by case.
2. A scenario's title read; the form, the two tags and their faults, with their unit tests.
3. The list, all 26, each with where it comes from: the docs first, then the source, then `only-tried`.
4. The scenarios on every store, and their steps; then those with a second process; then what only some offer.
5. `also-in:` written by the map, and the docs.
6. **What nothing uses, taken out:** of the 21 names that slices 046f1, 062b and 062c left (`historic/dailies/2026-12-29/2.txt`), each that these scenarios don't use loses its export. A contract's type stays in its contract. **What `pnpm dead-code` may still name of the 21** is what only these scenarios use, and an unused type that stays in its contract, as `KeepingIn` in `storeKeeping.contract.ts`: the hand-off lists each, with which of the two it is.

## Validation

- **Each scenario is seen to fail** on a fault put in one store for it, and passes with it out: the hand-off lists which fault, in which store. One that no fault can make fail says so.
- **`test-tags`,** each fault on a planted case: a name in no list, a guarantee with no scenario, a title a word off, a scenario with two guarantees, one of them its Feature's, and an `also-in:` to nothing. A TypeScript test with four of each: let by.
- **A store left out of one table,** and one added to the map alone: the test of 4 fails, naming the outline.
- **The test of 7,** each way: a command with a `store-setup:each` scenario whose `reads` is taken out; a line with "store" in it that's in neither list; a name in `neededBy` that's no command. Each fails, naming it.
- **A guarantee's words changed in the list alone:** `test-tags` runs again, and isn't taken from the cache.
- **Killed partway:** the process is gone, by its id, before the store is opened again; and at least one try leaves the write there and one doesn't, or the places are wrong: the first and the last say so by themselves. **For the sets, at least one try leaves the stores apart,** and the next reader is told which lacks it.
- **Written meanwhile,** in `copied-whole` and `one-moment`: a write was done before the copy or the read and another after it, or it tried nothing.
- **Two at once:** both have begun before either ends, seen by what they say, and not by a wait.
- **From the cache:** the second `pnpm check` with nothing changed runs none of it; a line changed in one store's `src/` runs it all.
- **Before the hand-off, by name** (`merging.md` 1): every static check; `quick`; `pnpm dead-code`; `coverage` in `vitest-preset`, `store-interface` and `dalbo`; `integration` in `store-tests`, `vitest-preset` and `dalbo`; `property` in `dalbo`; and the scenarios of `view conflicts` and `view roadmap`, whose tags may change. No whole `pnpm check`: nothing is built on this before its landing.

## Timings

`packages/store-tests`' `integration`, before and after, three runs each, with 9 workers.

**Two runs each, turn about, 2026-12-29,** on a computer with other suites going (a load of 21 to 37): before, 51 and 55 s; after, 73 and 77. By itself beside the static checks alone it took 59. The third of each was stopped, to leave the workers to slice-031i. So it's some 20 s more, for 142 rows: what was seen, and held to nothing.

## Verification record

| Step    | Commit                                | Verified by                                                                       | Came back                                                                                                  |
| ------- | ------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1 to 6  | `c042b32b4` to `bdb170dc1`            | cl-rp1, building; the scenarios are cl-rv1's                                      | SQLite made by two at once, which failed for one of them; and two errors that didn't say which store       |
| 7 to 8  | `64fd98964`, `0fbaa9937`              | cl-rp1, building; the lint's name approved by devalbo, 2026-12-29T16:57:58.036Z   | nothing                                                                                                    |
| 9 to 11 | `654a72935`, `fe8789fee`, `da19cddca` | cl-rp1, by faults planted in throwaway copies of `0fbaa9937` and of what followed | five scenarios or steps that let a fault by, six conditions with no test of their own, and a suite of 74 s |

**Each scenario seen to fail,** by 73 faults, one at a time, and with none planted they pass. By outline, the stores with a fault that it caught, or the sets:

| Outlines                     | The fault                                                 | Caught in                                                     |
| ---------------------------- | --------------------------------------------------------- | ------------------------------------------------------------- |
| STORE-07, 27                 | a field dropped                                           | SQLite, Evolu, JSON; each set                                 |
| STORE-08, 28                 | written again, or said to be                              | SQLite, Evolu, JSON; each set                                 |
| STORE-09, 11, 29, 31         | ids made without the author                               | SQLite, Evolu, JSON; each set                                 |
| STORE-10, 30                 | a brought fact given a new id                             | SQLite, Evolu, JSON; each set                                 |
| STORE-02, 32                 | nothing checked; what was written kept when refused       | Evolu, JSON; the three sets with Evolu                        |
| STORE-12, 33                 | kinds read apart; a write half there not noticed          | SQLite, JSON; Evolu with JSON                                 |
| STORE-13                     | a row left out, or its author's alone                     | SQLite, Evolu, JSON                                           |
| STORE-14, 34                 | a write said and not kept                                 | SQLite, JSON; Evolu, by rows left out; each set               |
| STORE-03, 35                 | what was read first given again; the others' left out     | Evolu, JSON; each set                                         |
| STORE-04, 36                 | the lock taken late, or not held                          | SQLite, JSON; two sets                                        |
| STORE-15, 37                 | no wait                                                   | SQLite, Evolu, JSON; each store of each set held              |
| STORE-01                     | a row at a time, or no journal                            | SQLite, Evolu, JSON                                           |
| STORE-39                     | the same; a gap not told; a write not taken back          | each set, killed and failed                                   |
| STORE-05, 16, 17, 18, 19, 20 | each step of making, bringing up and writing again undone | 05, 16, 18: SQLite, Evolu; 17, 19: all three; 20: Evolu, JSON |
| STORE-21, 38                 | the store not said, or another said                       | SQLite, Evolu, JSON; each store of each set                   |
| STORE-06, 22, 23, 24, 25, 26 | the copy, list, hold, undo and pages, each left undone    | each store that offers it                                     |

- **By chance in a check, and each time in a whole run (2 of 2):** Evolu writing a row at a time and the JSON store with no journal, in STORE-01; the JSON store holding nothing, in STORE-04. In a check a set's row catches the last two. **And half of SQLite's mend for two at once, in STORE-05:** asked for `wal` as it was, a check's one try missed it six times of six, and a whole run caught it; `madeAtOnce.test.ts`, a unit test of `store-sqlite`, holds that half each time. The other half, the migrations run by two, a check's one try caught six times of six (cl-vk7/921#2, 924).
- **Caught by the package's own unit tests, and not by a scenario:** SQLite that checks nothing, a yes given as 1, an old row rewritten in two transactions, Evolu copied as it moves, a line of the JSON store given twice, and a failed COMMIT that doesn't say who holds the write.
- **Which nothing planted fails:** JSON's row of STORE-05, 16 and 18, since it makes nothing before its first write and has no list to bring up; SQLite's `foreign_keys`, which Node turns on by itself; and an error other than "busy" asked again, which the next line refuses the same way.
- **The conditions of the three mends and the tags:** 29 broken one at a time, 27 caught, the two that aren't said just above.
- **The planted cases of Validation:** all as it says. Each fault of `test-tags`, and four of each tag let by; a store out of a table and one in the map alone; the test of 7 three ways. A guarantee's words changed in the list ran `test-tags` again; the second run of `store-tests`' `integration` came whole from the cache.

## What went differently from the plan, and why

- **A store that didn't keep a guarantee, mended here** (Design 2, last line): SQLite's file made by two at once failed for one of them, 72 of 200 times. WAL is asked for again once the other lets go, and the migrations are run once more. After it, none of 600.
- **Two that didn't say which store,** mended here, asked of cl-albo1: `StoreListDiffersError` has its `store`, and a write that the computer refuses the JSON store is `JsonRefusedError`.
- **Five feature files, not four:** what sets owe on the disk is in `stores-together-on-disk`, as single stores' two files are cut. I split it to meet the time limit that the plan had, which is gone; the split stays, since a file is one worker's and the two are easier to find things in.
- **STORE-03 and STORE-35 say more than cl-rv1 wrote:** the slice "one" is there first, and the other dalbo then writes a log that this one has read and one that it hasn't. As they were, a store that gave a log as it first read it passed.
- **In STORE-12 and 33 a write's slices and states are of two slices,** so the JSON store has two logs to be caught between. No word of theirs changed.
- **STORE-16 knows that it stopped a making partway** (cl-vk7/921#1): the other dalbo says when it has made the store, and where it had said so by the kill, another is tried, up to 20, and then the scenario fails. The JSON store has nothing on the disk till its first write, so that write is its making. STORE-01, 16 and 20 try by one helper, `tillCutShort`. With every kill made too late, it fails on each of the three stores. As it was, none of 75 kills was late, 25 a store: so it had let nothing by, and nothing said so.
- **`pnpm quick` lists a test with no title as `(no title)`,** and no longer stops at one, naming no file: a variable of mine called `it`, in the mend above, was read as one. It's `testsKept/written.ts`, from slice-047f; the variable has another name too.
- **STORE-19 and 20 write what the store gave,** and not what the test knows it had; and SQLite's kill in 20 is once the new row itself is on the disk.
- **`setWorldConstructor` is one of the calls that the lint lets a file make at its top** (ask 60), and seven rows of the lint's list went down, three of them to nothing.
- **`OPENS_NONE`:** `config`, `view` and `view questions` have scenarios set up with stores, and open none.
- **A feature's edit runs `dalbo`'s units again,** about 75 s, since the test of 7 reads every feature.
- **A whole `pnpm check` before the hand-off,** where Validation says none: slice-062e is to be built on this branch (cl-ops1/1423).
- **cl-vk7 reviews it,** since cl-rv1 wrote its scenarios (cl-ops1/1420).
- **Moved:** the tags' readers to `src/tags/read/`, the JSON store's write to `src/writing/`. Eighteen files of tests were split or indented anew by their tags, so some full titles changed, for `tests:kept`.
- **After it landed, `slice-062d.tries`: what's tried more often is tried a few times a row** (devalbo, 2026-12-30T13:15:45.125Z: "let's fix the failing scenario"; cl-ops1/1549).
  STORE-04 and STORE-36 had every try in one test: up to 55 s of its 60 at a landing, and in the daily of 2026-12-30 four of the seven ran out. The tries are the same, 1 in a check, 11 in a whole run and 31 in a daily, and the limit too.
  STORE-01, 04, 05 and 36 now have a row for the first try and rows for the rest, five a row where two dalbos write ten each and ten a row elsewhere; a run leaves out the rows past its own, and `tests/unit/tries.test.ts` holds that each store has every try once.
  With seed 19264, the suite alone: the slowest row took 15.7 s in a daily, and 15.9 s in a whole run. In STORE-01 each row has its own three kills that a check tries, so a longer run does more of those than it did.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed, from [the idea](../slice-062/every-store-owes.idea.md); the first draft, its contract, and six of the scenarios.
- **2026-12-28, the second draft:** cl-rv1/965's six, with three guarantees more; cl-rp1/883's seven.
- **2026-12-28, the third draft:** cl-vk7/798's five. The second is `reviews/design/plan-second.md`.
- **2026-12-28:** cl-vk7 signed it off (799), so all three have.
- **2026-12-28:** approved by devalbo, shown it whole, and handed to cl-ops1's build queue.
- **2026-12-29, the fourth draft:** the stores together, twelve guarantees and one of their own; and step 6. The third is `reviews/design/plan-third.md`.
- **2026-12-29, the fifth draft:** cl-rp1/933's eight. The fourth is `reviews/design/plan-fourth.md`.
- **2026-12-29:** cl-rp1 signed it off (942) once one row's words were changed: no fact is over Evolu's size limit, so a set's refusal is another author's row. It's in.
- **2026-12-29T15:03:33.932Z:** approved by devalbo, "yes", and queued to cl-ops1.
- **2026-12-29:** built, by cl-rp1, with cl-rv1's scenarios; approved mends, ask 60; faults planted.
- **Next:** its hand-off, to cl-vk7 for review and cl-ops1 for the candidate.
