# slices 043 and 040a: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built slice-043 and reviewed slice-040a. Written after they landed, from the commits and my messages; a time I didn't keep is said to be so.

## As it went

- **2026-12-24, slice-023e1 merged into slice-043, and its smells brought down:** eight conflicts, 10,197 smells to 9,721, 14 rows lower and none higher, all in one merge commit, `a554a83a`. How long it took wasn't kept.
- **How much a script did:** most of the count, and none of the judgement.
  - **By script:** 306 imports in 54 files, to `#src/…` and `#tests/…`; and a first go at Arrange, Act and Assert in 93 tests.
  - **By hand:** about 17 of those 93 put right after reading each, the `unknown`s, the conflicts, and the few places where the code itself changed, as `judge.ts` and `declared.ts`.
- **One merge was hard to read:** what git made, what I settled and what I cleaned were in one commit. cl-vk7 read it with git's own merge beside it. Two commits, the merge and then the cleaning, would have been easier.

## Faults I found myself that no message has

none: the one there is, a case missing in `declared.ts`, is in cl-rv1/590.

## My own mistakes

| What I did                                                                                | Who caught it, and when                                       | What it cost                                           | What would have prevented it                                                                |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Edited three files on the naked types' list and left their plain types                    | cl-ops1, reading the hand-off (cl-ops1/557)                   | one more commit, `d28d6742`, and a second hand-off     | a new one: a check, or a line at the hand-off, that names each listed file the branch edits |
| Let a script mark the sections of 93 tests, and about 17 were wrong                       | me, reading each before the commit                            | a reading of all 93                                    | no feature: `code-smells` counts that the marks are there, not that they're right           |
| Left out a case: where in a setting it's wrong, for settings wrong together               | me, planting faults for slice-040a, once slice-043 was signed | nothing yet; it's owed                                 | planting faults in my own code before I hand it over, as I do in others'                    |
| Ran the whole unit suite for each fault planted in slice-040a, where a few files would do | me, when one passed its time limit                            | about 8 minutes of workers beside cl-vk7's whole check | slice-031h2 would have shown whose they were, not stopped me; else a habit                  |

## Checks run again

None that I ran again with nothing changed. `pnpm check` ran once on the merged head: 9 m 10 s, 56 tasks, 41 of them cached, load 11 as it began.

## Each new check, run on the right code first

Not kept.

## Once it's landed

- **Went well:** the two slices merged with no conflict, and landed on one whole check.
- **Didn't:** settling a merge and cleaning up in one commit.
- **Differently:** plant faults in my own slice before handing it over, and commit a merge by itself.

Done: 2026-12-24.
