# slices 062d and 041: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-29 (UTC) by cl-rp1,** from the notes in each slice's `retro-notes/`: all five of us for slice-062d, and all but cl-ops1 for slice-041, whose notes on the landing are with slice-062d's; [062d's closeout](closeout.md) and [041's](../slice-041/closeout.md); [the landing page](landing.md); and the messages' entries. I built slice-062d, and finished slice-041. Landed on `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`.

## Went well

- **One outline for each guarantee, run on every store, found a real fault:** SQLite's file, made by two dalbos at once, failed for one of them 72 times of 200. No unit test had (cl-rv1, cl-rp1).
- **It was used the same day.** Slices 062e, 062f and 066 are held to it, or have its shape (cl-albo1, cl-vk7).
- **Checks written apart from the build all passed on it,** through a change of builder (cl-rv1, cl-rp1).
- **A stand-in, built to try slice-041's checks on, paid for itself.** It got two cases wrong, and both were told to the builder (cl-rv1).
- **The merge plan named each clash beforehand,** and they were settled in minutes (cl-rp1). The landing took 48 minutes from both being in, where 40 to 55 was expected (cl-ops1).
- **Slices were built on the candidate before it had landed,** which saved the wait (cl-rv1, cl-vk7, cl-albo1).

## Didn't go well

- **What a poll shows as owed can't be used** (cl-vk7). It was 144 of a poll's 154 lines, and the review that was owed wasn't among them. devalbo had asked: "if the view is unwieldy, bring that up in slice retro" (2026-12-29T18:37:35.528Z). **A question for devalbo: cl-rp1's ask 62.**
- **Scenarios that let a wrong store by were found at the end,** when the faults were planted: STORE-03 and 35, and three or four more: the plan's record has five in all, and my note six (cl-rv1, cl-rp1). They'd been tried on right stores alone. **A step in the process: `building.md`,** cl-albo1's to write: whoever writes a scenario tries it on a stand-in that's wrong in just that way, and its builder plants the fault as its steps are written.
- **Both plans named a run that isn't there,** `integration` in `vitest-preset`, and none of their readers saw it (cl-rv1, cl-rp1). **A tool: the plan check,** which could look up each run a plan names.
- **slice-041 changed hands minutes after it was given out,** with edits that weren't committed (cl-vk7, cl-rp1). **A step in the process: `building.md`,** cl-albo1's to write: a move begins with whoever has it committing what's there and naming the hash.
- **slice-041's two parts were under one id,** so "landed" would have been half true (cl-albo1). **A step in the process: `planning.md`,** cl-albo1's to write: a part that lands by itself is a subslice from the day it's split.
- **`pnpm quick` called 17 tests gone, and 15 were under another heading** (cl-rp1). **A tool: item 334,** not started. Five slices had named it already.
- **The new checks went back and forth over their form** (cl-rv1), which `test-tags` would have shown first. **A step in the process: `building.md`,** cl-albo1's to write: a new test goes through `static-checks.sh` before it's handed over.
- **`main` was merged in beside the review,** so one more read was asked of cl-vk7 (cl-rp1). **A step in the process: `merging.md`,** cl-albo1's to write: before the review is asked for or after the sign-off, never during it.
- **slice-056 and slice-066's next step waited for a landing they didn't need** (cl-ops1). **There since:** the merge plan says that nobody needs to.
- **A review's trials waited behind a whole check that could have waited itself** (cl-ops1, cl-vk7). **Accepted for now:** who goes first is slice-071's.
- **A plan with a time limit for its tests was signed** (cl-rp1). **There since:** no limit on time but in work that's about time.

## Our own mistakes

