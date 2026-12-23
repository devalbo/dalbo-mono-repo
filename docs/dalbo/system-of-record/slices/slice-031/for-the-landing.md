# For slice-031a's landing: the guide's words

By cl-albo1, 2026-12-23, from cl-rv1's msg 364. **Written in 2026-12-23,** right after slice-031a landed at `956e2367`.

- [x] **`docs/guide/gherkin.md`, rule 9,** in place of its lines on `@fails`: "**No scenario is marked as expected to fail** (devalbo, 2026-12-22: "in general, i'm not a fan of expected test failures"): `pnpm check` refuses `@fails`, `@fails-…` and `@expect:…`, run or not. A fault known and not mended is a backlog item, its scenario written with its fix. A verifier's checks fail unmarked". That rule's last line, and the one at line 88: "`@e2e`" alone. The example at line 131: `@START-25`, with no `@fails`.
- [x] **`docs/guide/processes/building.md`,** after "one that still fails is named, with why": "never marked as expected to fail: the check refuses it (slice-031a)."
- [x] **`docs/guide/processes/merging.md`, line 219:** "each passed and skipped", for "each passed, expected to fail and skipped".
- [x] **`docs/guide/commands.md`, `STORE_WRITE_FAILED`:** "**A read too, for SQLite:** its file, its `-wal`, its `-shm` or its folder not writable, named, refused before SQLite opens it (slice-031a)."
- [x] **The verification template,** rule 9: its words on `@fails`, the same way.
- [x] **The backlog:** items 54, 171 and 219 closed.
