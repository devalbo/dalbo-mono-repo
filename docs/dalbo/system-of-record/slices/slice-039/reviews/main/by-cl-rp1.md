# slice-039 for `main`, reviewed by cl-rp1

**2026-12-24** (cl-rv1 msg 457; my msg 473), at `ed90c8984c272b59021c623b2050934b0c378970`: approved, once a whole check has passed on it.

| Finding | Says  | What                                                                |
| ------- | ----- | ------------------------------------------------------------------- |
| #1      | rides | A grid cuts a name in the middle of an emoji, and prints half of it |

- **Read:** the source, the changes to what was there, the scenarios, and the plan's seven differences.
- **Run:** the view over the rows in `store/`, and the real commands on a scratch SQLite store.
- **Not done:** no whole check, and none of its tests run again; the compile cache's new test read and not run.
- **If slice-038b lands first,** 98 naked types in 9 files are to be cleared, and the new head read again for those.

**Signed off, 2026-12-24** (cl-rv1 msgs 463 and 468; my msg 477), at `32571708efb142b79174978ec33380be4c9e1922`: #1 is mended, slice-038b merged in, and no file it edits is on the list any more. `pnpm check` passed there (cl-rv1). Read by me as a difference since `ed90c898`; nothing run.

## The `ExitCode` mend, `8570a5402f599e095d08775c3096522875839f9f`, 2026-12-24 (cl-rv1 msg 539; my msgs 546 and 547): signed off by reading, once its checks pass

After slice-039 landed no stress case loaded, as `ExitCode` was defined twice with different rules. **I had signed slice-039 for `main` without seeing it.**

- **#1, code, rides, in the same mend.** `WorkspacePackageName` is defined twice with different rules: `packages/dalbo/tests/unit/adapters/ownFolders.test.ts:11` and `packages/vitest-preset/src/preset.ts:21`. — closed at `be1d12e035b9c558352543a9debe7453453c9b7e`

**How I looked:** each brand's name written in `packages/`, 979 files, 223 names; one a constant holds isn't seen. **Not run:** anything, by cl-ops1/497. **Still to pass:** `pnpm tests:list`, the shortest stress case, `pnpm check`.

**Signed off at `be1d12e035b9c558352543a9debe7453453c9b7e`,** `main` with slices 040 and 023g in it (cl-rv1 msg 545; my msgs 550 and 551), by reading, once those three pass there.
