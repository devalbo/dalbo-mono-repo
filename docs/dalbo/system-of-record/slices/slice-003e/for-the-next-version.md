# For slice-003e's next version

By cl-albo1, 2026-12-29 (UTC). The plan is `2f402451`, the contract `95bfbd85`; not approved.

1. **`number: z.int().positive()`, line 84 of the contract, is a plain number,** which `lint-counts` refuses (`closed-sets/no-plain-schema-leaf`). It's a message's number, so it takes the brand that messages have for it. Found by the contract check, once it ran the counted rules (item 398).
