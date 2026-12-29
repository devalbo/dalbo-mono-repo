# slice-062d: what every store owes is one scenario outline, run on each through the interface

Branch `slice-062d-what-stores-owe`. Decided by devalbo.

Affects: `packages/store-tests`; `packages/vitest-preset`'s tags; `packages/store-interface/README.md`; the guide's pages on tests

**State: the first draft, with its contract and a draft of six scenarios, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `aad5fc58` and slice-062c as it was approved. slice-062d, `jknvnaEO`, a subslice of slice-062. What done means is agreed (devalbo, 2026-12-28: "yes"). Built after slice-062c, and before slice-049's build.

## Why this slice

A command never asks which store it has, so each has to behave the same. What they owe is in about 60 TypeScript cases and in each store's own tests, each in its own way, and nothing says which command leans on what. slice-049 takes `dalbo` apart next, and has to be able to take the stores as given.

## Interview

- devalbo, 2026-12-28: "once we have all the stores behind the single interface, we should be able to create a scenario outline that exercises all the stores to the same basic expectations which we require from our different command/storage/read requirements".
- The same day: "we might be able to reorganize some test responsibilities if we can take stressed store behavior as a given".
- Of a guarantee: "it's basically a guarantee of some type of behavior"; "ideally, that behavior would be kept/maintained from a principle or "expectations from tool"".
- Of tests that say a thing twice: "i'm not overly worried about having some duplication".

## Goal

Anyone can read, on one page, what dalbo's stores guarantee, and each store is held to it, a new one from its first day.

## Done when

- [ ] **Each guarantee of a store is listed, with its words in full and what it comes from,** a principle or what a tool promises.
- [ ] **Each has a scenario,** run on each store by itself; what only some offer, on those.
- [ ] **Two at once, and one killed partway, are among them.**
- [ ] **Each scenario names the commands that need it,** and each command's needs of a store are there.
- [ ] **The store in memory passes it too,** for all it offers.
- [ ] **It's run before a landing whenever a store or the interface has changed,** a short stress among it.
- [ ] **The TypeScript cases there are now are mapped to the scenarios first:** each to the one that says the same, or to none.

## Design and contracts

### The subslices

This is one. A builder, who writes the list, the steps and the tags; and whoever verifies, who writes the scenarios from the table in 2.

### The design

1. **A guarantee is a row of a list, as code,** by [guarantees.contract.ts](guarantees.contract.ts): its words in full, what it leaves out, where it comes from, and who needs it. The stores' list is `packages/store-tests/tests/guarantees/storeGuarantees.ts`, since only tests read it.
2. **The stores' guarantees,** 22 of them. On **every store**, memory too:

   | Name                      | In full                                                                | Needed by      |
   | ------------------------- | ---------------------------------------------------------------------- | -------------- |
   | `as-it-was-written`       | A fact of any kind comes back with every field as it was written       | every read     |
   | `written-once`            | The same fact written twice is there once                              | every write    |
   | `one-each`                | The same words by two authors are two facts, each its author's         | every write    |
   | `refused-changes-nothing` | A write that's refused leaves the store as it was                      | every write    |
   | `one-moment`              | What's read together is as it was at one moment, never half of a write | every read     |
   | `every-fact-once`         | Every fact the store holds is given once, whoever wrote it             | `facts-export` |

   On **every store on disk:**

   | Name                      | In full                                                                                | Needed by               |
   | ------------------------- | -------------------------------------------------------------------------------------- | ----------------------- |
   | `kept-whole`              | A write is kept whole or not at all, even if dalbo is killed partway                   | every write             |
   | `kept-for-later`          | What was written is there when the store is opened again                               | every read              |
   | `others-seen`             | What one dalbo has written, another sees the next time it reads                        | every read              |
   | `one-writer-at-a-time`    | Two dalbos that each read and then write never decide by the same reading              | every write             |
   | `waits-then-says`         | A dalbo that can't have the store waits, and then says so and has written nothing      | every write             |
   | `made-once`               | Two dalbos making the same store at once end with one, and neither fails               | `init`                  |
   | `looking-makes-nothing`   | Asking whether a store is there makes and changes nothing                              | every read              |
   | `brought-up-keeps-all`    | A store brought up to a newer dalbo still has every fact it had                        | `facts-migrate`         |
   | `old-rows-as-they-were`   | An older dalbo's rows are given as they were written, before anything is changed       | `facts-migrate`         |
   | `rewritten-or-as-it-was`  | Old rows are all written again or none are, and the same asked again ends the same     | `facts-migrate`         |
   | `trouble-names-the-store` | A store that can't be read or written says which store it is and why, and is unchanged | every read, every write |

   On **those that offer it:**

   | Name                | In full                                                            | Stores        | Needed by                   |
   | ------------------- | ------------------------------------------------------------------ | ------------- | --------------------------- |
   | `copied-whole`      | A copy made while others write opens, and has whole writes only    | SQLite, Evolu | `facts-migrate`             |
   | `knows-its-version` | A store that keeps a list of its migrations says which it has had  | SQLite        | every read                  |
   | `held-open`         | A write held open is undone if what's done meanwhile fails         | SQLite        | every write                 |
   | `taken-back`        | A finished write can be taken back, and leaves the store as it was | JSON          | every write                 |
   | `pages-follow`      | Once a write is done, each page it touches says what the facts say | JSON          | `pages-render`, every write |

