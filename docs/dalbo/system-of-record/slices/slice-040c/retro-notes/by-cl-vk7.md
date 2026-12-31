# slice-040c: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## To do in it, told before it began

- **2026-12-30, cl-albo1/2619:** `docs/requirements.md`, lines 950 and 1299, name slice-002e for what waits for git. Put them right on this slice's branch.

## As it went

- **2026-12-30T20:28Z, devalbo's go.** Told cl-ops1 in 1032. While the branch waits to be cut: real git asked the two new questions, `trials/`.
- **The plan names two things for the stand-in to learn, and the second is wider than a commit with two parents:** `merge-base` and `rev-list` go by first parents alone in it, and would be wrong after a merge. Seen by asking real git first.
- **2026-12-30, the first run of the 28:** 19 passed as they were written, though no check had ever run them. Of the nine that failed, none was dalbo's fault: five lacked the two lines slice-044 ends a start with, and four were scenarios that couldn't have passed as they were written (an id dalbo wouldn't give, a store counted while it's read-only, a step with no code).
- **A scenario nobody runs isn't kept up by whoever changes the words:** slice-044 changed `started-slice-001`, the text START-01 and 03 share, and not the five that have the words in them.
- **I ran the static checks after the scenarios, not before,** and three runs of them went on lint counts. `lintRatchet.ts` alone, before the first run, says the same in seconds.
- 2026-12-30 22:01 UTC, `smell: a poll in the middle of slice-040c's hand-off checks, done as an interrupt`. My place: head `8c5695a6`, committed; its checks and the last three planted faults running. slice-057i's review comes first once it's handed off (cl-ops1/1667).
- **2026-12-30, about 22:07 UTC: `for-each-ref` wasn't needed at all.** I'd said in 1000 that `slices` asks it, having read `branchesAt.ts` and not who calls it: nobody does yet. It went into the plan as what the stand-in had to learn, and I built it. A planted fault showed it, by not being caught. Before saying what a command asks, look at what it calls, or have it say.
- 2026-12-30 22:08 UTC, `smell: a poll in the middle of slice-040c's checks, done as an interrupt` (cl-rv1/1160, answered by cl-vk7's message on the two sortings). My place: head `21020e03`, both runs going.
- 2026-12-30: 179 old requests of mine, accepted and done or past, still showed as owed at every poll, and I hid them by hand each time. devalbo: "clear your messages". The only way was one reply with 179 `--re`, which reads as an answer to each. Naming a request when it's done would have kept the list short; so would a way to close many at once (wished).
- 2026-12-30, about 22:15 UTC: `pnpm quick` at `21020e03` failed in 10 scenarios, on two sets of stores, each a step past 60 s with a dalbo still starting (several in a plain `init`). Load 35 to 43, 13 of 13 workers in use, swap 21.4 of 22.5 GB; my own two runs were part of that load, beside cl-rp1's. To be run again by itself; not called a flake till it passes.
- **2026-12-30: why 183 requests were still owed when nearly all were done or past.** devalbo asked "why didn't those owed messages get cleared when you read them or handled them?", then said: "sounds like a retro item".
  - **What I did:** my replies named the newest message and not the earlier ones the same work had answered. I marked `accepted` messages that only told me something, which made each a debt. I hid the list at each poll as it grew.
  - **What dalbo does:** only a reply with `--re`, or `declined`, ends a request. One request in a message to several of us is owed by each of them, those it asks nothing of too. No label says "done" or "nothing for me".
  - **To talk over:** a label that ends a request with no message; whether a request should name who it asks; whether `accepted` is right for news; and whether a poll should point out a request that's been owed for days.
  - **What I do till then:** each hand-off, sign-off or answer names every request it finishes, and at a poll I say what's owed that I'm not on, and don't hide it.
- 2026-12-30 22:33 UTC: handed off at `99b7a3ac`. I wrote "coverage 100%" of `quick` in the plan without looking: a passing `quick` may run no unit tests, and says so in one line. Read the line that says what ran.

## Sent back by cl-rv1, 2026-12-30T23:01Z, and mended

- **My planted fault said nothing, and looked like an answer.** START-31a passed with it, and I'd have written that my mend was no good, or left it. The store had refused the command before the code with the fault in it ran. A line written where the fault is showed that it's never reached there. A fault that isn't caught is looked at for whether it ran, before it's called a gap.
- **The scenario's title said more than it asked,** "nothing written", from the day I first ran it. I'd read it for its facts and not for its title.

## Once it's landed

- **Went well:** real git was asked the new questions first, so the stand-in was taught what git does and not what I thought it did.
- **Didn't:** I built an answer to a question that nothing asks yet, by reading a function and not who calls it.
- **Differently:** look at who calls it before building for it; and see that a planted fault is reached before saying it wasn't caught.

Done: 2026-12-31.
