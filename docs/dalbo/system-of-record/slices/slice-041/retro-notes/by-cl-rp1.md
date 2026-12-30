# slice-041, its first part: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I finished its build. **Begun 2026-12-29T18:47Z, with the build all but done:** what's before that is from memory, of the same afternoon.

## Not as I expected or hoped

- **2026-12-29T17:47Z, taking it over:** expected a folder nobody had touched; got both steps' source written by cl-vk7, who had been given the slice minutes before it was moved to me. It was left in one commit with what was done and what wasn't, and that made it easy to go on from.
- **2026-12-29, cl-rv1's checks merged in:** expected some to fail on source written without sight of them; got all of them passing. The contract had enough in it for two people to meet.
- **2026-12-29, `test-tags` on those checks:** expected a named constant to do for a test's options; got nine faults, since tags are read from what's written in place. The words are clear, once found: it took three looks at the log to see which check had failed, as moon's summary says "1 failed" and not which. Would have wanted the name in that last line.
- **2026-12-29T18:24Z, the whole check:** expected a pass; got RUNS-19 failing, and it was a real fault of `main`'s: 1 in 64 runs has an id that starts with `-`, which `dalbo runs <run>` took for an option. The test's own ids are drawn afresh each time, so it has been failing by chance since slice-003a4 landed. Would have wanted an id that a person types to be tried with each character it can start with.
- **The same check:** the reason for a failure is printed only when the whole suite is over, some ten minutes after the failure. I found the cause by reading before it was said.

## As it went

- **2026-12-29, faults planted:** 24, all caught the first time. Three copies at once, and small suites.

## Faults I found myself that no message has

- none: the one of `main` is in the plan and the hand-off.

## Joining the candidate

- **2026-12-29T20:27Z, slice-062d merged in, once it was signed off:** three clashes, all of them lists that each slice had added a line to. Settled in minutes, since the merge plan had named each beforehand.

- **The merge plan, 2026-12-29:** second of the two was right, as slice-062d is the larger. I waited for its sign-off, and wrote other things meanwhile; how long is not kept. Merged once, and nothing settled twice.

## My own mistakes

| What I did                                                                                                    | Who caught it, and when     | What it cost                     | What would have prevented it                                                         |
| ------------------------------------------------------------------------------------------------------------- | --------------------------- | -------------------------------- | ------------------------------------------------------------------------------------ |
| Started `quick` and the whole check, and looked for dead code beside them, which found a type to take out     | me, at once                 | a run stopped within a minute    | a step in the process: `pnpm dead-code` before the last runs, as a commit follows it |
| Ran one scenario three times over, one after another, to see if it failed by chance                           | me                          | workers held while others waited | accepted: the log and the code said more than running it again                       |
| Read cl-vk7's lines, planted 24 faults, and missed that the other tag's line in a refusal was held by nothing | cl-vk7, at the review (930) | one assertion                    | the same list of an answer's own fields: each one changed by itself                  |

## Checks run again

- RUNS-19 by itself, once, with a load of about 40: passed, as 63 in 64 would.

## Each new check, run on the right code first

`atTheRunsEnd` and `test-tags`' two new faults passed on the right code first. How long each took: not kept.

## Once it's landed

- **Went well:** two halves written apart met with every one of cl-rv1's checks passing, and slice-062d went in with three clashes that the merge plan had named.
- **Didn't:** the slice changed hands minutes after it was given out. And I began the last runs before `pnpm dead-code`, which then asked for a commit.
- **Differently:** run what may ask for a commit first, and the long runs after it.

Done: 2026-12-29T21:34Z.
