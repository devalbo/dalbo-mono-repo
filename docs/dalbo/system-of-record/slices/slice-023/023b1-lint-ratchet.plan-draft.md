# slice-023b1: what oxlint's rules flag only goes down

Branch `slice-023b1-lint-ratchet`. Decided by devalbo.

Affects: `lint-counts.approved.json` and `oxlint.config.ts` at the root; `packages/lint`; `lintCounts`, moved there; one check in `pnpm check`

**State: drafted, the fifth version,** 2026-12-24 (UTC) by cl-albo1. Agreed by cl-ops1 and cl-rp1 at the fourth; what's changed since is slice-023h's shape alone. **Approved by devalbo, 2026-12-24.** Part of [slice-023b](../slice-023b/plan-draft.md), and starts once that, slice-023a and slice-023h are on `main`, so its check gives a typed result as every checker does: it holds what the one counts, by the other's kind of list.

## Why this slice

slice-023b counts what oxlint's rules flag each day, and stops nothing: the counts can go up as easily as down.

## Interview

- devalbo, 2026-12-24, approving slice-023b: "yes... but we'll need followon slice to ratchet down the metrics that get flagged".

## Goal

no design rule's count can rise, each comes down as code is touched, and one that reaches none stays there.

## Done when

- [ ] **`pnpm check` fails where a design rule's count is over its row,** naming the rule, the package and each place.
- [ ] **A row is lowered or taken out by `--today`,** never raised by it unasked, as slice-023a's.
- [ ] **A rule at none is an error in `oxlint.config.ts`,** and has no row; one in neither place is refused.
- [ ] **It takes `--json`,** and is in slice-023h's list of checkers, so its counts are kept at each land.
- [ ] **A rule loosened, or a folder left out, is refused** without devalbo's word.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff. **It clears nothing** (cl-ops1/414#2): the list lands first, so new code is held at once. The first clearing, the three import cycles and each rule with 10 or fewer, is a subslice right after, and each one after that another, as slice-038's are.

### The design

1. **How many there are,** tried on `main` at `74aafa2e` in a scratch copy, with bfg's rules and dalbo's oxlint, 1.98.0: 17,931 in 881 files, 5,011 of them in source, by 80 rules, in 3 seconds. Rules `pnpm check` holds already aren't taken out, so slice-023b's own count will be lower.
2. **Most are layout,** where nothing but blank lines, order or grouping changes: the two largest, 5,633, are blank lines in tests. **They have no rows:** they're one number in the daily.
3. **A row for each design rule, package and part,** `src` or `tests`, in `lint-counts.approved.json`, as slice-023a has its own, and lowered the same way. By folder, a file that only moved would ask devalbo's word (cl-ops1/414#1). slice-023b goes on counting by folder, for reading. **One command lowers both lists.** **A rule with a list of its own has no row here:** `prefer-readonly-parameter-types` is an error once slice-040a lands, and the folders still to clear are in that slice's own list, which only goes down too (cl-ops1/539). One home for each count.
   - **The list holds what's measured too:** each design rule with its options, and what's left out, **both read with every `overrides` block in,** as one loosens a rule or leaves files out for a few files alone (cl-rp1/518). Loosening a rule, leaving a folder out, or marking a rule `layout` brings a count down with no code better, so a difference is refused, and only `--raise --approved-by` writes it (cl-rp1/499#2).
   - **A design rule has a row or is an error, never neither** (cl-rp1/499#3). So each with nothing to flag becomes an error in `oxlint.config.ts` as the list is made.
   - **What it can't see:** one taken out and another put in, in the same row, leave the count as it was.
4. **The largest design rules in source** aren't cleared here: more than 3 arguments, 158; more statements than its limit, 89; too complex a function, 32. They're held, and come down by a subslice each, or as the code is touched.
5. **A rule that doesn't suit dalbo is taken off by devalbo,** with why, and never given a high row to quiet it. `no-nodejs-modules` is one to ask: dalbo's adapters are meant to use them.

6. **The contract:** [lintRatchet.contract.ts](contract/lintRatchet.contract.ts). Which rules are design is slice-023b's own list, whichever it is as this starts.
7. **The list is made at the head it lands from,** by `--today`, as slice-023a's is, and never merged by hand. It lands with nothing else at its candidate.

### What it changes, and what that reaches

- **Changes:** `lint/codeSmells`, whose packages, parts and kind of list it uses; slice-023b's `lintCounts` folder, moved from `vitest-preset/daily` to `lint` in a commit that only moves, since nothing that runs may depend on `vitest-preset`, and with it the script `lint-dailies`, `knip.jsonc`'s lines for it and the path in the dailies' part (cl-rp1/518); `oxlint.config.ts`, and the list at the root.
- **Reaches:** every package's lint, since more rules are errors.
- **Crosses:** every slice being built as it lands: each merges `main`, then `--today`. And slice-023e1, in `packages/dalbo/src/recording/marks.ts`.

**Two small ones come with it, from the backlog** (devalbo, 2026-12-24, of another: "we should work through it while we're bring over the checks functionality"):

- **bfg's setting of `typescript/switch-exhaustiveness-check`** (item 270; devalbo, 2026-12-24: "i remember adding it to bfg and i'd be good with it being kept/added here"): `allowDefaultCaseForExhaustiveSwitch: false`, so a `switch` that lists every case has no `default` as well. **A `default` that hides a missing case already fails here,** tried 2026-12-24 with oxlint's own defaults. There's one `default` in all of `packages/`, in `src/recording/marks.ts`, after every case is listed: it throws if Optique ever hands over a kind its types don't have. Under bfg's setting it goes, and the typecheck and this rule still refuse a new kind when Optique is upgraded. `kindToCome` goes with it, being its only use, and so do the file's 3 naked types and its row.
- **`.oxlintrc.smells.json` goes** (item 269), since `pnpm lint-dailies` counts those seven. The archive's lint is looked at first. **Five places on `records` name it, and change the day it lands,** or the daily's part 8 fails: the style guide's head and its section 2, `concepts.md`, `dailies.md` part 8, `getting-started.md`, and `dailies/run-parts.py`, which is cl-ops1's (cl-rp1/524).

## Implementation steps

1. The list, its check, and `--today`.
2. Each design rule at none made an error.
3. `.oxlintrc.smells.json`; and the `switch` setting, with the one `default` it refuses.

## Validation

A fixture with one more than its row fails, one fewer says to lower it. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

What it adds to `pnpm check`, written here.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo as they approved slice-023b; drafted by cl-albo1.
- **2026-12-24 (UTC), the second version:** cl-ops1/414's two and cl-rp1/499's two that blocked are in; the clearing is out, to a subslice of its own.
- **2026-12-24 (UTC), the fifth version:** slice-023h goes first, so the judge gives an exit and its counts in place of `passed`, and the command takes `--json`. Counted again on `main` at `3912aa0c`: 6,132 by 69 design rules, 654 of them in source; 38 rules have 10 or fewer, 123 in all.
- **2026-12-24 (UTC):** a line in Design 3, on the readonly rule, which slice-040a's list holds.
- **2026-12-24 (UTC):** **approved by devalbo,** design and contract: "Approve (Recommended)".
- **Next:** started once slices 023a and 023h are on `main`.
