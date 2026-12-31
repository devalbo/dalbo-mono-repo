# slice-066: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I read its plan, and review its code. **Begun 2026-12-29T19:58Z, just after my review of steps 1 to 3.**

## Not as I expected or hoped

- **2026-12-29, reviewing steps 1 to 3:** expected a slice that moves code to be read beside what it moved from; got 236 files, with the old and new side by side in no one place, since what moved was cut up as it went. Would have wanted a commit that only moves, and then one that changes. `quick`'s list of tests gone, and cl-vk7's table of where each went, made that half quick.
- **The same:** expected the new questions to need reading alone; got two faults from some 40 asked of real repos, in a file of plain calls that took minutes to write. A scripted git can only answer what its writer thought of. The suite over real git is step 4, after this: it would have been worth having first.

## As it went

- **2026-12-29:** the hand-off said what to look at hardest, and the first of its three was where both faults were.

## Faults I found myself that no message has

- none.

- **I copied a folder while a fault was planted in it,** and took its failing test for the right code's until I saw why. Caught by me, at once: a copy is made before any planting begins.

## Joining the candidate

Nothing yet.

## My own mistakes

| What I did                                                                                      | Who caught it, and when    | What it cost | What would have prevented it                                                    |
| ----------------------------------------------------------------------------------------------- | -------------------------- | ------------ | ------------------------------------------------------------------------------- |
| Listed text that isn't UTF-8 under "What I tried" when I'd only read it, and sent the review so | me, a minute after sending | one trial    | accepted: it held, once tried. That list is written from what the trial printed |

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** asking the new code real questions of real repos found two faults in minutes.
- **Didn't:** one of them, a person's own git settings, is of a kind that a scripted git can't show, and the suite over real git came last.
- **Differently:** where code stands in front of a real program, the suite over that program is written first.

Done: 2026-12-30.
