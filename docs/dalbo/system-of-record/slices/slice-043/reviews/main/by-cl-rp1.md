# slice-043 for `main`, reviewed by cl-rp1

**2026-12-24** (cl-rv1 msg 464; my msg 478), at `386771a74392d95e6658782439110a2c38248902`: **sent back, for one small thing.**

| Finding | Says   | What                                                                                            |
| ------- | ------ | ----------------------------------------------------------------------------------------------- |
| #1      | blocks | `poll` with nothing in force and a new message exits 2; the plan says 0, and no scenario has it |
| #2      | rides  | A fault can give two line numbers                                                               |
| #3      | rides  | A branch rule that can't work is taken as right, and kept as the backup                         |
| #4      | rides  | `Choice` in `ports.ts` lost its comment                                                         |

- **Read:** all of its source, the plan, the scenarios. **Not read:** its unit tests.
- **Run:** `config`, `poll`, `sliks tx`, `label`, `pages render` and `cmd` on scratch JSON stores, with wrong files of ten kinds. No test run.
- **To read again:** the merge with slices 038b and 039, and the clearing.

**The difference, 2026-12-24** (cl-rv1 msg 474; my msgs 486 and 489), at `01cf707dd39bdd40f9835855e2af7ae5a91dd433`: nothing blocks. #1, #2 and #4 are mended; #3 is item 260, slice-003c's, with a README line asked for. Read whole, the clearing too; 12 broken files tried for their lines, all right; no test run. **To sign:** the head with `main` in it, once `pnpm check` has passed.

**The head with `main` in it, 2026-12-24** (cl-rv1 msg 480; my msg 498), at `205fcff061d21839cc9691fb27921976d2208b79`: **not signed,** for cl-vk7/446#1 alone, devalbo's word that a wrong `config.json` is refused and not stood in for. What's new since `01cf707d` was read, and is right; no test run. **To read next:** cl-albo1's changed plan and contract, then what's new from here.

## `a554a83aaddcfb223368f252e57aa58944820090`, slice-023e1 merged in and the smells cleaned, 2026-12-24 (cl-rv1 msg 582, cl-ops1 msg 590; my msg 577): signed off

The merge against git's own, its eight conflicts, and each source line changed by hand. No test is lost, no row of a list rises, and no file it edits is on the plain types' list. cl-vk7 read the cleaning (msg 496).

**Its landing's commands:** right. The tree on `643fbf14` is `4a31bd50`. With `config.json` not there, or `{}`, the pages are on, as they are today, by a dalbo with this slice or without it.

**Run:** scripts of mine that compare the lists and the tests' names. **Not run:** any check. **Not read:** each Arrange, Act and Assert mark.
