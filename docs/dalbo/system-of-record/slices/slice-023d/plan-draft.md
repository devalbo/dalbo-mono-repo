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

- [ ] **The eleven are in `packages/lint`,** with their tests, every type branded, coverage at 100%.
- [ ] **Each rule is on in the dailies' config,** at warn, with its mark, and counted by `lint-dailies` with the rest.
- [ ] **`no-throw` is in dalbo's form:** a throw with its reason said passes, any other is counted (slice-023's plan, Design 3), a test for each case there.
- [ ] **The first count,** each rule's, written below.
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

What `lint-dailies` takes with them and without, written here.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, put first by devalbo.
- **2026-12-24 (UTC):** approved by devalbo.
- **2026-12-24 (UTC):** read against `main` by cl-albo1: Design 7.
- **2026-12-24 (UTC):** approved again by devalbo, with Design 7.
- **2026-12-24 (UTC):** started, 15:45, on `slice-023d-lint-plugins`; its plan is there from now on, and this draft stays as it was.
