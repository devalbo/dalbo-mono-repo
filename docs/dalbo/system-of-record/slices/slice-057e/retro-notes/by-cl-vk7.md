# slice-057e: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I reviewed it. Written 2026-12-28 (UTC), after it landed, from my messages 773, 781 and 782, and not as it went.

## As it went

- **2026-12-28, the old code and the new were asked the same 8,966 questions,** and not one answer differed. So the review could go to what no test held.
- **2026-12-28, 83 faults planted, over all that the files do and not only what had changed:** 23 got past. One changes nothing; the other 22 were asked for at once, with their cases, and one hand-over took them all. That's what I said I'd do differently after slice-057c, and it was a round shorter.
- **2026-12-28, the one that mattered most was new:** an example row with a value missing passed as an empty one, where `main` refused it. A field added later would never have been tried with a value, in any store.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                | Who caught it, and when  | What it cost               | What would have prevented it                                                                         |
| --------------------------------------------------------- | ------------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------- |
| Gave a wrong line in 773, `words.ts:43` for `words.ts:39` | me, before 781           | a line in the next message | accepted: the finding said in words what was wrong, so nobody was held up by it                      |
| Ran nothing on the head I signed, `60fad3a9`              | nobody: I said so in 782 | none                       | accepted: I'd read each line changed since the head I had tried, and cl-rp1's `pnpm check` was on it |

## Checks run again

none

## Each new check, run on the right code first

The cases passed on the right code, and each of the 22 faults was then planted again, one at a time. How long wasn't kept.

## Once it's landed

- **Went well:** asking for every test at once, each already written and tried.
- **Didn't:** nothing that cost a round.
- **Differently:** a step, in `processes/merging.md`, for the review of a clean-up: the old code and the new are asked the same questions first, by a script. It has now paid in three slices, 057c, 062a and this one.

Done: 2026-12-28.
