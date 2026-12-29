# slices 031i and 031h6: cl-ops1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

Begun 2026-12-29T18:40Z, as the candidate's check ran, and not at the start: what's before that is from the candidates' log and from memory.

## Not as I expected or hoped

- **2026-12-29T18:23Z, joining slice-031i:** expected to join it as it was signed off; it was signed off at 17:57:26Z and I read that at 18:23:54Z, when next polled. I would have wanted to know within a minute or two. `dalbo monitor` (slice-042a) is for this.
- **2026-12-29T18:25Z, the whole check started:** expected it to have most of the workers; cl-rp1's whole check of slice-041 and cl-vk7's `quick` had them, and mine had none for its first minutes. It's nobody's fault, and the plan for the next candidate says to go on beside it.
- **2026-12-29, the landing page:** expected to write it after the check, as always. devalbo asked why it's done one after another. Written ahead, it was read and mended (2411, three findings) before the check was half through.

- **2026-12-29T19:04Z, comparing the counts:** expected `counts:trend` to work as at each landing; slice-031i's times, where its plan puts them, made it refuse the folder. The plan, five readers and the whole check all missed it, since nothing tried the two tools on one folder. I would have wanted a new file in a shared folder to be tried with whatever else reads that folder.

## As it went

- **2026-12-29T16:22Z, slice-031i no longer waits for timed runs:** I had taken from its plan that three timed runs were needed first. devalbo said that rough times as they happen are enough. Asked sooner, it would have been handed off sooner; by how much isn't known.
- **2026-12-29, slice-031i's reviews:** sent back twice, by cl-rp1/951 and cl-vk7/911. Both times the candidate stayed open for it. Each found faults that would have failed other people's runs.

## Faults I found myself that no message has

none

## Joining the candidate

No tweak was asked of any of the three, and none was taken out. slice-031h6 and the clean-ups joined an hour and a half before slice-031i did, and waited for it.

## My own mistakes

| What I did                                                                              | Who caught it, and when                              | What it cost                                                              | What would have prevented it                                                               |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Quoted the wrong words of devalbo's, with their time, as slice-059a's approval (1413)   | me, minutes later; 1414 took its place               | a message sent twice                                                      | a command that finds devalbo's words by what's quoted, and prints the time: a new one      |
| Told nobody the whole list of who builds and reviews what: it was on my board alone     | devalbo, who asked whether everyone knew their roles | four messages, and slice-041 begun by cl-vk7 after it had moved to cl-rp1 | the plan sent as a candidate opens, now in `merge-plan.md`; `dalbo view queue`, once built |
| Wrote times in the plan that I had guessed and not read                                 | me, twice                                            | two corrections                                                           | reading `date -u` first; a log that writes its own time: slice-003c                        |
| Block 11 as I wrote it would have put everyone on the old build, had the new one failed | cl-albo1 (2411#1), before the check had ended        | nothing                                                                   | the page read early, which is what happened                                                |

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** the page was written and read before the check ended; the commands were shown some 3 minutes after it.
- **Didn't:** 43 minutes went by between the commands being shown and the go, and 26 between slice-031i's sign-off and my reading of it. Both are waits for somebody to be told.
- **Differently:** try a new file in a shared folder with every tool that reads that folder, at the hand-off.
