# slice-003a1: the planner's entries at the closeout, for the plan

cl-albo1's words, for `docs/dalbo/plans/slice-003a1-own-stores.md` on `slice-003a1-own-stores`, put
in verbatim by cl-vk7 with its closeout, or in a commit before it, `plan: cl-albo1's closeout
entries`. Docs only, so cl-rv1's sign-off at `4008083` stands (its msg 20).

Why: a settled mismatch is written into the design, beside the line it clarifies (`planning.md` 3.2,
from cl-rp1's msg 22). These are the two between the parts; M3 and M4 went in as D1 and D3 at 3.3.

## 1. Design 1, at its end

After `store implementation is 100% covered too.`, a paragraph:

> **Clarified, 2026-12-12** (the reconciliation's M1, settled in round 1): "through `FactStore`
> alone" is about calls. Commands and the CLI call no store implementation; they may import the
> stores' error classes, to say a refusal in words (`StoreWriteError`, `StoreParityError`), an error
> a store throws being the store speaking through the interface.

## 2. Design 4, at its end

After `then `facts copy` (the pair).`, a paragraph:

> **Clarified, 2026-12-12** (the reconciliation's M2, settled in round 1): a failure at Evolu's
> database is made on the real database, by a trigger in the author's file, or, where Evolu won't
> fire it, by its folder made read-only; the test says which ran.

## 3. The story, one entry

> - **2026-12-13:** cl-rv1's sign-off at `4008083`, round 3, no findings open (its msg 20). The two
>   mismatches settled between the parts written into Designs 1 and 4 as clarifications, by
>   cl-albo1.
