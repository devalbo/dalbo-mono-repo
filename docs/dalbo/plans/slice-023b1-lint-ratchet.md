# slice-023b1: what oxlint's rules flag only goes down

Branch `slice-023b1-lint-ratchet`. Decided by devalbo.

Affects: `lint-counts.approved.json` and `oxlint.config.ts` at the root; `packages/lint`; `lintCounts`, moved there; one check in `pnpm check`

**State: approved, and held to `main` since,** by cl-albo1, up to date with `main` at `770e7a53360ba1466b822067ab7e3a05f0c10c31`, 2026-12-27 (UTC), slice-047b in it. Approved by devalbo, 2026-12-24, as the fifth version, agreed by cl-ops1 and cl-rp1. All it waited for is on `main`. **Told what's changed since, devalbo said, 2026-12-27, to cl-ops1: "yes, start building it".** What's changed: the finds are about twice as many, since bfg's own plugins came in with slice-023d; and the check goes in the two lists there are now. Part of [slice-023b](../slice-023b/plan-draft.md): it holds what that one counts, by slice-023a's kind of list.

## Why this slice

slice-023b counts what oxlint's rules flag each day, and stops nothing: the counts can go up as easily as down.

## Interview

- devalbo, 2026-12-24, approving slice-023b: "yes... but we'll need followon slice to ratchet down the metrics that get flagged".

## Goal

no design rule's count can rise, each comes down as code is touched, and one that reaches none stays there.

## Done when

- [x] **`pnpm check` fails where a design rule's count is over its row,** naming the rule, the package and each place. _Shown by:_ `lintRatchet.test.ts`, "fails with one more than its row", on the real oxlint; and planted in `packages/facts`.
- [x] **A row is lowered or taken out by `--today`,** never raised by it unasked, as slice-023a's. _Shown by:_ `lintRatchet.test.ts`, "says to take a row out with one fewer"; `command.test.ts`, "raises no row unasked"; both lists by one command, `bothLowered.test.ts`.
- [x] **A rule at none is an error in `oxlint.config.ts`,** and has no row; one in neither place is refused. _Shown by:_ 222 in `atNone.ts`; one taken out of it, planted, is refused by name; `judged.test.ts`, "refusing a rule with two homes, or none".
- [x] **It takes `--json`,** and is in slice-023h's list of checkers, `packages/lint/src/checkers/checkers.ts`, so its counts are kept at each land; and in slice-047a's list of the checks, `checkList.contract.ts`, `source-code` held to an `approved-list`, in every run; its stage is `static` by that (slice-047b). _Shown by:_ `checkers.test.ts`, each checker of the list over a small repo; `checkers.ts` and `checkList.contract.ts`, and `dev-checks.json` written again.
- [x] **A rule loosened, or a folder left out, is refused** without devalbo's word. _Shown by:_ `lintRatchet.test.ts`, "where a count would come down with no code better"; and planted: a number raised, an override for some files, a folder left out, a rule marked layout, one taken off the list, another named with a smell.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff. **It clears nothing** (cl-ops1/414#2): the list lands first, so new code is held at once. The first clearing, the three import cycles and each rule with 10 or fewer, is a subslice right after, and each one after that another, as slice-038's are.

### The design

