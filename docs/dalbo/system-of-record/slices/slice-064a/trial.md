# The trial on a throwaway clone

By cl-vk7, 2026-12-28 (UTC), on `709013a6297d071ba5d1293d40893041271a1f24`: this branch with `main` at `824fe408` in it. Nothing here was kept: no file of ours is changed by a codemod in this slice.

`codemods.json` had five names for it: `cli` and `dalbo` give `ran`, `readFile` gives `text`, `list` gives `listed`, `readdir` gives `entries`.

| In order          | Changed      | Files | Left | `tsc`, all twelve packages |
| ----------------- | ------------ | ----- | ---- | -------------------------- |
| `expect-resolves` | 631 places   | 157   | 104  | no errors                  |
| `await-alone`     | 674 places   | 271   | 834  | no errors                  |
| `strict-equal`    | 2,225 places | 449   | 10   | no errors                  |

`expect-resolves` run again changed nothing. With one changed file not committed, `--write` changed nothing, named the files, and ended 2.

## The counts

- **What the lint finds: 9,148 before, 4,700 after.** `flow/await-stands-alone` is 561 in dalbo's tests from 1,464, and 136 in its source from 265; `vitest/prefer-strict-equal` 7 from 1,444 there, `vitest/prefer-expect-resolves` 43 from 570.
- **Three rows of `lint-counts` rise,** from `await-alone`:
  - `max-lines` in dalbo's source, 12 from 10: `commands/storeAccess.ts`, `facts/migrating/readOld.ts`.
  - `max-lines-per-function` in facts' tests, 14 from 10: two functions each in `shared-test/shared-store/keeping.ts` and `holding.ts`.
  - `max-statements` in dalbo's source, 19 from 17: `commands/store/migrating/jsonMigrated.ts`, `commands/starting/foundBefore.ts`.
- **Eight rows of `code-smells` rise,** all functions or files near their cap, 5,555 to 5,574: dalbo's source and tests, store-json's, brands' and vitest-preset's tests, and vitest-preset's source. **Not from `await-alone` alone:** `expect-resolves` brought two of them and `strict-equal` two more, since a longer line is wrapped.

**`--longest-function 50,49` and `--longest-file 300,294` don't show the first three.** Those rows count at 30 lines a function and 200 a file, without blank lines and comments, and 15 statements (`packages/lint/src/lintCounts/dailyLint.ts`). So after each run both counts are run, and what rose is split first.

## The tests

- **`store-json` 334 and `store-sqlite` 185, before, and after `expect-resolves` and `await-alone`:** the same by name, all passing.
- **After `strict-equal`, one fails:** `store-sqlite/tests/unit/sqliteFile.test.ts`, "is the same file, its query kept: read only here". SQLite's row has no prototype, so it isn't strictly `{ x: 7 }`. That's for whoever runs it there. No other package's tests were run after it.
- **What's expected was changed in ten tests of each,** thirty in all, one a test: each failed. Four of `await-alone`'s were in those two packages, and six in store-evolu's and dalbo's.

## A branch in flight

slice-033d's, 36 test files changed, with this branch merged into it first.

- **The cleaned `main` merged straight in:** 3 files in conflict.
- **The three run on the branch first, then the merge:** the same 3 files. But what's left in each is the branch's own change and nothing else; straight, it's mixed with the codemod's.
- **One of the three is a file the branch moved,** which neither way helps.
