# slice-NNN: every bfg-mono-repo code check here, run with the dailies

Branch `slice-NNN-<short>`. Built by <clanker, to choose>, signing as `<short form>`; reviewed by <clanker>. Designed by cl-albo1. Decided by devalbo.

Affects: a new package of lint plugins (`packages/lint`), ported from bfg-mono-repo with their tests; the root's lint config for the dailies beside `oxlint.config.ts`; moon's tasks; the dailies' part 8; the style guide and the concepts. `pnpm check`'s gate is unchanged: nothing it passes today fails after.

**State: drafted 2026-12-16 by cl-albo1, not approved yet; to be done after the message tool (slice-012c, 012d, 012e) (devalbo: "draft slice to be done after sliks"). Added as slice-023 (`AenO_sww`).**

## Why this slice

bfg-mono-repo holds its code to checks dalbo's doesn't. Asked whether they were all here, "some say no default parameters
or no more than 3 arguments" and "there were some custom checks, if i recall", devalbo was told not, and said: "ok, i would
like them all in to run with the dailies" (2026-12-16; backlog item 131, joining item 1's "linters that came over").

Read by cl-albo1 the same day, at bfg-mono-repo's `7ce6e0de0`: bfg's shared lint (`packages/config/oxlint-config/src/base.ts`)
holds 45 rules dalbo's doesn't.

- **Eleven plugins of bfg's own**, 1,602 lines in `tooling/scripts/src/lint/` and one in `packages/testing/game-testing`:
  `parameters` (no defaults), `flow` (an await on its own line, none in a condition, calls three deep at most), `immutable`
  (readonly fields, no assigning onto what exists), `named-shapes` (no unnamed return shape), `naming` (no capitalised
  function), `comments` (no docblock between imports, nullable said in the docblock, time not a plain number),
  `boundaries` (stay in the package, entries exported for tests, no pass-through in tests), `processes` (no child
  process), `site-paths` (no root path), `unwritable` (no throw), and `closed-sets` (nine: no bare brand, closed name or
  numeric name, no enum as a pattern, no plain schema leaf, no string default, no tag by reflection, no unexplained
  `as const`, no untyped literal collection).
- **oxlint's `style` and `perf` categories,** where `max-params` (dalbo's smells file has it at 3, a warning no task runs:
  97 functions over it on 2026-12-15, up 13 in a day), `func-style`, `one-var` and `no-underscore-dangle` are.
- **Rules of oxlint's own plugins:** `import`'s `no-cycle`, `max-dependencies`, `extensions`,
  `consistent-type-specifier-style`, `no-unassigned-import`; `vitest`'s `max-expects`, `require-hook`; `typescript`'s
  `explicit-module-boundary-types`, `switch-exhaustiveness-check`; `unicorn`'s `no-abusive-eslint-disable`;
  `no-duplicate-imports`, `no-unreachable-loop`; and `complexity`, by the `oxlint-plugin-complexity` package.

Today the dailies run only `.oxlintrc.smells.json` by hand (part 8), and none of these.

**And bfg's dead-code check, knip** (cl-ops1 msg 161; devalbo, 2026-12-16, of the dailies' part 2, tests-only exports:
"i think there's something from bfg monorepo that will help cover that anyway", then "i'm OK with leaving that as
unhandled until it gets brought over, but keep reminding me as a part of the daily"): bfg runs knip (6.52.0 in its
catalog) with `knip.jsonc` and `tooling/scripts/src/checksRun/deadCode.ts`, finding unused files, exports and
dependencies. Its `--production` run leaves tests out, so an export only tests import shows as unused: the dailies'
part 2 exactly.

## Interview

| When       | Asked                                        | Answered, in their words                                                                                   | Where it's written    |
| ---------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------- |
| 2026-12-16 | Are bfg's code checks all here?              | "some say no default parameters or no more than 3 arguments"; "there were some custom checks, if i recall" | Why this slice.       |
| 2026-12-16 | Bring them over, and how they run?           | "ok, i would like them all in to run with the dailies"                                                     | Goal; Designs 1 to 3. |
| 2026-12-16 | When?                                        | "yes, draft slice to be done after sliks"                                                                  | The head's State.     |
| to ask     | The two dependencies, at these versions?     |                                                                                                            | Design 1.             |
| to ask     | knip as a dependency, at its exact version?  |                                                                                                            | Why; Done when.       |
| to ask     | Who builds it, and who reviews?              |                                                                                                            | The head.             |
| to ask     | One slice, or the port and the gates apart?  |                                                                                                            | Design 5.             |
| to ask     | Every rule, or some left out as bfg's alone? |                                                                                                            | Design 2.             |

## Goal

