# slice-066a: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I build it. Begun 2026-12-29T23:02Z, a few hours after its first commits, so what's above the first line with a time is from memory.

## Not as I expected or hoped

- **2026-12-29, making one port asynchronous:** expected `ListPaths` to be a change of one file; it reached every checker of `limits` and `lint`, some twenty, and their tests. Would have wanted the plan to say what an asynchronous interface costs the callers that weren't.
- **2026-12-29, my script that made the tests asynchronous** took `await`s out of one file that had them rightly, and put one before a promise that was meant to be refused. Both were found by running the tests. Would have wanted to run it on one file and read that before the rest.
- **2026-12-29, one stand-in for git again:** `lint`'s made-up repo answers only the ways of asking it was written for, as the commit hook's did in slice-066, and I met it by two failed tests, though I'd written that lesson down the same day.
- **2026-12-29, `react/function-component-definition`:** it took a function that gives a function, `(texts) => (commit, path) => … ?? null`, for a React component. Would have wanted that rule off where there's no React.
- **2026-12-29T22:56Z, smell: a poll in the middle of the third part, done as an interrupt.** Its lines are below.
- **2026-12-29, `imports:by-name --settle` tried by hand** on one real stopped merge of five files, by the old program and the new: the same said, the same files, the same left to do.
- **2026-12-29, my script cut two tests that had nothing to do with git** from `unguarded.test.ts`. I saw it only because the script printed what it took out, and put them back.
- **2026-12-29T23:07Z, smell: a second poll in the middle of work, done as an interrupt.** Its lines are below.
- **2026-12-29, a commit called `quick` and `tests:kept` whole, and `tests:kept`'s own tests hadn't been run.** They're in `dalbo`, while the program is in `vitest-preset`, so the package's tests all passed. Its stand-in for git knew only the old questions. A program's tests are found by its name, not by its package.
- **2026-12-29, three stand-ins for git, each knowing git's exact words,** broke when the question was asked another way: `lint`'s `smallRepo.ts`, `dalbo`'s `keptRepo.ts` and `quickTestsKept.test.ts`. Each now copies what git's package asks, so a change there breaks three tests elsewhere. One stand-in, given by git's package, would end that.
- **2026-12-29, I committed `cba0f11d0` with 12 of lint's integration tests not passing,** since the commit was in the same command as reading the result. All 12 were time-outs at 60 s. I wrote here that it was load, twice, and it wasn't. `oxlint --print-config` was going round every link between our packages in `node_modules`, and the links this slice adds made it longer: 76 s of the system's time for one test, where it was 23 s, and 1 s once the made-up repo had a `.gitignore`. Running the old code and the new turn about, and reading the time the system spent, showed it.
- **2026-12-29, comparing every checker's `--json` with before found what no test had:** `closed-sets-spelled-once` failed on a pair of names I'd written a second time. The mend was better than the first code: a run of checks and a checker's result now ask one question.

- **2026-12-29, a planted fault that no test caught:** where the files can't be listed, a check was given none, and `folder-sizes` passed. Every command's own test hands it the null; none ran the program with a git that fails. It has one now. My first try at the test passed with the fault too, since I ran it with `--json`, which asks a second question that failed.
- **2026-12-29, a run where every test was skipped looked like an answer.** I'd named the test by words its title hasn't. `17 skipped` was all that said so.

- **2026-12-30T00:06Z, the whole `pnpm check` failed at the head I meant to hand off,** on two more stand-ins for git, `shared-dalbo-folder`'s `madeUpRepo.ts` and `dalbo`'s `checksProgram.ts`: seven tests. That's five stand-ins in one slice, each met by a failed run. Listing every file in `tests/` that has git's words took one command, and I did it only after the fifth. `quick` passed at the same head, since it doesn't run the integration tests.
- `pnpm quick --base <commit>` worked before slice-066 and stops with a stack trace after it, and I'd noted it on 2026-12-29 (My place, 23:07Z) and forgotten it, till I ran into it: `partedFrom` takes a local branch's name alone. Found by giving it a commit at the merge's `quick`. To be mended in slice-062g. In msg 974 I wrote that its README says a branch; it's AGENTS.md that does.

## My place, saved 2026-12-29T23:07Z

- **Doing:** `vitest-preset` on the interface, committed as it is, not whole. Types and lint pass, and `starts-git` has five files fewer.
- **What I know is wrong:** `taskInputs.test.ts` now asks that every checker's task names `facts`, `version-control` and `version-control-git` (`src`, and git's `bin`), and five of the root's tasks in `moon.yml` don't: `package-rules`, `closed-sets-spelled-once`, `vitest-configs-by-preset`, `config-by-convention`, `limits`. `lists:today` hasn't been run since `checkRun.test.ts`'s long block was split. No test of this part has been seen to pass yet.
- **Next:** those five, then `quick`, `checkRun` and `testsKept` each run once for real. Then `brands` with the programs that print, `codemods`, and dalbo's `tests/tags/testsKept.ts` (`stress.ts` is done already).
- **To say in the hand-off:** `quick --base` takes a local branch's name alone now, where a hash or `origin/main` worked before.

## My place, saved 2026-12-30T00:46Z

- **Smell: a poll in the middle of the hand-off's last check, done as an interrupt.** What it asked for is slice-057g's review.
- **Doing:** everything is committed at `71b158d02df92d0db33ec10146d5b665dff59fca`. The whole `pnpm check`, then `quick` and `dead-code`, run there in the background.
- **What I know is wrong:** nothing, till those are read. The check before it failed on two stand-ins for git, mended since.
- **Next:** read the results, put them in the hand-off that's drafted, and send it to cl-rv1.

## As it went

## Faults I found myself that no message has

none

## Joining the candidate

- **With slice-062e in it, 2026-12-30:** three files clashed, where I'd named two others beforehand. Two of its test files that didn't clash had to change too, since a command gives a promise now.

## My own mistakes

| What I did                           | Who caught it, and when               | What it cost    | What would have prevented it                     |
| ------------------------------------ | ------------------------------------- | --------------- | ------------------------------------------------ |
| Committed with 12 tests failing      | me, as I read the result after        | one commit more | reading a result before the command that commits |
| Blamed load for the time-outs, twice | me, by running old and new turn about | not kept        | measuring before naming a cause                  |

## Checks run again

- **`pnpm check`, three times.** The first failed on two stand-ins for git. The second failed on seven of `dalbo`'s unit tests, out of time, and one worker that couldn't start; by themselves they took as long at slice-066's head. My own review of slice-057g was running beside it, with 25 codemods and eight faults. The computer had gone to sleep: `pmset -g log` has it asleep for 952 s from 2026-12-30T00:54:16Z, ten minutes into that check, and again for 237 s from 01:11:12Z. cl-rv1 found that such a thing happens (1089), and that `caffeinate -is` holds it where `-i` doesn't.

## Each new check, run on the right code first

No new check. Two new tests were each seen to pass on the right code and fail with the fault: a codemod's `--write`, and a check whose files can't be listed.

## Once it's landed

- **Went well:** setting every checker's `--json` beside what it said before found a fault that no test had.
- **Didn't:** five stand-ins for git were each met by a failed run, and I blamed load, twice, for what was a real slowness.
- **Differently:** all the stand-ins are listed by one search before the first change; and a cause is measured before it's named.

Done: 2026-12-30.
