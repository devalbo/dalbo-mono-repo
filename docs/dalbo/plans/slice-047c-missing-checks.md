# slice-047c: what's missing from a check

Branch `slice-047c-missing-checks`. Decided by devalbo.

Affects: `packages/lint`, `packages/vitest-preset`, `packages/facts`, and tests of `packages/dalbo`; the root's `moon.yml`, `package.json` and `knip.jsonc`; the style guide, the concepts and the README

**State: approved** by devalbo, 2026-12-24 (UTC), asked for this plan and its contract with `tests-kept` as a subslice of its own: "fine to do as subslice". By cl-albo1, agreed by all four readers. **Up to date with `main` at `38bcd916`,** 2026-12-24 21:20 UTC. A part of slice-047. Nothing it needs is still to land: slice-023e1, whose check for repeated lists it goes beside, is on `main`. Backlog items 279 and 288.

## Why this slice

slice-039 defined a brand's name twice, and no stress case could load for four landings while every check passed. The review of every checker found that hole and four more like it.

## Interview

- devalbo, 2026-12-24: "yes, avoid duplicate definitions with the check".
- devalbo, 2026-12-24: "do a review of all checkers we have".
- devalbo, 2026-12-24: "no, i want to get code smell and checks from bfg monorepo all integrated ASAP".

## Goal

`pnpm check` fails where a brand's name is defined in two files, where a stress case can't load, and where one of the root's own config files has a wrong type or breaks a lint rule. And `stylelint`, `check:times` and `check:exceptions`, which do nothing here, are gone.

## Done when

- [x] A name defined in two files fails `brand-names`, naming both places; today's six are cleared. _Shown by:_ planted, and `brand-names ✓: 312 names`. Its 54 tests are cl-rv1's.
- [x] A name given as a variable fails it, naming the place; today's seven helpers take a schema in its place. _Shown by:_ planted.
- [x] A stress case that can't load fails `pnpm check`, saying why. _Shown by:_ planted, and `testsListed.test.ts`, "the kinds that are only loaded".
- [x] A wrong type, and a broken lint rule, in each of the root's three config files fail it. _Shown by:_ six planted, one at a time.
- [ ] `check:times`, `check:exceptions`, `stylelint`, its config and the packages that go with it are gone, and `pnpm install` and `pnpm check` pass without them.
- [ ] What it adds to a check is measured, and written below.

## Design and contracts

The contract is [brandNames.contract.ts](brandNames.contract.ts), its examples beside it.

1. **`brand-names`, a check of our own,** in `packages/lint/src/repo/`, beside slice-023e1's. It reads every `defaultBranded("<Name>", …)` in `packages/`: source, tests, stress cases and `bin/`. **Two files is the line:** twice in one file fails as it loads, and `brandRegistry.test.ts` does that on purpose.
   **A name is written out where it's given.** One given as a variable is refused, naming the place, since the call can't say what it is. So nothing follows a helper's calls, which would need to know every shape a helper can have.
   **It reads the syntax tree, by `oxc-parser`, as `closedSetLists.ts` beside it does** (cl-vk7/496): the text alone can't tell a comment or a string, and this check's own tests have `defaultBranded("FileText"` in strings.
   **Only `defaultBranded` counts:** `branded` is given a registry of its own and `familyBranded` registers nothing, so the same name there clashes with nothing. `Answer` and `Code` are in two files that way, in `packages/brands`' tests.
2. **What's there today is put right first,** found by cl-rp1 at slice-023e1's `aefd8997` (cl-rp1/573), and counted again at `38bcd916`, the same seven and the same six:
   - **Seven helpers take a name and pass it on,** with 37 names made through them: four in `packages/facts/src/kinds/brands.ts`, one each in `tags.contract.ts`, `daily/testsListed.ts` and `testsListed.test.ts`. Each gives the schema in its place, and its callers write `defaultBranded("SliceName", textUpTo(500)).schema()`. No brand's rule or message changes. Three of those files are on the plain types' list, at 9, 6 and 13, and come down to none.
   - **Six names are in two files.** Neither package may use the other's, so each says whose it is, as `CheckedFileText` in `packages/limits` does:

     | Name                                             | Stays in                                          | Renamed in                                                                              |
     | ------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------------------------------------- |
     | `FileText`                                       | `packages/facts`                                  | `packages/vitest-preset`, to `QuickFileText`                                            |
     | `PackageFolder`                                  | `packages/limits`                                 | `packages/vitest-preset`, to `QuickPackageFolder`                                       |
     | `DependencyRange`                                | `packages/limits`                                 | `packages/dalbo`'s `ownFolders.test.ts`, to `OwnRange`                                  |
     | `ReportedFile`, `ReportedTest`, `ReportedStatus` | `packages/vitest-preset`'s `daily/testsListed.ts` | `packages/dalbo`'s `testsListed.test.ts`, to `ListedFile`, `ListedTest`, `ListedStatus` |