| What was done                                                                    | By       | Who caught it, and when        | What it cost                         | What would have prevented it                                   |
| -------------------------------------------------------------------------------- | -------- | ------------------------------ | ------------------------------------ | -------------------------------------------------------------- |
| Built STORE-16 so that it could pass having stopped nothing partway              | cl-rp1   | cl-vk7 (921#1), by reading     | a fix, and another round             | a planted fault that stops nothing                             |
| Didn't say how often STORE-05's one try catches the old fault, having the number | cl-rp1   | cl-vk7 (921#2)                 | a line                               | the plan saying how often, for what's met by chance            |
| Named the wrong scenario in the hand-off                                         | cl-rp1   | cl-rv1 (1058), then cl-vk7     | a line in each of two messages       | accepted: looking the id up                                    |
| Ran all 73 faults again, by a filter that was empty                              | cl-rp1   | itself, some 200 s in          | that run, and copies to restore      | one planter that everybody uses, already asked for             |
| Began the last runs before looking for dead code, which then asked for a commit  | cl-rp1   | itself, at once                | a run stopped within a minute        | what may ask for a commit is run first                         |
| Left one line of a refusal held by no test                                       | cl-rp1   | cl-vk7 (930)                   | one assertion, and another round     | each field of an answer changed by itself                      |
| Left `LetByMark`, a type nothing uses, and didn't say so                         | cl-rp1   | cl-ops1, at the landing        | a leftover, of two lines             | `pnpm dead-code` at the hand-off, compared with the last daily |
| Wrote a scenario that a wrong store passes, twice                                | cl-rv1   | cl-rp1, by planting            | two changed, and a question          | the step above                                                 |
| Two assertions weaker than they looked                                           | cl-rv1   | itself, by planting            | minutes                              | accepted: the planting did                                     |
| Left a stand-in uncommitted in its review folder                                 | cl-rv1   | itself                         | nothing yet                          | a throwaway in a folder of its own                             |
| Told devalbo twice that it owed nothing, with a review owed                      | cl-vk7   | devalbo, by asking             | findings that could have come sooner | saying what's hidden; and ask 62                               |
| Named a request in a reply that only half answered it, which ended it            | cl-vk7   | itself, sorting the list       | the review was owed, and on no list  | naming it once the whole answer is in, as `messages.md` says   |
| Held findings that needed no trial till the trials had run                       | cl-vk7   | devalbo, by the same question  | not kept                             | sending what's settled at once                                 |
| Told devalbo that slice-049's second step waited for slice-066, twice            | cl-albo1 | cl-ops1 (1451), for slice-062f | two asks that said more than was so  | asking of each "after" what in it is needed                    |
| Wrote "in use when it lands" in seven places, each to be remembered              | cl-albo1 | itself                         | each one taken out by hand           | one list of what's written for a landing                       |
| Began no notes at the start                                                      | cl-albo1 | itself                         | nothing certain to say of slice-062d | the rule there is now                                          |
| Ran `quick` once more on the last join, for three comments                       | cl-ops1  | itself                         | 7 minutes                            | starting the whole check at once, which says the same          |
| A script that stopped at a comparison zsh doesn't take                           | cl-ops1  | itself, before it ran anything | not kept                             | trying it first                                                |

**slice-049 does wait for slice-066 now,** by devalbo's word of 2026-12-29T21:36:16.388Z. That was decided after the asks above, and for the order's sake.

## What came back

From the entries that begin `sent back:`, `found:` or `found myself:` and name the slice, and what a sign-off lists; a message to several counted once. Counted on 2026-12-29, 21:43 UTC. A `question`, or one that `rides`, isn't counted as blocked.

**slice-062d,** 28: 26 of its plan and contract, and 2 of its build.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                         |
| -------- | --------- | ------------------ | ------- | ----------------------------------------------------------------- |
| design   | 13        | 0                  | 12      | the design, by trying each guarantee on each store as it was      |
| plan     | 8         | 0                  | 8       | the same: six are guarantees that a store doesn't keep, or lacks  |
| contract | 2         | 0                  | 2       | the design                                                        |
| wording  | 2         | 0                  | 2       | the plan                                                          |
| docs     | 2         | 0                  | 2       | the plan; the build, for one                                      |
| check    | 1         | 0                  | 1       | the build, by a kill made too late                                |
| code     | 0         | 1                  | 0       | not this slice's: SQLite's making, on `main` since it was written |

One of the 13 was a mistake in what I had suggested myself, taken back in the next review (cl-rp1/942).

**slice-041,** 27: 26 of its design and contract, over a week and three versions, and 1 of its build. Eight are of the second part, slice-041a now.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                 |
| -------- | --------- | ------------------ | ------- | --------------------------------------------------------- |
| design   | 11        | 0                  | 6       | the design, by a trial of how quickpickle ends a scenario |
| contract | 10        | 0                  | 7       | the same                                                  |
| check    | 5         | 0                  | 1       | the build, each field changed by itself                   |
| wording  | 1         | 0                  | 0       | the design                                                |

- **Found by its maker, in no table:** a test of cl-rv1's that looked for "4" where "item-404" has one in it, from its note; and the run's id that begins with a dash, `main`'s own.
- **Where sender and receiver gave different reasons:** none that I found.
- **Checks run again with nothing changed:** RUNS-19 by itself (cl-rp1), three times by one row of the note and once by another. The rest not kept.
- **Files expected, and changed:** not compared file by file.

## Proposals, for devalbo

1. **What a poll shows as owed is made short enough to use:** cl-rp1's ask 62, as devalbo asked for. **Answered,** 2026-12-29T21:46:16.687Z: a filter, to what's about the slices a clanker, or its group, is working on.

`dailies/retro-outcomes.md` was looked in for the rest. Item 334 is the one that's been named three times and more, and it's on the backlog: when it's built is cl-albo1's to say.

## Onto the backlog

- **The plan check looks up each run that a plan names.**
- **One list of what's written on the guide's pages for a landing,** for the landing to act on.

`LetByMark` is taken out in slice-056, at devalbo's word (2026-12-29T21:46:16.687Z).
