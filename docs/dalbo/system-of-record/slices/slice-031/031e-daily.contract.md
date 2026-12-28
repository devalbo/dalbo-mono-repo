# slice-031e's contract

The [design](daily-many-at-once.plan-draft.md)'s, approved by devalbo 2026-12-22, by cl-albo1, 2026-12-23. As code: [031e-daily.contract.ts](031e-daily.contract.ts). The cases by cl-rv1, run each day by cl-ops1. **Built beside slice-031d, once slice-031f has landed** (devalbo, 2026-12-23, asked "Do you want cl-rv1 to build slice-031e at the same time as cl-vk7 builds slice-031d, once 031f has landed?": "yes"); it lands after slice-031d. **What waits for slice-031d's land:** `pnpm daily`, which runs its `scenarios-whole`, and whatever takes `parityStores.ts` or `trio.ts`, which it moves to `tests/helpers/sets/`. The stress cases, their module, `pnpm stress` and both lists don't wait. No file under any `src/` changes but the preset's, and no dalbo command.

## The commands

| Typed                                        | Does                                                                                                                                         |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm stress`                                | every stress case, on every store set; sets `DALBO_TEST_RUN=daily` itself                                                                    |
| `pnpm stress writer-killed`                  | one file's                                                                                                                                   |
| `pnpm stress --tagsFilter test-id:STRESS-04` | one case; `--project stress-on-evolu-store` for one store set                                                                                |
| `pnpm stress:list`                           | the cases, each with its tries and what they rule out; none run                                                                              |
| `pnpm tests:list`                            | every test of every kind, a heading and a count each; no body run                                                                            |
| `pnpm daily`                                 | every kind in `DAILY_KINDS`, from no cache, with `DALBO_TEST_RUN=daily`; the scenarios by `scenarios-whole`; one kind failing stops no other |

`stress` is a moon task of `packages/dalbo`, never cached, and not in `pnpm check`. **How hard it presses is a setting, `dalbosAtOnce`: how many real dalbos are at one store together, 6** (devalbo, 2026-12-23: "we should make stress test level configurable, and having 5 dalbos going at once is a fine maximum for now"; "let's say 6, rather"; then "why are we worrying about duration of stress tests? i'd think it would be more focused on load at a given point in time", and "yes" to its being the load on one store). It takes the place of "half the cores".

- **STRESS-03 and 05b have that many authors,** all on the one store, so a higher setting presses harder. Each of their tries runs with no other case beside it, so the load is the number set.
- **The others have the number their own fault needs,** two sends, a send and three reads, a writer killed. They may run side by side, each on its own store, with never more than `dalbosAtOnce` dalbos in all. A setting too low for one fails it, naming both numbers: never made smaller, nor left out.
- **In `packages/dalbo/tests/stress/stress.json`,** a whole number from 2, read through a schema and branded; `DALBO_STRESS_AT_ONCE=10 pnpm stress` for one run. Neither there, or either wrong, is refused, and nothing is assumed in the code.
- **Each row keeps the setting it ran at,** so what breaks at 10 and not at 6 is seen as that. **That as many were at the store together is judged over all of a case's tries,** since one may fall short by chance (cl-vk7/372); a case that falls short fails, with 0 tries failed in its row. A send refused `STORE_LOCKED` fails at any setting: it's what says where the limit is.
- **How long it takes is kept, and nothing is held to it.** A command past its own 60 s is still a failure, as one that never ends.

## The cases

In `docs/dalbo/features/stress/`, a file a subject. The tries are first guesses, changed once they're timed.

| ID         | File              | What                                                                                                                                                                                                         | Sets             | Tries       |
| ---------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- | ----------- |
| STRESS-01  | `sends-at-once`   | an author who has sent before, two sends at once: both kept, each its own number                                                                                                                             | all four         | 60          |
| STRESS-01b | `sends-at-once`   | the same, by an author with no database yet                                                                                                                                                                  | those with Evolu | 60          |
| STRESS-02  | `sends-at-once`   | a send beside three plain reads: each exits 0, stderr empty, each run's record kept                                                                                                                          | all four         | 60          |
| STRESS-03  | `authors-at-once` | `dalbosAtOnce` authors, 6, sending, labelling and polling: each message once, each number once, the stores agree, none refused `STORE_LOCKED`. Its row keeps the longest wait and hold, from `usage --locks` | all four         | 20          |
| STRESS-04  | `writer-killed`   | a writer killed before each of its steps in turn: what it was writing is there whole or not at all                                                                                                           | all four         | a step each |
| STRESS-05  | `with-a-relay`    | STRESS-01 with a relay running                                                                                                                                                                               | those with Evolu | 60          |
| STRESS-05b | `with-a-relay`    | STRESS-03 with a relay running                                                                                                                                                                               | those with Evolu | 20          |

**60 tries with no failure rule out a fault seen 1 time in 20 or more,** 19 times in 20; 20 tries, 1 in 7. `RulesOut` works it out, and the folder's README and `stress:list` say it.

## A writer killed

- **A step** is a change of a file by `node:fs`, or a statement that changes something, by `node:sqlite` **or by Evolu's own driver**, `@evolu/nodejs`'s compiled SQLite, which goes by neither (cl-rv1/388#1). A module loaded before dalbo counts them, and kills the process before the one it's told.
- **Counted first by a run nobody kills,** in the same setting. No steps counted fails the case.
- **Every step in turn, not some by chance:** a try for each step, so a day rules out all of them. Sixty picked at random reach some 54 of 279 (cl-rv1/388#3, cl-rp1/312#1). Try `n` kills before step `n`, by `StepFor`, so its seed gives the step back.
- **Each try starts from a whole store of its own.** Where it's a copy, two traps: **its `dalbo-store.json` names the JSON store's folder in full,** so that's changed to the copy's, or every copy writes to the first one's; and **`store.pending.jsonl` is beside the store's folder,** so that's copied too.
- **What's right after:** the next `slices` works; or it's refused `STORE_PARITY`, and works once `facts copy`, which it names, has run. Then a write works. Anything else is `broken`. **This is softer than the design's "the next command works",** and devalbo agreed it (ask 69).
- **The module misses nothing silently:** a unit test holds that each function that changes a file, imported from `node:fs` in any package's `src/`, is one it counts, `truncate` and `cp` too, which the first one missed (cl-rp1/312#2).

**Tried** at `787e31c3`'s tree, `slice add`, by cl-rv1 with [Evolu's writes counted](checks/killed-in-evolu.mjs), and by cl-albo1 [without](checks/killed-at-a-step.mts):

| Store set    | Steps, the same in three runs | Killed before   | After                                            |
| ------------ | ----------------------------- | --------------- | ------------------------------------------------ |
| SQLite       | 14                            | 8 of them       | worked, each time                                |
| JSON         | 41                            | 8 of them       | worked, each time                                |
| Evolu        | 182                           | each            | worked, each time; 75 s, six at a time           |
| all together | 279                           | every third, 93 | 23 worked; 70 by `facts copy`; none broken; 46 s |

## The sentences

```gherkin
@slice:031e @test-id:STRESS-04
Scenario: a writer killed partway leaves its write whole, or not there
  Given a store with a slice in it
  When a dalbo adding a slice is killed partway, before each of its steps in turn
  Then each time the next command works, or does once its own advice is followed
  And each time the slice is there whole, or not at all
