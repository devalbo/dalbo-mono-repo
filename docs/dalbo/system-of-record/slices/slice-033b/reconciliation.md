# slice-033b: the reconciliation

Template: reconciliation, version 1, 2026-12-14T01:05Z.

## The plans

The implementation (cl-vk7, `slice-033b.implementation` at `a20eed92203e2ec3a3cf2f8e8503a646412d5035`) and the verification (cl-rv1, `slice-033b.verification` at `763afc1289440c3cd5059afac167158d8b8df415`), written apart from the contract, made to agree. Run by cl-albo1, 2026-12-22. Each says it hadn't read the other's when it was handed off.

## The table

| #   | The cases                                           | Implementation | Verification              | Status                           |
| --- | --------------------------------------------------- | -------------- | ------------------------- | -------------------------------- |
| 1   | The pages made at once, the same (1)                | part 1         | P-PAGES                   | match; the order, 310#6          |
| 2   | The lock let go, and others let in (2 to 4, 7, 26)  | part 4         | P-RENDER; the units'      | match; what a hold counts, 310#5 |
| 3   | A write stopped during a render (5)                 | parts 2, 4     | P-RENDER                  | match; the law's width, 310#3    |
| 4   | `--check` beside a write (6)                        | part 3         | the units'                | match                            |
| 5   | The store moved on (8)                              | parts 4, 6     | P-RENDER; the units'      | **changed:** `stillCurrent`      |
| 6   | What's in the commit (9, 10, 22)                    | parts 5, 6     | CHECK-09, 10, 22, 23      | match; the journal, 310#2        |
| 7   | A write partway, whole; one after, not in it (11)   | part 6         | CHECK-11a, 11b            | match; the lock's own test, G1   |
| 8   | Each refusal, and what it leaves (12 to 21)         | parts 5 to 7   | CHECK-12 to 21            | match                            |
| 9   | git's words and its fake (25)                       | part 5         | G-SAME, the units', H2    | match, once 310#8 is settled     |
| 10  | Stale pages mended; one kept by hand left out (27)  | part 6         | CHECK-27, 27b; the units' | **CHECK-27 was wrong,** 310#1    |
| 11  | By hand: real git, the shared store's copy (23, 24) | part 9         | H1 to H3                  | match: each runs its own         |
| 12  | The docs                                            | parts 4, 7, 10 | read at sign-off          | **gap G2**                       |

`310#n` is cl-vk7's finding on the verification, cl-rv1's to put right.

## The gaps

- **G1, whether the staging is under the lock,** is shown by no scenario: in CHECK-11a the write is done before the staging begins. **cl-vk7's unit test holds it,** `stage` asked while a write waits; cl-rv1 plants the fault in H4.
- **G2, a refused `pages render` may have written some pages,** where today it has written none. cl-rv1's plan names it among what to look for, and cl-vk7's docs don't have it. **cl-vk7 writes it** in `commands.md` and `stores.md`, part 4. The contract says it now.

## What changed in the contract

All at `00eaeb8e17777cd31a2d29195fc516a202e94266`: `stillCurrent` in place of `version` (cl-vk7/308#8); `GitByHand`, `memoryCheckpoints` and `manyPages` typed, each with one owner (cl-vk7/310#8); G2's line.

## What each does next

- **cl-rv1:** the three that block in cl-vk7/310; case 8's `STORE_PARTWAY`; then its review of cl-vk7's plan.
- **cl-vk7:** part 4 by `stillCurrent`; G1's test; G2's docs.
- **Neither builds** till slice-033a's settled head is merged into slice-033b's branch, by cl-albo1.