3. **They're scenarios, in one feature file by the tests,** `packages/store-tests/tests/features/every-store.feature`; [six are drafted](every-store.feature). Each is a `Scenario Outline` with a row a store, **and its title is the guarantee's words,** so a failure says what's broken with no short name to look up, and the file is the page that lists them.
4. **Which stores a scenario is on is held to what they offer.** One map in the tests says what each store offers; a test reads the feature's tables beside it, so a store that's added fails in every outline it isn't a row of.
5. **They ask the interface, and run no command.** A store is made by its own `StoreKeeping`. Where there are two dalbos, or one is killed, the other is a process of its own, as `packages/store-tests` has already; Evolu's two in one process would learn of each other by themselves.
6. **Two new tags.** `guarantee:store/kept-whole`, on each test that tries it, scenario or TypeScript. `also-in:<test-id>`, on a TypeScript case that says the same as a scenario. `test-tags` refuses a name that's in no list, a guarantee with no scenario, a scenario whose title isn't its words, and an `also-in:` to a test there isn't. The preset has the form and the check, and is given the lists, so it knows of no store.
7. **Who needs a guarantee is in the list, and not a `command:` tag on the scenario:** every read needs seven, so each scenario would carry some thirty tags, and `command:slices` would run them all. **Each command's needs are there** by a test: every command of the catalog that opens a store reads or writes, or is named.
8. **Killed partway is tried at several places in the write:** 3 in a check, 10 in `pnpm check:all`, 30 in the daily, and the two at once as many. That's the short stress. **A computer that loses its power isn't covered:** `kept-whole` says so in what it leaves out.
9. **When they're run:** in `packages/store-tests`' own `integration`, whose inputs are every store's package and the interface's. So it's in every check, taken from the cache unless one of them has changed.
10. **The map comes first,** before a scenario is written: each TypeScript case gets a `test-id:`, and `also-in:` where one of 2 says the same. By file, as read now:

    | Cases                                             | Say the same as                                                                             | Stay for                                             |
    | ------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
    | `shared-test`'s `reading`, `authors`, `kinds/`    | `as-it-was-written`, `written-once`, `one-each`, `kept-for-later`                           | every field of 36 kinds, which a scenario can't list |
    | its `writes`, `batches`, `keeping`                | `refused-changes-nothing`                                                                   | each way to be refused                               |
    | its `holding`                                     | `others-seen`, `one-writer-at-a-time`, `waits-then-says`                                    | a list that begins during a write                    |
    | `read-then-write/`: `meeting`, `holding`, `whole` | `one-writer-at-a-time`, `one-moment`                                                        | what comes between a read and its lock               |
    | its `stopped`                                     | `kept-whole`                                                                                | a stop after each single file operation              |
    | its `apart`, `undone`, `refused`                  | none                                                                                        | stores together, which aren't here                   |
    | each store's own keeping tests                    | `brought-up-keeps-all`, `rewritten-or-as-it-was`, `copied-whole`, `trouble-names-the-store` | how that store does it                               |

