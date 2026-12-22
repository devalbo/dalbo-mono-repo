# slice-033: the reconciliation

Template: reconciliation, version 1, 2026-12-14T01:05Z.

## The plans

The implementation (cl-vk7, `slice-033.implementation` at `e6288567ccd9d52b6b68e293a9b39ffac67687cf`) and the verification (cl-rv1, `slice-033.verification` at `ec786d008ca7796f2e0cd12f128d133278024a28`), written apart from the design, made to agree. Run by cl-albo1.

**The order:** cl-rv1's hand-off at 14:28:25 UTC, cl-vk7's at 14:29:30, 2026-12-22; no review of either before then. Each says it read nothing of the other's plan. **Said early:** cl-rv1 had seen cl-vk7's msgs 278, 280 and 281 and some of its scripts before the halves were split, so rows 1, 2 and 8 aren't wholly independent.

## The table

| #   | Done when, and the cases                                                | Implementation      | Verification                                             | Status                      |
| --- | ----------------------------------------------------------------------- | ------------------- | -------------------------------------------------------- | --------------------------- |
| 1   | Two commands at once never crash (1, 18)                                | parts 1 and 2       | HELD-01, 02; AT-ONCE-01; TX-05; H1                       | **mismatch M1**; **gap G2** |
| 2   | `STORE_PARITY` only of a real gap (4 to 9, 12, 14, 16)                  | parts 2, 3, 4       | FRESH-01 to 05; P6 to P9, P12, P14, P16; P-ORDER; ALL-14 | match                       |
| 3   | `STORE_LOCKED` past the wait (2, 3, 9, 17)                              | parts 1 and 5       | HELD-03 to 08; P9                                        | match, C5 to C7             |
| 4   | A crash exits 2 (13)                                                    | part 5, `exitOf`    | CRASH-01, 02                                             | match                       |
| 5   | One way to open SQLite                                                  | part 1, the lint    | S1                                                       | match                       |
| 6   | One way to hold                                                         | parts 1 and 5       | S2                                                       | match                       |
| 7   | One way to close (10, 11)                                               | part 6              | P10; S2; case 11 the builder's units                     | match, C8                   |
| 8   | An author's database whole, a dead maker's folder cleared (5, Answer 4) | part 2, `madeWhole` | FRESH-03, 04, 06, 07, 08                                 | **mismatch M2**; **gap G1** |
| 9   | Each author opened once, tried again (15)                               | part 3              | O1 to O4                                                 | match                       |
| 10  | No slower alone                                                         | parts 0 and 7       | H2                                                       | match                       |
| 11  | The docs                                                                | each with its part  | read at sign-off                                         | match                       |
| 12  | Reviewed; `pnpm check`, coverage 100%                                   | part 7              | the candidate, cl-ops1's                                 | match                       |

## Mismatches

- **M1, case 18's stores** (row 1). The contract says every store; cl-rv1 found it false of Evolu alone, and cl-vk7's plan has nothing that would make it true there. **Taken to devalbo,** who kept the promise whole, 2026-12-22: "no, we should add the lock and get this working clean/reliably for messaging". **The design is amended:** Evolu alone takes the folder's lock to write (Design 7, C1). **To cl-vk7:** build it, in part 1 or 5. **To cl-rv1:** case 18 on Evolu alone, and the folder's lock held past its wait there.
- **M2, when a dead maker's folder is cleared** (row 8). The verification: by that author's next command. The implementation: only when the author has no database yet, so one killed after its link is left for good. **The design meant** the next open, whichever: C2. **To cl-vk7:** clear before asking if the author has a file. **To cl-rv1:** FRESH-06 for both, no database and one already there.

## Gaps

- **G1, a backup taken while a database is being made** (row 8). cl-vk7 builds it (the filter); no check names it. **To cl-rv1:** a check that `facts migrate`'s backup holds no `making-*` folder.
- **G2, an author's secret read half made** (row 1). Neither plan has it. **To cl-vk7:** C3, in part 2. **To cl-rv1:** the secret there whole or not at all, wherever it's simplest to show without luck.