3. **The stress cases are loaded, and none is run.** `pnpm tests:list` loads every kind, and took 66 s and five minutes of processor time on a busy machine. Every other kind is loaded by its own suite in the same check. So the check loads the kinds that no suite of its own does, which is stress alone: 7 s. **Which those are is worked out,** `DAILY_KINDS` less what `check` runs, so a kind added later isn't missed. By the kind and not by its task's name: the daily runs the scenarios as `scenarios-whole` and a check as `scenarios`, and they're one kind. It's `tests:list`'s own code, given which kinds; the command by itself still lists all.
   **It never waits for workers** (cl-ops1/584): a run that only lists claims none from the pool, as `tests:list`'s do now.
4. **The root has a `typecheck` and a `lint`,** for `oxlint.config.ts`, `oxlint.dailies.config.ts` and `vitest.config.ts`. Tried at `6890a54a` and again at `38bcd916`: both pass, in under half a second each.
5. **bfg's `workspace-links` and `one-version-each` are here already,** in `package-rules`, by slice-023e. Nothing is left to do.
6. **bfg's `tests-kept` is a subslice of its own,** beside this one (devalbo, 2026-12-24: "why leave the tests-kept check out?"; "assume zero and start recording"; "fine to do as subslice"). This plan had left it out, for two reasons that were wrong: code does come over here, from the archive and from bfg, its tests with it; and coverage counts the unit tests alone, so a scenario, an integration, a property or a stress test taken out changes nothing in it. Designed in [tests-kept.plan-draft.md](../slice-047/tests-kept.plan-draft.md).
7. **Out:** `check:times` and `check:exceptions`, which run the archive's dalbo; `.stylelintrc.json`, `stylelint`, `stylelint-config-html`, `stylelint-config-standard` and `postcss-html`, with no style sheet in the repo to read; and `stylelint`'s lines in `knip.jsonc` and `pnpm-workspace.yaml`. **A web project here brings them back,** its own.

**No dependency is added.**

### What it changes, and what that reaches

- **Changes:** `pnpm check` and `check:all`, three tasks more and one that looks at more; and `pnpm quick`, which takes each check that's no test.
- **Reaches:** whoever defines a brand.
- **Crosses:** slice-047a, after it, which puts these in the one list with a stage; and slice-023h, whose list of checkers `brand-names` joins, whichever is second. **Of those being built:** slice-023f, in the packages' `tsconfig.json` files and `vitest-preset`, where a new package setting it holds may want the root's too; and slice-031h2, which changes how a run that only lists is told apart from one that takes workers, so Design 3's last line is tried again after whichever is second.

## Implementation steps

1. The two old commands and `stylelint` out.
2. The seven helpers, the six names, then `brand-names`. Its tests are written by someone other than its builder.
3. The stress cases loaded in a check.
4. The root's `typecheck` and `lint`.
5. The docs.

## Validation

`pnpm check`. Then each "Done when" by a planted fault: a name twice; a stress case importing what isn't there; a wrong type and an unused import in each root config; a brand's name given as a variable.

## Timings

At a load of about 26, 2026-12-24: the stress cases loaded, 6.8 s; the root's `tsc`, 0.2 s; its `oxlint`, 0.4 s. A whole check before and after, once built.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

What the builder went by, on `main` at `09ad20c5`: the six names and the seven helpers are the plan's still. 312 names. `tests-load` finds 28 tests, 7 cases on 4 stores.

## What went differently from the plan, and why

- **`BrandsIn` gives null for a file that doesn't parse,** as `closedSetListsIn` beside it does, and the check stops there. The contract had no answer for one.
- **`defaultBranded` imported by another name is followed,** and one called as a member of something is seen.
- **The root has a `tsconfig.json`,** for its three files alone: without one, `tsc` and the type-aware lint had none to go by.
- **`mostOf`, `textUpTo` and their number are in `packages/facts/src/basics/textMost.ts`:** the helpers' names written out took `brands.ts` past 300 lines.
- **Two listed test files more came down to no plain types,** since they changed: `brands.test.ts` and `devChecks.test.ts`.
- **The tests of where each check runs use `exclusions` in place of `lint` where they need one the root hasn't,** since it has a `lint` now.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** designed by cl-albo1, each piece tried on `main` at `6890a54a` but `brand-names`, which was a search.
- **2026-12-24 (UTC), the second version:** cl-rp1's three that blocked are in: the names given through helpers, three more defined twice, and Design 5, which slice-023e had built.
- **2026-12-24 (UTC), 21:20:** agreed by all four, then read against `main` at `38bcd916`, seven landings on. Its counts and its contract hold. Said more clearly: how a kind is told from its task; and which slices being built it meets.
- **2026-12-24 (UTC): approved by devalbo,** with Design 6 changed: `tests-kept` isn't left out, it's a subslice of its own.
- **2026-12-26 (UTC):** steps 1 to 5 built by cl-vk7. `brand-names`' tests are cl-rv1's.
- **2026-12-26 (UTC):** cl-rv1's tests are in, and their three findings mended: a branch that never ran, `packages/brands` missing from the root's inputs, and plain strings by another name in three tests. A name is what `packages/brands` says one is, by the contract devalbo approved that day.
- **Next:** cl-rv1's yes, then the candidate.
