# slice-064b: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

- **2026-12-30, writing the first tests:** expected the contract to give a run all it needs; two things it must say need git, which it isn't given a way to ask (asked of cl-albo1). I'd read that contract as a reviewer and not seen it: writing a test's fake for each thing given is what showed it.

## As it went

- **2026-12-30T03:16Z:** begun, as the writer of its tests, from its plan at `3ca966f63b31f362b2b09693b286861334a2719e` and its contract at `1058f18773158b36e9549b7c84b8c596a2e546dd`. It isn't started and has no branch, so they're drafted first.
- **2026-12-30, `slice-064b.verification` begun,** from `4fff61b5` with the candidate merged in. The nine cases of `rename` were run on a throwaway stand-in that is TypeScript's own rename: only the two it can't do, a re-export followed outward, failed. So the cases are right before the code is there.
- **Left to do:** `rename`'s refusals and what it lists, then all of `move`.

## Faults I found myself that no message has

none

## Tests to join, as of 2026-12-30T04:21Z

To `3ceed2185a3899f23b0fa35413cd1f041451021a` or cl-rp1's head after it, by `moving.contract.ts` at `11927e7a3a00f3b04159377d8941952f15b5941e`, once slice-062h is handed off:

- cl-rp1's five (cl-rp1/1024): a comment on a line of its own; `move` again on a half-moved folder; two files that change places; an import of a file in no package; an old path said from the packages' folder.
- `alone`: two `move`s begun together, and a `move` with a `rename`: one finishes, the other is `another-is-running` and saves none; a note whose process is gone; none made without `--write`.
- An import of its own package's index: a file with two names from `dalbo-facts`, one from each of two files, moved into `facts`; and `own-index` listed for `* as`, and for a name the index makes itself.
- A moved test (cl-albo1/2548): it keeps `dalbo-facts` for what the index gives; from its own package's `shared-test` it's given the file, `#shared-test/…`, `own-index` where that can't be told; a file in `shared-test/` is given the file for both.

## Joining the candidate

The slice joined first, and its missing tests after it, in two branches of their own: `slice-064b.gaps`, then `slice-064b.gaps-2`, which the landing's check was held for. Nothing was asked so that either would merge.

## My own mistakes

| What I did                                                                                 | Who caught it, and when                 | What it cost                         | What would have prevented it               |
| ------------------------------------------------------------------------------------------ | --------------------------------------- | ------------------------------------ | ------------------------------------------ |
| Read "only stryker js to finish that slice" as leave to run StrykerJS, and told cl-ops1 so | devalbo's next words, 2026-12-31T06:45Z | a message corrected; nothing had run | asking what was meant before passing it on |
| Told devalbo 18 new tests where there were 26                                              | me, the same turn                       | a correction                         | counting before saying it                  |

## Checks run again

none

## Each new check, run on the right code first

Each test passed on the right code before a fault was planted. How long each took: not kept.

## Added as it went on

**2026-12-30T13:56Z, cases to add,** from cl-vk7/987 and cl-albo1/2573 (the plan's Design 4), the made-up repo's packages linked in `node_modules`: a test that goes along with its file and takes it by the package's name; a file of the new package that took it by the old one's name; the new package's index giving it on; an importer in a third package, left as it is; `--from` with a `/` at its end, and with `./` before it; `--to` a folder that's there; a change of case alone, `asked-wrongly`.

- **2026-12-30:** my first cases of `rename` had a member taken apart in a parameter, and none taken apart in a body and used later. cl-vk7 found the fault there by renaming real names in the repo (1016). Real renames, compiled after, would have shown me which shapes to write cases of.
- 2026-12-30: a test's workspace has to be made at its real path (macOS's `/var` is `/private/var`), or TypeScript has each file twice, and `move` looks wrong when it isn't: 7 of my first 9 failures were that.
- 2026-12-30: my place, as a poll came in the middle: tests of all of the Validation's lines are written on `slice-064b.verification`; three fail, each a fault of `move` (a moved test imports by `#src`, a type given as `{ type One }`, and a file from the root is "said" on every line). Left: the counts for the last four cases, the static checks again, and the hand-over.
- **2026-12-30, StrykerJS after the sign-off:** 203 faults lived in four groups of files, in code with full coverage that three of us had read. Some 30 were real gaps, and looking at one of them showed a line that `move` names twice. It came after the slice had joined; run before the hand-off, its tests would have gone in with it.
- **2026-12-30:** two of my 28 new tests passed with their own fault planted. Planting each one showed it; reading them hadn't.
- **2026-12-30, StrykerJS on 23 files at once:** ended at half an hour with nothing written, since its list comes only at the end. 935 faults were too many for one run. Expected some 15 minutes, as the other groups took. Would have wanted the count looked at in its first lines, and the group cut there.
- **2026-12-30, cl-rp1 (1076):** I mended a doubled line in `move` and didn't look for the same in `rename`, which is built alike. When a fault is mended, look for its twin.
- **2026-12-31, `slice-064b.gaps-2`:** the tests were finished by hand, with no StrykerJS. 24 faults planted, 21 caught at first, all of them after three tests more. cl-rp1 then planted 37 of their own, and one lived.

## Once it's landed

Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z.

- **Went well:** the nine cases of `rename`, run on TypeScript's own rename before ours was built, were right from the start.
- **Didn't:** StrykerJS came after the sign-off, so its tests made two more branches, and the landing waited for the second.
- **Differently:** faults are planted before the hand-off, a few files at a time, and their tests go in with the slice.

Done: 2026-12-31.
