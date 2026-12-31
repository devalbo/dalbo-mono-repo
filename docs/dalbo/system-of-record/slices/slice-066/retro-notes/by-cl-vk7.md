# slice-066: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I build it. Begun 2026-12-29T18:45Z, after steps 1 to 3 were committed, so all of what's here so far is from memory, with no times but those a commit or a message has.

## Not as I expected or hoped

- **Step 3, `static-checks.sh`:** expected it to run every static check, and `starts-git` to fail on its empty list; it ran neither `starts-git` nor `part-rules`, since it has a list of names of its own. Would have wanted it to ask moon which checks there are.
- **Step 3, a new approved list:** expected to add it in one place; 105 of `lint`'s unit tests failed, since its made-up repos each need the list too. Would have wanted the page on adding a check to name those files, or the made-up repos to take the lists from the one that names them.
- **Step 3, a rule that runs inside the lint:** expected its tests to count for coverage; the lint is another program, so none did, and the plugin needed a second set of tests that runs it in process. Would have wanted a helper for that, since `limits` and `lint` both have such rules.
- **Step 3, two throws in the git package:** a throw is let by where the comment over it says it can't happen. Six that the outside world can cause had no way but a row in `lint-counts`, which devalbo approved (2026-12-29T18:29:24.388Z).
- **The hand-off's runs:** dalbo's property and integration tests waited for workers behind the open candidate's check. That order is right; a guess of how long would have helped me say so to devalbo.

- **2026-12-29T19:15Z, planting in my own new check:** expected a list with its approval taken out to be refused; no check refuses it, for any list. Asked of cl-albo1 (928).

- **2026-12-29, step 4 leaned on step 5:** expected the suite to need only what steps 1 to 3 had made; its scenarios ask `changedSince`, `everHeld` and `Conflicts`, which the plan had in step 5. I read that plan before it was approved and didn't see it. Would have wanted each scenario set against the step that builds what it asks.
- **2026-12-29, VCS-31 leans on dalbo's `runSteps`,** which git's package may not import. The suite has a few lines of its own (cl-albo1/2465).
- **2026-12-29, git's own look writes its index:** expected `--no-optional-locks` to be enough for a read; `git diff` writes it all the same, unless `diff.autoRefreshIndex` is off. Found by trying it in a throwaway repo, before any test was written.
- **2026-12-29, VCS-04 wants "none" for the branch of a folder in no repo,** and my `onBranch` throws there. Found by reading the scenario against the code, and mended with it.
- **2026-12-29, the suite found what no scripted test could:** a branch whose commit is gone was said not to be there, since git's `--quiet` says the same of both, and `main`'s dalbo does it too. My scripted git had only ever said what I believed git says. VCS-24, cl-rv1's, was the one that asked.
- **2026-12-29, `test-tags` wanted `<store>: ` before every guarantee's words,** where the scenarios of version control say `<system>: `. Expected slice-062d's list to be open to another owner; its title rule wasn't.
- **2026-12-29, the suite's steps were 67 awaits and some forty other finds past the lint's counts on the first draft.** All were reworked and no row went up, but it took about as long as writing the steps. Would have wanted to lint the first file of steps before writing the other eleven.
- **2026-12-29, the interrupt worked:** the lines saved here were what I went on from, and nothing had to be found out twice.

- **2026-12-29, two of the suite's scenarios couldn't fail:** VCS-09 and VCS-20 passed with their faults planted, since each repo was made in a way that hid them. Their words were right, and my steps weren't. Only planting showed it.
- **2026-12-29, one change to how git is asked broke six of the commit hook's scenarios,** whose stand-in for git knows one way of asking. The unit tests all passed. I'd run every static check and committed before the scenarios said so. Would have wanted to look for every stand-in by the words I was changing.
- **2026-12-29, a second poll in the middle of step 4, done as an interrupt:** the lines saved were enough to go on from.

## As it went

- **2026-12-29, steps 1 to 3 committed:** `d6a79737`, `db8c58ec`, `741d68e8`.
- **2026-12-29, stopped before the hand-off** for slice-062d's review, which two slices wait on (cl-ops1/1429).

## Faults I found myself that no message has

none so far

## Joining the candidate

- **about 2026-12-29T19:54Z, `main` merged in with slices 031h6 and 031i:** three clashes, all named by the merge plan beforehand. The two programs took a few minutes, and the list one command.

## My own mistakes

