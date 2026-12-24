# slice-023c1: what knip finds is cleared, and unused code is gone

Branch `slice-023c1-unused-cleared`. Decided by devalbo.

Affects: 26 files of source in five packages, and the tests that use what goes; the root's `package.json` and lockfile; `knip.jsonc`

**State: approved** 2026-12-24 (UTC) by devalbo: "23c1 plan looks good", asked "Do you approve slice-023c1's plan?", at blob `61bada41d5d44d9bf49ce716ef2f36bc88ce5703`. Agreed before that by cl-ops1 (408) and cl-rp1 (499). Drafted by cl-albo1. Part of [slice-023c](../slice-023c/plan-draft.md), and starts once that's on `main`, since its list is what this clears. **It waits for the slices then being built that edit the same files,** as cl-ops1 finds at the kickoff (408#1).

## Why this slice

slice-023c lists code nobody uses, and clears none of it. Listed each day and left there, it's noise nobody reads.

## Interview

- devalbo, the same day: the two under "Done when".
- devalbo, 2026-12-24, approving slice-023c: "yes for 23c, but there should be a 23c1 to clear up the findings and get rid of unused code in here".

## Goal

knip detects nothing, and no check is impacted.

## Done when

devalbo, 2026-12-24: "acceptance criteria for that would be the check detects nothing and no checks are impacted".

- [ ] **knip detects nothing,** in both its runs, with no exception added to `knip.jsonc` to get there: what's in it is slice-023c's, for what knip can't see.
- [ ] **No check is impacted:** `pnpm check:all` passes with the same checks in it, `dev-checks.json` as it was; no approved list has a row more or a count raised, and coverage is at 100% still. A test goes only where the code it tested has gone, each named below.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **What there is,** by bfg's knip on `main` at `74aafa2e`; the builder goes by slice-023c's own list on the day: 80 names in 26 files, 35 of them in `packages/dalbo`, 32 in `facts`, 5 in `store-evolu`, 4 in `store-json` and 4 in `vitest-preset`; and five libraries. **It will be longer, by about 58 names** (cl-rp1/499#1): slice-023c lists what a package's `index.ts` passes on too. Most are used inside their package, and lose that line alone.
2. **A name nothing uses:** the code goes, where nothing else in its file uses it. One only passed on from another file, as `withheldAs` from `recording/scrub.ts`, loses that line alone.
3. **A name only tests use, one at a time:** the test goes through what the program uses, and the name is no longer exported; or, where the program doesn't need the code at all, it goes with its tests. **One that seems to have to stay is asked of devalbo,** since a line for it would be an exception.
4. **A type in a contract,** 16 of them, is there to be built to. Where the code is built by it, it's used, and it's imported there; where it isn't, it goes.
5. **The old format's code, `facts/v1/`, 3 names,** is looked at last: a migration may read by it, and then it's in use and knip should see it.
6. **The libraries:** `stylelint`, `stylelint-config-standard`, `stylelint-config-html` and `postcss-html` go, with `.stylelintrc.json`, unless something in the archive runs them; `dalbo-brands` goes from `packages/store-tests`, with its place in `PACKAGE_RULES`.
7. **Naked types:** 15 of the 26 files are on the list, with 62 between them, and each comes down to none.

### What it changes, and what that reaches

- **Changes:** `dalbo`, `facts`, `store-evolu`, `store-json` and `vitest-preset`, a few names in each of about 26 files or more.
- **Reaches:** nothing outside: what goes, nothing uses.
- **Crosses:** whatever else edits those files as it starts, listed at the kickoff.

## Implementation steps

1. The libraries.
2. What nothing uses, a package at a time.
3. What only tests use, a package at a time.

## Validation

`pnpm check` after each package, knip's list read again after each, and `pnpm check:all` once, on its candidate.

## Timings

None expected to change.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo as they approved slice-023c; drafted by cl-albo1.
- **2026-12-24 (UTC):** a yes from cl-ops1 (408) and cl-rp1 (499); what rode is in.
- **2026-12-24 (UTC):** approved by devalbo.
- **Next:** started once slice-023c lands, read against `main` first.