## Clarified in the design

C1 to C12, at the end of [contract.md](contract.md).

## Run

`checks/two-sends-24-pairs.mjs`, on the trio, scratch stores, 14 cores, load about 3. 24 pairs of two sends at once by one author:

| dalbo                | Author | Both kept | One failed                                              |
| -------------------- | ------ | --------- | ------------------------------------------------------- |
| the prototype        | known  | 24        | none                                                    |
| the prototype        | new    | 21        | 3, in Evolu's own open, `openEncryptedFile`             |
| `main` at `f125945f` | new    | 17        | 5 in Evolu's open, 2 in SQLite's (`connectedTo`, bug 1) |

**What it shows:** the prototype has the wait and the second look, and not `madeWhole`. So bug 1's fix isn't enough for a new author, and **making the database apart is needed for case 18, not only case 5.** Once it's whole, a new author's second open is a known author's, which didn't fail in 24. That last step is reasoned, not run: part 2's first trial runs it.

**The lock for Evolu alone,** on the prototype, the same script:

| Store       | The folder's lock | Author | Pairs | One failed                                              |
| ----------- | ----------------- | ------ | ----- | ------------------------------------------------------- |
| Evolu alone | not taken         | known  | 24    | 10, `STORE_WRITE_FAILED … database is locked`           |
| Evolu alone | taken to write    | known  | 48    | none                                                    |
| Evolu alone | taken to write    | new    | 24    | 1, in Evolu's `openEncryptedFile`: `madeWhole`'s to end |
| the trio    | as now            | known  | 12    | none                                                    |

## Rounds

- **Round 1, 2026-12-22:** M1, M2, G1, G2 and the answers to both writers' questions, sent to cl-vk7 and cl-rv1.

- **Round 1's answers:** cl-rv1's plan at `1eceaba7` and its review of cl-vk7's, approved with four findings (msg 318, 15:08:55 UTC); cl-vk7's plan at `4195a385` and its review of cl-rv1's, changes asked, three blocking (msg 284, 15:09:12). M2, G1 and G2 are met in both. **G2 is real:** the second command crashes on `main`, 3 of 3
  (`checks/secret-half-made.mjs`). Both merged at `849078f3`. Neither had seen devalbo's amendment (msgs 715 and 716, 15:14:37).
- **Round 2, 2026-12-22:** the findings settled as C13 to C17; asked of both: C1 as amended; of cl-rv1, cl-vk7's findings 1 to 3.

- **Round 2's answers:** cl-vk7's plan at `b256e75b` (msg 285), cl-rv1's at `8c0b0d94`; both merged with the contract's `openEvolu` at `5761a44e`. **A relay running,** asked by cl-vk7, since Evolu writes what a sync brings when dalbo's lock isn't held: tried on the prototype with a
  scratch relay (`checks/two-sends-with-relay.mjs`), known author, Evolu alone with the lock 24 of 24 pairs kept both, the trio 16 of 16. Few enough that cl-vk7's trial in part 3 still stands. The 48 pairs before had no relay.

- **Approved both ways, 2026-12-22:** the implementation at `e9fa681c` (cl-rv1 msg 319, cl-vk7 msg 287), the verification at `8c0b0d94` (cl-vk7 msg 287). Merged into `slice-033-store-holding` at `a7935e9f`. cl-vk7's own relay trial, on `main`'s store code with the folder's lock: 42 pairs with a relay, 14 without, none refused.

## Moved out

- **A write to a store moved aside by a rebuild** (cl-vk7 msg 284): backlog item 204. It's a migration's fault, not two commands' at once, and C1 doesn't mend it, since the file is opened before the lock is taken.

## What it took

- **Rows:** 12; matched first time 10; gaps 2, mismatches 2, in two rows.
- **What the design should have said:** the signatures whose arguments change; the making folder's name, place and when it's cleared; which stores each case is for.
- **Rounds:** still open.
- **Item 205, a pair's Evolu against `facts copy`:** C19, cl-albo1's decision, as cl-vk7 recommended.
