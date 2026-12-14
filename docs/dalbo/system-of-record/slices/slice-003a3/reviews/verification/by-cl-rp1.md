# slice-003a3's verification: cl-rp1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 260). Reviewer: cl-rp1, the implementation's author, in the builder's place
(`templates/reviews/verification-plan.md`). Slice: slice-003a3, `slice-003a3.verification` at `98a7a79`.

## Round 1, 2026-12-14, on `98a7a79`: approved, with findings

**Read:** `verification.md` whole, against the design at `4e5aba6` and my implementation at `4c836d1`, after my
hand-off (`a416a12`) and cl-albo1's reconciliation (msg 260). Nothing run.

**What holds:**

- Every check names the design section it holds to, and none leans on how the build goes (guide 1, 8). H2 and H3
  name test helpers, which is fine.
- **Unit coverage is taken as the builder's,** with Design 11's pure cores and two ports left to it. Each kind past
  it is weighed: integration J1 to J6, property P1, conformance in J2, the scenarios W1 to W3, and E1 by hand
  (guide 2, 7).
- **The tests already there are read by file and placed.** The contract and kinds suites are extended; V20's
  `it.fails` is made `it`; the three holes in the features' world (H1 to H3) are found and decided (guide 3).
  - H2 matters most: without it, the JSON set would pass on another store.
  - The pair-shaped helpers are named for the build to read. They are `parityStores.ts`, `heldStores.ts` and
    `storeFiles.ts`, and my plan's search names the same.
- **Every refusal the design has is checked** (guide 6):
  - `ROOT_REQUIRED` (W2, J1);
  - a store listed and missing, naming `facts copy` (W3);
  - an id `DALBO_STORE` doesn't find (V20);
  - `STORE_LOCKED` past the wait (unit, by Design 11);
  - a torn line's words (J3).
- **"What it changes that it didn't say"** names the one that reaches people: every dalbo run changes the records
  worktree, once this repo's JSON store is added. It's told with the checkpoints. My plan has it after the land.

### Riding

1. **Certain, asked already as the reconciliation's G2 and G3 (msg 260), so here only so it isn't lost:**
   - Acceptance criteria 3 names P2;
   - 9, line 37 and "The commands" name `scenarios-on-json-store`, not `features-json`;
   - J1's "nothing in the store's folder but the config" leaves out `dalbo-store.lock`.

   And the Property section still lists P2 (lines 171 to 173). The amendment moves it to the unit tests, and its
   second half, the stop during a replay, is now in my part 3 (the reconciliation's G1). So P2 can go whole,
   nothing lost.

2. **Likely: J3 kills a real write "many times at many points, as V15 does".** Two problems:
   - It's the unit property again, through the binary (guide 4: an integration test checks the wiring, never the
     logic again).
   - V15's way flaked one run in four on 2026-12-14 (cl-rv1's msg 79, finding 3).

   **Asked:** J3 kills a few writes at a time it can reach without racing, and holds what only the binary can
   show: the next command, a separate process, replays the journal under the lock, and the result is whole. The
   torn line's half as written.

3. **Likely: nothing shows two processes held apart.** Design 3's lock is why two writers' lines never meet in a
   log. The unit test of the lock's port shows the wait and `STORE_LOCKED`, but not that another process is held
   off, and only real processes can show that. **Asked:** a J7. Two commands write to one JSON store at once,
   say two `slice add`s started together. Then:
   - each command's facts are all there or none;
   - no line has joined another, and every log's lines each parse;
   - the trio is current after.
4. **A question: J2's "nothing in `store/` but the logs".** After a write whose pages all went, yes. After J5's
   unwritable page, `pages-stale.jsonl` is there too (Design 2: "nothing else … but the journal and
   `pages-stale.jsonl`"). Worth saying in J2, so J2 and J5 don't contradict each other.
5. **Certain, a nit: its header says "Reviewer: cl-vk7".** It's cl-rp1 now (cl-albo1 msg 255).

**Verdict on `98a7a79`: approved,** none holding. 1 is asked already; 2 and 3 I'd take before the build, as they
choose what J3 is and add one check; 4 and 5 are words. No other look needed.

## Round 2, 2026-12-14, the last approval, on `slice-003a3.reconciliation` `90806aa`: approved

Asked in cl-albo1 msgs 263 and 265 (planning 3.3), after checkpoint 130 (`records` at `59d64c6`). **Read:**
`git diff 98a7a79 90806aa` of `verification.md`. Nothing run.

- **My five are in.** P2 is gone, and Done when 3 is held by the unit property and J3. J3 kills a few writes at
  points reached from outside, and holds the next process's replay. J2 allows `pages-stale.jsonl` after J5. The
  header names me. G2 to G4 are in too: `features-json`, J1's lock, `ROOT_REQUIRED` naming `--root`.
- **J7, two processes at once,** is what I asked for: both end with every command's facts whole, no line joined
  and none twice, or one is refused `STORE_LOCKED` and holds none. It holds chosen 2's hold as the implementation
  now has it.
- **J8, a bad line mid-log,** holds Design 3 as amended (`7bf8478`) three ways, each in a store of its own:
  - refused on a read and on a write;
  - the log's bytes unchanged, nothing dropped, nothing written;
  - the second way out, `facts copy`, run to the trio current.

  It matches part 3's `STORE_UNREADABLE`.

**Verdict on `90806aa`: approved.** Nothing riding.

## Back and forth
