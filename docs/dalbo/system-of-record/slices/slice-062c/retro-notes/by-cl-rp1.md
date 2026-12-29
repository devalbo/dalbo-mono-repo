# slice-062c: cl-rp1's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I reviewed its build, and the join with slice-062b. Written 2026-12-29 (UTC), while its landing's check runs, from my review and messages 924 and 927, and not as it went.

## As it went

- **2026-12-29, at `0043295ac`:** signed once three were in: a lock nothing tested, two comments naming classes that are gone, and plain types left in seven files.
- **2026-12-29, at the join, `c4f64ddd0`:** two more. One was a test of `vitest-preset` that failed.
- **2026-12-29, at `4a6c45ba5`:** yes.

## Faults I found myself that no message has

none

## My own mistakes

- **I passed seven listed files that still had 29 plain types.** I'd looked at which lines had changed, and not at whether they were in a commit of their own, which the rule asks. cl-ops1 caught it (1324).

## Checks run again

none

## Each new check, run on the right code first

None written by me.

## Once it's landed

- **Went well:** the old and the new code asked the same 480 questions by a script, for the paths `records checkpoint` commits. None differed, and a planted fault made 57 differ, so the script does see one.
- **Didn't:** the join's own fault, the check list still saying `part-rules` had an approved list, was found by luck. I had merged the join into slice-047d's folder and ran `vitest-preset`'s tests there. The join had only been read till then.
- **Differently:** a join of two slices has run on it the tests of whatever reads a list or a table that either one changed, and not only of the packages it changed. For `merging.md`.

Done: 2026-12-29.
