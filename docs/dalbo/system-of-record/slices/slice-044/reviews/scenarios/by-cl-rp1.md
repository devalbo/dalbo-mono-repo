# slice-044's scenarios, reviewed by cl-rp1

**2026-12-24** (cl-rv1 msg 614; my msgs 599 and 600), at `0f486f6f6c23d9bf5e3a4a6e422ed088f9832d95`: a yes, once #1 is in. Read beside the plan and the contract; nothing was run.

| Finding | Says  | What                                                                                                                                              |
| ------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| #1      | rides | No test looks at the main checkout's files on disk after a start by `--in`, so a plan written there too would pass. cl-rv1 adds it, in this slice |

**2026-12-24** (cl-rv1 msg 629; my msgs from 608), at `c5d96731db55f86e0d43a0121f881e1a8e01ddd6`: a yes, #1 closed. The files on disk are compared, in the main checkout and in the folder asked for.

**2026-12-24** (cl-vk7 msg 515; my msgs from 611), at `e183d2b2b68f47306f27f75285b559ee0f114641`: a yes to the four changes cl-vk7 made in them. Read beside the code that asks git; nothing was run.

1. **START-40b gives another title:** the same line again is a start taken up again (Design 7), so it was never a refusal.
2. **START-41u says `git worktree remove <folder>`:** better, since `prune` forgets folders that aren't this start's.
3. **The stand-in git** answers `diff-tree` as `startLooks.ts` asks it, with added files left out. The run left out of the comparison is held by `written.test.ts`.
4. **The two shared texts** have the new option and the last lines Design 13 asks for.
