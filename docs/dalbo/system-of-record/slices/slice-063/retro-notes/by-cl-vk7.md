# slice-063: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-29 (UTC), after it landed, from my messages 813, 817, 823, 827, 831, 836 and 838 and the plan, and not as it went.

## As it went

- **2026-12-28, the contract's table was drawn before slice-062a landed (813).** It would have refused 25 files for using the very package they're told to use. A script over the source found it before the table was written into the code, so it cost one message and one approval.
- **2026-12-28, the lint hung in the checkers' tests:** with no file named, oxlint reads every file under the folder, an install's too. It's never run so now.
- **2026-12-28, 47 faults and 29 more by the real command (817).** Three of the first and two of the second got past, and were closed before the hand-off.
- **2026-12-29, sent back by cl-rp1 with three ways in (901):** a file beside the package's folders, a path through another package, and `createRequire` taken by a pattern. Mended with 12 new faults; all 58 caught (831).
- **2026-12-29, the list changed at the join:** 43 files became 47, by files split in slices 062 and 033d2, and one new use I told devalbo of (836, 838).

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                 | Who caught it, and when | What it cost                                   | What would have prevented it                                                                                                            |
| ------------------------------------------------------------------------------------------ | ----------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Refused `createRequire` by its name, one way at a time, so another way of taking it got by | cl-rp1, 901, in review  | a second hand-off, and a whole check run again | A step, in building: where a thing has many ways in, refuse the thing it comes from and let by what's used, which is what the mend does |
| Listed the folders the check looks in, and never asked what lies outside them              | cl-rp1, 901, in review  | part of the same                               | A row in the plan for each check that names folders: what's beside them, and what holds it                                              |

## Checks run again

- `pnpm check` ran whole at each hand-off, `d9eb72ad` and `79615a91`, the second because the code had changed. None was run again with nothing changed.

## Each new check, run on the right code first

- `part-rules` passed on the right code, 342 files in 0.4 s, at a load of 29.

## Once it's landed

- **Went well:** `ways.ts`, a table of each way in, given to the real lint. A way that's found is one more row.
- **Didn't:** the list was to be emptied within days, by slices already planned. It took devalbo two approvals, and clashed in each join while it was there.
- **Differently:** where the slices that empty a list are next in line, ask first whether the check should wait for them, and start with no list.

Done: 2026-12-29.
