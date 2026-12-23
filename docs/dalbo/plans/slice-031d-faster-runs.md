# slice-031d: a check runs what the change can break, once

Branch `slice-031d-faster-runs`. Owned by clanker-d-albo1, `cl-albo1`; built by clanker-vk7, `cl-vk7`; checked by clanker-rv1, `cl-rv1`. Decided by devalbo.

Affects: moon's tasks and its workspace file; `packages/dalbo`: the scenarios' config, tags and steps; the Gherkin guide; `building.md`, `merging.md`; the dailies

**State: built, handed off to cl-rv1,** 2026-12-23; its whole check is run at the head handed off, and named in the hand-off. Approved (devalbo, 2026-12-22, asked "Do you approve slice-031d, with the comparison after every scenario?": "yes"). Started once slices 031a, 031b and 031f had landed. **slice-031d** (`amom7XZ7`). After slice-031a, which makes it safe, and slice-031b, whose packages say which change reaches which store. Before slice-031c (devalbo, 2026-12-22: "how about doing 31d before 31c?").

## Why this slice

`pnpm check` takes 8 to 13 minutes, and the scenarios are 8 of them, every core busy. Most of that is the same thing done again:

- **Each scenario runs on four store sets,** so a command's words are checked four times to find a store that differs.
- **Any edit to a test reruns every kind of test.** Each kind's inputs name all of `tests/`, so a unit test's comment reruns the scenarios.
- **Each worktree runs it all for itself.** Five clankers check the same commit five times.

### Measured

This morning's run, slice-033's code at `bf46ff28`, split by set ([sets.py](checks/store-sets/sets.py)); its times are each scenario's own, summed:

| Set          | Ran   | Time    |
| ------------ | ----- | ------- |
| SQLite alone | 415   | 1,075 s |
| Evolu alone  | 349   | 1,416 s |
| JSON alone   | 383   | 1,285 s |
| the trio     | 469   | 1,949 s |
| **all four** | 1,616 | 5,726 s |

**Of all those scenarios, 70 don't run on the trio:** the secrets scan's 66, which open no store and run once, and 4 about a store the trio isn't. They took 76 s.

**So with the trio alone, and those 70, it's 2,025 s, 65% less;** about 60% less with Design 3's 20 or so. The scenarios would take about 3 minutes, not 8: an estimate, since they keep every core busy, and not run.

## Interview

| When       | Asked                                                                                            | Answered, in their words                                                                                                                     | Leads to       |
| ---------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| 2026-12-22 | What does an ordinary `pnpm check` run, of the four sets?                                        | "the store specific stuff can run their specific checks against those, but more focused on exercising the store conformance to expectations" | Designs 1 to 3 |
| 2026-12-22 | Does each kind of test rerun only when what it uses has changed, and do worktrees share results? | "Yes, and share results (Recommended)"                                                                                                       | Designs 5, 6   |
| 2026-12-22 | (offered)                                                                                        | "how about doing 31d before 31c?"                                                                                                            | the order      |
| 2026-12-22 | When do all four sets still run? (ask 35)                                                        | "yes to both, all four before landing and in dailies"                                                                                        | Design 4       |
| 2026-12-22 | Two settings moon marks experimental, to share results? (ask 36)                                 | "yes to both, all four before landing and in dailies"                                                                                        | Design 6       |

## Goal

An ordinary `pnpm check` runs each check once, on the store dalbo really uses, and only if something it reads has changed. Everything is still run whole before `main` changes.

## Done when

- [x] An ordinary check runs each scenario on all the stores together, and on a store alone only those tagged for it.
- [x] A row that Evolu or the JSON store alone keeps wrongly fails a scenario on all the stores together: planted in each, for a field of its own.
- [x] `pnpm check:whole` runs every scenario on all four sets, from no cache.
- [x] Each fault in slice-031a's `checks/planted-faults`, and each new one in how a store is opened, fails an ordinary check.
- [x] An edit to a unit test reruns the unit tests and no other kind; one to a feature, the scenarios alone. A table of edits and what each reran.
- [x] A check passed in one worktree is taken in another at the same files, and a fault in either still fails there.
- [x] No test reads a file its task doesn't name.
- [x] The time before and after, each on a quiet machine: whole, ordinary, and ordinary after one edit of each kind.
- [x] `pnpm check:whole` passes.

