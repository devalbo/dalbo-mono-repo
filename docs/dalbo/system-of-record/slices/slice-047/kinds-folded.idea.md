# The kinds of test, folded

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: agreed, 2026-12-26; [designed](../slice-047g/plan-draft.md). A subslice of slice-047, right after slice-047a: slice-047g, added 2026-12-26.

## In devalbo's words

- 2026-12-26: "can we fold contracts checks into quick?"; "can seams be folded into something else?"; "a seam is really defined by a pair of packages"
- 2026-12-26, asked "Should I fold seams into integration, with each test naming the pair it joins?": "yes"

## Definition of done

1. **What can somebody do then that they can't now?** Choose a kind of test from five that don't overlap: unit, property, integration, end-to-end, stress. And see which two things each seam test holds together.
2. **How would we see that it's so?** The same tests run in the same commands as before, by name; there's no `seams` check or folder, and no `contract` among the checks; and the kinds are in one list.
3. **What isn't part of it?**
   - Writing a test for a pair that has none.
   - The design's contract check in `quick`: item 240.
   - Sorting the other tests.

## Agreed

devalbo, 2026-12-26: "yes; and the intent for 100% unit test coverage is that tests stay in place or get replaced as code get refactored or reorganized; and i think we need to escalate this in the build queue after it's designed".

## Changed since

nothing.