```

- **The tries are read from the sentence,** `{int} times`, into `Tries`; `before each of its steps in turn` is as many as there are.
- **A process past its bound is a failure,** and is killed: 60 s, `TEST_DALBO_LOCK_WAIT_MS` being as shipped.
- **Every try is made, even after one fails,** so the row says how many of how many.

## A failure prints

```text
STRESS-01 on evolu: 3 of 60 tries failed, the first at seed 17
  pnpm dalbo sliks tx "one" --to cl-c --author cl-b: exit 2
    <what it printed, stdout then stderr>
  pnpm dalbo sliks tx "two" --to cl-c --author cl-b: exit 0
    <what it printed>
  again: DALBO_SEED=17 pnpm stress --tagsFilter test-id:STRESS-01 --project stress-on-evolu-store
```

**Try 1 has the row's `seed`, and each after it one more,** so `DALBO_SEED=17` begins with the try that failed.

**The seed makes the order and the step again, not the machine's timing:** a failure by chance may take more than one run to come back, but for STRESS-04's.

## What a day keeps

`packages/dalbo/.check/numbers/stress-rows.jsonl`, a `StressRow` a line, a failed case's too, each with when and at which commit, so a run by hand is told from the day's, which `pnpm daily` runs. `run-parts.py` copies it into the day's folder, and the dailies' page shows each case's tries and failures, a column a day. That part is cl-ops1's.

## The cases that check this

| Case      | How         | What                                                                                                                                                                            |
| --------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DAILY-01  | unit        | `StepFor`: seeds 1 to the number of steps reach each once; one past the last begins again                                                                                       |
| DAILY-02  | unit        | `RulesOut`: 60 gives 20, 20 gives 7, 1 gives 1                                                                                                                                  |
| DAILY-03  | unit        | every package's configs give a kind in `DAILY_KINDS`; one made up fails                                                                                                         |
| DAILY-04  | unit        | the stress README's table is the files' IDs, tries and titles, a title being the scenario's own words; where one is, by file and line, is `stress:list`'s to say (cl-vk7/342#1) |
| DAILY-01b | unit        | what judges a try, given a lost message, a number used twice, a slice half there, a refusal: failed, each                                                                       |
| DAILY-01c | unit        | every function of `node:fs` that changes a file, in any package's `src/`, is counted by the module                                                                              |
| DAILY-04b | unit        | no config or task of `pnpm check`'s reaches `features/stress/`                                                                                                                  |
| DAILY-05  | integration | `tests:list`'s counts are a real run's, an Outline a row each                                                                                                                   |

**cl-vk7 writes DAILY-01 to 05 from this, before cl-rv1 builds what they check** (slice-031b's retro, proposal 1; cl-rp1/322, who'd be reviewing its own tests): while slice-031f is reviewed, on stand-ins, in `checks/daily/`; 01b and 01c first; DAILY-05 once `tests:list` is there. **What judges a try is the build's own,** its types in cl-vk7's `judged.contract.ts` a start and no part of this (cl-vk7/342#2). What slice-031f's review sends back comes before them.

## Settled by trying (cl-rv1/388)

- **`moon exec --on-failure continue`** runs the other tasks and exits 1; `moon run` stops at the first.
- **`tests:list` is a run that skips every body,** `vitest run -t <a name nothing has>`, by its JSON report, with coverage off: an Outline a row each, the contract suites in it, and four kinds' counts held to real runs.

## Outside the code

- **The dailies' part 12,** counting from `tests:list`: cl-ops1's, at the landing.
- **Stress in the guide's kinds of test, `test-design.md`:** there already; how it's run goes in at the landing, cl-albo1's.
- **`docs/dalbo/features/README.md` links to `stress/`:** cl-rv1's, with the cases.

## Changes

- **2026-12-23:** written.
- **2026-12-23:** cl-rp1/312's seven and cl-rv1/388's four, all taken. Evolu's own writes are steps; every step in turn; STRESS-06 goes into STRESS-03's row.
- **2026-12-23:** **approved by devalbo** (ask 69), at blob `1e69010f3c37043f41643b89f4c08f4e05b3ab01`: "yes, approve 31e with both changes". Nothing changed since but this line and the one that says it was agreed.
- **2026-12-23:** the order, by devalbo's word: beside slice-031d, not after 031c. Nothing it promises changed.
- **2026-12-23:** who writes DAILY-01 to 05. Nothing it promises changed.
- **2026-12-23:** cl-vk7/342's two: a title, not a line, in the README's table; what judges a try is the build's.
- **2026-12-23:** `dalbosAtOnce`, the load on one store, 6, a setting and a field of each row, in place of "half the cores" (devalbo; cl-vk7/372#3, cl-rv1/428).
- **2026-12-23:** DAILY-06, 07 and 08 taken out: they ask for runs, and that isn't a contract's to ask (devalbo: "contract asking for certain test runs seems an overuse of what my understanding a "contract" is"; cl-rv1/430). 06 and 07 were done by hand and are in the plan; 08's third daily isn't waited for, and each day after is the test.
