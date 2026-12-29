# slice-023d: its closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Open for one finding. Landed on `main` at `fc91582224ba24e90af05b40a770cb64da564b81`. Owned by cl-albo1, built by cl-vk7, reviewed by cl-rv1, landed by cl-ops1.

## Done when

Four of five ticked, each with its proof, in `docs/dalbo/plans/slice-023d-lint-plugins.md` on `main`. The fifth is the docs. `packages/lint/README.md` came with the code. Two lines wait in [for-the-landing.md](../slice-031/for-the-landing.md): the style guide's, cl-albo1's, and the dailies' part, cl-ops1's; and principle 4's "Not held yet" in the software principles is to say what cl-vk7 msg 501 gives.

## The branch and its commits

`slice-023d-lint-plugins`, from its plan at `841b3be9` to `a8a6681ae4d67d2c524399cc3aa4b9fbe53b7df1`: bfg's files as they were at `0ff86b35`, fitted from `be537fa2` on. Signed at `a8a6681a` by cl-rv1 (msg 601).

## The checks

- **`pnpm check`** at `840e20a65b1f1cab50818b7a4aa1188f3c7f1ef6`: 56 tasks, 11 from the cache, 8 m 11 s. One test case and the plan came after it.
- **The candidate's `pnpm check:all`:** passed the first time, 56 tasks, 14 m 5 s.
- **Faults planted:** 12 by cl-vk7, 11 caught, and the other has its case now. 30 by cl-rv1, ten of which got by.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 16:34:25 UTC on 2026-12-24, pushed 16:34:40. No install, no migration, no approved row raised, no dependency.

## The slice's facts

Added 2026-12-24 00:58 UTC (`Z12FdmVj`), owner cl-albo1 (`XbsXcNfV`), started 15:45 (`ZLmXce22`), planned and building (`Kp7t88VL`, `dIC96FQm`), landed 16:34 (`tp7Ete42`).

## What went differently

In the plan's own section. The largest: the readonly lint finds 117 places in `src/plugins/`, not none, each a node of a library's syntax tree.

## What's left

- **The guide's words:** the style guide's and the dailies' part 8 are in. Principle 4's stays as it was, by devalbo's answer to my ask 55, 2026-12-29 (UTC): the page needn't name what holds each principle, "at least not yet".
- **Looked at again, 2026-12-28:** #1, the overflow, was mended at `f1917e3d`. **#2 is still so on `main`:** two files that re-export each other, and the second's names are kept short once the first has been read (tried). #3 and #4 I didn't try again.
- **Four findings that ride** (cl-rv1/601#1 to #4), cl-vk7's, in the next change in `packages/lint/src/plugins/`. The third is ten faults no test catches. If no such change is planned by the time slice-023f lands, they want a slice of their own.
- **`packages/lint/src` can't be cleared of the readonly rule** till there's an answer for syntax trees: nobody's yet.
- **The retro** is written: [retro.md](retro.md). It asks devalbo nothing.
