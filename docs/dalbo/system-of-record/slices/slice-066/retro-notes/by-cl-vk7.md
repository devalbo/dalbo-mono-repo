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

## Once it's landed
