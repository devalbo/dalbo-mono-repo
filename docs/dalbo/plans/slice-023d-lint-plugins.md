# slice-023d: bfg's eleven lint plugins, ported with their tests

Branch `slice-023d-lint-plugins`. Decided by devalbo.

Affects: `packages/lint/src/plugins/`; `oxlint.dailies.config.ts` and its list; principle 4 and the style guide, on `records`. `pnpm check` is as it was.

**State: approved** 2026-12-24 (UTC) by devalbo, with `oxc-parser` 0.164.0: "yes", at blob `6e5aecdcff77be31311af372fabbe025ea33a57a`; and again, with Design 7 added: "yes", at blob `c6804ad3bfab3b3ef13ef0dbaf40e4f0e729f6dd`. Drafted the same day by cl-albo1, from [slice-023's plan](../slice-023/plan-draft.md), which devalbo approved 2026-12-22; what differs is in Design, "Changed since it was approved". It waits for slice-023a, whose package it goes in, and slice-023b, whose config it goes in, and is read against `main` again before its start.

## Why this slice

bfg-mono-repo wrote eleven plugins for what oxlint can't see: a parameter with a default, an `await` in a condition, data written onto in place, a closed set given a bare brand. dalbo has none of them.

## Interview

- devalbo, 2026-12-24: "i want to get code smell and checks from bfg monorepo all integrated ASAP"; then, of copying bfg's files, "yes, feel free to copy them" and "they should be reviewed, but hopefully not much to tweak/implement".
- The rest is in slice-023's plan, "Interview".

## Goal

each daily says how many times dalbo's code goes against each of bfg's own rules, and where.

## Done when

- [x] **The eleven are in `packages/lint`,** with their tests, every type branded, coverage at 100%. _Shown by:_ `packages/lint`'s unit tests, 742 with those there before; `naked-types`.
- [x] **Each rule is on in the dailies' config,** at warn, with its mark, and counted by `lint-dailies` with the rest. _Shown by:_ `dailiesPlugins.test.ts`, by oxlint's own reading of the config, and `dailyRules.test.ts`.
- [x] **`no-throw` is in dalbo's form:** a throw with its reason said passes, any other is counted (slice-023's plan, Design 3), a test for each case there. _Shown by:_ `unwritablePlugin.test.ts`.
- [x] **The first count,** each rule's, written below.
- [ ] The docs in the same commits: the style guide, the concepts' checks and the dailies' part, on `records`, and `AGENTS.md`'s list of checks where it changes.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Copied, then fitted, in commits of their own.** The first has bfg's files as they are at `7ce6e0de0`, with their tests, each with its source's path and commit at its head. Every one after it is a fitting. So the review reads the fittings, by `git diff` from the first, and doesn't read bfg's again.
2. **What's copied:** `tooling/scripts/src/lint/`, 13 files and 2,222 lines; `packages/testing/game-testing/src/lint/`, 6 files and 546 lines; and their tests; `closedNames.ts`, which `closed-sets` reads. `immutablePlugin.ts` is there from slice-023a. bfg's `packageFolders.ts` and `catalog/catalog.ts` aren't copied: dalbo's own packages' list is read in their place. **The fitting is mostly brands,** about 395 plain types by cl-rp1's count, so the copying commit fails `pnpm check` till they're done.
3. **What's fitted is slice-023's Design 3,** as approved: `flow` takes dalbo's brands; `boundaries` reads `packages/*`, its files through a port; `processes` names dalbo's own files that start programs; `site-paths` finds nothing here, ready for a site; `no-throw` as above.
4. **No contract of its own:** a rule's name goes in slice-023b's list, and its counts in slice-023b's shape, which takes them as they are.
5. **Changed since it was approved:** nothing in what it does. Of the plugins, `closed-sets` finds a repeat within one file; one between packages is slice-023e's.
6. **One dependency, for development,** approved by devalbo 2026-12-24: `oxc-parser`, which `boundaries` reads a package's exports with; at 0.164.0, cl-rp1's yes given; bfg uses it, at 0.161.0. Added by this slice or slice-023e, whichever is first; slice-023b doesn't need it.

7. **Read against `main` on 2026-12-24,** at `643fbf14`, slices 023e and 023e1's candidate. The design stands; what's new since it was approved is what now holds the package it goes in:
   - **Its own code is counted.** `code-smells` holds `packages/lint` to its rows, and these are 19 files that read syntax trees. A count that rises is put right in the code first. What's left is a list shown to devalbo, each with why, before it lands; no row is raised without their words.
   - **A folder holds 12.** Straight in `src/plugins/`, the ten of `tooling` with `entries/` are 11, `immutable/` being elsewhere; so `closed-sets`' six are in a folder of their own.
   - **Only `bin/` touches the disk or git,** as `smellsPlugin.ts` does it: `boundaries` and `entries/` are given their reads.
   - **A closed set is spelled once** (`closed-sets-spelled-once`), in the copied files too.
   - **`oxc-parser` 0.164.0 is there,** by slice-023e, so this adds no dependency.
   - **Written readonly from the start** (cl-ops1/611). slice-040a refuses a plain `Map` or `Set` there, but its rule for parameters is still off in the whole of `packages/lint/src`, one of the sections to be cleared, so no check would say. Before the hand-off the lint is run on `src/plugins/` with that section's line taken out, and finds nothing.
   - **The dailies' config takes a plugin by path or by name,** as it has `oxlint-plugin-complexity`, and `dailyRules.ts` takes its rules under the plugin's name. A name that isn't bfg's shared lint's wants the test there told of it.

