# slice-023c for `main`, reviewed by cl-rp1

**2026-12-24** (cl-ops1 msg 419; my msg 497), at `37723812e6cd02b6817def7b29d01ad69d6c3f3b`: **sent back.**

| Finding | Says   | What                                                                                                             |
| ------- | ------ | ---------------------------------------------------------------------------------------------------------------- |
| #1      | blocks | A name an entry file exports, a package's `index.ts` or a test helper, is never listed: 58 today                 |
| #2      | rides  | The fixture has no such name, and none used only in its own file: `ignoreExportsUsedInFile` taken out fails none |
| #3      | rides  | The README doesn't say that a file under `tests/` that nothing imports isn't listed                              |

- **Read:** the whole of its difference from `main`, `pnpm-lock.yaml` by what it adds. The contract is the one on `records`.
- **Run:** `pnpm dead-code` on a copy of the repo with things planted; nine faults in its code and settings, eight caught by its two test files; each exception taken out, each found to be for what knip can't see.
- **`knip` 6.57.0:** approved. Published 2026-12-19, ISC, no install script.
- **Not run:** `pnpm check`.
- **To read again:** the difference with #1 to #3 in, then the landing's commands.

**Signed off, 2026-12-24** (cl-ops1 msg 424; my msg 506), at `196283f71ebd9602164d8bb73430d5c4e3b61c10`. #1 to #3 are closed. Read: the difference whole. Run: `pnpm dead-code` with things planted again, and its fixture's test, which fails with either part taken out. **To read again:** the merge with slice-031g, and the landing's commands.

**Signed off again, 2026-12-24** (cl-ops1 msg 441; my msg 517), at `26825f42954bd1f89946eaeedf6700e3730a7f51`, `main` with slice-031g merged in, and the landing's commands 1 to 3 read. Run: `pnpm dead-code`, 143 found; 144 with the new exception taken out, the one more being the name it's for.
