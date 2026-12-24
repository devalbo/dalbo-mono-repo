# slice-031g: a quick check, what a change is likeliest to break, in under a minute

Branch `slice-031g-quick`. Built by cl-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/vitest-preset`: the tags' one list, then `pnpm quick`; moon's tasks; each package's test config; the scenarios' tags; test design, `building.md`, `merging.md`

**State: approved by devalbo, 2026-12-23,** the design (ask 61: "i approve quick check, including moon dependency graph") and [its contract](031g-quick.contract.md) (ask 75). A subslice of slice-031, `CLxJI6A1`. Started ahead of its place, once slice-038a is on `main` (devalbo, 2026-12-23, to cl-vk7: "yes, get albo1 helping you with commands you need run").

## Why this slice

devalbo:

- 2026-12-20: "we might need the concept of a "quick check" which is focused on unit tests and feature tests that touch code areas modified... full check is more of a post-reconciliation step" (backlog item 159).
- 2026-12-22: "do we not have quick checks for a package/subpackage/area of code yet? i think we hve that in bfg monorepo as well and estimates for areas like that could be useful as well".
- 2026-12-22: "quick checks might want to be integrated into our test types from earlier slice as well".

Today a clanker picks its own few tests by hand, or waits 8 to 13 minutes for `pnpm check`.

### What's left for it to do

Slices 031b and 031d already make `pnpm check` skip what a change can't reach. **What they leave is the scenarios, about 3 minutes by 031d's estimate, whenever a store or a command changes,** since they're one task that depends on every package. **It replaces what cl-vk7 runs by hand up to each commit;** at a bigger step it would still run the slower kinds itself.

Seen 2026-12-22 on slice-033's code, asking moon and running nothing (`moon query affected`): a changed line in the JSON store's journal reaches all seven of dalbo's tasks, and so does a changed unit test. A changed feature reaches the scenarios and the unit tests.

### What it would have caught

Five faults met in the last days, as cl-rv1 judged them, none run:

| Fault                                             | A quick run as it's now designed                              |
| ------------------------------------------------- | ------------------------------------------------------------- |
| `records checkpoint` with its root through a link | caught, by its ordinary scenario; 2,301 unit tests had passed |
| a new command missing from the usage's text       | caught, now the usage's scenario runs                         |
| a stale page's name dropped                       | caught, by unit tests                                         |
| a store that drops a note's last letter           | caught, now the ordinary scenario reads back what it wrote    |
| a nested lock's hold told twice                   | **missed:** one scenario of the full check's caught it        |

## Interview

| When       | Asked                                                       | Answered, in their words                                                                                                                   | Leads to     |
| ---------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| 2026-12-22 | Who writes a quick run's estimate?                          | "only do this for named types of check runs, btw, not quick or ad hoc"                                                                     | Design 9     |
| 2026-12-23 | What runs it by default?                                    | "static checks should be part of the quick run, which is really what should be run at non-candidate handoffs by default"; "All but joined" | Design 2, 10 |
| 2026-12-23 | Is what uses a changed package tested?                      | "if internals change, only testing what changed makes sense... but if a contract changed, testing what depends on it makes sense"          | Design 11    |
| 2026-12-23 | Where is that rule kept?                                    | "ideally, this would all be expressed through the dependency graph"                                                                        | Design 12    |
| 2026-12-23 | When is it built?                                           | "yes, quick check, then installability"                                                                                                    | its place    |
| 2026-12-23 | The contract, with its five changes to the design? (ask 75) | "yes"                                                                                                                                      | the contract |

## Goal

`pnpm quick` runs what a change is likeliest to break, in under a minute, and says what it didn't run:

```text
quick: dalbo-facts, internals only since it last passed
nothing failed in what ran, 17 s: 176 unit tests, 27 scenarios, 1 edited
not run: 483 scenarios; property; integration; seams
pnpm check runs all of it
```

(Numbers made up.)

## Done when

- [x] An internal change to a package runs its own unit tests, and not those of what uses it; a changed contract runs both: QUICK-01, 01c.
- [x] A test that was edited runs, whatever its phase but `by-hand`, and never one that's `blocked-by`: QUICK-02.
- [x] What a change can't be placed by is named, and never passed over: QUICK-03.
- [x] It says what it didn't run, worked out from the kinds there are, and never says "passed": QUICK-04, 05.
- [x] Each command in the catalog has one ordinary scenario in it, and one that writes reads back what it wrote: QUICK-06.
- [x] How many of slice-031a's 15 planted faults it catches is known, each listed: QUICK-07.
- [x] Five runs of each of three changes are timed. Over a minute is said, with what took it, and doesn't fail this: QUICK-08.
- [x] `pnpm check` and `pnpm check:all` run what they ran before.

## Design and contracts

**Where this and the [contract](031g-quick.contract.md) differ, the contract is right.**

Changed 2026-12-23 after cl-rv1's and cl-vk7's feedback (cl-rv1/360, cl-vk7/317). They read it apart, and neither would drop it.

1. **`quick+` is a new first step of slice-031f's phases: `quick`, then `check`, then `daily`.** The `+` still means every later one runs it too. The run says so with `DALBO_TEST_RUN=quick`.
2. **`pnpm quick` runs four things:**

   | What                                                                                    | Which                                                                                                                                                           |
   | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | every static check: types, lint, format, sizes, approved lists, secrets scan            | types for the packages changed and all that use them; lint for those changed; the rest whole                                                                    |
   | unit tests, `quick+` by their type                                                      | those of the packages changed; and of all that use them, where the contract changed (Design 11)                                                                 |
   | **every command's one ordinary scenario,** tagged `@test-phase:quick+`, and the usage's | all of them, every time, on all the stores together                                                                                                             |
   | **what was changed in the tests themselves**                                            | a unit, property, integration or seams test file, whole; of a feature, the scenarios whose lines changed, or all of them where its `Background` or its tags did |

   **A changed test runs whatever its phase but `by-hand`, and never one that's `blocked-by`** (cl-rp1/283#2): `slice-start.feature` and `slices.feature` hold scenarios that need real git, and tests never run real git. A `daily+` one says how many tries it makes. **What's long says so before it starts** (cl-rp1/283#3): `slice-add.feature`, whole, took 125 s. Every other type stays `check+` or `daily+`. The seams' tests are timed first, then given one or the other.

3. **So nothing maps a folder to its scenarios.** **Timed** by cl-rp1 (msg 283): 27 ordinary scenarios, about one a command, 13 and 14 s on the pair at a load of 15 to 19, so running them all costs less than choosing. Not yet on all the stores together, a little slower.
4. **The one scenario is the command's ordinary use, not a refusal:** what refuses is mostly logic, which unit tests hold; what they can't see is the join. **For a command that writes, it reads back what was written, whole.** slice-031f's check refuses a command with no `quick+` scenario, or with two, from the catalog's list (cl-rp1/283#5).
5. **What's changed is found by moon,** since the parent branch, uncommitted and new files too (`moon query changed-files --base`, tried by cl-vk7). `pnpm quick dalbo-facts` names a package instead. An area smaller than a package waits till it's shown to be needed.
6. **It never starts the full check itself.** What it can't place, the lockfile, a test config, a lint rule, it names, and says `pnpm check` is what covers it. A changed helper isn't one: the tests that use it are mostly run anyway.
7. **Coverage is said and doesn't fail it,** since it's often short between steps. A test that fails does.
8. **It never says `passed`, and says all it left out:**

   ```text
   quick: dalbo-facts, and what uses it
   usually 40 to 55 s (last 12 runs)
   …
   nothing failed in what ran, 47 s: 212 unit tests, 26 scenarios
   not run: unit tests of dalbo and dalbo-store-json, which use it; 431 scenarios; property; integration; seams
   not looked at: pnpm-lock.yaml changed
   from the cache, not run now: lint
   pnpm check runs all of it
   coverage 98.2%, short in jsonWrite.ts
   ```

   (Numbers made up.) **"Not run" is worked out** (cl-rp1/283#1): `pnpm check`'s own tasks and tests, less what ran, so a new kind can't be left out unsaid. The packages that use the changed one come first, since their unit tests are the likeliest to matter.

   **Its exit:** a test that fails, not 0. A change with nothing to test, documents alone, says that and exits 0. Code changed with no test found for it says so, and doesn't (cl-rp1/283#4).

9. **dalbo gives the estimate, from past runs of the same packages;** nobody writes one (devalbo, 2026-12-22, of estimates by hand: "only do this for named types of check runs, btw, not quick or ad hoc"). Each run keeps its packages, time, load, and what came from the cache.
10. **It's what each half's hand-off and a small fix run, by default; the joined branch and a landing have the full check** (devalbo, 2026-12-23, slice-031a's retro, cl-rp1's ask 25, 4: "static checks should be part of the quick run, which is really what should be run at non-candidate handoffs by default", then "All but joined"). This was the other way round till then. In a message it's `tried`, slice-035's word for a run on a head others don't rely on, which `slice handoff` shows for `build` and `checks`.
    - **After a small fix to a joined head already checked,** the quick run says whether to go on, and the full check still runs once at the head that lands: a landing's head is one the full check passed at. That's item 211's answer, but for documents, where slice-003b's rule of what a sign-off carries over could serve.

11. **What uses a changed package is tested when its contract changed, and not when its internals did.** devalbo, 2026-12-23: "if internals change, only testing what changed makes sense... but if a contract changed, testing what depends on it makes sense". The contract counts as changed when either of these did, since the parent branch:
    - **its types:** what its `src/` exports, as TypeScript writes it out in `.d.ts` files, comments left out;
    - **its `shared-test/`:** the tests every store is held to, which say what it does and not only its shape.

    The output says which it was: `contract changed: dalbo-facts, so what uses it is tested`, or `internals only: dalbo-facts`. Tried by cl-albo1 on `dalbo-facts` at `3fd6aa31`: a function added inside left all 35 files the same, one exported changed one file, about a second at most. It takes any export between a package's own files as contract, so it errs to testing more. **What it can't see:** the same types behaving differently, as a list in another order, with no shared test changed. The commands' scenarios may catch that; the full check is what's left. `dalbo` itself has nothing that uses it.

12. **The rule is in moon's graph, not in a script** (devalbo, 2026-12-23: "ideally, this would all be expressed through the dependency graph"). Each package has a `contract` task, whose output is its `.d.ts` files. A package's unit tests, in the quick run, depend on the `contract` of each package it uses, with moon's `cacheStrategy: "outputs"` (since moon 2.3; we have 2.6.10): "only invalidated when the dependency's outputs change, not when its inputs change". `shared-test/` is an input beside it.
    - **Tried by cl-albo1** in scratch, at `3fd6aa31`, `dalbo-store-json` using `dalbo-facts`: nothing changed, from the cache; an internal function added, still from the cache; an exported one added, run again. The first took 2 s, the rest under 1.
    - **So Design 5 and 11 may need little code:** what's run is what moon's cache hasn't. `--affected` goes by files, and listed the dependent after an internal change too, which the cache then answered. What the command's own words say, `internals only`, comes from moon's report.
    - **`pnpm check` stays as it is:** there a change inside a package reruns what uses it, since the same types can behave differently.
    - **Not tried:** a real unit run behind it; two packages deep; the scenarios.
13. **Down the road, a contract might be a package of its own** (devalbo, 2026-12-23: "or we maybe (down the road) split out contracts and internals packages?"). Then the graph says it with no `contract` task: what uses a store depends on its contract's package alone. `dalbo-facts` is partly that already, the `FactStore` interface and the shared test, which the stores build to. Not in this slice; a backlog item.

## Implementation steps

1. The graph's rule: `contract` and `quick-unit`, with QUICK-01 and 01c, cl-rv1's, moved in from `checks/quick/`.
2. The tags: `quick+`, the ordinary scenario of each command, and `NotOnceQuick`, with QUICK-06.
3. What's changed, and the edited tests: QUICK-02, 03.
4. `pnpm quick`, what it runs at once and what it says: QUICK-04, 05.
5. The docs in the repo: the preset's README, `AGENTS.md`'s list of commands. Then the planted faults, the times, and the hand-off.

### Risks

- **The rule goes quiet:** a task passes from moon's cache where it should have run. QUICK-01 asks moon itself.
- **It's taken for the whole check.** It never says "passed", and names what it left.

## Validation

`pnpm check:all` at the head that's handed off. QUICK-07 and QUICK-08 by hand, their results in this plan. Then used by cl-vk7 and cl-rv1 between the steps of their next builds.

## Timings

- **How long it takes.** Under a minute is the aim. Its parts, on a busy machine: every unit test 36 s (cl-vk7), the ordinary scenarios 14 s (cl-rp1), side by side.
- **How many of slice-031a's 15 planted faults it catches.** Each planted once it's built.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

- **`dalbo-vitest-preset` has no `contract`.** It uses `dalbo-brands`, whose tests use it, and moon refuses a graph that goes round. Every
  `quick-unit` names the preset's `src/` instead, so a change there reruns them all, as it should: it's how they run.
- **`dalbo` has none either:** its types can't be written out without a change in its `src/`, and only `dalbo-store-tests` uses it, which has
  no unit tests.
- **`contract` and `quick-unit` are in `DEV_CHECK_TYPES`,** and what `pnpm quick` runs is a list beside the daily's: slice-038a came after the
  contract.
- **The script is run by a relative path,** as a test on `main` refuses a whole one, which no other worktree could take a pass from.
- **`quick-unit` leaves out the other kinds' folders,** as `coverage` does since slice-031d.
- **`slice start`'s and `relay`'s quick scenarios are refusals,** START-12 and RELAY-01c, where Design 4 wants the ordinary use. Every start
  that goes through needs git, and is `blocked-by:slice-002e`; a relay runs till it's stopped, and no scenario starts one. Each says so.
- **`scenarios-quick` passes with nothing tagged:** Vitest skips every scenario and exits 0, tried. `test-tags`, which runs beside it, is what
  refuses a command with none.
- **ADD-18 reads back the slice it added,** by `slices`, which it didn't.
- **A scenario's span has `at`, the line it's run by:** Vitest finds a scenario by its `Scenario:` line alone, not by its tags' or a step's, and
  an Outline's line runs all its rows (tried, 2026-12-24). So an Outline with one row blocked is never run by its line.
- **A Feature's or a Rule's own line counts with its tags,** so the whole feature is run when one is renamed. Its words alone run nothing.
- **`dalbo` reads the features for it,** `packages/dalbo/tests/tags/spans.ts`, as only `dalbo` has quickpickle.
- **"No test found" is worked out by the bins,** since the unit tests cover every line of `src/`: a bin that no test names, or code in a package
  with no unit tests.
- **From the cache, a check of three packages or more says how many,** and not which: named, it was the longest line there.
- **It says coverage, of the packages whose unit tests ran,** and fails nothing for it. With it `dalbo`'s took 36.3 and 37.3 s, without it 31.1 and 34.2 s,
  at a load over 90. A file short is what `pnpm check` would stop on, so it's worth the 3 to 5 s.
- **QUICK-01's helper drops moon's own variables.** Run by moon, as a check runs it, the moon within took the outer one's workspace and ran
  nothing; and its three slips passed for that alone, so they now hold that the first run was right.
- **Every plain type in the files it touches has its own kind,** since slice-038b and devalbo's rule on a file that's edited (2026-12-24): 172 of
  them, 43 in 11 files the list had, whose rows are off, and 129 in files of its own. So the preset's functions that make a package's config take
  what they're given as `unknown`, and parse it.
- **`quickRule.test.ts` runs its changes one after another by a `reduce`,** not a loop with a lint rule turned off, which `naked-types` refuses.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Asked for by devalbo; drafted by cl-albo1 for feedback, bfg-mono-repo's `merge:check --quick` read first (item 159 has what it runs).
- **2026-12-23:** feedback from both in. Changed test files always run; every ordinary scenario each time, so no map; never the full check by itself; never `passed`.
- **2026-12-23:** cl-rp1's review (msg 283), three that block and three that ride, all in. Its main bet timed, and it holds.
- **2026-12-23:** devalbo's answer at slice-031a's retro: every static check in it, and it's what a half's hand-off runs. Design 10 turned round, and the approved lists and secrets scan brought in.
- **2026-12-23:** devalbo: "yes, quick check, then installability": built before slice-035, whose three slices then have it.
- **2026-12-23:** devalbo's rule on contract and internals, in as Design 11; asked for the walk through again. Not approved yet.
- **2026-12-23:** **approved by devalbo** (ask 61): "i approve quick check, including moon dependency graph". Designs 11 to 13 are in it.
- **2026-12-23:** **slice-031g** (`CLxJI6A1`), added by devalbo.
- **2026-12-23:** its [contract](031g-quick.contract.md) written. The graph's rule tried on every package's unit tests: 0.7 s after an internal change to facts, 28 s after one to its contract. Found: an output git ignores isn't seen by moon as a folder or a glob, and the rule then never fires; by one named file it does.
- **2026-12-23:** cl-rp1/311: types alone miss a changed pattern or limit. The contract's fingerprint has the exported values too.
- **2026-12-23:** its contract approved by devalbo (ask 75), with five changes to this design, named at its end; where the two differ, the contract is right.
- **2026-12-23:** put in the template's form by cl-albo1, for its start: the Goal, the Done when, the steps and the validation are new words, from the contract's cases; the design's are as they were approved.
- **Next:** its branch, once slice-038a is on `main` and devalbo has seen the commands.
- **2026-12-24:** steps 1 to 3 built, and `pnpm quick` run for the first time, on this branch: 75 s with every package's tests to run and 27 edited scenarios on every store, a load of 27 as it began. It caught a file not formatted. Left of step 4: the command's file split, its coverage line measured, and a run of each kind of change. Then step 5.
- **2026-12-24:** the command split, `bin/quick.ts` and `bin/quick/`, its logic in `src/quick/` under unit tests; the README and `AGENTS.md`. Left: the coverage line, a run of each kind of change, `main` with slice-031c merged in, QUICK-07 and 08, and the whole check.
- **2026-12-24, QUICK-07:** all 15 of slice-031a's planted faults are caught, and slice-031d's two more, each by a unit test that failed for it, never by lint or types alone. By `dalbo-facts`' tests: `all-big-write-cut`. By `store-evolu`'s: `evolu-exclusive-no-lock`, `evolu-keep-no-lock`, `evolu-list-stale`, `evolu-new-author-unseen`, `evolu-write-no-lock`. By `store-json`'s: `json-exclusive-no-lock`, `json-list-stale`, and with `dalbo`'s `json-rewrites-nothing`. By `dalbo`'s: `look-left-open`, `parity-exclusive-no-lock`, `parity-one-look`, and with its quick scenarios `parity-gap-ignored`. By `store-sqlite`'s: `sqlite-list-stale`, and with `dalbo`'s `sqlite-exclusive-no-lock`, `sqlite-refusal-not-undone`, `sqlite-unwritable-opened`. Each run 19 to 38 s.
- **2026-12-24, QUICK-08:** five runs of each, before coverage was said, at a load of 76 to 186 from others' runs. None over a minute.

  | A change                | Its five runs, in seconds    | Middle |
  | ----------------------- | ---------------------------- | ------ |
  | inside `dalbo-facts`    | 54.8, 44.5, 43.5, 38.8, 34.2 | 43.5   |
  | `dalbo-facts`' contract | 49.2, 51.2, 47.3, 38.0, 37.5 | 47.3   |
  | inside `dalbo`          | 43.9, 45.4, 43.8, 34.2, 34.6 | 43.8   |

  **The first of those inside `dalbo-facts` counted as a contract's change,** there being no right run before it to compare with. **An internal change there still ran `dalbo`'s own tests,** since
  `dalbo`'s `moon.yml` named every package's code as an input of them (cl-rp1/485#1, found in review): so these times are of the rule not at
  work. Taken again below, once that was mended.

- **2026-12-24 (UTC), step 5 done:** `main` with slice-038b merged in at `1d83c329`, its rows off; `pnpm quick` run at `8e26e746`, 71 s, nothing
  failed: 3305 unit tests, 27 scenarios and 28 edited, coverage 100%.
- **2026-12-24 (UTC), the first reviews:** `pnpm check:all` passed at `373f86c2`, and sent back by cl-rp1 (485) for one thing: `dalbo`'s own `moon.yml`
  named every package's `src/` as an input of its `quick-unit`, copied from `coverage`, so the rule on contracts didn't hold for `dalbo`. It's out, and
  QUICK-01's `dalbo` now adds what the real one does. One test reads every package's code, `stepsCounted.test.ts`: `pnpm check` runs it for such
  a change, and `pnpm quick` doesn't. cl-rv1 planted 69 faults in `src/quick/` (471): 15 got by, the code right in each, and their cases are in.
- **2026-12-24 (UTC), QUICK-08 again, the rule at work:** `main` with slices 039 and 038c in, and `view`'s everyday scenario, ROAD-07a, tagged. Three pairs
  of runs, one after another, as a branch with nothing else changed sees them (`--base` its own head), at a load of 22 to 54:

  | A change                | Its three runs, in seconds | Unit tests run |
  | ----------------------- | -------------------------- | -------------- |
  | inside `dalbo-facts`    | 23, 19, 20                 | 371, 176, 176  |
  | `dalbo-facts`' contract | 37, 36, 36                 | 2,628 each     |

  **On this branch itself the first took 54 to 57 s, five runs,** as its 29 edited tests, each on every store, are most of that.

- **2026-12-24 (UTC), `pnpm check` failed once,** at `ccef7b33`: QUICK-01's five tests ran past 15 s each on a busy machine, a load of 72 to 155. Each starts
  moon nine times, so its limit is by that now, 10 s a start.
- **Next:** `pnpm check`, then its head to cl-rp1 and cl-rv1.
