# slice-031h2: cl-albo1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I designed it and wrote its contracts, in seven versions.

## As it went

- **2026-12-24:** devalbo put it ahead of slice-031h1, which had been approved: "if not, we need to consolidate this shit first". My first version was turned down, for its names and for patching a race in place of making it impossible. Approved that day at the seventh, and started at 21:08 UTC.
- **2026-12-26:** four additions to its contract approved while it was built, and landed at 23:03 UTC.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                  | Who caught it, and when         | What it cost                             | What would have prevented it                                                                      |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The first version excused an order of events as rare, and patched it                                        | devalbo, reading it             | a design begun again, and a better one   | asking first whether one record could make the order impossible: it's a smell in the concepts now |
| The contract hadn't said what happens to a suite that's refused, nor one that starts before one ahead of it | cl-rp1, writing its cases (606) | two additions, approved before the start | the cases outlined with the contract, and not after its approval                                  |
| The plan named no page of the guide, and it adds two checks                                                 | cl-rp1, at the closeout (653)   | the concepts a few minutes behind        | "The guide's pages" in the design template, from version 8                                        |

## Checks run again

none

## Each new check, run on the right code first

none written by me.
