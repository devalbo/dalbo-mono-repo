# slice-031d's contract

The [design](031d-faster-runs.plan-draft.md)'s, by cl-albo1, 2026-12-22, read against the code at slice-033b's `49319dee`, and again, 2026-12-23, at slice-031b's signed-off `3fd6aa31`. As code: [031d-faster-runs.contract.ts](031d-faster-runs.contract.ts), its types checked in a scratch clone. Its counts taken again at `cab91f6f`, 2026-12-23, the day it starts: every scenario it names is there once, and six files of steps ask by a store's tag, as it says. It's built after slice-031a, slice-031b and slice-031f, whose tag names it uses.

## The interfaces

All of it is the tests' own. No file under `src/` changes, and no command.

- **`setsFor(setup, run)`** (`SetsFor`): the store sets a scenario runs on. Pure, in `tests/helpers/sets/`, a folder of its own that takes `parityStores.ts` and `trio.ts` with it: `tests/helpers/` is past the limit on a folder's entries and may only shrink. One `Before` asks it and skips the rest; it takes the place of the six there now, in `storeSteps.ts`, `jsonStoreSteps.ts`, `storeVersionSteps.ts`, `pagesSteps.ts`, `heldSteps.ts` and `secretsScanSteps.ts`.
- **`rowsCompared(world)`**, giving `RowsCompared`, in `tests/helpers/sets/` too: asked by the steps' own `After`, before the folder's removed.

## Which sets a scenario runs on

| `store-setup`                            | Ordinary: `check`                 | Whole: `whole`, `daily`   |
| ---------------------------------------- | --------------------------------- | ------------------------- |
| `any`, or no tag                         | all together                      | all four                  |
| `each`                                   | all four                          | all four                  |
| `with-sqlite`                            | all together                      | SQLite, all together      |
| `with-evolu`                             | all together                      | Evolu, all together       |
| `with-json`                              | all together                      | JSON, all together        |
| `folder-lock`                            | all together                      | Evolu, JSON, all together |
| `without-json`                           | SQLite, Evolu                     | SQLite, Evolu             |
| `single`                                 | SQLite, Evolu, JSON               | SQLite, Evolu, JSON       |
| `sqlite-only`, `evolu-only`, `json-only` | that one                          | that one                  |
| `all-together`, `sqlite-and-evolu`       | the all-together project          | the all-together project  |
| `none`                                   | once, in the all-together project | the same                  |

