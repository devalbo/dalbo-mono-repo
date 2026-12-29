# slice-031h6's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `41ee85dcd0307c281852fdd5197e5f51c21ae2a3`, with slice-031i. Planned by cl-albo1; built by cl-rp1, its four mends by cl-rv1; reviewed by cl-vk7; landed by cl-ops1. I built most of it, so cl-vk7's sign-off is what says it's right, and not this page.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All five boxes are ticked in the plan on `main`, each with its test: one command puts a broken record right and says what it did; it works where the record can't be read at all, and without dalbo's store; it refuses while any suite runs, and names each; the old record is kept; and a suite that fails by a record it can't read names the command.

## The branch and its commits

`slice-031h6-worker-reset`: from `719c089bd`, the plan approved, to `795006520407aaa8f4481a2a5919ab3491ee783a`, handed off. Sent back for four (cl-vk7/882); mended at `1c33de6e8`; signed off at `d403aa35cd1037bd3063eb31bd1abaa741db209b` (cl-vk7/899).

## The checks

- **The candidate's:** run `zjx0mMThsZcILwybU5zsYQ`, passed, 37 minutes. No whole check was run at the hand-off, by the rule of 2026-12-29.
- **Libraries:** none.

## The merge and the land

Joined as `a1da3cbc92e4608647dcc664053418b5e6019338`. [The landing page](../slice-031i/landing.md), which it shares.

## The slice's facts

Added `xNoj2uTg`, started `qpeFm3pR`, building `ICrgC7gt`, landed `SEdDBx2E`: [its page](slice.md).

## The docs

`packages/shared-dalbo-folder`'s README, and `pnpm workers:reset`'s line in `AGENTS.md`. The guide has no words for it.

## What went differently

In the plan's own section, ten lines. The one that matters most: SQLite's own check calls a list of free pages good when it's torn past its first link, so the reset can say that it found nothing wrong, and still puts the record right.

## Leftovers

None.

## What's left

Nothing of the slice's. The reset has never been run on the real record, which hasn't needed it.
