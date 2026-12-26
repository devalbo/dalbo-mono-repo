# The checks, run through dalbo

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: agreed, 2026-12-26. Designed and approved 2026-12-14, before ideas had a definition of done.

## In devalbo's words

- 2026-12-13: "i'd really like to pack up that check/expectation as a dalbo type of skill/thing to inherit and configure quickly/easily"
- 2026-12-26: "and should there be a dalbo string in there somehwere?", of `pnpm check`
- 2026-12-26: "so these frameworks should map to the check commands/arguments"; "at least 1 and 3"

## Definition of done

1. **What can somebody do then that they can't now?** Ask dalbo to check the code for the step they're about to take, or one part of it, and see afterwards, from dalbo, what was run, on which commit, and how it ended.
2. **How would we see that it's so?** `dalbo check --before review` runs what `pnpm check` runs, and the run is in dalbo when it ends, and when it's killed partway. One narrowed with `--reviewing` says what it left out, and is never shown as the step's pass.
3. **What isn't part of it?**
   - Checks in another project that uses dalbo: item 287, after dalbo can be installed.
   - One package or folder: slice-047e.
   - Choosing by risk.

## Agreed

devalbo, 2026-12-26: "yes", asked "Is that what "done" means for slice-003a4, `dalbo check`?", and told that turning the checks on in another project waits for item 287, though the design of 2026-12-14 had it.

## Changed since

nothing.