**Not here:** stores together, which stay tested as they are: each keeping its guarantee doesn't say that two written together agree. Taking anything out. The commands' scenarios off the four sets of stores, a slice after this one.

### What it rests on

Evolu is `@evolu/common` 8.30.0. Each row goes into the list as where a guarantee comes from. The JSON store's journal is our own code, so its guarantees come from principles and are tried.

| It relies on                    | The source says                                                                                                                                    | Where                                                          | So                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| SQLite keeps a write whole      | "either all database changes within a single transaction occur or none of them occur"                                                              | [SQLite](https://sqlite.org/atomiccommit.html), 1              | `kept-whole`                                                                           |
| a SQLite reader sees one moment | "that reader continues to see an unchanging "snapshot" of the database file as it existed at the moment in time when the read transaction started" | [SQLite](https://sqlite.org/isolation.html), of WAL mode       | `one-moment`, where our store is in that mode: the builder says so from its code       |
| Evolu writes in one transaction | "the transaction is committed unless the callback throws"                                                                                          | `@evolu/common`, `src/Sqlite.ts`, `transaction`                | `kept-whole`, by SQLite's words above                                                  |
| Evolu's queries read together   | "The queries share one read transaction"                                                                                                           | `@evolu/common`, `src/local-first/Db.ts`, its worker's `Query` | `one-moment`; the same comment says an I/O error ends it, so that's what it leaves out |

### What it changes, and what that reaches

- **Adds:** the list, the feature and its steps; two tags and four faults of `test-tags`. **A dependency, to be approved: `quickpickle` 1.12.0 in `packages/store-tests`,** as `dalbo` and `lint` have it; and `dalbo-store-interface` there, our own. **Reworks:** the TypeScript cases' tags alone. **Takes out:** nothing.
- **Crosses:** slice-057k and slice-057l, which clean test helpers: whichever is second merges. slice-047d, in the tags' files.
- **What it costs a check** is said at the hand-off: about 60 rows, a third with a second process. Over a minute with 9 workers is too slow, and is looked at before its landing.
- **The guide's pages, and their words:** `docs/guide/test-design.md`: "A scenario is for a command's behaviour, not for finding a store that differs" goes, and in its place: "What every store owes is `every-store.feature`, a scenario for each guarantee, run on each store through the interface. A command that leans on something it hasn't adds it there first. A fault in a command that turns out to be a store's gives it a new one." Its tags' table: `guarantee` and `also-in`. `docs/guide/concepts.md`: "**Guarantee:** a behaviour that something promises to whoever uses it, so that they needn't check it themselves." `docs/guide/gherkin.md`: a guarantee's scenario has its words as its title. `packages/store-interface`'s README: "What a store has to do is in `packages/store-tests`' `every-store.feature`."

## Implementation steps

1. The map: a `test-id:` on each TypeScript case, and the table in 10 gone through, case by case.
2. The form, the two tags and their faults, with their unit tests.
3. The list, all 22, each with where it comes from: the docs first, then the source, then `only-tried`.
4. The scenarios on every store, and their steps; then those with a second process; then what only some offer.
5. `also-in:` written by the map, and the docs.

## Validation

- **Each scenario is seen to fail** on a fault put in one store for it, and passes with it out: the hand-off lists which fault, in which store. One that no fault can make fail says so.
- **`test-tags`,** each fault on a planted case: a name in no list, a guarantee with no scenario, a title a word off, an `also-in:` to nothing.
- **A store left out of one table,** and one added to the map alone: the test of 4 fails, naming the outline.
- **A command added to the catalog that opens a store and does neither:** the test of 7 fails, naming it.
- **Killed partway:** the process is gone, by its id, before the store is opened again; and at least one try leaves the write there and one doesn't, or the places are wrong.
- **Two at once:** both have begun before either ends, seen by what they say, and not by a wait.
- **From the cache:** the second `pnpm check` with nothing changed runs none of it; a line changed in one store's `src/` runs it all.
- `pnpm check`.

## Timings

`packages/store-tests`' `integration`, before and after, three runs each, with 9 workers.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed, from [the idea](../slice-062/every-store-owes.idea.md); the first draft, its contract, and six of the scenarios.
- **Next:** its readers; then devalbo, `quickpickle` in `packages/store-tests` with it.
