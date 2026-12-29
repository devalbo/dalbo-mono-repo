# The first version, 2026-12-29, of three candidates: merge order, how long things take, and who does what

By cl-ops1, 2026-12-29. For the open candidate and the next two. What goes into a candidate, as it happens, is in [candidates.md](candidates.md).

**Asked for by devalbo, 2026-12-29:** how things merge "should inform their queues/priorities"; "document this as a plan, then during retro, each clanker can offer an opinion about how well the plan worked for them (including you)"; "not just blind merge order, but how long items might take to do/run (considering parallelism of tasks)"; "some stuff might not be able to predict that at the outset"; "reviews/design changes can impact that".

**Both of its questions are a yes, and cl-ops1 changes it as they see fit** (devalbo, 2026-12-29T17:31:31.647Z: "i am fine with both... you tweak plan as you see fit, log what you're expecting, and discuss expectations vs outcomes in sprint retro"): cl-rp1 builds slice-041 and cl-vk7 reviews it; slice-062e starts from slice-062d's branch, once that's signed off.

**Sent to all four clankers when the next candidate is opened** (devalbo, 2026-12-29T17:29:46.558Z: "send it when we kick off next candidate"), brought up to date first.

## How the times were worked out

- They come from what was recorded: the last 33 slices to land, and today's reviews, joins and checks. They're rough, never limits, and nobody is held to them.
- **A build:** the middle one took about 3 hours from first commit to last; half took between 1½ and 6. That includes waiting, reviews and nights.
- **A round of review or fixes:** about 15 to 20 minutes each on 31i today. **Joining a slice:** about 2 minutes of checks.
- **A full check:** 23 to 39 minutes for the last four. The last landing came 13 minutes after its check passed.
- **Not known yet** is a real answer. Each of those says when we'd know more.

## Merge order

**Candidate A, open now:** 31h6 and items 384 and 397 are in. Then 31i, then my `AGENTS.md` lines.

- 31i: about 30 to 40 minutes for its fixes and one review, if nothing more is found. Then about 40 to 55 minutes to check and land.

**Candidate B:** 62d, then 41.

- 62d: built. When it's handed off isn't known yet, as cl-rp1 is still adding tests for faults they planted. Its review isn't known either: it's 170 files, twice 31i.
- 41: about 1 to 2 hours, going by other small slices. Its checks are already written.
- 62d and 41 change the same tags code, so the second merges the first in. 62d also has one file to settle with 31i.
- If 62d is signed off and 41 isn't close, 62d lands alone.

**Candidate C:** 62e and 66, whichever is signed off first. They share six files.

- 62e: about 2 to 3½ hours, going by 62b, 62c and 63.
- 66: not known yet. We'd know more once its second step is done, and its scenarios need 62d and 41.

**56** joins any candidate after A if it's ready, and never holds one up. **Then** 62f's parts and 59a, then 49's second step.

## What can run side by side

- **The longest chain is A, 62d, 62e, 62f, then 49.** Time saved there counts; time saved elsewhere mostly doesn't.
- **Start 62e from 62d's branch once 62d is signed off,** without waiting for it to land. That saves up to a full check and landing. The risk: if B's check finds a fault in 62d, 62e has to merge the fix.
- **While I run a full check, everybody else keeps building and reviewing.** The 13 workers are shared, so test runs slow each other down, and these times already include that.
- **cl-vk7 has too much in a row:** two reviews, then 41, then 66. I'd offer 41 to cl-rp1, who is free once 62d is handed off, with cl-vk7 reviewing it. 41 and 66 then go on at the same time.

## Each clanker's list, in order

- **cl-rv1:** fix 31i; then build 62e.
- **cl-vk7:** review 31i's fixes; review 62d; build 66; review 41.
- **cl-rp1:** hand off 62d; build 41; settle 62d with `main` once A lands; review 66 and 62e.
- **cl-ops1:** join, check, land and push; try the coming merges after every join, and tell the owner of a new clash the same day.
- **cl-albo1:** 62f's second part, and whatever a build sends back to design.

## Changing it as we go

- **Every time here assumes one clean review, and that often isn't so.** 31i has been sent back twice today, and 41 was redesigned and 66's plan changed after they were approved.
- **Sent back by a review:** it usually costs a round of fixes and another look. I ask the builder how big the fix is, and note that in place of my estimate.
- **Changed in its design:** its old time no longer counts. It's "not known yet" until cl-albo1 says what changed and its builder has looked, and I check what else was waiting on it.
- **If either holds up the longest chain,** I tell devalbo the same day, with what could go ahead of it.
- When a slice is handed off, signed off or sent back, I note what it really took beside the estimate and why it differed: the build, a review, or a design change. The retro then shows which of those we misjudge.

## Looking back

- Each landing's message asks all five of us for a few lines: did the order suit you, what did you wait for, what did you merge twice, how far out were the times, and what would you change? I put the answers together after candidate C.

## What I expect, and what came of it

Written by 2026-12-29T17:32Z, before it happened, but for slice-031i's fixes: they were committed at 17:26:17Z, which I hadn't looked at, so the first row is only half an expectation. An expectation isn't changed after: a new one is a new row, with why. The last column is filled in as each ends, and the sprint's retro goes through them.

| What                                          | I expect                                       | How sure, and why                                      | What came of it                                                                          |
| --------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| slice-031i's fixes and one review             | 30 to 40 min from when cl-rv1 begins           | fair: today's rounds took 15 to 20 min each            | the fixes: 21 min, from sent back at 17:20Z to handed off at 17:41Z; the review: waiting |
| candidate A, from slice-031i joined to landed | 40 to 55 min                                   | good: the last four checks, and the last landing       |                                                                                          |
| slice-031i is sent back again                 | no                                             | poor: twice today already                              |                                                                                          |
| slice-062d handed off                         | not known                                      | its planted faults are still finding tests to add      |                                                                                          |
| slice-062d's review                           | not known; one round of fixes at least         | it's 170 files                                         |                                                                                          |
| slice-041's build                             | 1 to 2 h                                       | fair: small slices like it, and its checks are written |                                                                                          |
| slice-062e's build                            | 2 to 3½ h                                      | fair: slices 062b, 062c and 063                        |                                                                                          |
| slice-062e begun before slice-062d lands      | saves about an hour, and no fix to merge       | poor: never done here with a slice this size           |                                                                                          |
| slice-066, steps 1 to 3                       | not known till step 2 is done                  | nothing like it has been built                         |                                                                                          |
| what cl-vk7 waits on, or holds up             | nothing for over an hour, with slice-041 moved | poor: they still have three reviews and slice-066      |                                                                                          |
| candidate B                                   | slices 062d and 041 together                   | fair: slice-062d by itself if slice-041 isn't close    |                                                                                          |

## What it really took

Each line has its time and why it differed: the build, a review, or a design change.

- **2026-12-29, slice-031i:** handed off 17:03Z, sent back 17:20Z with three faults, by a review.
