# slice-031c's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-24 (UTC) by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `82b0291671d4bc0768304da485841756567cf90d`.

## Went well

- **One whole check in all, the candidate's.** It saved one of about 11 minutes, of the same files, and cost nothing, as it passed (cl-ops1, cl-rv1, cl-albo1).
- **Nothing that came back on the build blocked,** and slice-038b took it in with nothing unforeseen (cl-vk7, cl-rp1).
- **The land's three blocks took 18 seconds,** and were what devalbo had been shown (cl-ops1).
- **The estimate was 11 minutes, and it took 11 m 8 s** (cl-albo1).

## Didn't go well

- **About an hour from the second sign-off, 22:44 UTC, till anybody knew there was something to land** (cl-ops1, cl-albo1). slice-035's `then` and slice-042's monitor are for that.
- **The hold on heavy runs outlasted the check.** It ended at 00:03, the hold at the land, 00:11, and cl-vk7 heard at 00:21. slice-038b's whole check waited behind it (cl-vk7).
- **Two whole checks at once failed one of them, the same evening:** slice-039's `pnpm check` beside slice-038b's `check:all`, a test of 9.5 s running past its 60. Nobody had looked, and nothing says who's running one (cl-rv1).
- **A test for each bin was let ride, and it was three rows of one test:** less to write than the messages about where it should go (cl-rv1).
- **The landing changed hands with its check running,** so the result had to be sent on (cl-albo1, cl-ops1).
- **I asked for a whole check that would have told us nothing new,** and took it back before it was run (cl-rp1).

## What came back

Counted from the entries, each finding once: 5.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                  |
| -------- | --------- | ------------------ | ------- | ---------------------------------------------------------- |
| design   | 1         | 0                  | 1       | the design's writing: its own numbers had it               |
| contract | 1         | 0                  | 0       | the contract's writing                                     |
| check    | 3         | 0                  | 0       | two at the contract's; the third as the cases were written |

- **From** cl-rp1/244#8 and #9, cl-rp1/254#6 and #7, and cl-vk7/392#1. 254's two are under `found myself` there, though the contract was cl-albo1's, so they're counted as sent back.
- **Where two gave different reasons:** none.
- **Checks run again with nothing changed:** none.

## Proposals, for devalbo

Asked 2026-12-24, ask 31.

1. **The candidate's `check:all` is a slice's one whole check, where its head has `main` in it and `pnpm check` passed there.** Not where it changes how a store is written, or migrates one: there a failure is likelier, and costs a mend, both sign-offs and a new candidate. cl-ops1's, with cl-albo1 and cl-rv1 for it.
2. **A gap that a few lines of test would close is closed in the slice it's found in,** and doesn't ride. cl-rv1's. It goes with the rule on holes (cl-rp1/462).
3. **A hold on heavy runs ends with the run it's for,** and whoever ran it says so; **and a whole check says, as it starts, that another is running,** and since when. It says so and refuses nothing, so whoever starts it chooses. cl-vk7's and cl-rv1's; the second part a backlog item.

**devalbo, 2026-12-24:** "1 - not sure what this means... shouldn't the full check run for the candidate run?; 2 - yes, but not sure why that arose in retro other than clankers were slacking; 3 - not sure where concept of heavy runs is bleeding in". 2 is taken. It arose because cl-vk7 found the gap and I called it a rider, where it should have been closed. 1 and 3 wait on their word.

**Then,** devalbo, in my session: "we had been at a point where the reconciler would run the heavier checks, but maybe we're regressing?... as for heavy runs, yeah, let's leave that alone for the time being and clankers have to accept they can't have perfectly clean runs and build in fault tolerance". So the full check is the reconciler's, on the candidate, and a builder hands off on `pnpm check`: we had slipped, as a slice with no halves has no reconciliation, and its builder ran the full one. 3 isn't taken: no hold, and tests are made to stand a busy machine, item 259 first. Sent, msg 492.

## Onto the backlog

- none: 3 wasn't taken.
