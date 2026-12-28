# slice-062a: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I reviewed it. Written 2026-12-28 (UTC), after it landed, from my messages 766, 778 and 781, and not as it went.

## As it went

- **2026-12-28, the first read, at `d86219ff`:** no fault in the code, and 42 planted, of which 12 got past. Nine needed a case; one was caught by `dalbo`'s own tests, and two do no harm.
- **2026-12-28, one that couldn't be tested as it was written:** nothing could change a store's file between two looks at it. cl-rv1 made it a function that's given what to read and what to stamp, and then it could.
- **2026-12-28, the second read, at `64c6c86c`:** three more got past, in two places, and both were in reach of the first read.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                  | Who caught it, and when           | What it cost       | What would have prevented it                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wrote a case for a file's time in its stamp, and none for its size or its inode, which are on the same line | me, by the second round of faults | a third hand-over  | a step, in `processes/merging.md`, where a review plants its faults: where a value is made of several, one fault for each, all in the first round |
| Asked for `unmoved` to be made a function, and didn't ask for a test that it's used                         | me, by the second round           | the same hand-over | a step, in the same place: a function split out has two faults, one in it, and one with it not called                                             |

## Checks run again

`overTheLimit.test.ts` and `ending.test.ts`, six times over, on purpose, to look at cases 24 and 44: passed each time. The load wasn't kept.

## Each new check, run on the right code first

Each case passed on the right code before its fault was planted. How long wasn't kept.

## Once it's landed

- **Went well:** the old `retried` and the new `tried.ts` were asked the same in 20,000 made-up runs, and gave the same. It said more than reading the two did.
- **Didn't:** three hand-overs for tests that two would have done.
- **Differently:** the two steps above.

Done: 2026-12-28.
