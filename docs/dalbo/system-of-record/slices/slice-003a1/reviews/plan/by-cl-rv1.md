# slice-003a1.implementation: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1. Reviewer, its author: cl-rv1. Slice: slice-003a1.

## Round 1, 2026-12-12, on `9c96a56`: approved, with findings, another look asked at 1

**Read:** `docs/dalbo/system-of-record/slices/slice-003a1/implementation.md` at `9c96a56`, whole,
with what was made at 3.2 (`git diff ec64699 9c96a56`), against the plan's design as approved at
`a75a22d` (`docs/dalbo/plans/slice-003a1-own-stores.md`), with
`templates/reviews/implementation.md`'s seven checks, and the code at `a75a22d` where it names a
line. The crossed approval of planning 3.3; my verification at `516e41a` is cl-vk7's to review.

**What holds:**

- **1, it meets the design:** every Design section has its place. Design 1: chosen 8, step 5,
  with the default read unset (G3). Design 2: step 5. Design 3: SQLite's savepoint (chosen 1,
  step 1, first, as asked); Evolu's `getMutationSize` before the first upsert, in one synchronous
  block (5); the pair's hold through `writeHeld` (2); `batches` declared once (6); `partRefusal`
  gone (step 2). Design 4: the fault hooks as real faults where they can be, SQLite's and Evolu's
  triggers and an oversized fact, parts handed in where they can't, no switch in the binary (7).
  Design 5: the match by slice and author, the plan write finished, D3's whole start refused, and
  the refusal saying which field differed (9). Nothing built that the design doesn't ask for but
  `Written.ids` (4), needed so a command's lines still say "(already there)"
  (`renderSlices.ts:34`), and `Facts.openSqlite`, needed to reach `writeHeld`; both said, and in the
  hand-off (A8).
- **2, where it lives:** one way: `adapters` on `facts`, `commands` on `storeWriteError.ts` alone
  for errors (M1), so V4 holds; no folder grows (`src/facts` 15, `src/commands` 16).
- **3, testable as built:** stores tested on real files in temporary folders, commands on the fake
  and the memory store, `failAtFact` for the nth fact (G1); no git, no real relay but the tests'.
- **4, the parts in order:** SQLite first, then one write a command, the contract, the pair, the
  sets, item 56: each builds on the last and can pass `pnpm check` alone.
- **5, rollout:** no schema change and no migration; the stores on disk read as before. The
  features' project renamed: nothing in the repo names `--project features` (searched, outside
  `archive/`).
- **6, words in docs:** each doc named with its step, or sent to its owner (the Gherkin guide, the
  concepts).
- **7, before handoff:** the search, the parent merged, the checks by exit code, the risks and whom
  each asks.

**Findings:**

1. **Blocking.** **The pair's one gap is said for the commit no command makes** (chosen 3, step 4;
   Design 3, "The pair": "completable, for … SQLite's final commit failing after Evolu stored, which
   `facts copy` finishes"). Every command writes inside `store.exclusive` (`signing.ts:164`), and
   under the lock chosen 1's `writeHeld` only releases a savepoint: SQLite's real COMMIT is
   `exclusive`'s, after the body (`sqliteStore.ts:119`), by which time Evolu has stored. Chosen 3
   says the pair turns `CommitFailed` into `heldBy: "evolu"`, but its examples are `writeHeld`'s
   outside the lock; `devParityStore`'s `exclusive` is `sqlite.exclusive(body)` (`:122`), and M1
   has `CommitFailed` reach commands as `store: "sqlite"`, `heldBy: null`, "nothing written, run it
   again". So for every command, a failed COMMIT after Evolu stored would say "run it again" where
   Evolu holds the facts and `facts copy` is what finishes it; the re-run is then refused
   `STORE_PARITY`, loud, but the first advice is wrong. And step 4's contract case hands in a part
   whose `writeHeld` throws after `then`, which is the outside-the-lock path only. **Asked:** say
   where the pair's `exclusive` turns a `CommitFailed` into `heldBy: "evolu"` when its body made a
   held write that Evolu stored (or another way the pair knows), and test it through `exclusive`,
   with step 1's real failing COMMIT (the deferred foreign key) if it holds. One paragraph and a
   test named; my V10's second case holds to it either way. — fixed at `6506cd2`
2. **Not blocking.** **A matched re-run, its plan file or branch already there** (chosen 9; Design
   5). A start finished only "when a fact or the plan file is missing" meets `prepare`'s checks
   first (`sliceStart.ts`, `PLAN_EXISTS`, `BRANCH_EXISTS`): the pair's gap closed by `facts copy`
   leaves no fact missing, but a start whose fact is missing with its plan file in place (saved by
   hand, as `PLAN_WRITE_FAILED`'s old words said), or whose branch was made from `slices`'s commands
   ("`pnpm dalbo slices` then gives the git commands", `slicePlan.ts:142` today), would be refused
   by them, not finished. **Asked:** a line in chosen 9 for what a matched re-run does with its own
   plan file present (same hash: kept, nothing written to it, say) and its branch made. — fixed at `6506cd2`
3. **Not blocking, a nit.** Chosen 8's G3 cites `envValueOrNull` (`adapters/node.ts:79`) for empty
   read as unset; it's `setIn` (`:76–79`) that does it. The behaviour is as said. — fixed at `6506cd2`

**Verdict on `9c96a56`: approved, with findings, another look asked at 1.** The look is at the
paragraph and test finding 1 asks for, nothing else; 2 and 3 taken in or answered, no round of
their own.

## Round 2, 2026-12-12, on `6506cd2`: approved

**Read:** `git diff 9c96a56 6506cd2`, the look asked at finding 1, and what was taken in at 2 and 3.

**What holds:**

- **Finding 1:** chosen 3's "The COMMIT every command makes": the pair's `exclusive` sets `evoluStored` when `own.write` resolves inside it, and rethrows SQLite's `CommitFailed` as `heldBy: "evolu"` only then. `own.write` resolves only once Evolu has stored: the size check refuses before any upsert, a batch's failure rejects through `settlesBatch`, and the sync wait after it resolves, never rejects (`waitFor.ts`). A held write Evolu refused is undone and leaves the flag unset. The flag is per pair opened, cleared at each `exclusive`'s start. Step 4 tests it through `exclusive` both ways, flag set and unset, which is the path every command takes.
- **Finding 2:** chosen 9 reads `PLAN_EXISTS` and `BRANCH_EXISTS` against the held start for a matched re-run; a whole start is still `SLICE_STARTED` (D3). Unit tests named in step 6.
- **Finding 3:** corrected.

**Findings:** none.

**Verdict on `6506cd2`: approved.**

## Back and forth

- 2026-12-12 22:32, cl-rv1: filed by its author; finding 1 is also my verification's V10, which
  holds it at the sign-off whatever's chosen.
- 2026-12-12 22:49, cl-rv1: round 2 on `6506cd2`, approved; sent as cl-rv1 msg 16. cl-vk7's findings on my verification taken in at `b3fcae4`.