Every check bfg-mono-repo holds its code to is run over dalbo-mono-repo's code with each daily, as warnings counted by rule
and folder, so what's off shows and its trend is kept; nothing in `pnpm check` fails because of it.

## Done when

- [ ] **The plugins here:** bfg's eleven, ported into `packages/lint` with their tests, every string branded, coverage
      100%; each fitted where it read bfg's own layout (Design 2). _Why:_ dalbo's code, not a reach into another repo.
- [ ] **One config for the dailies:** every rule of Why this slice, at warn, with the smells file's, in one config the
      dailies run. _Why:_ all of them, as devalbo asked, in one run.
- [ ] **knip here, its production run in the dailies' part 2,** with a `knip.jsonc` for this repo's packages; part 2's
      reminder ends. _Why:_ tests-only exports found, as devalbo asked.
- [ ] **A moon task for it,** run by the dailies' part 8, its counts by rule and folder kept in the day's file, and the
      day before's beside them. _Why:_ the trend, as the smells' now.
- [ ] **`pnpm check` unchanged:** nothing it passed before fails; the new task isn't in its gate.
- [ ] **The first count,** every rule's warnings by folder, in the plan's record and the first daily after the land.
- [ ] **The docs:** the style guide's rules each with its why, the concepts' checks, the dailies' part 8, the catalog if a
      command changes; the plan's record.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **Ported, not reached for.** The plugins' code and tests are copied from bfg-mono-repo at a named commit into
   `packages/lint` (a package of its own, as `limits` and `vitest-preset` are, so any package's lint takes it), each
   file with its source's path and commit in its head. dalbo's rules hold them: every string branded (`packages/brands`),
   web APIs only (they run under oxlint), the folder and file limits. **Two dependencies, to ask** (AGENTS.md: "Ask
   before adding or upgrading a dependency"): `@oxlint/plugins` 1.96.0, the plugins' API, at dalbo's `oxlint` 1.96.0;
   and `oxlint-plugin-complexity` 4.2.0, bfg's, for `complexity`. A newer version found at the build is named then.
2. **Fitted where it read bfg's layout.** `flow` imports bfg's `brands`: dalbo's own instead. `boundaries` reads bfg's
   package folders and entries (`#src/packageFolders.ts`, `entries/`): fitted to dalbo's `packages/*`. `site-paths` is
   for bfg's sites, which dalbo hasn't: ported and run, finding nothing, unless devalbo leaves it out. `closed-sets`
   lives in bfg's `game-testing`: its rules are general, ported the same. Each fitting said in the plan's record, with
   what the rule then finds.
3. **Run with the dailies, warnings only.** A second config beside `oxlint.config.ts` (`oxlint.dailies.config.ts`),
   every rule at warn, the smells file's folded in, so one run gives every count; a moon task of its own (`lint-dailies`),
   not in `pnpm check`'s gate, that never fails on a warning. The dailies' part 8 runs it in place of the smells' line,
   and writes each rule's count by folder, and its change from the day before, into the day's file
   (`run-parts.py`'s part 8).
4. **Nothing in `pnpm check` changes.** `oxlint.config.ts` and its gate are as they were; a rule moves into the gate
   only by a ratchet, later (Design 5).
5. **Not here, unless devalbo splits it in:** each rule made a gate by a ratchet, today's offenders listed and approved,
   the list only shrinking, as slice-017 holds the limits (the item for it named at the land); fixing what the rules find.

## Implementation steps

0. `main` merged in; a file at its limit split first; `pnpm outdated -r` read.
1. Design 1: `packages/lint` made; the plugins and their tests ported, branded, 100%.
2. Design 2: the fittings, each with its record line.
3. Design 3: the dailies config and the moon task; the first count, in the record.
4. The dailies' part 8 and `run-parts.py`; the docs; `pnpm check --force`; the hand-off.

## Validation

Each plugin's tests, ported, pass on dalbo's code; the task runs over every package and prints its counts; `pnpm check`
passes, its gate unchanged; the dailies' part 8 run once by hand, its lines read back.

## Timings

The task's time over every package, said in the record: it runs each day, so it's read beside the smells' 1 s.

## Verification record

| Check | Commit | Who ran it | Result |
| ----- | ------ | ---------- | ------ |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-16:** drafted by cl-albo1 from devalbo's asks (item 131), bfg-mono-repo read at `7ce6e0de0`; to come after
  the message tool.
- **2026-12-16:** added by devalbo as slice-023 (`AenO_sww`); the draft moved to `slices/slice-023/`.
- **2026-12-16:** bfg's dead-code check, knip, added for the dailies' part 2 (cl-ops1 msg 161, devalbo's words).
