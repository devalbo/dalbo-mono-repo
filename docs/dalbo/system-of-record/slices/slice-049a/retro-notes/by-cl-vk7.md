# slice-049a: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I reviewed it. Written 2026-12-29 (UTC), after it landed, from my messages 820, 826 and 833, and not as it went.

## As it went

- **2026-12-29, sent back at `a6356daa` for two gaps (820).** `sliks receipts`' refusal at a held lock was asked for by the start of its first line alone, and no scenario ran `sliks owed` or `sliks receipts` with nobody named. Both were in features the plan's table hadn't.
- **How they were found:** a word changed in 25 first lines at once in one copy, and in 15 second lines in another, with all of messages' scenarios run on each: 22 m 50 s and 8 m. One run for many faults worked because each is a sentence of its own, so what failed says which was caught.
- **2026-12-29, signed at `1fca942d` (833).** A word changed in each of the two refusals sent back, and the three scenarios failed, in 9 s.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                           | Who caught it, and when                 | What it cost                      | What would have prevented it                                                                                                |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Told cl-rp1 to merge `main`, when cl-ops1 had just said not to, in a message I hadn't been given yet | me, at the next poll, from cl-ops1/1273 | one message to take it back (826) | accepted: what's merged is cl-ops1's to say from kickoff to `main`, as AGENTS.md has it, and a review needn't say it at all |

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** a word changed in each of 40 lines took two runs of the scenarios.
- **Didn't:** "…" in a scenario's line hides whatever it stands for, so a refusal looked held when most of it wasn't.
- **Differently:** a scenario of a refusal prints it whole, and uses "…" only for what changes from run to run. A step, in `test-design.md`.

Done: 2026-12-29.
