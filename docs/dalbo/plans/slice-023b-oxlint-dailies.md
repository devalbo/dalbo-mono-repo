# slice-023b: oxlint's own rules, counted with the dailies

Branch `slice-023b-oxlint-dailies`. Decided by devalbo.

Affects: `oxlint.dailies.config.ts` at the root; `packages/vitest-preset/src/daily/lintCounts/`; one moon task, not in `pnpm check`; the dailies' part 8.

**State: approved** 2026-12-24 (UTC) by devalbo: "yes... but we'll need followon slice to ratchet down the metrics that get flagged", at blob `651249377286d933a4b5da978a4868d5c591bf7c`. Drafted the same day by cl-albo1, from [slice-023's plan](../slice-023/plan-draft.md), which devalbo approved 2026-12-22; what differs is in Design, "Changed since it was approved". It waits for nothing. **What it counts is held, and brought down, by slice-023b1,** after it.

## Why this slice

bfg-mono-repo has oxlint's `style` and `perf` rules on, and more by name: 3 arguments at most, no import cycles, how complex a function is. dalbo's daily has seven.

## Interview

- devalbo, 2026-12-24: "i want to get code smell and checks from bfg monorepo all integrated ASAP"; then, of copying bfg's files, "yes, feel free to copy them" and "they should be reviewed, but hopefully not much to tweak/implement".
- The rest is in slice-023's plan, "Interview".

## Goal

each daily says how many times dalbo's code goes against each of oxlint's rules that bfg uses, and where.

## Done when

- [x] **Every rule bfg has on is on, by its name,** at warn, each marked `design` or `layout`; a test names any that bfg's config has and the list doesn't. **Shown by** `dailyRules.test.ts`: each of bfg's is there but what the check holds, and one left out with why; each is at warn.
- [ ] **`lint-dailies` prints the counts** as the contract has them, and the day's file keeps them. **The first half is shown,** by `lintDailies.test.ts` and `lintCounts.test.ts`. **The second is open:** cl-ops1's part 8 keeps them, written and tried, and it goes in as this lands.
- [x] **The seven rules' trend goes on unbroken:** their limits as now, tests left out. **Shown** at `90d42f3c`: 335, the same rule by rule as `.oxlintrc.smells.json` gives; `dailyRules.test.ts` holds their limits and that tests are left out.
- [x] **`pnpm check` is as it was.** **Shown:** nothing changed in `oxlint.config.ts`, moon's root tasks or the `check` scripts, and it passed at `90d42f3c`.
- [ ] The docs in the same commits: the style guide, the concepts' checks and the dailies' part, on `records`, and `AGENTS.md`'s list of checks where it changes. **Open:** `AGENTS.md` and the preset's README are in; the words on `records` are cl-albo1's, after the land.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Copied, then fitted, in commits of their own.** The first has bfg's files as they are at `7ce6e0de0`, with their tests, each with its source's path and commit at its head. Every one after it is a fitting. So the review reads the fittings, by `git diff` from the first, and doesn't read bfg's again.
2. **What's copied:** the rules and their settings, from `packages/config/oxlint-config/src/base.ts`.
3. **The design is slice-023's 4,** as approved. The contract: [lintCounts.contract.ts](../slice-023/contract/lintCounts.contract.ts).
4. **Changed since it was approved:** its code goes in `packages/vitest-preset/src/daily/`, where what runs daily is, so it needn't wait for slice-023a's package.
5. **One dependency, for development:** `oxlint-plugin-complexity` 4.2.1 (devalbo approved it 2026-12-22). **None of its peers is added.** `oxc-parser`, `estree-walker` and `diff` are each optional, which this plan had wrong until devalbo asked whether bfg uses them. Only its `standalone` and `diff` entries import them, and oxlint loads neither: tried in a scratch folder without the three, under dalbo's oxlint 1.98.0, it found what it should. **`minLines` is set to 0, as bfg has it:** left out, short functions are passed over.

## Implementation steps

1. The config, its list and marks.
2. The counts, and the moon task.
3. The dailies' part 8, and the first count, written below.

## Validation

`lint-dailies` is run by hand and its counts read back against oxlint's own. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

`pnpm lint-dailies` over every package takes 1 to 2 s. Its integration test, 1 s.

## Verification record

| Step | Commit              | Verified by         | Came back                                                                                                                                                                                                   |
| ---- | ------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 2 | `70ddb344`          | cl-rv1, its builder | read back against oxlint's own report: 18,223 warnings, each design rule's number the same; 5,936 in 67 design rules, 12,287 layout. The seven smells: 325, rule by rule what `.oxlintrc.smells.json` gives |
| 1, 2 | the head handed off | cl-rv1              | 27 faults planted: 22 caught, and the five that passed, each a changed number or setting, have cases now                                                                                                    |
| all  | `aea351e3`          | cl-rv1              | `pnpm check` passed, `main` at `b13771a6` in it: 46 tasks, 725 scenarios, 145 integration, 8 m 17 s. The run before it stopped in seconds, at a test not formatted                                          |
| all  | `90d42f3c`          | cl-rv1              | `pnpm check` passed, `main` at `2b4a5719` in it, with slice-023c: 46 tasks, 31 cached, 10 m 14 s, the load past 200 for much of it                                                                          |

## What went differently from the plan, and why

- **A script, `pnpm lint-dailies`, and no moon task:** every task has to be in `DEV_CHECK_TYPES` since slice-038a, and one no script runs is
  refused (cl-ops1/417#1), as slice-023c has it.
- **The list has 321 rules:** 320 of bfg's and the smells' that oxlint has, and the complexity plugin's. **What `pnpm check` holds is left out,** by
  oxlint's own reading of its settings. So is `import/no-nodejs-modules`, which the Node fence holds, in a list in the test, with why.
- **bfg's React and accessibility rules are on,** and find four things here, by two rules, neither in React: "every rule bfg has on is on".
- **One rule the check holds is looser than bfg's,** and not counted: `typescript/switch-exhaustiveness-check`, where bfg lets no `default` stand in for a case.
- **The smells are on outside tests, and never off in them,** by an override's `excludeFiles`: slice-040 has devalbo asked for each rule a config
  of ours turns off, and refuses one turned off by code. The counts are the same.
- **`vitest/require-hook` has none of bfg's allowed calls,** which are the names of its own test suites, so dalbo's own are counted.
- **`layout`, where the test in Design 4 leaves room:** a rule that has statements, members or imports put in an order or together is layout, as
  `default-case-last` and `no-duplicate-imports`; so is `arrow-body-style`, where a `return` goes with its braces.
- **bfg's copied files have no tests of their own:** `base.ts` is settings. `limitRules.ts`' three numbers are in `bfgBase.ts` with the rest.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, put first by devalbo.
- **2026-12-24 (UTC):** agreed by cl-rp1 and cl-ops1; three libraries taken out; approved by devalbo.
- **2026-12-24 (UTC):** built by cl-rv1.
- **2026-12-24:** `main` merged in with slice-023c, and `knip.jsonc` told of the dailies' lint config and its plugin. The config is an entry of the program's, its own export let by, or its two files would be listed as used by tests alone. `pnpm dead-code` then lists two of this slice's, and rightly: `BFG_CATEGORIES` and `BFG_OFF`, exported for a test.
- **Next:** cl-rp1's review, and the library approved by them; then part 8 of the dailies, cl-ops1's.
