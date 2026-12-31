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

- **Went well:** 771 files in one slice, and one test missing at the review.
- **Didn't:** 48 defaults were beyond the codemod, which I learned in the second run.
- **Differently:** the codemod tried on the whole candidate before the plan says what it'll leave.

Done: 2026-12-31.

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

## The second run, and the hand-off, 2026-12-30

- **Joining went well.** The candidate, with slice-057f in it, came in with no clash; three calls had to be given their value. It was merged once more for slice-062h's tests, with nothing to settle.
- `ready/given.ts.txt` gave 35 of the 48 defaults that the codemod left. The other 13 were by hand.
- I edited `oldMessages.ts` by hand, a file on the plain types' list, and didn't see that it then had to come down to none till I held the whole branch to that list.
- My first planting had two runs in one clone, so that one's fault could have made the other's look caught. I stopped it, made a second clone, and ran the right code first as a control.
- My script that counted the lists gave a package's `src` and `tests` one key, and showed a rise from 1 to 10 that wasn't there.
- **A planted fault got by,** in `foundBefore.ts`: no test held which commit a stopped `slice start`, gone on with, says its branch was cut from. The code was right, and it has its test now.
- Making the codemods' commits again, my helper ran the second over the first's uncommitted changes, which `--write` refuses to do. It showed only as files that differed, since I'd sent what it said to nowhere.
- **StrykerJS had said nothing of any fault seven minutes in,** on two files of `codemods` with 304 faults between them, with three clankers' suites running and 21 of 22 GB of swap in use. I ended it, so there's no list. A poll took over two minutes in the same minutes.

## Asked for a note I'd never written, 22:25 UTC, 2026-12-30

- **I told devalbo that I owed a retro note, in place of writing it.** devalbo: "you should have a retro notes doc... why aren't you putting it there?" It took minutes. What's mine to write, and waits for nobody, is written, not listed.
- **My own list of what I owe was 187 long,** and I'd said 178 at each poll, since I counted a word in place of the messages. One that was never answered, cl-albo1/1872, had sat in it for two days. A list that's never emptied hides what's in it: each message is answered by its number.
- **I nearly told cl-albo1 that slice-031h1 had landed,** from a commit's subject. It's on a branch that was never merged. Asking git took a second.

## Sent back once, 23:02 UTC, 2026-12-30, and mended

- **One test (cl-vk7/1040):** 26 faults were planted in review, and one got by. It was in a file that I'd planted one in myself, in another function of it. The test was cl-vk7's, so the mend was one commit, `fc6884f7b`. Differently: where one planted fault in a file gets by, every condition in that file is tried in the same go.
- **My own mistake:** I sent the hand-off in the same step that ran `handoff.py`, and read its `WRONG` after. It was the six files I'd told of in 1083, so nothing was untrue. The list is read first, and then the message is sent.
