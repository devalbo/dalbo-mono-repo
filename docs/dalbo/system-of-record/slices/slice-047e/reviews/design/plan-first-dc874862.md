# slice-047e: any check, over any part of the code, in one command

Branch `slice-047e-any-area`. Decided by devalbo.

Affects: `packages/vitest-preset`: the program that starts the checks; `packages/limits`: an area for each package; `packages/dalbo`: `dalbo check`'s words

**State: the first version, for its readers,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `45c323c3`. A part of slice-047, over slice-003a4's command. Backlog items 232 and 241. Its definition of done is for devalbo to agree.

## Why this slice

To run one check on one package today is `pnpm moon run limits:coverage`, moon's own words, written down nowhere. `pnpm quick <package>` gives one level, for one package. So clankers type `npx vitest` by hand, and what that left out isn't said.

## Interview

- devalbo, 2026-12-23: "in bfg monorepo, we had the concept of being able to run different levels of checks in different areas of code so clankers could run checks ad hoc as they saw fit"; "do we have workspace config to list different packages/areas of code?"
- devalbo, 2026-12-22, of estimates: "only do this for named types of check runs, btw, not quick or ad hoc".

## Goal

```text
$ pnpm dalbo check lint naked-types --in stores
2 checks over stores: store-evolu, store-json, store-sqlite
left out: 26 other checks, and 8 packages
$ pnpm dalbo check --before review --in packages/limits
```

## Done when

For devalbo to agree:

- [ ] **One command runs any check, or a step's, over any package, folder or area.**
- [ ] **It says what it left out,** and is never shown as a step's pass.
- [ ] **A check that can't be narrowed says so and runs whole,** and never quietly does less.
- [ ] **Each package has an area,** and one with none fails.

**What isn't part of it:** an owner for each area; what one area may use of another, slices 063's and 049's; other projects, item 287.

## Design and contracts

### The subslices

One, whole: a builder, and a reviewer who writes its tests.

### The design

Contract: [anyArea.contract.ts](anyArea.contract.ts).

1. **`dalbo check [<check>…] [--in <where>…]`,** over slice-003a4. Checks named and `--before` together are refused: a step says its own.
2. **Where is an area's name, a package's, or a folder's path,** told apart so: a path has a slash. A name that's none of these is refused, with those that are.
3. **The areas,** each in `PACKAGE_RULES` beside the package: `core`, brands and facts; `stores`, the three; `app`, dalbo; `tooling`, limits, lint, vitest-preset, shared-dalbo-folder and store-tests. A new package without one doesn't compile.
4. **How far each check can be narrowed is said on its row of slice-047a's list:**

   | It's by   | Which                                                                                  | `--in stores` runs     |
   | --------- | -------------------------------------------------------------------------------------- | ---------------------- |
   | `package` | what moon has a task for in each package: typecheck, lint, coverage, integration, more | those packages' tasks  |
   | `whole`   | what looks at the repo at once: closed-sets-spelled-once, brand-names, commit-messages | all of it, and says so |

   Which each is comes from moon's files by a test, and isn't judged by hand.

5. **A folder inside a package narrows only the tests,** to those under it or that import from it, as `quick` finds them. The other checks run on its package whole, and it says so.
6. **It never lowers what a check holds:** coverage of a folder's tests alone would fail for the rest of the package, so narrowed to a folder the tests are run and coverage isn't judged, and that's among what's left out.
7. **`pnpm quick <package>` stays,** and is `dalbo check --before next-edit --in <package>`.

### What it changes, and what that reaches

- **Adds:** `--in`, checks by name, an area for each package, a field on each row of the list. **Reworks:** `quick`'s reading of a package. **Takes out:** nothing.
- **After:** slice-003a4.
- **The guide's pages, and their words:** `commands.md`; `building.md`: "Between steps, run what you doubt: `dalbo check <check> --in <where>`. It's no hand-off's pass." `AGENTS.md`, for the `npx vitest` lines.

## Implementation steps

1. The areas, and the field on each row.
2. `--in` and names, in the program and in dalbo.
3. The docs.

## Validation

- **Which tasks are started,** by name, moon not run: each kind of where, two at once, a check that's whole, a folder, a folder with no tests.
- **What's left out plus what's run is the whole list,** for made-up choices: a property test.
- **Refused:** a name that's nothing, a path that isn't there, checks named with `--before`.
- **Seen once by hand:** `lint --in stores` with a fault planted in a store, and in another package.
- `pnpm check`.

## Timings

None: it runs less of what there is.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24:** outlined with slice-047.
- **2026-12-28:** drafted, over slice-003a4's new design.
- **Next:** devalbo, on what done means; its readers.
