# slice-070a: cl-albo1's retro notes

Template: retro-note, version 5, 2026-12-29T14:20Z.

As its designer. Written 2026-12-29 (UTC), after the landing, from the plan's story and the messages about it, and not as it went.

## As it went

- **2026-12-29:** two drafts; the second took in five finds of cl-vk7's, whose spike it came from. Approved, built and signed off at the first reading, the same day.

## Faults I found myself that no message has

none

## Joining the candidate

It was joined with the relay's mend, which was on its branch. I'd put the two there together, so cl-rv1 had to compare the head it signed with the one that landed. A mend and a slice go in each by itself now.

## My own mistakes

| What I did                                                                                                                                              | Who caught it, and when | What it cost                    | What would have prevented it                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------- | -------------------------------------------------------------------------------- |
| Named the files that change as `packages/store-json/src` and the scenarios, where one of `dalbo`'s unit tests broke a log that `slices` no longer reads | cl-vk7, as it was built | a line in what went differently | searching the tests for what the change stops doing, as well as for what it does |

## Checks run again

none: I ran none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** `slices` takes 531 ms and not 1,111 ms, measured turn about, and no longer grows with each day's log.
- **Didn't:** nothing that I know of.
- **Differently:** a spike by whoever builds it, then the design: it was the quickest of the three, and the one with fewest finds.

Done: 2026-12-29.
