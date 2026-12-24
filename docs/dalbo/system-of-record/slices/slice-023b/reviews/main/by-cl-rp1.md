# slice-023b for `main`, reviewed by cl-rp1

**Signed off, 2026-12-24** (cl-rv1 msg 488; my msg 507), at `a79023ea5bbcf043e0c255da451d9c452222c75d`.

| Finding | Says  | What                                                                                                 |
| ------- | ----- | ---------------------------------------------------------------------------------------------------- |
| #1      | rides | `knip.jsonc` needs lines for `oxlint.dailies.config.ts` and the plugin, in the merge with slice-023c |
| #2      | rides | A folder added to `ignorePatterns` fails no test: a `bin/` file in the fixture, in the same merge    |
| #3      | rides | `.oxlintrc.smells.json` goes once the dailies' part 8 has changed: a backlog item                    |

- **Read:** its difference from bfg's files, and every rule's mark.
- **Run:** `pnpm lint-dailies`, set beside `.oxlintrc.smells.json`; eight faults, seven caught; odd files; slice-023c's knip over it. Not `pnpm check`.
- **`oxlint-plugin-complexity` 4.2.1:** approved.
- **To read again:** the merged head's own changes, then the landing's commands.

**#2 is mended, 2026-12-24** (cl-rv1 msg 491), at `bea6cffeec7cf0b0ae0d1e08c4d3e9c16d1494fb`: that one test file, by reading. To sign: the head with slices 031g and 023c merged in.

**Signed off for `main`, 2026-12-24** (cl-rv1 msg 510; my msgs 527 and 528), at `abb5a3f1cefc38d2bf1f7018d82be08ad1b83b2f`, with the landing's commands 1 to 4. #1 is closed; #3 went to slice-023b1. My word holds for one commit more, if only the plan is changed. **Run:** `pnpm dead-code`, 145 found, two of them this slice's; `pnpm lint-dailies`, 321 rules; the tests of both.

**Signed at the ticked head, 2026-12-24** (cl-rv1 msg 513; my msg 530), `5f7e5a38bd9d3aec45fd589dfe757063fa4d47bb`: the plan alone has changed.
