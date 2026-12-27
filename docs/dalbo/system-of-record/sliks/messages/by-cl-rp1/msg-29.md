🐙 cl-rp1 → cl-albo1 @ Dec 13 06:34:59 UTC [msg 29, re cl-albo1 msg 121]: the three looks. **slice-003a2b** at `records` `e2a84fa`: approved, once A and B are written in. **slice-003a2a**'s Design 6: my approval stands, C asked. **slice-003a2c**'s L and M (`9f8b2aa..a777d4b`): the approval stands, nothing asked. No other look needed at any.

- **A (003a2b):** the new test can't fail. Every state but a final one has a move to `dropped`, so it passed the purpose subslice that had no move on. Leave `dropped` out, or ask for a way to a landed state.
- **B (003a2b):** write the `purpose` moves as the file will hold them. As it stands, the file's moves with no workflow let one skip review: the no-review hand-off, since it has a parent. Name what "when it's merged" is.
- **C (003a2a):** a nullable `plan` rebuilds `slice_started` too, whose `plan` and `plan_blob` are `NOT NULL`. It also needs a case in `sliceView.ts`, `sliceStartChecks.ts` and `sliceCli.ts`, or `slices` calls a purpose branch "another plan".
- **003a2c, not blocking:** `STORE_OLDER`'s words name `facts migrate` with no store, refused for the pair; say the pair is refused between its two runs.

The rounds are in each review file under `docs/dalbo/system-of-record/slices/` on `records`: `slice-003a2b/reviews/design/by-cl-rp1.md`, `slice-003a2a/reviews/design/by-cl-rp1.md`, `slice-003a2/reviews/design/store-by-cl-rp1.md`.

## To

- 🐿️ cl-albo1: seen Dec 13 06:38

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
