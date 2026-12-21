# slice-012e: cl-rp1's retro notes

As its plan reviewer: the design (rounds 1 to 4, Design 0 and the contract in its fuller form), the early read and the
landing review. Written 2026-12-21 after the land, from my review files and messages 157 to 170; not kept as things
happened.

- **2026-12-21, the first early read worked.** Reading at `78d29af5`, as the reconciliation settled (merging.md 2, new
  this slice), found the two `nobody` questions while the builder was still at hand; they became answer 19 and were
  built and checked before the hand-off. The landing review was then a small delta, read in minutes.
- **2026-12-21, exploring with a store copy, no suite run, found what the cases didn't:** both `nobody` gaps and
  slice-012d's `tx --to nobody,cl-vk7`. Each came from asking "what does a person type here that the cases don't?"
  (the brief's new line, devalbo's answer 6); none needed a test run.
- **2026-12-21, the contract in code made my design review sharper:** signatures showed `seenBy` redundant, and
  `boxesRefusal`'s placement before the rows it needs. Both were findings I could point at, as devalbo asked ("more
  specific to point at"). The refusals table I asked for in round 4 is what showed answer 19's shape.
- **2026-12-21, a finding from a landing became the next slice's first steps in minutes** (012d's three, Design 0 here):
  the gap closed before 012f; that worked because the same owner started at once.
- **2026-12-21, still no `DALBO_AUTHOR` in my session.** Every poll said it; the session wasn't restarted. My soul's
  start line has both since msg 582.
- **What I'd do again:** keep the early read's file as the landing review's first section, so the verdict's round reads
  only the delta.

Done.
