# slice-040c: the 28 scenarios that waited for git are run

Branch `slice-040c-waited-for-git`. Decided by devalbo.

Affects: `docs/dalbo/features/slice-start.feature`, `slices.feature`, `texts/` and `README.md`; `packages/dalbo/tests/integration/steps/records/starts/`, `tests/helpers/git/starts/`; `vitest.scenarios.config.ts`, a file of steps. Of dalbo's `src/`, only what a fault found there needs

**State: approved by devalbo, 2026-12-30T14:54:18.954Z: "yes" (ask 323). The first draft, by cl-albo1, 2026-12-30 (UTC). What done means is agreed by devalbo, 2026-12-30T14:51:14.624Z: "yes" (ask 322). Read since by its builder, cl-vk7 (1000), whose two lines on the stand-in are in Design 4.** Read against the open candidate at `dd5ac87d22313b9ce8776f1ae0574a91a614c677`. slice-040c, `Xf9PWfj1`, a part of slice-040, by backlog item 436. Nobody owns it.

## Why this slice

28 scenarios of `slice start` and `slices` have never been run in a check. They waited for slice-002e, to have a git to ask; slice-044 has made a stand-in for one since, and that slice is about something else now. They hold the exact words each command prints, and those are used at every slice's start. Unit tests hold each part (`slices/slice-031/e2e-sweep.md`), and none holds the parts joined up.

## Interview

- devalbo, 2026-12-30T14:22:18.519Z, to cl-ops1: "we should have a deliberate skip state that can be seen and confirmed by reader that the test setup and the skip together make sense... passes should be hoped for/expected by default".
- devalbo, 2026-12-30, told that I'd do them after the landing: "why not with it?"; and 2026-12-30T14:51:14.624Z, to doing them with it: "yes".

## Goal

Every scenario we've written of these two commands is run, and what it says they print is what they print.

## Done when

- [x] **None of the 28 is skipped.** _Shown by: no `@blocked-by:` left in any feature, and each run by name in `slice-start.feature` and `slices.feature`, on every set its tags name._
- [x] **Each one passes, or is gone** since a newer scenario covers it, with why written down. _Shown by: the same run. None is gone._
- [x] **Where the words a scenario has aren't today's, it's said which is right:** the slice that changed them is named, or it's a fault, and is mended. _Shown by: the table under What went differently. No fault of dalbo's was found._

**When:** with the open candidate if it's signed off by the time slice-057i is ready to join, and with the next landing if not. The landing isn't held for it (devalbo, 2026-12-30T14:51:14.624Z: "yes").

## Design and contracts

No contract is changed, and no command's words are, but by a fault that's found.

1. **None of them is a twin of a newer one,** by my reading of all 28 beside START-39 to START-44. Those compare the two ways to start, and hold a refusal's code. These hold the words. So all 28 are to be run, and one goes only if its builder finds a twin that I missed.
2. **The git they ask is slice-044's stand-in,** `tests/helpers/git/starts/`: a program put first on the `PATH`, which keeps branches and commits, and fails aloud at what it isn't told of. `world.setForCommands("PATH", …)` puts it there for the scenario's own commands, as `checkpointWorld.ts` does. **No real git is run.**
3. **It's put there by the scenarios' own words,** in the Background of each Rule that needs it: `Given the repo is in git, on main, with a commit`. So a reader sees the setup.
4. **The steps that have no code yet:** a slice started with a title; its branch made, with its plan committed, with no commit of its own, or with a first commit adding a file; a branch made from another, merged into another, or deleted; "I am on main"; a slice planned, or dropped; a start refused and then able to write. The ones that make branches change what the stand-in keeps, and don't go by git's words, so the stand-in learns none that dalbo doesn't ask. **Two things it has to learn** (cl-vk7/1000):
   - **`for-each-ref`, in the two forms that `branchesAt.ts` asks:** which branches there are, and which are merged into one. Without it, `slices` gets no answer for a slice that's started, which is all ten of its scenarios.
   - **A commit with two parents.** Its commits have one each, and "has been merged into" makes a merge as our landings are, with two, so SLICES-10 and SLICES-11 look at what really happens.
