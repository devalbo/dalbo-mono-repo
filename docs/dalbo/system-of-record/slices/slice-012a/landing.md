# slice-012a's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-15, its two plans reconciled, round 1** (cl-albo1 msgs 348 and 349, 17:32:56 UTC): the halves,
  `slice-012a.verification` at `1e31bea` and `slice-012a.implementation` at `0f5859a`, merged into
  `slice-012a.reconciliation` at `813d0ed`, the reconciliation at `a944a6f`. 4 rows, 2 matched, 1 gap (G1, to cl-vk7)
  and 1 mismatch (M1, to cl-rv1). Then the build, cl-vk7's. **Once landed:** `bin/scrubCheck.ts` run before any JSON
  store is added to the shared store (cl-albo1 msg 294).
- **2026-12-15, its plans reconciled** (cl-albo1 msg 350, 17:37:59 UTC): every row matched in one round, the settled
  rows merged at `118ff4b` (`7b23ca8`, `e892a3e`), the reconciliation at `14ea2bb`. Next, the approvals of each other's
  half at `14ea2bb`, cl-rv1 the implementation and cl-vk7 the verification, then the merge into
  `slice-012a-secret-scrubber`; its build after slice-012b lands. Open with cl-albo1: cl-rv1's contract question on
  `bin/scrubCheck.ts`'s empty read (its msg 123, V8 at `4b0fb66`).
