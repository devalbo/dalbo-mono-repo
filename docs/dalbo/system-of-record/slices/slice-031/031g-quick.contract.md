# slice-031g's contract

The [design](quick-check.plan-draft.md)'s, approved by devalbo 2026-12-23, by cl-albo1, 2026-12-23. As code: [031g-quick.contract.ts](031g-quick.contract.ts). After slices 031f, 031d, 031c and 031e. No file under any `src/` changes but the preset's, and no dalbo command.

## The command

```text
pnpm quick                       what's changed since main
pnpm quick --base slice-031      since another parent
pnpm quick dalbo-facts           one package, run afresh, changed or not
```

A script of the preset's, `packages/vitest-preset/bin/quick.ts`. It reads git and never writes it. Its tests use fakes for both ports.

## What it runs, at once

| What                             | How                                                                                                           | Timed                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| each static check                | the tasks `pnpm check` has, in one list both read, so a new one is in both                                    | 2.5 s, facts' contract changed                                |
| unit tests                       | `quick-unit` on every package; moon's cache leaves out what needn't run                                       | 0.7 s for internals; 28 s for facts' contract                 |
| each command's ordinary scenario | `scenarios-quick`: `--tagsFilter test-phase:quick+`, all the stores together                                  | 14 s for 27 on the pair (cl-rp1/283); not on all together yet |
| edited tests                     | each by itself, by its file or its scenarios' lines; `DALBO_TEST_RUN=daily`, so none is left out by its phase | says so first, where it's long                                |

