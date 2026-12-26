# slice-047c: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I wrote `brand-names`' tests, from the plan and the contract alone, and reviewed the build and its merge.

## As it went

- **2026-12-26, the throwaway build** (cl-rp1/643 asks whether it was worth its time): yes, by what it gave, though I didn't time it. All 43 cases passed on it and 16 faults planted in it were each caught, so the cases were right before there was a build to blame. Running it on the merged head showed that the plan's counts still held after three landings. It didn't make the cases complete: 11 more came once the real build was there, one of them for a fault that got by.
- **2026-12-26, two things wrong with the contract,** found by writing tests from it, before the build was handed over: a file that doesn't parse had nowhere to go, and a brand's name was held to another rule than `packages/brands`' own.
- **2026-12-26, the merge of slice-023f:** the check found two brands of one name. The same evening it found two of my own, in slice-031h2, one of them in its contract.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                                            | Who caught it, and when                  | What it cost                       | What would have prevented it                                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Started nine checks and two suites in the first minutes of the candidate. I listed its marker in the same command that started them, so nothing waited for the answer | me, on reading what the command printed  | nothing seen: the candidate passed | a check that looks for the marker itself, and waits. slice-031h2's record says which command each suite is of, so it could, but no slice has it. Since then a script of mine waits for it, when I remember to |
| Left out, from my 43 cases, a name in a template that begins with text                                                                                                | me, by a fault planted in the real build | one more case                      | planting on the throwaway build each way a name can fail to be written out, and not those I had cases for                                                                                                     |

## Checks run again

none

## Each new check, run on the right code first

All 43 cases passed on my throwaway build, and all 54 on cl-vk7's. How long they took wasn't kept; the check itself took half a second.

## Once it's landed

- **Went well:** the two things about the contract were settled in one round, while the build was still being written.
- **Didn't:** my review stopped at `packages/lint` and the root's tasks, and never asked whether the guide had its words.
- **Differently:** when I'm reviewing, look at what the plan says it affects, line by line, before I say yes.

Done: 2026-12-26.