1. **How many there are,** tried on `main` at `74aafa2e` in a scratch copy, with bfg's rules and dalbo's oxlint, 1.98.0: 17,931 in 881 files, 5,011 of them in source, by 80 rules, in 3 seconds. Rules `pnpm check` holds already aren't taken out, so slice-023b's own count will be lower. **On `main` at `8fdbdea6`, by `pnpm lint-dailies`: 11,983 by 96 design rules, 1,999 of them in source;** 42 rules have 10 or fewer, 150 in all. The largest is `vitest/prefer-strict-equal`, 2,373.
2. **Most are layout,** where nothing but blank lines, order or grouping changes: the two largest, 5,633, are blank lines in tests. **They have no rows:** they're one number in the daily.
3. **A row for each design rule, package and part,** `src` or `tests`, in `lint-counts.approved.json`, as slice-023a has its own, and lowered the same way. By folder, a file that only moved would ask devalbo's word (cl-ops1/414#1). slice-023b goes on counting by folder, for reading. **One command lowers both lists.** **A rule with a list of its own has no row here,** nor one that counts what a smell of `code-smells` does already. **Each of those is named in the list's `measured`, with its smell,** `closed-sets/no-unexplained-as-const` with `as-const`, 344 by both today; so naming another asks devalbo's word, as loosening a rule does (cl-ops1/820). `prefer-readonly-parameter-types` is an error once slice-040a lands, and the folders still to clear are in that slice's own list, which only goes down too (cl-ops1/539). One home for each count.
   - **The list holds what's measured too:** each design rule with its options, and what's left out, **both read with every `overrides` block in,** as one loosens a rule or leaves files out for a few files alone (cl-rp1/518). Loosening a rule, leaving a folder out, or marking a rule `layout` brings a count down with no code better, so a difference is refused, and only `--raise --approved-by` writes it (cl-rp1/499#2).
   - **A design rule has a row, or is an error, or is named with the smell that counts it, and never none of these** (cl-rp1/499#3, cl-ops1/820). So each with nothing to flag becomes an error in `oxlint.config.ts` as the list is made.
   - **What it can't see:** one taken out and another put in, in the same row, leave the count as it was.
4. **The largest design rules in source** aren't cleared here: more than 3 arguments, 158; more statements than its limit, 89; too complex a function, 32. They're held, and come down by a subslice each, or as the code is touched.
5. **A rule that doesn't suit dalbo is taken off by devalbo,** with why, and never given a high row to quiet it. `no-nodejs-modules` is one to ask: dalbo's adapters are meant to use them.

6. **The contract:** [lintRatchet.contract.ts](contract/lintRatchet.contract.ts). Which rules are design is slice-023b's own list, whichever it is as this starts.
7. **The list is made at the head it lands from,** by `--today`, as slice-023a's is, and never merged by hand. It lands with nothing else at its candidate.

### What it changes, and what that reaches

- **Changes:** `lint/codeSmells`, whose packages, parts and kind of list it uses; slice-023b's `lintCounts` folder, moved from `vitest-preset/daily` to `lint` in a commit that only moves, since nothing that runs may depend on `vitest-preset`, and with it the script `lint-dailies`, `knip.jsonc`'s lines for it and the path in the dailies' part (cl-rp1/518); `oxlint.config.ts`, and the list at the root.
- **Reaches:** every package's lint, since more rules are errors. `dev-checks.json`, written again.
- **The guide's pages, and their words,** by cl-albo1 the day it lands: `style-guide.md`, its head and section 2, "**Each lint rule about design is an error, or its finds are counted in `lint-counts.approved.json` and only go down** (slice-023b1): `--today` lowers a row, and a rise is devalbo's to approve"; `concepts.md`, beside Code smells, the same in a line; `getting-started.md`, where it names the smells' config. `dailies.md` part 8 is cl-ops1's.
- **Crosses:** every slice being built as it lands: each merges `main`, then `--today`. And slice-023e1, in `packages/dalbo/src/recording/marks.ts`.

**Two small ones come with it, from the backlog** (devalbo, 2026-12-24, of another: "we should work through it while we're bring over the checks functionality"):

- **bfg's setting of `typescript/switch-exhaustiveness-check`** (item 270; devalbo, 2026-12-24: "i remember adding it to bfg and i'd be good with it being kept/added here"): `allowDefaultCaseForExhaustiveSwitch: false`, so a `switch` that lists every case has no `default` as well. **A `default` that hides a missing case already fails here,** tried 2026-12-24 with oxlint's own defaults. There's one `default` in all of `packages/`, in `src/recording/marks.ts`, after every case is listed: it throws if Optique ever hands over a kind its types don't have. Under bfg's setting it goes, and the typecheck and this rule still refuse a new kind when Optique is upgraded. `kindToCome` goes with it, being its only use, and so do the file's 3 naked types and its row.
- **`.oxlintrc.smells.json` goes** (item 269), since `pnpm lint-dailies` counts those seven. The archive's lint is looked at first. **Five places on `records` name it, and change the day it lands,** or the daily's part 8 fails: the style guide's head and its section 2, `concepts.md`, `dailies.md` part 8, `getting-started.md`, and `dailies/run-parts.py`, which is cl-ops1's (cl-rp1/524).

## Implementation steps

1. The list, its check, and `--today`.
2. Each design rule at none made an error.
3. `.oxlintrc.smells.json`; and the `switch` setting, with the one `default` it refuses.

## Validation

A fixture with one more than its row fails, one fewer says to lower it. A rule named with its smell passes, with no row and no error; one with neither that isn't named is refused; and naming one more is refused without `--raise --approved-by`. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

`lint-counts` takes 1.6 seconds by itself on this repo, among the static checks, which run side by side (slice-047b). Each package's lint, with 222 rules more, took 2.05 seconds over all of `packages/` and 1.97 before. Its end-to-end cases, seven on the real oxlint, take 15 seconds of `packages/lint`'s integration run.

## Verification record

| Step        | Commit     | Verified by         | Came back                                                                                                                                                              |
| ----------- | ---------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, the move | `9222ef84` | cl-vk7, its builder | 96 design rules counted after it, as before                                                                                                                            |
| 1 to 3      | `44a97632` | cl-vk7, its builder | 19 faults planted one at a time: 15 of the check's own caught by it, one by `switched-off-checks`, and three that would have hidden files from the lint change nothing |

## What went differently from the plan, and why

- **Its folder is `packages/lint/src/codeSmells/lintRatchet/`,** not `codeSmells/` itself, which would have come to more than 12 entries.
- **The contract's `counts` are by rule and file, not folder:** a file named `*.test.ts` outside `tests/` is of the part `tests`, so by folder a part's
  counts don't add up to its row, which `counts:keep` holds. `LintMeasured` and `LintList` are written out, as `Inferred` goes all the way down and JSON has no bottom.
  `lintRuleNameSchema` is used in `heldRuleNameSchema`'s place, as it says. No schema takes or refuses anything else.
- **What the two lists share is one file,** `rowsKept.ts`, and what's asked of each, `asked.ts`: code-smells' own tests passed unchanged on both, but for the type of its words.
- **Two `default`s, not one:** `packages/dalbo/tests/unit/catalog/againstCode.ts` had the other. **And neither `switch` could stay:** `consistent-return`, which the check
  holds, refuses one that returns from every case with no `default`, and bfg's setting refuses the `default`. Both are conditions now, the last step typed to take only the
  kinds left, so a kind Optique adds still fails the typecheck. **So no `switch` that returns from each case can be written here,** which is for cl-albo1.
- **`marks.ts` had no naked type and no row** when this started: `src/pages/marks.ts` has the row, another file.
- **A change in what's measured has no row to put the words on,** so `--raise` puts them after the list's own `approvedBy`.
- **oxlint obeys a `.eslintignore` in silence where it's given a folder:** one planted took 83 files out. This check names each file. `pnpm lint-dailies` and each package's lint
  are given a folder still, so a file like that would hide code from them; it's to go to the backlog.
- **The check found five of the builder's own finds the hour it came in,** and each was put right, not raised.
- **The moved files met `packages/lint`'s lists in a commit after the move:** no row was raised.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo as they approved slice-023b; drafted by cl-albo1.
- **2026-12-24 (UTC), the second version:** cl-ops1/414's two and cl-rp1/499's two that blocked are in; the clearing is out, to a subslice of its own.
- **2026-12-24 (UTC), the fifth version:** slice-023h goes first, so the judge gives an exit and its counts in place of `passed`, and the command takes `--json`. Counted again on `main` at `3912aa0c`: 6,132 by 69 design rules, 654 of them in source; 38 rules have 10 or fewer, 123 in all.
- **2026-12-24 (UTC):** a line in Design 3, on the readonly rule, which slice-040a's list holds.
- **2026-12-24 (UTC):** **approved by devalbo,** design and contract: "Approve (Recommended)".
- **2026-12-27 (UTC):** slices 023a, 023b and 023h are on `main`. Counted again, and held to it: both lists, the guide's pages, and the contract's one import that slice-023h moved. devalbo has the imports' cleanup go first "once we've got the ratcheting checks/fails in place", and this is the one that isn't.
- **2026-12-27 (UTC), devalbo's go,** by cl-ops1/817. cl-ops1 found that a rule with no row and no error would have failed its first day (820): it's named now.
- **2026-12-27 (UTC), built** by cl-vk7: 502 rows, 95 rules, 11,697 finds, 339 more counted by `as-const`; 222 rules at none, each an error. The list says only words devalbo has said. **It's made again at the candidate,** by `--today` where nothing rose; where `main` brought a find in, the list is made afresh.
- **Next:** cl-rp1's review.
