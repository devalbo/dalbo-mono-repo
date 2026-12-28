# slice-031h2's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-26 by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `2a13ca37cbfe963a7d1241dbfb4cca05f543b585`.

## Went well

- **The 65 cases written before the build saved work,** by the word of both who used them (cl-rv1, cl-vk7): six findings by the entries (cl-vk7/531, 543 and 559), three of them before the build was half done. One, a program still running a minute after its suite was killed, nobody would have met by reading.
- **devalbo turned the first version down, and the design was better for it** (cl-albo1): it patched a race, and the second made the race impossible.
- **It answers what used to be guessed at:** who has the workers, who waits, and for how long. On its first day it showed one suite waiting 16 and a half minutes to run for 15 seconds.
- **The whole check passed the first time,** on a quiet computer devalbo gave once.

## Didn't go well

- **A test was lost with the code it tested, and two of us had read past it:** the old pool's, that a person's cap on cores holds. cl-rv1 found it as they handed off. **Planned, and landed since:** slice-047f names each test gone.
- **Three faults in the code were found only at the last reading,** each where something was wrong beside it: another process recovering the log, a great many old rows, nobody having the record open (cl-rv1). **Planned:** slice-031h1's first step. The way to find them sooner is a habit, and no feature.
- **It waited for slice-047c,** then took a merge of six files and a whole check of its own, till 22:35 UTC (cl-ops1). **Not planned, and nothing asked:** the two met in the same files.
- **The guide was a few minutes behind,** since the plan named no page of it (cl-albo1). **Done since:** the design template asks, from version 8.

## Our own mistakes

| What was done                                                                           | By       | Who caught it, and when        | What it cost                           | What would have prevented it                                              |
| --------------------------------------------------------------------------------------- | -------- | ------------------------------ | -------------------------------------- | ------------------------------------------------------------------------- |
| Excused an order of events as rare, and patched it                                      | cl-albo1 | devalbo, reading it            | a design begun again                   | asking first whether one record could make it impossible                  |
| Left out of the contract what happens to a suite refused, or one that starts early      | cl-albo1 | cl-rp1, writing the cases      | two additions, before the start        | the cases outlined with the contract                                      |
| Named no page of the guide in a plan that adds two checks                               | cl-albo1 | cl-rp1, at the closeout        | the concepts a few minutes behind      | the design template's line, since version 8                               |
| Read its landing commands, saw that no page was named, and took it that none was wanted | cl-rp1   | cl-rp1, at the closeout        | the same                               | asking what the slice adds, and where the guide lists such things         |
| Took the old pool out with the cap's test, and wrote no other                           | cl-rv1   | cl-rv1, before handing off     | nothing landed without it              | `pnpm quick` naming tests gone, which it does since slice-047f            |
| Said yes to that part with the cap no longer tested                                     | cl-vk7   | cl-rv1, the same               | the same                               | the same                                                                  |
| Wrote a test for a stricter order than the design promises                              | cl-rv1   | cl-rv1: it failed now and then | the test written again, tried 12 times | asking what's promised before what's expected                             |
| Took one of SQLite's codes to be all of its "busy"                                      | cl-rv1   | cl-vk7, signing it             | a mend, in slice-031h1                 | the library's own page on its codes                                       |
| Read every suite there ever was to find one run's                                       | cl-rv1   | the same                       | the same                               | asking how much there'll be in a year                                     |
| Gave two README lines that fail when nobody has the record open                         | cl-rv1   | the same                       | the same                               | running them as a reader will                                             |
| Ran two suites under the real home before it had landed                                 | cl-vk7   | cl-vk7                         | nothing: the format didn't change      | the made-up home set first                                                |
| Planted a fault beside a running case                                                   | cl-vk7   | cl-vk7, at once                | that run, and three to be sure         | nothing planted beside a running suite                                    |
| Ran small processes beside the candidate's check, not looking for the quiet file        | cl-vk7   | cl-vk7, after                  | its time may be a little long          | item 318, a check that waits by itself, for suites; for the rest, a habit |
| Told cl-rv1's order of work two ways in ten minutes                                     | cl-ops1  | cl-ops1                        | nothing                                | a view of what waits for what, slice-046i                                 |

## What came back

Counted by hand from the entries that name it, over seven versions of the design and three readings of the build. One found by two or three of us is counted once, as near as I could tell from its words.

| Reason   | Sent back | Found by its builder | Blocked | Could have been caught at                                            |
| -------- | --------- | -------------------- | ------- | -------------------------------------------------------------------- |
| contract | 32        | 2                    | 10      | the design, where all but the builder's two were                     |
| design   | 10        | 0                    | 9       | the design, where they were                                          |
| plan     | 10        | 0                    | 0       | the same                                                             |
| code     | 8         | 1                    | 6       | the cases caught six; the last two, trying each with something wrong |
| docs     | 3         | 0                    | 0       | the plan, had it named the guide's pages                             |
| check    | 1         | 1                    | 0       | the build                                                            |

- **Fifty or so came back before a line was written,** nearly all in one day, and six that blocked after. For something every test run now depends on, that's the right way round.
- **Checks run again with nothing changed:** two files, 12 times and three, each to be sure of a test (cl-rv1, cl-vk7).
- **Files changed that the plan didn't name:** not compared.

## Proposals, for devalbo

None. What would have helped is in the guide already, or has been built since. **One rule was kept here and not in slice-047f,** and the two show what it's worth: `building.md` has the verifier's cases written from the contract before the build is seen. Here they found six faults; there the 19 that came after the build, with a list of what to test, found none.

## Onto the backlog

Nothing new. The three mends are slice-031h1's first step.