A test that's `blocked-by` something, or `by-hand`, isn't run, edited or not. **The script leaves such a scenario out itself,** by its own tags or those it's under: run by its line, Vitest runs it whatever its tag's `skip` (cl-vk7/339#2).

## The rule, in moon's graph

**What uses a package is tested when the package's contract changed, not when its internals did.** Two tasks, [as cl-rv1 tried them](checks/quick/quick.yml), the commands apart:

- **`contract`** writes each package's `.d.ts` files, comments left out, **and what its entry exports by value** (cl-rp1/311#1), [as tried](checks/contract-values.mts): each constant, all the way down, and a schema wherever it's met, in a table too, as JSON Schema, by zod's `z.toJSONSchema`, **both what it takes and what it gives,** `io` `input` and `output`, since a pipe's end is in the second alone (cl-rv1/393#2); a `RegExp`, a `Map` and a `Set` as what they hold (cl-rp1/315#1). Then **one file, `.check/contract.sum`,** their hashes in order. Its output is that file. **It depends on `^:contract` by `outputs` too,** or a schema built on another package's keeps its old hash when that one changes (cl-rv1/390#2). **The script that writes it, and what that imports, are among its inputs,** or a script put right leaves every package the hash the old one wrote (cl-rp1/321#1). The folder is emptied first, or a file since deleted would still count.
- **`quick-unit`** depends on `^:contract` with `cacheStrategy: "outputs"`. Its inputs are the package's own, **with whatever the package adds to `coverage`'s,** dalbo's `@group(docs)` among them, since its unit tests read documents (cl-rv1/390#1), and its `bin/`, as `coverage` has (cl-rp1/321#2); and each used package's group `shared`, its `shared-test/` and its `src/migrations/`, which no type shows (cl-rp1/311#3), so a migration reaches only what uses that store (cl-rv1/393#4); **not** the used packages' `src/`, which `coverage` names.

**The output has to be named as a file.** `.check` is ignored by git, and moon leaves an ignored file out when an output is a folder or a glob: the rule then never fires, everything passes from the cache, and nothing says so. Met by cl-albo1; five layouts tried:

| The output                                   | Internals changed    | Contract changed                              |
| -------------------------------------------- | -------------------- | --------------------------------------------- |
| `.check/contract`, or a glob in it           | from the cache       | **from the cache: wrong**                     |
| the same, `walkStrategy: "glob"`, a glob     | from the cache       | run again                                     |
| the same, `walkStrategy: "glob"`, the folder | **run again: wrong** | run again                                     |
| a folder git doesn't ignore                  | from the cache       | run again, but its files show in `git status` |
| **`.check/contract.sum`, by name**           | from the cache       | run again                                     |

`walkStrategy` is the whole repo's, so changing it would touch every task. QUICK-01 holds the layout.

**Types alone aren't enough** (cl-rp1/311): an agent's name held to 7 letters left every type the same, and at least 6 of dalbo's test files failed. Its pattern is in the values. Tried by cl-albo1 on all seven packages with an entry: each written out in under a second. In `dalbo-facts`, 140 schemas, the 36 kinds of row among them; a row's field, a longest length and a word added to a closed list each changed the fingerprint, and it came back when they were put back. Two can't be written: drizzle's own tables in `DALBO_SQLITE`, which the migrations stand for, and `defaultBrandRegistry`. They're named in a list, and a new one that can't be fails the task.

**What it still can't see,** where the full check is what's left: a function's rule, as the next slice's id; a `refine`'s; a list in another order. A slip in one is caught by the package's own tests; a change that's meant, its own test changed with it, isn't, till `pnpm check`.

**Since the last pass, not since the parent branch:** a contract changed and passed, then an internal changed, tests the package alone (cl-rp1/311#2). `internals only` in the output means that.

**`taskInputs.test.ts` holds a task to naming the code it depends on,** which `quick-unit` leaves out on purpose: one exception, by name (cl-rp1/311#4). It's never `coverage` with other inputs, or `pnpm check` would take its pass from the cache.

**`pnpm check` isn't changed:** there a used package's internals rerun what uses it.

## What's changed

| A changed file                                                                    | Is                                                                                                                                                                |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| under a package's `src/`, `bin/`, `shared-test/`, `tests/unit/`, `tests/helpers/` | its package's: moon finds it by the inputs                                                                                                                        |
| a `*.test.ts` under `tests/property/`, `seams/`, `integration/`; a feature        | an edited test; a deleted one, nothing to run, and said. A feature's scenarios by the lines changed; all of it where its `Background`, its tags or a `Rule`'s did |
| a document a package names in its inputs, as `docs/dalbo/slice-lifecycle.md`      | its package's                                                                                                                                                     |
| any other under `docs/`; a README                                                 | a document                                                                                                                                                        |
| any other file in those three folders, as the scenarios' steps                    | not looked at, and named; the ordinary scenarios run by it all the same (cl-vk7/339#3)                                                                            |
| anything else: the lockfile, a config, a lint rule, `moon.yml`                    | not looked at, and named                                                                                                                                          |

## What it prints

Internals only, nothing failed (numbers made up):

```text
quick: dalbo-facts, internals only since it last passed
usually 15 to 20 s (last 12 runs)
nothing failed in what ran, 17 s: 176 unit tests, 27 scenarios, 1 edited
not run: unit tests of dalbo, dalbo-store-json, dalbo-store-sqlite and dalbo-store-evolu, which use dalbo-facts
not run: 483 scenarios; property; integration; seams
pnpm check runs all of it
```

- **A contract:** `quick: dalbo-facts, its contract changed, so what uses it is tested`.
- **A failure:** the tool's own output, then `failed: dalbo-store-json:quick-unit`, then the same lines of what wasn't run. Exit 1. The rest still runs.
- **From the cache:** `from the cache, not run now: lint of dalbo-brands`. Never counted as run.
- **Not looked at:** `not looked at: pnpm-lock.yaml changed`.
- **Documents alone:** `nothing here to test: documents alone`. Exit 0.
- **Code with no test found:** `no test found for packages/limits/bin/x.ts`. Exit 0.
- **A tool that couldn't start:** exit 2.
- **Never "passed".** Coverage is a line, `coverage 98.2%, short in jsonWrite.ts`, only for packages whose tests ran, and never fails it.
- **What wasn't run is worked out** from `DAILY_KINDS` (slice-031e) and `pnpm check`'s list, less what ran, so a new kind can't go unsaid.
- **The estimate** is from this worktree's own runs of the same packages, `.check/numbers/quick-runs.jsonl`; with none, there's no such line.

## What it adds to slice-031f's tags

- **`quick+`** is `test-phase`'s first value, before `check+`; `DALBO_TEST_RUN` takes `quick`. A unit test is `quick+` by its type, and every other as it was.
- **Every command in the catalog has one scenario tagged `@test-phase:quick+`,** its ordinary use; one that writes reads back what it wrote. `dalbo:test-tags` refuses a command with none, or with two, by a function of its own, `NotOnceQuick`, since a command with none has no file or line for a `TagFault` (cl-rv1/393#5). **One that's `blocked-by` something counts as none:** it never runs (cl-rv1/393#6). The catalog's commands alone; `commit-msg` and `secrets-scan` aren't in it, and may have one. `help`'s is the usage's, in `common.feature`, tagged `@command:help` for it (cl-vk7/339#4).

## The cases

| Case      | How     | What                                                                                                                                                                                                                                                                                                                              |
| --------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QUICK-01  | unit    | moon itself, over this repo's own tasks with only their commands changed, in a temporary folder with a stand-in `git`: internals, a contract, one two packages down, a shared test, a migration, a named document, a file in `bin/` and the script that writes the fingerprint, each reruns what it should and no more. About 4 s |
| QUICK-01c | unit    | the fingerprint: a length, a pattern and a field changed, each in a schema by itself and in one inside a table, a `Map` and a `Set`, all change it; a comment doesn't; what can't be written and isn't named fails                                                                                                                |
| QUICK-02  | unit    | `EditedTests`: a scenario's line, its tag's, a `Background`'s, an Outline's row, a new file, a deleted one                                                                                                                                                                                                                        |
| QUICK-03  | unit    | `ReachOf`, each row of the table                                                                                                                                                                                                                                                                                                  |
| QUICK-04  | unit    | `QuickSaid`: each text above, whole, and its exit                                                                                                                                                                                                                                                                                 |
| QUICK-05  | unit    | a kind added to the list and not run is said                                                                                                                                                                                                                                                                                      |
| QUICK-06  | unit    | `test-tags`: a command with no `quick+`, and with two                                                                                                                                                                                                                                                                             |
| QUICK-07  | by hand | slice-031a's 15 planted faults, each: caught or not, listed. By hand: it's asked once, how much this catches, and each fault takes a changed dalbo                                                                                                                                                                                |
| QUICK-08  | by hand | five runs timed on each of three changes: internals, contract, a command; the machine's load beside each. By hand: a time isn't a pass or a fail                                                                                                                                                                                  |

**QUICK-01 is what keeps the rule from failing in silence,** and it's no exception to "tests never run real git": moon asks a stand-in of 13 lines, which gave the same answers as real git on the three layouts tried with both (cl-rv1/390#3). It takes the place of the run by hand.

**cl-rv1 has written QUICK-01, 01c and 06,** in `checks/quick/`, before any of it is built (slice-031b's retro, proposal 1): each passed on stand-ins first, then caught 17 of 18 faults, the last changing nothing. They move to `packages/vitest-preset/` when it's built, [their types](checks/quick/quick.contract.ts) with them: `ValuesWritten` and `NotOnceQuick`, which are this contract's.

## Left to the build

- The coverage line: whether `quick-unit` with coverage on, its limits off, costs little enough.
- `quick-unit` for `dalbo-store-tests`, which has no unit tests: left out, as `coverage` is.
- The runs' folder shared between worktrees, once slice-031d shares moon's.

## Outside the code

At the landing, by cl-albo1: `building.md`, `test-design.md` and `merging.md`: quick between steps and at each half's hand-off; the full check on the joined branch and before a land.

## Changes

- **2026-12-23:** written, the graph's rule tried on every package's real unit tests.
- **2026-12-23:** cl-rp1/311's five, all taken: exported values beside the types, since four changes of what a package promises had left its types the same.
- **2026-12-23:** cl-rp1/315's three, all taken: constants written all the way down; `internals only` said to be since the last pass; a named package run afresh. Why each case by hand is.
- **2026-12-23:** cl-rv1/390's five, cl-rv1/393's five on this, and cl-vk7/339's three, all taken. Each that blocked was a way for the rule to go quiet, or for a test to be run that can't.
- **2026-12-23:** cl-rp1/321's two, both taken: the script and `bin/` are inputs. cl-rp1 agreed to the rest at blob `3b0b3b3b`.
- **2026-12-23:** **approved** (ask 75), at blob `d84405f4b340ab9e07e546aaf34b0b69ea3f3827`: devalbo, 2026-12-23, asked "Do you approve slice-031g's contract, the quick check, with those five changes?": "yes". The five, of what the design had: exported values in the fingerprint; since the last pass, not the parent branch; every static check each time; documents that unit tests read; a named package run afresh. Nothing changed since but this line.
