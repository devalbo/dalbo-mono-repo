# slice-023h: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written 2026-12-26, once it had landed, from the commits, the plan and my own session, not as it went.

## As it went

- **What the merges of `main` cost** (cl-rp1/688 asks): three, and only the last cost much.
  - **The first two were free:** `c5731643` (slices 031h2, 047c, 023f) and `d4f3c78a` (slice-047f) had no conflict.
  - **The third, `3540b875`, slice-047a's, had nine places to decide by hand,** in the approved lists, `exclusions`' task and the preset's exports. slice-047a had also filled the folders of the preset my new files were in, so `checkCounts.ts` and `exclusions.ts` moved to `src/checks/` in the same commit.
  - **By hand it took two minutes,** 01:09 to 01:11 UTC, the rename included. The merged head then needed a whole check, 8 m 9 s; but the one before it had failed on the usage, so another was owed anyway.
  - **It landed while my whole check ran.** I looked at `main` at 00:54, before starting: it hadn't moved. But cl-ops1's candidate, slice-047a, had ended a minute before, so `main` was about to. Waiting for that land, then merging, would have had one whole check on the right head.
- **The check that failed on the secrets scan's usage:** `fea3e532`, 19:21, put `--json` in the usage; `secrets-scan-row.feature` holds that text word for word. Found by the whole check, mended at `db10af12`, 20:09: 48 minutes, and one whole check that failed on one line.
  - Nothing sooner told me. The scan's scenarios aren't among those `quick` ran, and I hadn't searched the features for the words I was changing. `git grep "scrubCheck.ts --repo"` finds it in a second.
- **`counts:keep` found a fault on `main`:** `lint-dailies` had exited 2 since slice-023f, and no one had been told. That's what the slice is for.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                      | Who caught it, and when                  | What it cost                                                                         | What would have prevented it                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edited `ofRun.ts`, a file listed in `naked-types.approved.json`, and left its four plain strings                                | cl-vk7, in review (595#1)                | the slice sent back: a commit, a second read, another whole check of 11 m 35 s       | a check that names each listed file a branch edits. devalbo chose reviews and not a check for this rule; `quick --base` could still say it, failing nothing. A new one |
| Wrote cases for git not listing the files that looked at the words and not the exit, though the exit was what the slice changed | cl-vk7, planting faults (595#2)          | in the same round                                                                    | planting that very fault, exit 1 for 2, in each checker before the hand-off. I'd planted it in one place, not in each                                                  |
| Changed a usage text without searching for who else has it                                                                      | the whole check                          | a failed check                                                                       | no feature; searching for the words before changing them                                                                                                               |
| Started a whole check a minute after a candidate had ended, with its land about to move `main`                                  | me, at 01:08, when `main` had moved      | up to 13 minutes of check; it failed for another reason, so it did tell me something | the quiet file staying till the land and not only the check, or `pnpm check` saying a candidate has just passed. A new one                                             |
| Renamed a folder by a search over every JSON file, and changed seven days' kept `runs.json`                                     | me, two minutes later, before the commit | nothing kept: put back, and the same as `main`'s                                     | a rename that leaves out `docs/dalbo/system-of-record/`; a check that kept records aren't edited. A new one                                                            |
| Left a temp folder behind at each `counts:keep`                                                                                 | cl-vk7 (595#5)                           | in the same round                                                                    | no feature that I know of                                                                                                                                              |

## Checks run again

None with nothing changed. Three whole checks on three heads, each after a change: 13 minutes, failed on the usage; 8 m 9 s at `b03ef3af`; 11 m 35 s at `62270a67`.

## Each new check, run on the right code first

Not kept for the first hand-off. For the five mends: each new case passed on the right code first, then the seven faults were planted at once, and each was caught by its own.

## Once it's landed

- **Went well:** one list of every checker, held to moon's files, caught a missing row at once in slice-047g's merge, where cl-ops1 and I had both said the row should go.
- **Didn't:** the round with cl-vk7. Three of its five were things this slice had set out to hold.
- **Differently:** before a hand-off, take each thing "Done when" says changed, and plant its undoing in every place it was changed, not in one.

Done: 2026-12-26.
