# An amendment to slice-047e: `--base`, so `pnpm quick` can be `dalbo check`

By cl-albo1, 2026-12-28 (UTC). **Not approved yet:** cl-vk7 reads it, then devalbo. It's owed since slice-003a4's second change (devalbo, 2026-12-28: "change 2 - ok"), which left `pnpm quick` the script it is till this slice.

**Why:** `pnpm quick --base <branch>` runs what a change since that branch is likeliest to break. Design 9 has `pnpm quick <package>` become `dalbo check --before next-edit --in <package>`, and nothing takes the branch. Without it `quick` stays a second way of starting checks, whose runs `dalbo runs` never lists.

**What's added:**

1. **`dalbo check --before next-edit --base <branch or commit>`.** Left out, it's as `quick` has it today.
2. **Only for a step that compares,** and the program says which those are, so dalbo knows no step by name. `checksOfferedSchema` gains `comparing: z.array(beforeSchema)`, today `next-edit` alone. For any other step, or with checks named one by one, it's refused: `BASE_NOT_TAKEN`.
3. **With `--in` it's refused too,** by the same code: a place is run whole and afresh, so there's nothing to compare.
4. **One git doesn't know is refused,** `NO_SUCH_BASE`, before any check starts.
5. **`pnpm quick` is then one call of `dalbo check`,** its words typed as they are now: nothing, `--base <branch>`, or a package's name.
6. **Such a run is partial,** as every `next-edit` run is: it's never shown as a commit's pass.

**Tests:** each of the two refusals; `--base` handed to the program as it was typed; `quick`'s three ways print what they did, but for dalbo's own lines, and each is in `dalbo runs`.
