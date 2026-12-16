# slice-022: tests made stronger, and the JSON store named `jsonl-fs`

A parent of two subslices (devalbo, 2026-12-15: "Two subslices (Recommended)"), no halves, each landing on its own:

- **slice-022a** ([its draft](../slice-022a/plan-draft.md)): the rebuild's test split and measured, run in memory by
  `node:vfs`, and every kind's test files run together (items 120, 123). cl-rv1 builds, cl-vk7 reviews. First.
- **slice-022c** ([its draft](../slice-022c/plan-draft.md)): the secret tests: secrets generated, test values built from
  parts, a scan before a push, property tests a pattern (items 121, 122, 124). cl-rv1 builds, cl-vk7 reviews. After
  022a (devalbo, 2026-12-15: "Two landings", "Rebuild first", "022a and a new 022c").
- **slice-022b** ([its draft](../slice-022b/plan-draft.md)): the JSON store's type `jsonl-fs` (item 125). cl-vk7 builds, cl-rv1
  reviews, in parallel with 022a (devalbo, 2026-12-15).

Added 2026-12-15 (`Beru0KT9`), after slice-012a ("right after 12a"); assigned to cl-rv1 (`IDGSQEK4`).

**At the closeout of slice-022a and slice-022b, cl-albo1 deletes the leftover temp folders** (devalbo, 2026-12-16: "how
about you delete those temp directories when we're closing out 22a and 22b"): once both have landed, so A13 holds on
`main` and no run of either is in flight, the `dalbo-*` folders in the system's temp folder older than two hours, counted
before and after, the numbers in each landing's closeout. bfg-mono-repo's `bfg-*` folders aren't dalbo's, left as they
are. Until then, nothing is deleted by hand (`tmp-clean-1` not run).
