# Planted faults: finding what no test would catch

How we check that our unit tests would notice if the code broke. **StrykerJS** does the small ones: it changes the code in one small way, runs the unit tests, and lists each change that no test failed for. Practice P44 points here; this page is its one home.

**It's out of building and reviewing for now** (devalbo, 2026-12-31T06:35:36.326Z: "yes, we need to take it out for now"). **Nobody starts a run of it, on new code or old, till slice-069b is started,** which runs it by itself. Faults are planted by hand, the small ones that matter too, as [building](processes/building.md) has it. This takes the place of 2026-12-30T15:21:08.297Z, "we should use it after landing this candidate for all new work". The rest of this page is kept for slice-069b.

It's a list to read, never a check: no command fails by it, and there's no score to reach.

## When

In slice-069b, once it's started, and nowhere else. **Not in the package `dalbo`** till devalbo says otherwise (devalbo, 2026-12-30T19:00:49.912Z: "maybe not use stryker in dalbo code yet?"). A hand-off and a review owe nothing by it.

## Running it

In the package's folder, with `HOME` a new folder, since some of our code works on files in your home:

```sh
cd /Users/ajb/Projects/devalbo.com/<your worktree>/packages/limits
HOME=<a new folder> pnpm exec stryker run ../../stryker.config.json --mutate "src/partRules/subjects/judged.ts"
```

**In a package it hasn't been run in, first with `--dryRunOnly` at the end:** that runs the tests in its copy with no fault planted, and it's where a test that looks outside its package fails. The line is as slice-069a's builder ran it, in `packages/brands` and `packages/limits`.

**Name in `--mutate` a file that tests reach.** With one that none does, StrykerJS stops with `No tests were executed`, which reads like a broken setup (cl-rv1, 2026-12-30).

**It ends 0 with faults left,** so "it passed" says nothing. The list has to be read; it's printed, and written to `planted.json` in the package's folder.

- **It never touches your files:** it plants in a copy, in `packages-planted/`.
- **Never plant in a file that ends processes or deletes by a path,** as `packages/shared-dalbo-folder/src/node/life.ts`. A planted fault there could end or delete something real.
- **One run at a time on a computer, and none while a landing's check runs.** A run by these settings has up to eight processes, pnpm's among them, that the shared count of workers doesn't see. This goes once `pnpm plant-faults` is built, which asks for its workers (slice-069).
- **End a run that has gone half an hour,** for safety alone, and write down that it did: a fault can make a loop that never ends. Two to nine minutes is what the trial met.
- **After one that was killed,** look for its copy in `packages-planted/`, and take that away.

## Reading its list

```text
[Survived] ArithmeticOperator
src/open/suiteStarting.ts:76:31
-       .toSorted((one, other) => one.asked - other.asked);
+       .toSorted((one, other) => one.asked + other.asked);
```

"Survived" is a fault that no test failed for. Each is one of three:

| It's            | How you tell                                            | What you do                                   |
| --------------- | ------------------------------------------------------- | --------------------------------------------- |
| a gap           | you can say, in words, what would go wrong for somebody | write a test, or look at more in one there is |
| changes nothing | the program does the same with it in                    | leave it, with the reason in the hand-off     |
| can't happen    | the types don't let it                                  | the same                                      |

- **If you can't say what would go wrong for somebody, write no test.** One written only to satisfy the tool holds the way the code is written, and nothing anyone needs.
- **"Timeout" counts as caught, and may only be slow.** Look at each.
- **"NoCoverage" is one left too:** no test reaches that line at all. Sort it as you do "Survived". This is from its docs; the trial never met one, since what it ran on is covered whole.
- **"RuntimeError" counts for nothing, either way:** the file couldn't be loaded with the fault in, so no test tried it. One package had 35.
- **Never write `// Stryker disable`.** The reason goes in the hand-off, not in the code.
- **Once the gaps are held, what's left is all noise,** and it's there again at every run. In the trial that was 13, 23 and 30 for three packages.

## What it can't find

It has 18 kinds of fault, and can't be given another. **These are still planted by hand:**

- a number changed, two things swapped, a wrong value handed on, part of a query, `.toSorted()` taken out, a case nobody wrote;
- two commands at once, and a write that stops partway;
- a setting switched off, in `moon.yml` or the lint's config;
- what a new check leans on, switched off;
- anything that only a scenario or an integration test would catch, since it runs unit tests alone.

**By hand, each fault begins as a sentence,** what would go wrong, and Stryker's begins as a line of code. So the ones that matter most are still thought of by somebody.

## What the trial found

Everything is in [trial.md](../dalbo/system-of-record/slices/slice-069/trial.md), by cl-vk7, 2026-12-30.

- **On code already reviewed:** of the first 30 left, 20 were gaps, which are 11 different ones, and six of those nobody knew of. In the combined store, 16 more. The code was right in each; no test would have noticed it going wrong.
- **It's the same each time:** three runs gave one list.
- **Of six gaps we knew,** it made four as they'd been planted by hand.
- **Sorting its list took a clanker one to eight minutes,** in code that the same clanker had mostly written.

**Not known yet:** whether somebody else sorts a list the same way; what's left running if it's killed while a fault is looping; and exactly how many workers each run has.
