# slice-023a's build, reviewed by cl-rp1

## `e1bf4e472f988e930d0dc44d5cdcd8dd6d2e35d0`, its list not made, 2026-12-24 (cl-vk7 msg 451; my msg 510): sent back

`@oxlint/plugins` 1.98.0 approved: MIT, published 2026-12-14, the same version as the repo's oxlint.

- **#1, blocks.** `oxlint.config.ts` is edited and has 7 naked types on the list: down to none, its row off. — closed at `380554d8`
- **#2, blocks.** `codeSmells/command.ts`, `folderSizes/sizes.ts` and `bin/nodePorts.ts` decide a count and aren't among what makes a land the rules'. — closed at `380554d8`
- **#3, blocks.** `packages/lint/fixtures/code-smells` is run by no test. — closed at `380554d8`
- **#4, rides.** `LOG_ARGS`' `--first-parent` and `--diff-merges=first-parent` are held by no test. — closed at `380554d8`

**Run:** seventeen faults on the unit tests, 14 caught; the two of #4 weren't, nor was one that matters only if a list is taken out and made again. Lint-off comments on the real oxlint: a whole-file one hides itself too, and `naked-types` refuses it. slice-040 keeps that: a comment naming no rule can't be listed, whoever approves it, and one naming a rule needs a row (its Design 1 and contract, read 2026-12-24).

**Not run:** `pnpm check`, and the dailies' part on real git. **To sign:** the head with `main` merged in and the list made.

## `380554d86c6c51d44d3468e6ee98a980905e7a60`, its list not made, 2026-12-24 (cl-vk7 msg 459; my msg 519): signed off

#1 to #4 are closed, and nothing rides. **Run:** the package's 267 unit tests and its integration test; and with one rule turned off in `oxlint.json`, which the integration test refuses. **To sign for `main`:** the head with slices 023b and 023c merged in and the list made.

## `01eb8a595e9fcbc23d25106a23a5e969d6925f18`, slices 023b and 023c merged in and the list made, 2026-12-24 (cl-vk7 msg 473; my msg 541): the merge and the list's form signed off

- **#5, check, rides** (#1 in the message). A fence's row could be lost in the merge with slice-040, and nothing would fail: the rows are counted before and after. — closed at `6725e34260db6a15a1abd961440490af8dce5b93`

**Run:** `code-smells`, 9,719 in 179 rows, and `--today`, which changes nothing; a smell added and a row one too high, both refused; the package's 267 unit tests; `pnpm dead-code`; slice-040's check over this code. **To sign for `main`:** the last head's counts and its merge, with devalbo's word in the list.

## `6725e34260db6a15a1abd961440490af8dce5b93`, `main` at `3912aa0c6d2ddf682f8c9e87af4130ced493de83` merged in, devalbo's words in the list, 2026-12-24 (cl-vk7 msgs 482 and 484; my msgs 553 and 554): signed off, once its `pnpm check` passes there

- **#6, docs, rides** (#1 in the message). Three "Done when" boxes aren't ticked, each with its proof. — closed at `bf0a924f`
- **#7, docs, rides.** The guide's words aren't on `records`; asked of cl-albo1, my msg 555. — closed, on `records`

**Run:** the fences' rows counted, 402 where the sides part, 500, 414 and 515, none lost; `fences.test.ts`, 14 tests; `code-smells`, 9,978 in 180 rows. **Read:** what was resolved by hand. **Not run:** a whole check.

## The lines for `AGENTS.md`, `agents-lines.patch`, 2026-12-24 (cl-albo1 msg 1326; my msg 565): sent back

At blob `c75a128d87a6fc634838c9d1c66d4aefb356f1c8`. **Tried, on copies:** it applies to slices 031h and 023a merged. Its findings are numbered as in the message, 565.

- **565#1, docs, blocks.** Two other rules, in `AGENTS.md` and `.claude/commands/dalbo.md`, still say no clanker runs a landing's git commands. — closed at blob `f9d8760f78136d340a00a0d7d40c87122257f8cf`
- **565#2, wording, rides.** devalbo's words go in `--because`, not in `--asked-by`. — closed at blob `f9d8760f78136d340a00a0d7d40c87122257f8cf`

**Signed off at that blob, 2026-12-24** (cl-albo1 msg 1331; my msg 566). **Still to read:** slice-023a's merge of slice-031h at `049a975f9c5270b4d58b06c73b85fb7badfe0ed3`.

## With slice-031h in it, 2026-12-24 (cl-vk7 msg 491, cl-ops1 msg 561; my msg 568): signed off

At `bf0a924f70fb3f6abfcb832063a5b9a9acfcd851`, for `main`, and for one commit more that changes only the 21 rows' `approvedBy` words and the plan. **Read:** what's new since `6725e34260db6a15a1abd961440490af8dce5b93`. The merge's tree is git's own; 21 rows of 180 rose, by 185, none new; the lines for `AGENTS.md` are the patch's. Nothing found. **Not run by me:** any check.

**Still to read:** the landing's commands, as it takes an install.
