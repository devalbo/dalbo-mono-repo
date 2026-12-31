# slice-062b: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

**Written late, 2026-12-30T22:25Z,** from my review's page, and not from memory. The slice has landed, and its retro was written without this note. My part was the review of its design and its contracts.

## Not as I expected or hoped

- **2026-12-28, the first draft** was written against slice-062a's contract alone, though slice-062 was to land before it and build on the same thing.
- **2026-12-28, the second version's contract** was changed from a copy older than the candidate's, so `unreadable` had lost its `problem`.

## As it went

- **2026-12-28, three versions of the design went back,** and the fourth's `rewriteKept.contract.ts` too: 17 finds in all. Most came of asking what each caller wants, of a run that's stopped, and of what's printed.
- **A mend made a find of its own:** the new order left the runner out of what `facts migrate` prints.

## Faults I found myself that no message has

None that I have a record of.

## Joining the candidate

Nothing asked: I built none of it.

## My own mistakes

| What I did                             | Who caught it, and when                                     | What it cost      | What would have prevented it                                                         |
| -------------------------------------- | ----------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------ |
| I missed cl-vk7/786's #1 in the design | cl-vk7, in their own review                                 | not kept          | accepted: two reviewers read it, and this is what the second is for                  |
| I left no note as I reviewed           | me, 2026-12-30, once devalbo asked why slice-033d2 had none | this note is late | the template's rule, begun at the start of a part (version 6), which came after this |

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** a rewrite that's stopped partway was argued out in the design, before any code.
- **Didn't:** each version brought finds of its own.
- **Differently:** a contract is changed from the open candidate's file, never from a copy.

Done: 2026-12-30.