- **Whole is what runs today,** scenario by scenario, but for two: `none` moves from SQLite's project to the all-together one; and **`facts-import.feature`'s scenarios with no store tag run on JSON alone,** where a rule by the feature's name skips them now (`jsonStoreSteps.ts`). One that can't gets `with-sqlite` or `without-json`, said in the hand-off.
- **One variable, how the run is made** (cl-rp1/254#1): `DALBO_TEST_RUN`, `check`, `whole` or `daily`; slice-031f brings it, and this slice adds `whole`. `setsFor` reads it for the sets, and every kind's config for what it leaves out: `daily+` tests, but in `daily`. It's an input of each test task. Not given, it's `check`, and another word stops the run, as slice-031f has it. **No test is marked for a landing** (devalbo, 2026-12-22: "i don't think we need tests marked for landing... that's implied by being on the verification branch"): `whole` is what's run on the slice's branch before it lands, and leaves out nothing `check` has.

## Seen on every store, every check

One scenario for each command, each `each`:

| Command                                        | Scenario                                           |
| ---------------------------------------------- | -------------------------------------------------- |
| `init`, then a first use                       | INIT-01                                            |
| `slice add`, `slice assign`, `slice set`       | ADD-01, ASSIGN-02, SET-01                          |
| `slices`, and `--changed`                      | SLICES-03a, CHG-01                                 |
| `sliks tx`, `sliks rx`, `label`, `poll`        | TX-02, RX-01, LABEL-01 in `label.feature`, POLL-01 |
| `sliks`, `owed`, `receipts`, `inbox`, `status` | SLIKS-01, OWED-01, REC-01b, INBOX-01, STATUS-01    |
| `usage`, `cmd`                                 | USAGE-01, CMD-01                                   |
| `facts export`, `import`, `migrate`            | EXPORT-01, IMPORT-01, MIGRATE-01                   |

**`facts migrate` on JSON alone,** slice-012c's fault, is MIGRATE-J5, made `json-only`: MIGRATE-07 has the same rewriting on all together. PAGES-01 in `pages.feature`, the one in `pages-render.feature` (PAGES-RENDER-01 from slice-031f), and CHECK-09 are on JSON alone in the whole check.

- **`slice start` has none:** every scenario of its success needs real git, and waits on slice-002e.
- **A lock, on each store alone, is there already,** from slice-033 and 033a: LOCKS-02 on SQLite, LOCKS-06 on Evolu, LOCKS-03 on JSON, each an `-only`. LOCKS-06 is the fault of Evolu taking no lock. That another writer waits is slice-031a's shared test, on every store.
- **A store that can only be read has no scenario on any store alone,** so nine are added, three a store. Tried by hand on `main`, 2026-12-22:

| Case              | Store, by its tag | The write, read-only                      | `slices`, read-only                       | A write, writable again |
| ----------------- | ----------------- | ----------------------------------------- | ----------------------------------------- | ----------------------- |
| ALL-33a, 33b, 33c | `evolu-only`      | exits 2, `STORE_WRITE_FAILED`             | lists                                     | goes in                 |
| ALL-34a, 34b, 34c | `json-only`       | the same                                  | lists                                     | goes in                 |
| ALL-35a, 35b, 35c | `sqlite-only`     | the same is wanted; exits 1, Node's stack | the same is wanted; exits 1, Node's stack | goes in                 |

A scenario each. ALL-35a and 35b crash on `main`, exit 1, till slice-031a mends item 54, which lands before this; so all nine pass from the start, and none is marked.

## The rows compared

After every scenario on the all-together project, for every run:

- **Which stores:** SQLite's file, every author's Evolu database, the JSON store's logs. **Which rows:** every kind, `commandRan` too. **How:** each row as the store gives it, by its id; its fields with a null left out, its keys in order, as text. Alike when all three have the same ids and the same text for each.
- **Not looked at, and never opened:** a folder whose stores aren't those three (`not-all-together`), and one that isn't current as the scenario ends (`not-current`), since opening it would change it (cl-rp1/247#3).
- **What it answered is kept with the run,** a scenario each, so looking can't stop unnoticed (cl-rp1/254#3): the scenarios not looked at, and why, are listed by name in the slice's `checks/`, and one not on the list fails the whole check. The trial's 63 start it. **A `none` scenario isn't compared, by its tag, and isn't on the list:** it opens no store (cl-vk7/345#2).
- **When they differ, the scenario fails,** naming each id and its three texts, whatever its steps said. A scenario that already failed keeps its own error first.
- **No relay is asked,** and nothing's written: Evolu by `openEvoluReader`.
- **It's asked after any holder is let go** (`holders.ts`'s `After`): four `store-held.feature` scenarios end with SQLite's file still held by another, and the look would wait ten seconds and fail.
- **A scenario meant to end with the stores apart says so by its step,** never by its name in a list. Two kinds, all there are today:
  - **A row put in one store alone, by hand:** MIGRATE-07, J2, J3 and J6, whose steps write old rows to the JSON store's log. The step calls `world.rowsPutIn("jsonl-fs", <how many>)`: how many rows that store alone holds as the scenario ends, its migrated rows and their labels counted. One more or one fewer fails, so a later command that wrote to one store alone is still caught (cl-rp1/254#2). Every row in two or more is held alike.
  - **A store broken by hand:** SECRET-02, an author's secret left empty. Its step calls `world.brokenByHand()`, and nothing's looked at (`broken-by-hand`).

**Tried 2026-12-22,** on slice-033a's checked head `a32c2b1c`, as a rough script in a scratch clone:

- **Every feature but the secrets scan's and the commit message's:** 483 scenarios, all as before. 420 were all together and current, 4,580 rows; 411 alike, and the 9 that weren't are the migrations above, `MIGRATE-07` five rows of an Outline. The other 63 weren't looked at, but for the five above that couldn't be.
- **Its cost was 10% of the scenarios' time in one half and 12% in the other,** on a busy machine: a little over the design's limit, a tenth, past which it was to run after one scenario a command alone. **Asked: it stays on every scenario,** since it's what makes one set enough, and the saving is 57% with it.
- **Planted:** a note's last letter dropped by the JSON store, then by Evolu, in `slice-assign.feature` on all together. **All 5 scenarios passed both times;** the comparison caught both, in ASSIGN-02.

## The tasks

**On `3fd6aa31`,** `sources` is a package's `src/` and `shared-test/`; each task names `{ project: "^", group: "sources" }` and `/packages/*/package.json`; and `coverage` has `schemas/**/*` and `defaults/**/*` already. What this slice does is take the rest of `tests/**` out of each, and give `written` to the others. **`taskInputs.test.ts` lists every task that reads code by name,** so `scenarios-whole` is added there, and slice-031f's `test-tags` stays as it is.

| Task              | Runs                              | Its inputs, beside its config, `package.json` and the lockfile                              |
| ----------------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| `coverage`        | `tests/unit`                      | `sources`, `helpers`, `tests/unit`, `written`, `docs`                                       |
| `seams`           | `tests/seams`                     | `sources`, `helpers`, `tests/seams`, `written`                                              |
| `property`        | `tests/property`                  | `sources`, `helpers`, `tests/property`, `written`, `$DALBO_SEED`                            |
| `integration`     | `tests/integration`, but `steps/` | `sources`, `helpers`, `tests/integration`, `written`, `bin`, `/.nvmrc`                      |
| `scenarios`       | the features, ordinary            | `sources`, `helpers`, `tests/integration/steps`, `written`, `bin`, `docs`, `/.nvmrc`        |
| `scenarios-whole` | the features, whole               | the same, and never cached; its report its own, `scenarios-whole-tests.json` (cl-rp1/254#5) |

- **The table is `packages/dalbo`'s.** Each store's package and `dalbo-facts` have `coverage` alone, by the same row, and `dalbo-store-tests` its `integration`, of `tests/**`, with no `bin`. **Every row also names `/packages/*/package.json`** (slice-031a).
- **No kind imports from another kind's folder,** or an edit there would pass from the cache (cl-rv1/384#1). Four files are, today, and move to `tests/helpers/across/`: `partsInMemory.ts` and `turns.ts` from `tests/seams/looks/`, `txWorld.ts` from `tests/unit/sliks/`, and `secrets.ts` from `tests/property/secrets/`. With `sets/`, `tests/helpers/` stays at its 34 entries. A unit test reads every import under `tests/` and holds it so.
- **`property` and `seams` have `bin` too:** `txNumbers` and `rebuildKeepsFacts` start real dalbos.
- **`integration` imports nothing from `steps/`,** by cl-rv1's reading.
- **`helpers`** is `tests/helpers/**`; **`written`** is `schemas/**` and `defaults/**`, which no task names today; **`docs`** as it is now. slice-031a's rule adds each package's dependencies' sources.
- **The list is a first reading, by search.** Step 1's trace of what each run opens settles it, the dalbos it starts too. What the trace finds is added; nothing's taken out on the search's word.
- **An integration test edited reruns `integration` alone;** a step file, both it and the scenarios, unless the trace shows `integration` never reads `steps/`.
- **`pnpm check:whole`** is `pnpm check`'s list with `scenarios-whole` in place of `scenarios`, `--force`, and `DALBO_TEST_RUN=whole`. It's run on the slice's branch, its halves joined; `pnpm daily` (slice-031e) runs the same kinds with `daily`, and `stress`. Whichever of the two slices lands second puts `scenarios-whole` in the daily's list. **`scenarios-whole` uses `scenarios`' config,** so slice-031e's list doesn't take it for another kind.
- **Shared between worktrees:** `experiments.casOutputsCache` and `cache.unstable_sharedWorktreeCache`, as the design's 6.

## The seams

| Port                       | Taken by         | What it's asked                             | Its fake                                                          |
| -------------------------- | ---------------- | ------------------------------------------- | ----------------------------------------------------------------- |
| none: `setsFor` is pure    | the one `Before` | the table above, every value for each run   | none                                                              |
| the three stores, as files | `rowsCompared`   | every row, and whether the folder's current | a real store of all together, one store's row changed by the test |

## What each command prints

No command changes. A difference, as the failed scenario shows it, its wording the builder's:

```text
the stores don't hold the same rows: 1 differs
  3AcoZp03
    sqlite    {"note":"builds it", …}
    evolu     {"note":"builds it", …}
    jsonl-fs  {"note":"builds i", …}
```

## The step sentences

Both new, for ALL-33 to 35, in `steps/storeHeld/unwritableSteps.ts`, beside slice-031a's for one file or the folder alone (ALL-09e to 09g, on SQLite and all together). Those stay: these are the whole store, on each store alone. START-31a has the first's words, but no step was built for them: it waits on slice-002e.

| Step                                     | Means                                                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Given the store is read-only`           | the store's folder, and the JSON store's root where there is one, and all in them, can't be written, by `Scenario.lock`; put back as the scenario ends |
| `Given the store is made writable again` | the same folders and files, as they were before the step above                                                                                         |

Each of the nine is a scenario of its own, one `When` each: the write refused, the read, the write once it's writable. They're written as [test design](../../../../guide/test-design.md#a-scenario-is-for-a-person) has it, for a person to run by hand.

## The fixtures

None.

## The cases

| Case         | Kind     | Shows                                                                                                                                                                                          |
| ------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SETS-1       | unit     | `setsFor`, each of the 14 values for each run, as the table                                                                                                                                    |
| SETS-2       | by hand  | whole runs what ran before, by name and set, but for the two changes said above                                                                                                                |
| ROWS-1       | unit     | a real store of all together alike; then a field changed in each store in turn; a row missing from each in turn                                                                                |
| ROWS-2       | unit     | SQLite and Evolu alone together, an older store, one broken by hand: not looked at, and no file changed; a row put in one store by hand let through, and one that differs in two still failing |
| ROWS-3       | by hand  | the two faults planted above, each failing ASSIGN-02 in an ordinary check                                                                                                                      |
| RUN-1        | by hand  | a test of each kind tagged `daily+`: left out by `check` and `check:whole`, run by the daily                                                                                                   |
| ALL-33 to 35 | scenario | the nine above                                                                                                                                                                                 |
| EDIT-1       | by hand  | the table of edits: a unit test, a seam, a property, an integration test, a step, a feature, a helper, `defaults/`; which tasks each reran                                                     |
| TREE-1       | by hand  | a pass in one worktree taken in another; a fault in either fails there                                                                                                                         |
| KINDS-1      | lint     | no kind of test imports from another kind's folder; one planted is named                                                                                                                       |
| PLANT        | by hand  | slice-031a's planted faults, each failing an ordinary check                                                                                                                                    |

## What it saves

From one run at `bf46ff28`, before slice-033, each scenario's own time summed: 5,726 s on four sets. Ordinary: 1,949 on all together, 76 for what doesn't run there, about 210 for the scenarios above on the other three, and about 215 for the comparison: **some 2,450 s, 57% less.** An estimate till it's run.

## What waits for the build

| Waits                                          | Settled by                              |
| ---------------------------------------------- | --------------------------------------- |
| What else each kind of test reads              | step 1's trace                          |
| Which import scenarios can't run on JSON alone | the builder, each named in the hand-off |
| The difference's wording                       | the builder                             |

## Changes

- **2026-12-22,** by devalbo's comments on slice-031f: `trio` is `all-together`, and `pair` is `sqlite-and-evolu`; `each-with-json` is gone, MIGRATE-J5 `json-only` in its place. Nothing else.
- **2026-12-22,** cl-rp1's review (msg 254), one that blocks and four that ride, all in: one variable for every kind, and then no `landing+` tag at all, by devalbo; rows put in one store counted; what isn't looked at listed; the read-only store's scenarios tagged each by what it does; a report of its own; and a difference kept by store, not three fields.
- **2026-12-22,** read with the other five by cl-albo1 ([review](reviews/whole/by-cl-albo1.md)): the other packages' tasks, the reasons' file an input. `pnpm daily` is slice-031e's (ask 46).
- **2026-12-23,** by cl-albo1, read against slice-031b's `3fd6aa31`: where `setsFor` and the new steps go; the tasks as they are now; `dalbo-store-tests`' task; and not given, `DALBO_TEST_RUN` is `check`, as slice-031f's approved contract has it. The scenarios named are all there, and the types check. Nothing else.
- **2026-12-23,** cl-vk7/345's three, small: a `none` scenario left out of the comparison by its tag; J5, on JSON alone, not one of the rows put in one store on all together; and the features' README, with the other places that say where `none` runs, written once for how the slice ends.
- **2026-12-23,** cl-rv1/384's three: four files that several kinds import move to `tests/helpers/across/`, and a test holds it so; `rowsCompared`'s place; which PAGES-01.
- **2026-12-23,** cl-vk7/347: KINDS-1 is a fence of the lint's, with its rows in `packages/limits`' fence tests, and not a unit test, which would take every kind's files as inputs of the unit run.