5. **SLICES-14, two starts of one slice, is Evolu's alone,** `store-setup:evolu-only`: it's the store where another computer's facts arrive by themselves. The other start is made in a folder of its own, over the tests' relay. If that can't be made to come out the same each time, it comes back to me, and isn't loosened.
6. **What to expect of the words.** They're of 2026-12-11 to 2026-12-14, and have been changed since by at least two slices: slice-044 ends a start with the merge to do first, and slices 062e to 062h changed what's said when a store or a file can't be written (START-30 to START-32). **For each that differs:** the slice that changed the words is named in "What went differently", and the scenario takes today's; with no such slice, it's a fault. One that's in how a start or a listing behaves goes to devalbo at once.
7. **START-01 is `slice start`'s one for `pnpm quick`,** in place of START-12, a refusal, which had the tag only since no start could go through.
8. **What the pages and comments say wrongly is put right,** three comments with them, in `steps.ts`, `featureWords.ts` and over START-12 (cl-vk7/1000)**:** `slice-start.feature` begins "designed, not built"; both files say that slice-002e's tier runs these; and the README counts them as waiting.

**Adds:** the steps of 4, and one file of helpers. **Reworks:** the two features' Backgrounds and tags, and whatever words 6 finds. **Takes out:** 28 `blocked-by:` tags, which are the last there are; the README's lines on them; item 436.

**The guide's pages:** none. `test-design.md` keeps `blocked-by:`, with nothing using it today.

### What it rests on

Nothing outside our own code.

## Implementation steps

1. **The Background and the steps,** with START-01 first, passing.
2. **`slice start`'s other 17,** then `slices`' 10, each difference in words noted as it's met.
3. **The pages,** and the tag for `quick`.
4. **What went differently:** a row for each of the 28: passes as it was; passes with today's words, by which slice; a fault, mended how; or gone, and its twin.

## Validation

- **All 28 on every set of stores that their tags name,** in an ordinary run and in a whole one.
- **A fault planted for each kind:** a word changed in what `slice start` prints, in what `slices` says of a branch not made, and in a refusal. Each fails a scenario of these.
- **The stand-in's two new answers beside real git's,** read once by hand in a throwaway repo, as slice-044 did for the rest, and what each gave written down.
- **The stand-in asked something it isn't told of:** the scenario fails, naming it.
- **`git` on the computer isn't run:** by a `PATH` whose real git would fail.
- **What `pnpm quick` runs of `slice start`** is START-01.
- **Nothing in it can stop partway,** so it has no case of two callers. Two that start one slice at once is held already, by `metAtLock.test.ts`.

## Timings

None is taken.

## Verification record

| What                                                                                                                         | Command                                                                                               | Result                                                                                                                             | When                   |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Every static check                                                                                                           | `static-checks.sh`                                                                                    | 57 passed                                                                                                                          | `21020e03`, 2026-12-30 |
| What the change is likeliest to break                                                                                        | `pnpm quick --base candidate/main/2026-12-30-1-attempt-1`                                             | passed, the second time. The first, ten scenario runs each had a step past 60 s with a dalbo still starting, at a load of about 40 | `21020e03`, 2026-12-30 |
| dalbo's own tests                                                                                                            | `npx moon run dalbo:coverage dalbo:property dalbo:integration`                                        | 3335 with coverage at 100%, 102 and 351 passed                                                                                     | `21020e03`, 2026-12-30 |
| The three features, on every set of stores                                                                                   | `slice-start`, `slices` and `slice-start-in`, `DALBO_SCENARIOS=whole`                                 | 285 passed, 7 not meant for the set                                                                                                | `21020e03`, 2026-12-30 |
| No scenario reaches the computer's own git                                                                                   | the same three, in an ordinary run, with a git that fails first after the stand-in                    | 56 passed, and it was never asked                                                                                                  | `83ccb8ae`, 2026-12-30 |
| SLICES-14, the two machines                                                                                                  | by itself, five times                                                                                 | passed five times                                                                                                                  | `83ccb8ae`, 2026-12-30 |
| Planted faults, one at a time: three words dalbo prints; the last start holds and not the first                              | by hand, in a throwaway copy                                                                          | each failed: START-01 and 04; SLICES-05, 08 and 14; START-11; SLICES-14                                                            | `83ccb8ae`, 2026-12-30 |
| And two in the stand-in: a merge goes by first parents alone; it isn't told of `rev-list`                                    | the same                                                                                              | each failed: SLICES-10 and 11; SLICES-04, naming what was asked                                                                    | `21020e03`, 2026-12-30 |
| cl-rv1's three finds, mended: START-31a's title, two steps that threw nothing where there was nothing, and START-31a's fault | the fault planted before the store opens, in the old scenario and the mended one, on 4 sets of stores | the old passes with it, the mended fails; cl-vk7's first fault for it was never reached, so it had shown nothing                   | `c8365b8e`, 2026-12-30 |
| With slice-057i, by the candidate: every static check, and what the change is likeliest to break                             | `static-checks.sh`; `pnpm quick --base candidate/main/2026-12-30-1-attempt-1`                         | 57 passed; passed, 5902 unit tests and 36 scenarios                                                                                | `503aa336`, 2026-12-31 |
| dalbo's own tests, and the three features on every set of stores                                                             | as above                                                                                              | 3336 with coverage at 100%, 102 and 351 passed; 285, with 7 not meant for the set                                                  | `503aa336`, 2026-12-31 |

