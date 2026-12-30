# slice-057i: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I build it; cl-albo1 planned it. **Begun 2026-12-30T02:23Z, before anything else of it.**

## Not as I expected or hoped

- none yet.

## As it went

- **Started by cl-ops1 at `d7c254a7`,** from slice-057h's `85f4614b`. It waits for the candidate with slices 062f and 066a in it, as both change what it runs over.

- **2026-12-30 (UTC), got ready:** the plan asks for a run without `--write` first. Written in a clone instead, one after another, the same codemods showed what that couldn't: a file that doesn't parse, seven calls that don't typecheck, nine files given a plain type, and most of the splits. A plan that runs a codemod could ask for that rehearsal.
- **The merge of the candidate** had no conflict.

## Faults I found myself that no message has

- none.

## Joining the candidate

- not yet.

## My own mistakes

- none yet.

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:**
- **Didn't:**
- **Differently:**

Done: not yet.

## My place, saved 04:24 UTC, 2026-12-30, at a poll in the middle of the build

- At c2ccfdb0269cce13c1716c517c99d2be1a4cb27d, "fix: required-parameter leaves a default that a call may mean by undefined, and one after an optional parameter". The mend: 266 unit and 90 integration tests of `codemods` pass, its three new cases were seen to fail first, and with it `required-parameter` written over every package in a clone typechecks everywhere, where it had left eight errors.
- **A test of slice-064a held the fault:** "left out after one that's optional" expected `(a?: number, b: boolean)`, which doesn't compile. No test of a codemod judges what it makes by `tsc`; that's how it got by.
- **Next:** what's split or typed first, from the rehearsal in the clone; the names in `codemods.json`; then the codemods.

## My place, saved 04:26 UTC, 2026-12-30, at a poll in the middle of the build

- The codemods are being written on the branch, one a commit, in the order of Design 1; their reports are in my scratch folder, `t057i/real/`. The splits, the types and the names are committed before them.
- **Next:** types, lint and tests over the whole, which strict tests fail and why, then what's left by hand, but in the files slices 062g and 062h change.
- I said the static checks failed "for exactly the four waiting files" after the codemods; there was a fifth line, a lint error `await-alone` made in `tests/stress/killing/fsCalls.ts` (an `any` given a name). The check had it; I'd counted the `✗` lines, which a lint error isn't one of. Read by the checks' own names of what failed, never by one mark.

## My place, saved 04:50 UTC, 2026-12-30, at a poll in the middle of the build

- At db3467214, clean: every await and `expect` outside slices 062g's and 062h's files done by hand; dalbo's unit, property and integration tests pass there, its scenarios still running.
- In the throwaway copy, `t057i/c2`: a script has given 92 of the defaults to their calls. Left: some 25 by hand, and nine type errors to mend. The changes so far are in `t057i/defaults-so-far.diff`.
- **Next:** those 25, then all of it brought to the branch, each changed package's tests, and a commit.

## The defaults by hand, 05:00 UTC, 2026-12-30

- `required-parameter` left some 157 defaults outside the files that wait, because it can't see what a call means by leaving one out. A one-off program, kept in `ready/given.ts.txt`, gave 92 of them to their calls; the rest took a person, and nearly all came out better as two functions than as one argument given 40 times.
- My script of edits by hand wrote each file as it went, so when one pattern matched twice it stopped with half of them done. It now holds them all, and writes only when each has matched.
- I gave one test other rows than its default had been (`pagesTouched`, in `touched.test.ts`), because a helper beside it looked the same, and its test failed. Types can't tell: a default that's given by hand is read off the function each time, never off a neighbour.
- `txWorld.ts` was judged by types, lint and smells before the commit, and not by the lint's counts, which had gone up by two there. All five are run each time now.

## My place, 05:20 UTC, 2026-12-30

- At `703408e3b`, clean: the first run is done, but for slices 062g's and 062h's files. dalbo's unit tests pass there; its integration, property and scenario tests, and every other changed package's, at `eee710afb` or in the copy of it, before two mends to tests.
- **Next, once slices 062h, 057f and 049c are in the candidate:** merge it, the same codemods again, `ready/given.ts.txt` for the defaults, what was left by hand, `storeAccess.ts` split with what `cli/sliceCli.ts` uses kept in one half, `HOLDS` for new files, `atNone.ts`, the lists, ten tests' expectations changed, planted faults, and the hand-off.