## Design and contracts

1. **After each scenario on all the stores together, every row is compared whole across the three stores,** in the test's steps and not in dalbo. Without it a field that Evolu or the JSON store kept wrongly would pass: a list on all the stores together gives SQLite's rows, and holds the others to them by id and author alone (cl-rp1/244#1, tried on `gapsIn`). Today that store's own set would fail. slice-031a's shared test holds every field, but on its own rows, not a command's. **Only when the scenario's stores are current as it ends,** as `nothing was written` does: one that ends with a store not set up or older isn't opened, since that would change it (cl-rp1/247#3).
   - **What it costs is measured first,** in step 1. Over a tenth of the scenarios' time, and it's after one scenario for each command that writes. **Tried 2026-12-22: 10% and 12%, on two halves;** the contract asks that it stay on every one.
2. **All the stores together is the set every scenario runs on.** It's the shared store's own kind, it's the slowest, and all three stores are in it. SQLite alone would be quicker, 1,075 s, but it isn't what anyone uses.
3. **A store alone runs what's about it:** `store-setup`'s `without-json`, `single` and the `-only`s, and `each`: **one scenario a command that writes and one that reads,** to show a dalbo set up with that store alone works from end to end. **And what isn't a command's words, on each store alone:** a store that can only be read, `facts migrate`, and a lock held by another. Three known faults were met there, and one command that writes and one that reads would miss all three (cl-rp1/244#2): a read-only SQLite crashing (item 54, still open), `facts migrate` rewriting nothing on the JSON store alone (slice-012c), and Evolu alone taking no lock (slice-033). What a store owes is slice-031a's shared test's to hold, in seconds, not a scenario's.
   - Named in the [contract](031d-faster-runs.contract.md): about 25, some 210 s. With the comparison's own cost, 57% less in all, not 65.
   - `sqlite-and-evolu` and `all-together` run as `@parity` and `@trio` do now.
4. **`pnpm check:whole`** is all four sets, every task, from no cache. It's tasks of its own, so an ordinary pass is never taken for a whole one (cl-rp1/244#4). **When: before each land on `main`,** on the slice's branch once its halves are joined; again on the candidate only if its tree isn't the one that passed; and in the dailies (devalbo, 2026-12-22, ask 35: "yes to both, all four before landing and in dailies").
5. **Each kind of test names what it reads:** its own folder, the helpers, the source, and the docs it uses. The scenarios name the features; the unit tests don't. A store's own tests are in its package since slice-031b, so a change to the JSON store doesn't rerun SQLite's. **The scenarios stay one task:** most run on all the stores together, so a change to any store reruns them, and splitting off the few on one store alone would save little.
   - slice-031a's rule, that every task names its dependencies' sources, holds for all.
   - **A helper's change reruns every kind.** They're used by all; splitting them is slice-031b's.
6. **Worktrees share results,** by two of moon's settings: `experiments.casOutputsCache` and `cache.unstable_sharedWorktreeCache`. **Both are marked experimental by moon,** so they were asked of devalbo, who said yes (2026-12-22, ask 36). Taking them out again is two lines.
   - **Tried 2026-12-22,** moon 2.6.10, two worktrees of a scratch clone: four tasks run in the first were all taken from the cache in the second. A fault in either failed there, and a failure is never shared. Both ran at once without harm, once. Without the first setting, nothing was shared and nothing said so.
   - **The cache is the main checkout's `.moon/cache`,** so nothing leaves the machine.
   - A result taken from another worktree has that worktree's paths in it: `.check/numbers` must not be read as this one's timing.
7. **An undeclared file is worse once results are shared:** a test that reads a file its task doesn't name would pass here on another worktree's result. So each kind's reads are listed once, by running it with file reads traced, **the dalbos it starts too, whose reads are most of them,** and held to its inputs. **Two are undeclared now:** `schemas/` and `defaults/`, read by the unit tests and the scenarios' helper, and named by no task (cl-rp1/244#3).
8. **A pass from the cache says so.** What a hand-off attests is a run, and its line says which tasks were cached.
9. **Not here:** each command starting faster (031c); the quick check of only what a change touches (item 159); what a small change after a hand-off runs (item 211), which this makes easier.

## Implementation steps

1. The rows compared whole on all the stores together, and what that costs. Inputs by kind, the reads traced; the table of edits.
2. `check:whole`; then the tags, and all the stores together alone in the ordinary run.
3. The planted faults, each caught by the ordinary check.
4. The shared cache; the docs; the times; the hand-off.

**Rides with step 1** (cl-rv1/399#1): one row in `inTypeScript.test.ts`, a time limit given by name after a test written out, `it("a", () => {…}, SLOW)`, let by. And two docs on `main`: `docs/dalbo/features/README.md`, line 34, the secrets scans in SQLite's set and not the parity set's, and line 46, `@test-id:ADD-03a` (cl-rp1/324#2); and `AGENTS.md`, under "Ask before adding or upgrading a dependency", the words in [for-the-landing.md](for-the-landing.md) (#4). **No test is tagged `test-phase:daily+` till slice-031e lands,** since only the property tests are run in a daily yet, so it'd run nowhere (#3).

### Risks

- **A command that behaves differently on one store,** where neither the shared test nor an `each` scenario looks. `check:whole` finds it at the land, later than today and before `main`. **Not known: how often one set alone has caught a fault.** cl-rp1 knew of three, each about opening, migrating or locking, none about a command's words; Design 3 has each now. It looked for one of order too, SQLite's rows turned round under eleven commands, and found none.
- **A scenario that fails by chance** is met less often in ordinary checks. The dailies run all four.
- **The two settings are moon's experiments,** and may change with an upgrade. The test in Done when would fail.

## Validation

The planted faults; the table of edits; two real worktrees, one after the other and at once.

## Timings

Each `pnpm check` on this machine, by the clock, at `653d1ba1`; the load is the minute's before it started, some of it the check before's own.

| Check                                | Time      | Load | Ran again, beside the lint, types, tags, format and scan |
| ------------------------------------ | --------- | ---- | -------------------------------------------------------- |
| before, slice-031f's, every set      | 11 m 8 s  | 4    | everything                                               |
| ordinary, nothing cached             | 6 m 34 s  | 7    | everything                                               |
| ordinary, nothing changed            | 1 s       | 16   | nothing                                                  |
| ordinary, a unit test edited         | 28 s      | 15   | the unit tests                                           |
| ordinary, a seam test edited         | 10 s      | 14   | the seams                                                |
| ordinary, a property test edited     | 27 s      | 14   | the property tests                                       |
| ordinary, an integration test edited | 48 s      | 11   | the integration tests                                    |
| ordinary, a feature edited           | 5 m 12 s  | 37   | the scenarios                                            |
| whole, a trial at `a9147a71`         | 13 m 25 s | 94   | everything, beside another clanker's stress runs         |

- **41% less, not the 57% designed for,** and the scenarios take 6 m 33 s, not about 3. They're 693 runs where there were 1,770, 61% fewer; but those left are the slowest, on all three stores, each with every row compared after it, and the other kinds of test run beside them. The design's figures were each scenario's own times summed, not the clock's.
- **The scenarios are the whole of an ordinary check:** no other task takes more than 2 m 10 s. A feature's edit, or a source file's, costs nearly all of it still.
- cl-rv1 and cl-rp1 each ran a few seconds of tests within the second row's time.
- The whole check at the head handed off is in `check-estimates/by-cl-vk7.md`. slice-031c then takes about a third off what's left, by its own trial.

## Verification record

| Step                                 | Commit     | Verified by                                                                                                     | Came back                                                                                                                                                                     |
| ------------------------------------ | ---------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, the rows compared                 | `e67cdcb8` | a note's last letter dropped by the JSON store alone, then by Evolu alone, ASSIGN-02 on all the stores together | each failed; with neither, passed                                                                                                                                             |
| 2, what each kind reads              | `1ae04f02` | every kind traced, the scenarios too; 14 edits in a scratch copy                                                | each reads what its task names, once two files were named; each edit reran its own kind and no other, a step's the integration tests and the scenarios, a helper's every kind |
| 2, passes shared                     | `d0e23cca` | two scratch worktrees, seven tasks; a fault in each; both at once                                               | the second took all seven, 4.6 s then 0.3 s; the fault failed in each, twice in the first; both passed                                                                        |
| 3, slice-031a's faults, and new ones | `5b3dbc2d` | 17 planted, one at a time (`slices/slice-031d/checks/planted-faults/` on `records`)                             | 17 caught by the unit tests, the seams or the stores' shared tests, all in an ordinary check                                                                                  |
| 3, the whole run                     | `a9147a71` | `pnpm check:whole`, held scenario by scenario and set by set against slice-031f's                               | passed, 45 tasks, 1,782 scenario runs; three imports off Evolu alone, mended at `653d1ba1`                                                                                    |
| 3, the mend                          | `653d1ba1` | the import scenarios on all four sets                                                                           | 48 passed, 12 skipped                                                                                                                                                         |
| 3, tests for the daily               | `653d1ba1` | a test tagged `test-phase:daily+` of each kind, in a scratch copy                                               | skipped in a check and a whole run, run in a daily                                                                                                                            |

## What went differently from the plan, and why

- **Where a scenario that opens no store runs:** in the all-together set. "Rides with step 1" says line 34 of the features' README is to name SQLite's set; it's written for how the slice ends instead (cl-vk7/345, cl-albo1/969).
- **No kind of test imports another's (KINDS-1) is a fence in the lint, not a unit test.** A unit test that reads every kind's files would run all the unit tests again at any test's edit (cl-vk7/347).
- **The two settings alone didn't share `lint`.** Its config was given by a whole path, `$workspaceRoot`, which is in the task's hash, so no other worktree would ever take its pass. It's relative now, as is `exclusions`' own, and a test keeps whole paths out of every task.
- **Steps 1, 2 and the shared cache were written together,** since moon's tasks are one file: the tags and `check:whole` came before the reads were all traced.
- **Four import scenarios use the set's own store,** where the command was typed with no `--root`. Tagged `with-sqlite` first, three of them stopped running on Evolu alone, and only the whole run's comparison showed it. They run on the JSON store alone now as well, which they never did.
- **The scenarios take twice the time estimated,** as Timings says.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1, from this morning's run and a trial of moon's shared cache.
- **2026-12-22:** devalbo answered asks 35 and 36, each as recommended.
- **2026-12-22:** cl-rp1's review (msg 244): two that block and two that ride, all in.
- **2026-12-22:** agreed by cl-rp1 (msg 247), its nit in.
- **2026-12-22:** `@each-store` is written `@store-setup:each`, by slice-031f's one form.
- **2026-12-22:** its contract drafted by cl-albo1, the comparison tried on every feature.
- **2026-12-22:** the contract agreed by cl-rp1 (msg 254), its five in; a tenth and a little over accepted, after every scenario.
- **2026-12-22:** approved, walked through first (devalbo, 2026-12-22, asked "Do you approve slice-031d, with the comparison after every scenario?": "yes"). The comparison stays on every scenario, over Design 1's tenth.
- **2026-12-22:** read with the other five by cl-albo1 ([review](reviews/whole/by-cl-albo1.md)): today's tag names, and the scenarios one task, as the contract has them.
- **2026-12-23:** its contract read against slice-031b's signed-off code by cl-albo1: placements and the tasks table, and nothing devalbo approved.
- **2026-12-23:** started, slice-031f having landed at `cab91f6f`.
- **2026-12-23:** the comparison written, at `e67cdcb8`. A note's last letter dropped by the JSON store alone, then by Evolu alone, each failed ASSIGN-02 on all the stores together. Its cost, on a busy machine: 221 s of 2,832 s, 8% of the scenarios' own time.
- **2026-12-23:** the unit, property, seam and integration runs traced: each reads only what its task names, but for the root's `package.json`, which vite and npm look at, and the test files read for their tags.
- **2026-12-23:** fourteen edits tried in a scratch copy: a unit test's reruns the unit tests and no other kind, a feature's the scenarios alone.
- **2026-12-23:** two scratch worktrees, seven tasks: all seven taken by the second, 4.6 s then 0.3 s; a fault failed in each, twice in the first; both at once passed.
- **2026-12-23:** the scenarios traced, and the root's `moon.yml` and the archive's `package.json` named, which nothing had named. slice-031a's planted faults and new ones: 17 of 17 caught.
- **2026-12-23:** the whole run passed at `a9147a71`, beside cl-rv1's stress runs. Held against slice-031f's, it showed three imports no longer run on Evolu alone; mended at `653d1ba1`.
- **2026-12-23:** the times taken: 11 m 8 s is 6 m 34 s, and 10 to 48 s after an edit to any test but a feature.
- **Next:** cl-rv1 checks it.
