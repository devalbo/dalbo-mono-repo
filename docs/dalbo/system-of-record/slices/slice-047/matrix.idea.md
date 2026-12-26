# The checks' matrix, kept and held

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: being defined, 2026-12-26. A subslice of slice-047, not added.

## In devalbo's words

- 2026-12-26: "i like frameworks 1 and 3 in terms of decisions about what and when to run... i think framework 2 is useful in terms of how to guide new test development, because of the risks it helps to minimize/mitigate"
- 2026-12-26: "formalizing the matrix will help identify when we are going to violate it or help us reframe our thoughts or make decisions (if it's not useful, that's when we should violate or refactor the matrix)"
- 2026-12-26: "quick having one more check than check violates the concept of quick... we might want to revisit that"

## Definition of done

1. **What can somebody do then that they can't now?** See what's looked at, at each step, in one table made from the list of checks; and be told when a check, or a change's tests, don't fit it.
2. **How would we see that it's so?** An empty place has its reason written, or it's named. A check that fits nowhere is stopped until it's placed, let by with why, or the matrix is changed.
3. **What isn't part of it?** Filling the empty places.

**To settle:** whose word lets one by.

**The matrix's first rule, proposed:** nothing fails at a step that would pass at the next one, so `quick` ⊆ `check` ⊆ `check:all`. A smaller run of a later check is fine: `quick-unit` of `coverage`, `scenarios-quick` of `scenarios`. Two break it:

- **`contract`** fails `quick` where TypeScript can't write a package's types out, or an export can't be written, and nothing in `check` looks at either. Proposed, with the kinds folded: it never fails; what it can't write counts as changed, so the tests of those who use the package run.
- **`tests-kept`,** slice-047f's, building: fewer tests fail `quick`, and `check` hasn't got it (its Design 4, approved). **Settled 2026-12-26:** `quick` names them and passes (devalbo: "ok..."), and the plan is amended.

## Agreed

not yet.

## Changed since

nothing.

## `tests-kept` in the matrix, proposed

devalbo, 2026-12-26: "how does tests-kept relate into the check command?" As slice-047f has it, it's in no list: a part of `quick`'s own code, and `pnpm tests:kept <folder>` run by hand at a landing and by the daily. **In the matrix it's one check,** `change-itself` held to `an earlier run`, at every step, and only what it's compared with differs: `main` for the first three, the last record for the daily. It names and doesn't fail, so a result needs a third word beside passed and failed: passed, with something to read. The row is added after slices 047a and 047f have both landed.