## What went differently from the plan, and why

**Each of the 28,** by its first run with git's stand-in there:

| Scenario                 | What came of it                                                                                                                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| START-01, 02, 03         | pass as they were; slice-044 had put its two last lines in the text that 01 and 03 share                                                                                                      |
| START-04, 05, 06, 07     | pass with today's words: slice-044 ends a start with where it is, and the merge to do first                                                                                                   |
| START-11, 14, 15, 16, 17 | pass as they were                                                                                                                                                                             |
| START-30, 31b            | pass as they were                                                                                                                                                                             |
| START-31a                | the scenario's mistake: `nothing was written` counts the stores before the command, and they can't be opened to be counted while they're read-only. It's counted after, once they're writable |
| START-32                 | passes with today's words: slice-044's, as START-04                                                                                                                                           |
| START-33, 38             | the scenario's mistake: the first slice added is slice-001, not slice-003a1. And slice-044's two lines, as START-04                                                                           |
| SLICES-04 to 12          | pass as they were                                                                                                                                                                             |
| SLICES-14                | its step is three: another machine that has the slices, the start here, and the start there. It's in a Rule of its own, since the other machine has to be there before the first start        |

- **Slices 062e to 062h changed none of these words,** which Design 6 expected of START-30 to 32.
- **The stand-in learned one of Design 4's two things, and not `for-each-ref`:** `slices` never asks it. Only `branchesAt` does, and no command uses that yet (slice-059a will). It was taught, and taken out again: a planted fault had it refused, and SLICES-04 passed. cl-vk7 had said that it was needed (1000), by reading `branchesAt.ts` and not who uses it.
- **A commit with two parents** needed more than the commit: after a merge, `merge-base` and `rev-list` count what came by the second parent, as real git does, and they went by first parents alone.
- **The steps that make a slice's branch type the very lines its start printed,** in a shell, where Design 4 has them change what the stand-in keeps. So those lines are tried as a person uses them, and the stand-in learned no word for it. A branch made from another, merged or deleted changes what it keeps.
- **`Refused, nothing written` has the repo in git for all its scenarios,** its Background's, though only five need it.
- **SLICES-14's other machine is given the config and the maintainer's two secrets, and makes a database of its own.** It gets the slices by the relay, starts with the relay not reached, then syncs.

## Closeout

## Retro

## Review

## The story so far

- 2026-12-30, cl-albo1: found by slice-040b's rule (cl-ops1/1575); what done means agreed by devalbo; drafted.
- 2026-12-30T14:54:18.954Z, devalbo: approved.
- 2026-12-30, cl-albo1: what the stand-in has to learn, by cl-vk7/1000. What's to be done is as it was approved.
- 2026-12-30, cl-vk7: built, steps 1 to 4; the 28 pass, and no fault of dalbo's was found.
- 2026-12-30, cl-rv1: read, and sent back with three small things (1162).
- 2026-12-31, cl-vk7: the three put right, and the candidate merged with slice-057i in it.