| What I did                                                                                                                        | Who caught it, and when               | What it cost                                   | What would have prevented it                             |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------- | -------------------------------------------------------- |
| Began these notes after three steps, not before the first                                                                         | devalbo, 2026-12-29T18:38:55Z         | the times                                      | `building.md` 1, which says it now                       |
| Told devalbo all 48 tests that were gone had a successor, counted by their titles; `quick` lists one more, an empty list of files | me, reading `quick`'s list            | a line in the next report                      | Going by `quick`'s list from the start                   |
| Wrote tests that start the lint with no time limit of their own for a program                                                     | me, as they failed                    | not kept                                       | A check that a test starting a program has the limit set |
| Changed one line of a listed file, `gitProcess.ts`, and left its 20 plain types                                                   | `handoff.py`, about 2026-12-29T20:35Z | a commit, and every check of dalbo's run again | Asking whether a file is listed before its first edit    |

## Checks run again

- **2026-12-29, the mends of cl-rp1/971:** dalbo's whole set of tests three times: for the mends, for the listed file, and for one comment of the contract. The last two could have been one, had I waited for cl-albo1's answer on #4. Those before the review weren't kept.

## Each new check, run on the right code first

- **`starts-git`:** run on the repo as it is, it refused 43 uses in 26 files, which are the ones the list is for. Its time wasn't kept.

## For the retro: a fork, as an idea of devalbo's

devalbo, 2026-12-29T22:28:30.088Z, of making step 5 a subslice: "can the parent slice be considered done without step 5? if not, no... that is more a fork". Then, at 22:28:58.981Z: "but maybe the concept of a fork would be helpful for you to handle these divergences?", and "if so, put it in a retro note". **It would.**

- **What happened:** step 4 went to review at `61e0d109d`, and I went on to step 5 from that commit, on `slice-066-version-control.checks`. I had no word for that, so I took the nearest, a subslice, and told cl-ops1 that the first part could land alone. It couldn't: three boxes of Done when need step 5.
- **What a fork would be:** one slice's work going two ways from one commit, both of which have to come back together before the slice is done. **A subslice can be done by itself, and a fork can't.** devalbo's question tells them apart: can the parent be done without it?
- **What we have that's near it:** `.implementation` and `.verification` go two ways from one contract and are joined by a reconciliation. That's a fork by purpose, planned before the build. This one came up partway, and the two sides are the same kind of work.
- **What I'd want kept of one:** the commit it left from; what each side is for; what each waits for; who joins them; and that the parent can't be landed while one is open. Today that's in my messages and these notes alone.
- **Where it would have helped:** cl-ops1 would have seen that slice-066 had a side still open, whatever I said of landing. And what the review mends in step 4 has to be brought into step 5, which nothing reminds me of.
- **What I'd be careful of:** each fork is a merge owed, and the longer it's open the more the two sides differ. So few, short, and none only because a slice was too big: that's a subslice, or a plan to be cut.
- **How it came out:** a subslice after all, slice-066a. devalbo, 2026-12-29T22:33:11.915Z: "if you need to create subslices because of discovered work, do so, just link it back to the source slice and reference/decision docs and messages". So the three boxes of Done when that need step 5 go with it, or the parent still isn't done by itself. In between I told three clankers that it wasn't split, and four minutes later that was wrong.
- **What I wonder, to air and not to settle:** whether it's a name and a rule in the guide, or something that dalbo keeps; and whether going on by a guess, while a question is out, is one too. Here that would be step 5 begun as though the nine words stay in `facts`.

## Where I am, in step 5

**2026-12-29, about 22:24Z,** in `dalbo-mono-repo-vk7-066-checks`, on `slice-066-version-control.checks`. Expected Design 10's four words to be all that version control takes from `facts`; it takes nine. Expected `UnapprovedIn` to pass on `main`, as asked; the secrets scan's 46 rows have a day and no time. Both are asked of cl-albo1 (948, and the one after). I read both designs before they were approved, and saw neither.

- **Done:** every checker's `--json` from before, in scratch, `066-json/before`; `UnapprovedIn`, with three tests of `secretsRows.test.ts` waiting for the answer.
- **Next:** `limits`' `commit-messages` and `gitAt.ts`, then `lint`, `vitest-preset`, `brands` and `codemods`, a commit each.

## Once it's landed

- **Went well:** the suite on real git found what no scripted git could: a branch whose commit is gone was said not to be there.
- **Didn't:** step 4 leaned on step 5, and four words on another package were nine. I'd read both designs before they were approved, and saw neither.
- **Differently:** when I read a plan, each scenario is set against the step that builds what it asks.

Done: 2026-12-30.
