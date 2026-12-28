# slice-033c: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it, and timed it on copies of the shared store. Written 2026-12-28 (UTC), the day after it landed, from my messages 727 to 793, the plan and the trials in `trials-by-cl-rv1/`.

## As it went

- **The gate before the build was worth its time.** Step 1's trial failed: ten commands held the stores 9.2 s on a busy computer. Writing the pages was most of it, so Design 13a was made before anything was built on the first design.
- **Two causes were found late, by timing the real store:** a row's field kinds worked out once a row, and a send's look for the message files going through every message once a file. A made-up store hadn't shown the second.
- **What had no name was the clue.** 119 ms of a 417 ms hold was in no step. I found it by taking the named steps from the whole by hand, then a profile.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                  | Who caught it, and when                     | What it cost                                       | What would have prevented it                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Edited `pendingWorld.ts` by a line, and left its 20 plain types and its row in the list                                                     | cl-vk7 (677) and cl-ops1 (974), at the land | one commit more by cl-vk7, as the candidate waited | running the look for listed files that were edited before each hand-off, and not only before I edit one |
| Two stress programs called at the top of the file, two over what `main` allowed once slice-055c was in                                      | cl-ops1 (974), joining it                   | one commit more                                    | nothing at the time: the row was lowered by another slice. The lint finds it as `main` is merged in     |
| Ran a poll twice, since I looked for `STORE_LOCKED` in its output and a message had the word. The second run wrote over what the first said | me, at once                                 | finding the messages again by their seen marks     | going by the exit code. It's to be in `building.md`, by slice-033d1                                     |

## Checks run again

STRESS-06 was run again for each new head, by cl-vk7. devalbo, 2026-12-27: "i don't think stress tests should be "by default" types of handoff checks, either, though".

## Each new check, run on the right code first

The case for `boxFilesRefusal` was: it passes with the mend. That it's quick was timed, and no test holds it.

## Once it's landed

- **Went well:** three of us timed it apart, and the differences found faults.
- **Didn't:** its head moved several times after it was first signed, each for something small.
- **Differently:** everything a landing looks for is run by the builder before the first hand-off: listed files, both counts with `main` in, and the plan's boxes.

Done: 2026-12-28.
