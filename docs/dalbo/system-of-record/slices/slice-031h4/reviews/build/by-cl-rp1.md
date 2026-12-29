# slice-031h4's build, reviewed by cl-rp1

At `783b5cdb01615e80f692e2b17228dc54a5497abf`, from `a0c08642e6d1f5799fa65e0b9e446b83ef4d86ed`, 2026-12-28. **Sent back for three small tests; the code itself is right.**

## What I read

The plan, all of the source's changes, and the tests that are new or changed.

- **The rule** (`askingNow.ts`) does what the contract says: all, then half at 3 minutes, then its least when its patience is over; a typed number whole. The contract is the approved one, but that `HALF_AFTER_MS` has its type written out and stands lower down.
- **What a row says it needs** is worked out from what was asked for, never from the row, and is written by the same change that looks.
- **The older rule in `bothAges.ts`** is `main`'s: all it wants while it's patient, then its least, and its row's least never changed.
- **The title taken out of `holding.test.ts`** has its reason in Design 8, and its two in place of it hold it.
- **`checkProcess.test.ts`** asks whether the program came to its end by what it writes last, in place of its process id. It's a sounder question, and no weaker.

## Faults planted

Ten, in a copy of the head, never in the slice's folder, with `HOME` a new folder. With none in, 288 of 288 unit tests passed. Seven were caught by the unit tests. The other three passed them, and passed all 46 integration tests with the three in together:

| #   | Where                                    | What was changed                                                                                              |
| --- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | `src/say/refused.ts`, `settingsWith`     | The settings it says to write leave out `maxCoresAllowed`: whoever copies the line loses the limit they set   |
| 2   | `src/node/changing.ts`, `applied`        | A need that's come down is a row in `changes`. The case that counts them has its record in memory, not SQLite |
| 3   | `src/open/suiteStarting.ts`, the refusal | One that could never start is said to need what it asks for now, 9, and not the 4 it could start with         |

## A question

The settings to write are made from those this dalbo knows. One it passed over, that a newer dalbo knows, isn't in the line, so copying it loses that too. Is that meant?

## The mends, at `1bc4014f8606b44a771b4dd29ba2d7637e626f81`: signed off

Three files changed: one line of words in the source, the README and one file of tests. I planted my three faults again in a copy of this head, one at a time, and each is caught by its new case; with none in, 291 of 291 unit tests pass.

**The question's answer:** it wasn't meant. The refusal now says to keep in the file whatever was passed over, and the README says why it can't write that itself.

**Not seen by me:** a whole `pnpm check` at this head. The last was at `55c101dd8`; since then the package's unit tests and every static check have passed, by cl-vk7. The landing's own check runs it whole.