## Implementation steps

1. bfg's files, copied.
2. The ten of `tooling`, fitted; then `closed-sets`; then `no-throw`.
3. Their rules in the dailies' list, and the first count.

## Validation

bfg's tests pass on the fitted copies, and `no-throw`'s own cases with them. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

What `lint-dailies` takes, once each, at a quiet moment: 0.67 s without them, on `main` at `7e2828bb`; 0.99 s with them.

## The first count

On this branch, 2026-12-24, of 349 rules: 4,315 in all from the plugins, of 10,764 by design rules. In tests is a package's
`tests/`; the rest is `src/`, `bin/`, `scripts/` and `shared-test/`.

| Rule                                        | Outside tests | In tests |
| ------------------------------------------- | ------------- | -------- |
| `boundaries/entry-exported-in-tests`        | 0             | 442      |
| `boundaries/stay-in-package`                | 0             | 2        |
| `closed-sets/no-bare-brand`                 | 1             | 7        |
| `closed-sets/no-bare-closed-name`           | 37            | 92       |
| `closed-sets/no-bare-numeric-name`          | 2             | 11       |
| `closed-sets/no-plain-schema-leaf`          | 88            | 97       |
| `closed-sets/no-unexplained-as-const`       | 147           | 203      |
| `closed-sets/no-untyped-literal-collection` | 11            | 23       |
| `comments/nullable-said-in-docblock`        | 38            | 5        |
| `comments/time-as-plain-number`             | 22            | 43       |
| `flow/await-stands-alone`                   | 435           | 1,647    |
| `flow/calls-nest-three-deep`                | 53            | 46       |
| `flow/no-await-in-condition`                | 99            | 29       |
| `immutable/inferred-readonly`               | 31            | 0        |
| `immutable/no-assign-onto-existing`         | 7             | 10       |
| `immutable/readonly-fields`                 | 77            | 0        |
| `named-shapes/no-unnamed-return-shape`      | 34            | 21       |
| `naming/no-capitalised-function`            | 8             | 15       |
| `parameters/no-defaults`                    | 76            | 305      |
| `processes/no-child-process`                | 2             | 30       |
| `unwritable/no-throw`                       | 119           | 0        |

None at all from `boundaries/no-pass-through-in-tests`, `closed-sets/no-enum-as-pattern`, `closed-sets/no-string-default`,
`closed-sets/no-tag-by-reflection`, `site-paths/no-root-path` and `unwritable/throw-fails-loudly`: nobody has written
`// fails loudly:` yet, nor `// can't happen:`, so all 119 throws outside tests are counted as refusals, whichever they are.
`comments/no-docblock-between-imports` is a layout rule, in that one number; it finds 1.

## Verification record

| Step   | Commit                                     | Verified by | Came back                                                                                                               |
| ------ | ------------------------------------------ | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1 to 3 | `840e20a65b1f1cab50818b7a4aa1188f3c7f1ef6` | cl-vk7      | `pnpm check` passed, 56 tasks, 11 of them cached, 8 m 11 s, with `main` at `7e2828bb`                                   |
| faults | the hand-off's                             | cl-vk7      | 12 planted in what was rewritten, one at a time: 11 caught; the one missed, a stylesheet read as code, has its case now |

## What went differently from the plan, and why

- **The readonly lint finds 117 places in `src/plugins/`, not none** (Design 7), and none is a type of ours: each is a node
  of oxlint's or oxc-parser's tree, or holds one, which those libraries declare as writable. Letting their types by name by,
  as zod's are, doesn't clear it, since a union with one (`ESTree.Node | null`) is still refused. So `packages/lint/src`'s
  section can't be cleared by how the plugins are written: it needs an answer for syntax trees first.
- **Not copied on: `codeEntriesIn`,** in `entryExports.ts`, which nothing here uses, and its test. The caches' clearing went
  too: each reader holds its own.
- **`boundaries` takes `code-smells`' port for a package.json** (`rules/manifests.ts`), so nothing here reads one twice over;
  `bin/manifestOnDisk.ts` is the disk's, for both.
- **A module found is a file.** bfg's took a folder of that name for one, and would have failed reading it.
- **`flow/await-stands-alone` lets a `using` by,** and an `await using`, as it does a `const`: bfg writes none, and dalbo 43.
- **`processes` lets by a package's `bin/`,** `packages/dalbo/src/adapters/node.ts` and `vitest-preset`'s
  `programLimitHeld.ts`: dalbo has no package for starting programs, as bfg has.
- **Where each is read is as bfg has it:** `immutable`'s two on types and `unwritable`'s two never in tests, and
  `no-bare-brand` not in `packages/brands`.
- **`closed-sets`' list of names is bfg's,** a game's among them (`room`, `seat`). dalbo's own are for later.
- **Two smells' rows came down:** `folder-reach` in `packages/lint`'s source from 6 to 4, `parent-import` from 11 to 9. None rose.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, put first by devalbo.
- **2026-12-24 (UTC):** approved by devalbo.
- **2026-12-24 (UTC):** read against `main` by cl-albo1: Design 7.
- **2026-12-24 (UTC):** approved again by devalbo, with Design 7.
- **2026-12-24 (UTC):** started by cl-vk7, with `main` at `7e2828bb` merged in: copied in `0ff86b35`, fitted from `be537fa2` on.
- **Next:** cl-rv1 reads the fittings, `git diff 0ff86b35` over `packages/lint`.
