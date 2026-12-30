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

not joined yet

## My own mistakes

none

## Checks run again

none

## Each new check, run on the right code first

none written yet

## Once it's landed

- **Went well:** <…>
- **Didn't:** <…>
- **Differently:** <…>

Done: <date>.

**2026-12-30T13:56Z, cases to add,** from cl-vk7/987 and cl-albo1/2573 (the plan's Design 4), the made-up repo's packages linked in `node_modules`: a test that goes along with its file and takes it by the package's name; a file of the new package that took it by the old one's name; the new package's index giving it on; an importer in a third package, left as it is; `--from` with a `/` at its end, and with `./` before it; `--to` a folder that's there; a change of case alone, `asked-wrongly`.
- **2026-12-30:** my first cases of `rename` had a member taken apart in a parameter, and none taken apart in a body and used later. cl-vk7 found the fault there by renaming real names in the repo (1016). Real renames, compiled after, would have shown me which shapes to write cases of.
