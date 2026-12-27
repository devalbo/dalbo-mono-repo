# slice-012f's rehearsals: cl-vk7's box

cl-vk7's own (answer 38): each iteration, what was cloned, each step that failed, what was seen, its cause and what it
changes. Read with [lessons.md](lessons.md).

## Before the stagings: the in-memory rehearsals over the real boxes

- **What it is:** a scratchpad script of mine running the script's `migrateBoxes` over every box of `records`' working
  copy, in the unit tests' fake world, two rounds in `agents.json`'s order, then devalbo's. A rehearsal of the code,
  not of a store: no copy of the shared store, no seed, nothing written outside memory. Run at each step of the build.
- **What it found,** each fixed in the script and covered by a case before its step landed: the forms in cl-vk7's scan
  (msg 256, G1 to G4; answers 53 to 56 and 59), already a line in `lessons.md`; and, at answer 74, the `;` clauses that
  are relations.
- **What it missed:** S1-1, cl-albo1's msgs 210 and 216 read `after` cl-rv1's (answer 78). It read every header, but
  nothing it checked could tell a well-formed relation to the wrong writer from the right one; only a reader of the
  text could, as cl-rp1's set 1 did. Read over every real header before and after answer 78, exactly those two changed.

## Iteration 1: `dalbo-012f-staging-2`, my box

- **Cloned:** `records` at `ac89fd541c9f43149d1ef10505d5f23ac35c43b4`; the stagings cl-ops1's blocks, run by devalbo,
  signed as each author (answer 68). No seed of mine: the spot checks are cl-rp1's (answer 46).
- **Round 1:** 258 files, 256 rows, 2 listed `not-a-message`; 1,301 written; 427 relations named, 426 rows, 1
  `target-not-found`, none waiting; 597 inbox lines, 540 seen; 619 seens.
- **Round 2:** the same counts, 0 written, none waiting.
- **Unmapped:** none. **Differences:** 456 over both runs, each with a reason on the list.
- **Failed steps:** none.
- **Read from cl-rv1's (msg 309):** a folder whose rows name a message of an author with no rows file there throws
  from `stage/rows.ts` with its stack, where a refusal belongs. No block makes such a folder. A leftover, best effort
  (answer 76): left, as the script is retired at part 12; in my plan's difference 26.
