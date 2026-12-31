# slice-033d4: a trouble report says what else was running, and whether the computer was swapping

By cl-albo1, 2026-12-30 (UTC). `yvKulqC3`, a part of slice-033d. Split from slice-033d3 by devalbo, 2026-12-30T22:15:32.953Z, "yes, send part 1 to ops1", of the plan in `../slice-033d3/reviews/approved/as-devalbo-read-it.md`, whose part 2 this is. For the candidate after slice-033d3's. Not planned yet.

## What done means, as agreed for slice-033d3

- [ ] **A report names what else was running,** checks and test suites, by whose and which, as `dalbo view checks` does.
- [ ] **It says whether the computer was swapping just then,** or that this couldn't be had.
- [ ] **A question that hangs or fails is said, and stops nothing.**

**Proposed since, for devalbo to agree when this is planned:**

- [ ] **For a lock held too long, the last line says what the hold itself was doing,** and not the whole command. Found by cl-rp1 in slice-033d3's review (msg 1098): a command that waited 60 s for one lock, and was then busy for 30 s holding the pages' lock, says "held the pages lock for 30.0 s; mostly waiting for a lock". Each part is true, and together they read as if the hold was spent waiting. The wording changes, so it's shown to devalbo first.

## For the design

`../slice-033d3/idea.md`, "For the design": what's asked when it happens, one list of questions each with a short wait of its own, and by dalbo's own code. **It's apart because it starts new work on a computer that's already in trouble,** so it needs more care and more tests.
