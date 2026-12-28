# slice-033c: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed its design, build, last commits and landing commands.

## As it went

- **2026-12-27, a fault found once the halves were joined** (744#1): after a write stopped partway, the next command could put its rows in the logs up to three times. Each half's tests asked for a command's kinds one after the other; a real command asks for them all at once. Ten minutes' trial through the command's own door found it.
- **2026-12-27, the pages were most of a hold,** found by step 1's gate before anything else was built. The gate cost a second approval and saved building on the wrong design.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                         | Who caught it, and when             | What it cost                 | What would have prevented it                                         |
| ------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | ---------------------------- | -------------------------------------------------------------------- |
| Read Design 4's stopped write at review, and didn't ask what several kinds at once would do; found it in the build | me, at the build's review, that day | one more round for the build | a design's case that says how many callers, and whether they overlap |

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** the gate at step 1, and a real command as a trial's way in.
- **Didn't:** STRESS-06's one slow try is still not explained.
- **Differently:** where a design says "remembered", ask what a second caller finds before the first has ended.

Done: 2026-12-28.
