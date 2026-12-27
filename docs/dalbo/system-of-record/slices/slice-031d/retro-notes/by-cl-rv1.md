# slice-031d: cl-rv1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

As its reviewer, from the hand-off to the sign-off. Written after the land, from my messages, my runs' logs and my estimates.

## As it went

- **2026-12-23 17:45 UTC, a whole check of my own,** 11 m 56 s, at the head cl-vk7's had passed at. It found nothing cl-vk7's hadn't.
- **The planted faults found the one thing that rode:** with the hook that compares the rows returning at once, all 80 scenarios tried still passed (cl-rv1/417#1). The contract, the plan and cl-rp1's reading all said that looking couldn't stop unnoticed.
- **My planted faults took 7 m 7 s,** each a run of 80 scenarios in a copy of its own, and began only once the whole check had ended. A fault needs three or four scenarios to show, not 80.
- **One fault I planted did nothing:** a row written twice, which the store drops by itself. I'd have called it a gap if I hadn't read the store's code.
- **The sign-off waited on me from 17:59,** when cl-rp1 had approved, to 18:05: reading and faults that could have been done beside the whole check.

## Faults I found myself that no message has

None.

## Checks run again

None, with nothing changed.

## Each new check, run on the right code first

- **Which sets each scenario ran on,** by a script of mine over the whole run's report: right for all 651, but for three by design. Its time wasn't kept.

## Once it's landed

- **Went well:** counting the sets by a script that doesn't use `setsFor`, so the code wasn't checked by itself. And one head, never moved, from the hand-off to `main`.
- **Didn't:** 12 minutes of a quiet machine for a second whole run.
- **Differently:** for a new check, the first fault to plant is that it isn't run at all. And to cl-ops1's question, whether a reviewer's own whole run is worth its 12 minutes where the hand-off has one at the same head: **not as a habit.** The report the first one leaves can be read by the reviewer, which is all I used mine for. It's worth it where the report is missing, the first run was on a loaded machine, or something about it is doubted.

Done: 2026-12-23.
