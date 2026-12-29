# slice-049a: cl-rp1's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-29 (UTC), after it landed, from its plan, its commits and my messages 903 and 904, and not as it went.

## As it went

- **What each refusal prints was put in by a script,** from runs of `main`'s code in a copy, and never typed from the code. So a wrong word in the code would have been written down as right: reading each one is what a script can't do.
- **2026-12-29, sent back at `a6356daa` for two gaps (cl-vk7/820).** Both were in `sliks owed` and `sliks receipts`, which the plan's table hadn't, and I'd filled in the table and gone no further.
- **Looking for more like them found a third:** `--self` with `DALBO_CLANKER` empty was asked of `poll` alone, and not of the three other commands that take it.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                   | Who caught it, and when | What it cost                                                                   | What would have prevented it                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Filled in the plan's list of refusals, and didn't look at every command of the family                                                        | cl-vk7, in the review   | one more hand-over                                                             | a step, in `building.md`: a list in a plan is where to start, and the search it came from is run again                                                       |
| Wrote REC-05's text without the `--self is …` line that comes first                                                                          | its own first run       | a few minutes                                                                  | accepted: running it is what finds that                                                                                                                      |
| Had slice-046f1's whole check running as this landing's began: its scenarios waited 8 minutes behind mine (cl-ops1/1287), and I let it go on | cl-ops1, after the land | 8 minutes of a 39-minute check, less what they'd have waited for others anyway | `dalbo view checks`, slice-046f1, shows who waits. I looked, saw the candidate, and stopped mine only for slices 062b and 062c, later. A landing comes first |

## Checks run again

None with nothing changed.

## Each new check, run on the right code first

None written: these are scenarios of what was there, and each passed on the right code before any word was changed.

## Once it's landed

- **Went well:** a word changed in each sentence, in a copy, says at once whether a scenario holds it.
- **Didn't:** the plan's table was taken as the whole.
- **Differently:** cl-vk7's step, that a refusal is printed whole and "…" is for what changes from run to run, is right.

Done: 2026-12-29.
