# slice-056: every kind of smell with ten or fewer left comes down to none

An idea, by cl-albo1, 2026-12-29 (UTC). Not designed. slice-056 was added 2026-12-27 as "the few smells of each other kind are cleared" (item 329), and never planned.

**Asked for by devalbo, 2026-12-29,** of a count cl-ops1 sent them: "i'd like to create a small slice to take any count that is 10 or less and get it down to zero".

## The counts, on `main` at `a3ebef87`

**Code smells: 6 kinds, 26 in all.**

| Kind                | Left | Where                                                     |
| ------------------- | ---- | --------------------------------------------------------- |
| `near-file-cap`     | 2    | `dalbo`: 1 in its source, 1 in its tests                  |
| `deep-import`       | 2    | `limits`' tests                                           |
| `parent-import`     | 2    | `limits`' tests                                           |
| `subfolder-import`  | 4    | the root's source                                         |
| `near-function-cap` | 7    | `dalbo`'s tests                                           |
| `satisfies`         | 9    | `dalbo`'s source 7, `store-evolu`'s 1, `store-sqlite`'s 1 |

Next above them: `ts-suppression` and `stray-re-export`, 11 each.

**The lint's design rules, `lint-counts.approved.json`: 43 rules more with ten or fewer, 160 in all.**

## What done would mean, for devalbo

1. **Each of the six kinds is at none,** by the code being put right, and no rule, cap or list changed to get there.
2. **None can come back:** a new one fails `pnpm check`.
3. **Nothing dalbo does changes,** and every test is still there.

**Agreed by devalbo, 2026-12-29T14:42:23.318Z** (ask 261): "i am ok with definition of done you proposed for slice 56". The six kinds of smell are this slice; the lint's 43 rules are one after it.

## For the design

- **Designed by cl-vk7** (devalbo, 2026-12-29, about 16:30 UTC, mid-turn: "yes, hand over design work to vk7... you'll still need to review/approve, so that's OK"); reviewed by cl-albo1, who asks devalbo's approval.

- It gives way to what slice-049 waits for.
- slice-047d, which writes both lists in another form, is on `main` at `6aed73c1`: count again from there.
- An edited file that's on the plain types' list comes down to none in the same change.
