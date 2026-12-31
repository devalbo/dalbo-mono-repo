# slice-062e: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I read its plan, and review its code. **Begun 2026-12-29T20:36Z, as its build began.**

## Not as I expected or hoped

- **The faults planted before the hand-off were all in the new check, 18 of them, and none in the code of steps 1 to 4.** I planted 26 there, and four that matter went by. The comparison with the older dalbo was wide, 1,370 commands, and its configs were all in one order, so it couldn't show one of the four. Ask 51's rule says that whoever cleans code plants faults in it: here the hand-off named where they were planted, so I could see where they weren't.
- **My own run of them was slow:** each fault ran all of `dalbo`'s nearest folders, 2,663 tests, where the two or three files that use the line would have said the same sooner.

## As it went

## Faults I found myself that no message has

- none.

## Joining the candidate

Nothing of mine.

## My own mistakes

None yet.

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** the hand-off said where faults had been planted, so I could see where they hadn't been.
- **Didn't:** four cases that matter were held by no test, and it went back for them.
- **Differently:** I run a planted fault against the two or three test files that use its line, and not the whole package's.

Done: 2026-12-30.
