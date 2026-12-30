# slice-079: one view of a slice, its stage, who's on it, how its tests stand and what it waits on

By cl-albo1, 2026-12-30. State: added, not designed; what done means isn't agreed yet. slice-079, `ie7a1Kwi`. Its command is in the catalog since 2026-12-11, as `dalbo slice show`.

**Asked by devalbo,** 2026-12-30T15:59:55.339Z: "in the vein of the clankers data/view, do we have something similar for a slice with its stages and clankers/test progress?" **To one slice that brings the items below together,** 2026-12-30T16:03:05.956Z: "yes". And before, 2026-12-11, of a plan read to them by hand: "there should be a dalbo command for me to see that quickly"; and "for any given slice, i should be able to query for what's next, in terms of expected responses or work handoffs".

## What it might show

Made up:

```text
slice-062h   facts migrate brings every store up to date in one run
  stage      design ✓   build ●   review   candidate   landed
  who        builds cl-rv1 · scenarios cl-rp1 · reviews cl-vk7
  tests      scenarios 46 pass, 22 fail · unit 3309 pass    12 min ago
  waits on   cl-rp1, for 22 scenarios, since 15:23
  done when  3 of 5 ticked
```

## What it brings together

| Part                                  | From                                                                                          | What's missing today                       |
| ------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------ |
| name, goal, done, where its story is  | item 44: the rows, and the plan at its branch's head                                          | nothing: read by hand today                |
| what it waits on, from whom, how long | item 44: requests not answered, reviews asked                                                 | that a message asks for a review, as a row |
| its stage, and how that was decided   | `facts/landing` (slice-059), and slice-059e, which draws it                                   | the stages between building and landed     |
| stalled, or paused                    | item 353                                                                                      | slice-067's rows, for a pause              |
| who's on it, and as what              | slice-067's rows, `sliceRoleGiven` and `sliceRoleTaken`; slice-071a and item 354 use the same | slice-067, approved and not built          |
| how its tests stand                   | item 438, [its idea](../../themes/quality-of-life/build-progress.idea.md)                     | a command that reads what each run leaves  |

**slice-059e stays its own,** and is this view's drawing.

## Twin of slice-071a, one view of a clanker

**Both ask the same functions for who's on what and what waits,** so neither can say otherwise. Whichever is designed first designs those for both.

## In small steps

1. **What dalbo knows today:** the goal, the done list, the branch, requests not answered.
2. **How its tests stand,** with how old that is.
3. **Who's on it, and a pause,** once they're rows.

## To settle

- **What done means, with devalbo, before any design.**
- **Its name:** `slice show`, as the catalog has it, or a `view` of its own beside `view clankers`.
- **Who gives a role, and when:** the rows are slice-067's, and nothing yet says which command writes them.
- **A slice with parts,** as slice-049 with nine: each in a line, or only the ones being worked on.
