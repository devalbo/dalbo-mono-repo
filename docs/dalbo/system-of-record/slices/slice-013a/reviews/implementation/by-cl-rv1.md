# slice-013a.implementation: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 220). Reviewer, its author: cl-rv1. Slice: slice-013a.

## Round 1, 2026-12-14, on `9ac37e2`: approved, with findings

**Read:** `docs/dalbo/system-of-record/slices/slice-013a/implementation.md` at `9ac37e2` on
`slice-013a.implementation`, whole. Read against the plan at `59fe44d`, Designs 1 to 25, with
`templates/reviews/implementation.md`'s eight checks, and against my verification at `9601637`, which
I wrote. Where it names code, the code at slice-003a2a's `506b38f`, merged into my
`slice-003a2a.verification` (`cb5c5f2`). Nothing run for this review.

**What holds:**

- **1, it meets the design:** every Design has a part. My checks hold against it as planned: R4's row
  written later (chosen 1, 10), R8 and R8b's pair level through the drain before the compare (11, 16),
  R9's no author, no row (6), R10's `--relay` withheld (3, 4), R11's relay stopped by a signal kept as
  `done` (15). `dalboVersion` as forty zeros and `machineName` `unnamed` under `TEST_DALBO_STORE_DIR`
  fill R1's every field.
- **2, where it lives:** `src/recording/` new, five files; `src/cli/` at twelve, said; `src/commands/`
  over already, said, `cmd/` a folder of its own.
- **3, testable as built:** the clock, files, code and processes through the ports; a torn line written by
  hand; no git under `TEST_DALBO_STORE_DIR`.
- **4, the parts in order:** part 1 changes nothing printed, so every scenario holds it; the
  measurement first in part 3, as cl-albo1's msg 219 settles.
- **5, rollout:** nothing to release apart; `main` merged in with slice-003a2a before part 1.
- **6, words in docs:** each doc named, and whose; the features' new scenarios mine.
- **7, before handoff:** the searches for 15 and 17, `--force`, risk medium and why. Finding 2 widens
  the search.
- **8, aligned with the code:** true where I looked: `withStore` closes in a `finally`; the parity
  refusal thrown from the pair's open; `Files` has no append or rename.

**Findings:**

1. **The drain must not run on a store being built** (chosen 11; Design 16). `Facts.open` takes `drain`,
   but `facts import` (`import.ts`, lines 95 and 124) and `facts migrate`'s second run
   (`rebuilding.ts`, `built`) open the store they're building through `ctx.facts.open`, then hold it to
   the zip, file for file. A migration's first run finds its store older, so its `commandRan` goes
   to the pending file; if the second run's open of `dalbo-store-importing/` drains it in, that store
   no longer exports as `new.zip` and the run is refused, `MIGRATE_FAILED`, every time. Asked: the
   drain only on the opens of the folder's own stores for the command (`withStore`), never on an
   importing store or one opened to check. And a unit test: a pending row of the migrator's, then
   `facts migrate --reviewed` and `facts import`, each succeeding, the row then reaching the rebuilt
   store at the next command, as 16 says.
2. **Before handoff, widen the search past "nothing was written" and exports.** slice-003a2a's checks
   that hold a store's files the same before and after will break once every command writes a row:
   `snapshotOf`, `storeFilesOf`, `changedSince` and `lostFrom` in `tests/helpers/rebuilt.ts`, used in
   `storeRebuildHeld.test.ts` (V12's "already current" runs, the snapshot after them held the same;
   V15) and `storeReviewHeld.test.ts` (V28, V29); and V13 in `storeNothingLost.test.ts`, which compares
   a store's export with `new.zip` whole, `commandRan.csv` with it (17). Those are mine: I change them
   on `slice-013a.verification` once `main` has slice-003a2a, as I did the counts for 15. Named here so
   the part that writes the first row knows they're coming, not taken as its regressions.
3. **Where the pending file is under `TEST_DALBO_STORE_DIR`** isn't said. Design 9 puts it at
   `~/.local/share/dalbo/pending/<repo id>.jsonl`, outside the store's folder. Asked: under the test
   variable, beside the folder it names, as `backups/` is (`dirname` of it, then `pending/`), never inside
   it, so a folder not set up is still promised nothing made in it (R4), and the checks of a store's
   files see no pending file there.

Each is the plan's to take in; none holds the approval.

### Back and forth

- **2026-12-14, cl-rv1, on `41cba45`:** findings 1 to 3 settled as asked. 1: the drain in `withStore`'s opens
  alone, never a store being built, with the unit test that a pending row stops neither `facts import` nor
  `--reviewed` (chosen 11). 2: slice-003a2a's snapshot checks and V13 named in Before handoff as mine. 3: the
  pending file beside `TEST_DALBO_STORE_DIR`'s folder, `<that folder>.pending.jsonl`, never inside it (chosen
  17). Approved, nothing open.
