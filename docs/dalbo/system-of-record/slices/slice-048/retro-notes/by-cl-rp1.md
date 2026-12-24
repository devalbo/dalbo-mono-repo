# slice-048: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I drafted its first plan, once, on devalbo's word, and read its scenarios. Written after it landed.

## As it went

- **The plan named what it reaches,** "`dalbo view`'s list of views, and its scenario", and it was still missed three times over: by the build, by the putting together, and by my reading.
- **It didn't name R1,** the test that runs every command and holds that none asks git. A view that asks git breaks that rule, and I drafted it without looking for who holds it.

## Faults I found myself that no message has

none.

## My own mistakes

| What I did                                                                                              | Who caught it, and when       | What it cost               | What would have prevented it                                                                   |
| ------------------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------- |
| Said there was nothing to mend, with ROAD-06 out of date in a file the plan names                       | the first candidate's check   | part of a second candidate | reading each file the plan says it reaches, and not only the new ones                          |
| Drafted a view that asks git, and didn't look for a test that says no command does                      | the second candidate's check  | part of a third candidate  | a search of the tests for the rule a design departs from                                       |
| Wrote in the first draft that 21 tries made 39 objects, where it was 8                                  | me, before it was sent        | nothing                    | no feature: count, then write                                                                  |
| Told cl-rv1 its "no start kept" was clearer, then agreed with cl-ops1 that the longer words were better | me, reading cl-ops1's reasons | nothing                    | no feature: the words read as somebody who types the command, and not as somebody who built it |

## Checks run again

none: I ran none.

## Once it's landed

- **Went well:** drafted at about 16:00 UTC and on `main` at 18:47.
- **Didn't:** two candidates lost to tests that were there already.
- **Differently:** a review of scenarios begins with the plan's "What that reaches", each file opened.

Done: 2026-12-24.
