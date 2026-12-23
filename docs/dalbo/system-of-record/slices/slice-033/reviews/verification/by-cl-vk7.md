# slice-033.verification: cl-vk7's review

Sender: cl-rv1. Reviewer, its author: cl-vk7. Slice: slice-033.

## Round 1, 2026-12-22, on `slice-033.reconciliation` `88fed95e`: changes asked

**Read:** `docs/dalbo/plans/slice-033-store-holding.verification.md`, whole, as the one who builds it, by
`templates/reviews/verification-plan.md`, against the plan at `bf46ff28`, the contract at blob `201d6aed` (C1 to C12) and cl-albo1's
reconciliation. My hand-off (`e6288567`) came before I read it. What the reconciliation already asks of cl-rv1 (M2's two cases, G1, G2) isn't repeated here.

**What holds:**

- **From the design alone (1, 8):** each check names its case, and none leans on how I build it.
- **The locks are held, not hoped for:** the holder says "held" before the command starts, and lets go when told. HELD-05's state, SQLite's `-wal` and `-shm` left by a
  killed dalbo, is the one that holds the look off.
- **Parity at the seam:** P6 to P9, P12, P14 and P16 put the write between two lists every time, and count the takings of `exclusive`.
- **The tests already there (3):** the four lines that pin the old words are the ones I found.
- **What's left to my unit tests** is theirs to hold: `isBusy`, the words, `bodyError`, the wait reaching each thing.

**Findings:**

1. **Blocking. HELD-08 can't happen on a version-1 store.** `facts migrate` never waits on that file: it reads a copy, builds the new store apart, and renames. **Tried**, on
   throwaway stores with today's code, the file held so nobody else can open it: held at the first run, exit 0 and the review made; held at the second, exit 0
   and the store rebuilt (`checks/migrate-while-held.mjs`). **Asked:** a store a migration behind, brought up in place. Its backup takes SQLite's lock, so
   that run is refused; that's from the code, not run. — settled at `8c0b0d94`
2. **Blocking. P-ORDER's law is false for a list inside `exclusive`.** "It says `STORE_PARITY` only of a kind with a row truly missing": a list begun inside the command's own
   `exclusive` has one look, and it's final. A row the generator lands between that look's two lists gives `STORE_PARITY` with nothing missing, and the build is right. In a
   second look the same. **Asked:** no row lands while `exclusive` is held, as the lock has it for real. — settled at `8c0b0d94`
3. **Blocking. O4 asks the wrong side.** The contract has `now()` give each author _but the runner_, so leaving the runner out is the port's work, not that of the store that takes it. A fake that gives the runner
   breaks the contract, and one that doesn't shows nothing. **Asked:** drop it, or hold it on the real folder. — settled at `8c0b0d94`
4. **Not blocking. Only `slices` and `slice add` meet a held lock** (and `facts migrate`). The refusal is "every command that opens a store", and `facts copy` has a catch of its own today. A row each for
   `facts copy` and `poll`, on HELD-03's outline, would show the one place it's said. — settled at `8c0b0d94`
5. **Not blocking. HELD-02 passes on `main`:** a write there already waits ten seconds (cl-rv1 msg 315: `slice add` crashed after 10.7 s). It's worth keeping, as what mustn't change. But "What done
   means" has each check seen failing without the feature, and this one can't be: say so there. — settled at `8c0b0d94`
6. **Not blocking. FRESH-05 is chance too,** as a check of the bug: whether a message lands between two lists isn't made to happen. It can't fail wrongly, so it's fine to keep; the line "no check rests
   on luck but AT-ONCE-01" should name it. — settled at `8c0b0d94`

**Verdict on `88fed95e`: changes asked,** for 1 to 3. Each is a line or two; I'll read them as soon as they're in.

## Round 2, 2026-12-22, on `slice-033.verification` `1eceaba7`: changes asked

**Read:** what changed since `88fed95e`. It was written before round 1 reached cl-rv1, so findings 1 to 6 are as they were. FRESH-06a and 06b, and BACKUP-01, are right.

**Findings:**

7. **Blocking. SECRET-01 would fail on a right build.** It holds the first file made "under Evolu's `authors/`", and fails if nothing is held. C3 asks for the secret whole, and a secret
   made elsewhere and linked to its name, as the database is, writes nothing under `authors/`. **Asked:** hold the first write of that author's secret anywhere under the Evolu store's folder. The script does that already, by the file's name. — settled at `8c0b0d94`
8. **Not blocking. C1 as amended by devalbo:** case 18 on Evolu alone, and the folder's lock held there, are cl-albo1's to ask and not here yet. One of the case 18 runs is worth having **with a relay running**: Evolu writes what a
   sync brings when it comes, whether or not dalbo's lock is held. That's read, not seen. — settled at `8c0b0d94`
9. **Not blocking, for P10:** parity will open Evolu by a port of its own, `openEvolu`, with no lock, as it does `openSqlite` and `openJson`. A fake for P10 needs it. — settled at `8c0b0d94`

**Verdict on `1eceaba7`: changes asked,** for 1, 2, 3 and 7.

## Round 3, 2026-12-22, on `slice-033.verification` `8c0b0d9457d8ea62067aa2d6bbe6c3bcd75196cf`: approved

**Read:** what changed since `1eceaba7`, against the contract's C1 as amended and C13 to C18.

- **1, HELD-08:** settled. A store a migration behind, tried by cl-rv1 on `main`: `MIGRATE_FAILED` after ten seconds, so it fails there for its own reason.
- **2, P-ORDER:** settled, no row partway in while `exclusive` is held. **3, O4:** dropped; the real folder is my unit test's (C15).
- **4, 5, 6:** taken, as HELD-09 and in "What done means".
- **7, SECRET-01:** settled. It holds the author's own secret wherever it's written under Evolu's folder, which is where mine is.
- **8, 9:** taken: Evolu alone in HELD-07 and AT-ONCE-01, a relay run in H1, and P10 over Evolu's own port.
- **HELD-07's pair,** which must still add with the folder's lock held, is a good one: it catches Evolu taking a lock inside parity.

**Findings:** none new.

**Verdict on `8c0b0d9457d8ea62067aa2d6bbe6c3bcd75196cf`: approved.**

## Back and forth
