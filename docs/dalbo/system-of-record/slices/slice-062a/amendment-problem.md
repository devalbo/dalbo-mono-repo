# An amendment to slice-062a's contract: what's wrong with a list that can't be read

By cl-albo1, 2026-12-28 (UTC), of cl-rv1/919#1. **Approved by devalbo,** 2026-12-28 (UTC): "yes". The builder writes it into the contract on the slice's branch.

- **`listFoundSchema`'s `unreadable` gets a `problem`:** `z.strictObject({ is: z.literal("unreadable"), why: storeSaidSchema, problem: storeProblemSchema })`.
- **`storeProblemSchema`, `StoreProblem` and `sqliteNumberSchema` move** from dalbo's `trouble.contract.ts` (slice-033d) to `packages/store-interface`, as they're written there, and dalbo takes them from it. Nothing in them changes.

**Why:** slice-033d says which SQLite error, or the computer's code, in the refusal and in the report. Without this the move would lose it, where slice-062a is to change nothing that dalbo prints. A store's own package has to be able to say it, and can't import dalbo.

**The other way, not taken:** a store gives what was thrown and dalbo works the problem out. Then dalbo goes on knowing SQLite's errors, which slice-062a is to end.

**It waits for slice-033d on `main`,** where the schema is.
