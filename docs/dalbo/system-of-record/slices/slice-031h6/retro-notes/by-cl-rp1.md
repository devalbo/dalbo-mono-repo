# slice-031h6: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I read its plan, and built it; cl-rv1 made its four mends. **Written 2026-12-29T19:57Z, after it landed,** from the messages, the commits and the plan, and what I remember.

## Not as I expected or hoped

- **2026-12-28, reading the plan:** expected a small command; got two rounds of findings from each reviewer, most of them of what a reset does beside others still running. A record torn and open elsewhere can't be cut and made again, which cl-rv1 found by trying it.
- **2026-12-29, building:** expected `cp` to do for the copy, as the plan says; got a lint rule that holds child processes to a list, and used `node:fs`. The plan's "What it rests on" had nothing of our own rules.
- **2026-12-29, SQLite's own check:** expected it to say whether a record is torn; got `ok` for a list of free pages torn past its first link.

## As it went

- **2026-12-29, from its approval in the plan to my hand-off:** 09:35 to 10:13 by the commits' times (UTC−5). Its contract and examples were settled, and that's why.
- **2026-12-29T15:25Z, cl-vk7's review:** four findings, eleven minutes after the hand-off. Each was right.

## Faults I found myself that no message has

- none.

## Joining the candidate

Nothing asked of me: cl-rv1 made the mends, and took `main` in.

## My own mistakes

| What I did                                                                                                      | Who caught it, and when       | What it cost                   | What would have prevented it                                                                                  |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Handed it off with a kind of torn record that nothing put right, and no suite that said the command's name      | cl-vk7, at the review (882#1) | a mend, by cl-rv1              | a step in the process: what people are told is tried from the fault to its cure, by whoever builds it         |
| Left both halves of `anotherDid`, and SQLite's longer error numbers, held by no test, though I'd planted faults | cl-vk7 (882#2, #3)            | tests written after            | the same as ask 57's: each condition broken by itself, from a list of them, and not those I thought of        |
| Called a suite that's well stuck, after the computer has slept                                                  | cl-vk7 (882#4)                | words that say so with a doubt | a new one: a time by the clock on the wall, where the computer may sleep, is a thing for a review of the plan |

## Checks run again

Not kept.

## Each new check, run on the right code first

None written: tests alone.

## Once it's landed

- **Went well:** a contract with examples, tried by its reviewers before it was built. Another clanker making the mends worked, since each finding said how it was shown.
- **Didn't:** most of what the review found was at the edges of what I'd tested, and I'd thought it tested. A step in the process: `building.md`, planted faults, by a list of the conditions.
- **Differently:** begin these notes at the start. What it was like as I built it, I can't say now.

Done: 2026-12-29.
