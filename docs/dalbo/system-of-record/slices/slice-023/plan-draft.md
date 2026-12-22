# slice-NNN: every bfg-mono-repo code check here, run with the dailies

Branch `slice-NNN-<short>`. Built by <clanker, to choose>, signing as `<short form>`; reviewed by <clanker>. Designed by cl-albo1. Decided by devalbo.

Affects: a new package of lint plugins (`packages/lint`), ported from bfg-mono-repo with their tests; the root's lint config for the dailies beside `oxlint.config.ts`; moon's tasks; the dailies' part 8; the style guide and the concepts. `pnpm check`'s gate is unchanged: nothing it passes today fails after. Risk: low, since nothing here gates and no code of dalbo's changes.

**State: approved by devalbo, 2026-12-22** ("Approve (Recommended)"), after cl-rp1's approval the same day (msg 214). It waits
its turn, after slice-033 and slice-031, and is refreshed against the code then. Drafted 2026-12-16 by cl-albo1. Its builder
and reviewer are named closer to its start (devalbo, 2026-12-22: "let's designate that closer to implementation"). Added as
slice-023 (`AenO_sww`).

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

| When       | Asked                                                                      | Answered, in their words                                                                                   | Where it's written     |
| ---------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------- |
| 2026-12-16 | Are bfg's code checks all here?                                            | "some say no default parameters or no more than 3 arguments"; "there were some custom checks, if i recall" | Why this slice.        |
| 2026-12-16 | Bring them over, and how they run?                                         | "ok, i would like them all in to run with the dailies"                                                     | Goal; Designs 1 to 3.  |
| 2026-12-16 | When?                                                                      | "yes, draft slice to be done after sliks"                                                                  | The head's State.      |
| 2026-12-22 | Which rules, over 13,000 warnings being mostly layout?                     | "All, layout counted apart"                                                                                | Design 3.              |
| 2026-12-22 | `no-throw` and `site-paths`, which seem bfg's alone?                       | "i want no-throw in general, and i will have a future website project, likely"                             | Design 2.              |
| 2026-12-22 | How cut?                                                                   | "Three subslices (Recommended)"                                                                            | Design 5.              |
| 2026-12-22 | `@oxlint/plugins` 1.98.0, `oxlint-plugin-complexity` 4.2.1, `knip` 6.57.0? | "Yes, all three (Recommended)"; then "i'm OK with having 2 complexity metrics side by side for a while"    | Designs 1, 3.          |
| 2026-12-22 | What `no-throw` means, principle 4 having what can't happen throw?         | "Refusals never throw (Recommended)"                                                                       | Design 2; principle 4. |
| 2026-12-22 | The layout warnings, after this lands?                                     | "Fix in bulk, own slice"                                                                                   | Design 6; item 197.    |
| 2026-12-22 | When a rule holds new code?                                                | "Every design rule"                                                                                        | Design 6; item 198.    |
| 2026-12-22 | Who builds it, and when?                                                   | "let's designate that closer to implementation"                                                            | The head.              |
| 2026-12-22 | git or the machine failing: thrown or returned (cl-rp1's ask 18)?          | "Throw, own words (Recommended)"                                                                           | Design 2; principle 4. |

## Goal

**Code and pattern smells, seen each day** (devalbo, 2026-12-22: "23 is going to be about code and pattern smells"). A code smell
is in one place: a function too long, too many arguments, too complex. A pattern smell is a way of doing things the repo has
settled against, wherever it turns up: a default argument, a refusal thrown, a bare string where a brand belongs. oxlint's own
rules (023a) find mostly the first, bfg's plugins (023c) the second, and knip (023b) code nothing uses.

Every check bfg-mono-repo holds its code to is run over dalbo-mono-repo's code with each daily, as warnings: each design rule
counted by folder, the layout rules one total, so what's off shows and its trend is kept; nothing in `pnpm check` fails because of it.

## Done when

- [ ] **The plugins here:** bfg's eleven, ported into `packages/lint` with their tests, every string branded, coverage
      100%; each fitted where it read bfg's own layout (Design 2). _Why:_ dalbo's code, not a reach into another repo.
- [ ] **One config for the dailies:** every rule of Why this slice, at warn, with the smells file's, in one config the
      dailies run. _Why:_ all of them, as devalbo asked, in one run.
- [ ] **knip here, its production run in the dailies' part 2,** with a `knip.jsonc` for this repo's packages; part 2's
      reminder ends. _Why:_ tests-only exports found, as devalbo asked.
- [ ] **A moon task for it,** run by the dailies' part 8: each design rule's count by folder, the layout rules' one total,
      kept in the day's file with the day before's beside them, both complexity measures named apart. _Why:_ the trend, as the smells' now.
- [ ] **`pnpm check` unchanged:** nothing it passed before fails; the new task isn't in its gate.
- [ ] **`no-throw` in dalbo's form,** a throw with its reason said passing and any other counted (Design 2); principle 4's
      line beside it. _Why:_ devalbo: "i want no-throw in general"; "Refusals never throw".
- [ ] **The first count,** every rule's warnings by folder, in the plan's record and the first daily after the land.
- [ ] **The docs:** the style guide's rules each with its why, the concepts' checks, the dailies' part 8, the catalog if a
      command changes; the plan's record.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **Ported, not reached for.** The plugins' code and tests are copied from bfg-mono-repo at a named commit into
   `packages/lint` (a package of its own, as `limits` and `vitest-preset` are, so any package's lint takes it), each
   file with its source's path and commit in its head. dalbo's rules hold them: every string branded (`packages/brands`),
   the folder and file limits. It's Node
   tooling, as `limits` is, and never ships to a browser: `boundaries` reads files through `node:fs`, so its reads are
   injected, for the tests (cl-rp1's 10). **Three dev dependencies, approved**
   (devalbo, 2026-12-22): `@oxlint/plugins` 1.98.0, the plugins' API, at dalbo's `oxlint` 1.98.0;
   `oxlint-plugin-complexity` 4.2.1; and `knip` 6.57.0. The complexity plugin has peers, `diff`, `oxc-parser` and
   `estree-walker`: any that must be added is asked first, with its exact version.
2. **Fitted where it read bfg's layout.** `flow` imports bfg's `brands`: dalbo's own instead. `boundaries` reads bfg's
   package folders and entries (`#src/packageFolders.ts`, `entries/`): fitted to dalbo's `packages/*`. `site-paths` is
   for bfg's sites, which dalbo hasn't: ported and run, finding nothing
   here, ready for a site's repo (devalbo: "i will have a future website project, likely"). `closed-sets`
   lives in bfg's `game-testing`: its rules are general, ported the same. Each fitting said in the plan's record, with
   what the rule then finds.
   **`no-throw`, for source and not tests:** in bfg it's the game engines' alone (devalbo, there, 2026-12-08: "Close:
   games only"), refusing every throw. Here there are three kinds (principle 4; cl-rp1's 1 to 3):

   | The throw                                             | Held as                                                                                                                    |
   | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
   | a refusal, an outcome the caller should handle        | returned as a typed result; a throw of it is counted                                                                       |
   | a broken invariant                                    | `throw new Error(…)` under `// can't happen: <why>`: passes                                                                |
   | the world outside failing (git, the machine, a relay) | `throw new Error(…)` under `// fails loudly: <why>`: passes `no-throw`, and is reported by `unwritable/throw-fails-loudly` |

   Its cases, each a test:
   - **passes:** either comment, its why not empty, first in the comment block directly above the outermost
     statement the throw is in on its line (above the `if`, for `if (…) throw new Error(…)`), over one line or more; the
     nearest `catch`'s own binding thrown on as it is;
   - **counted:** a throw with neither comment; a comment with nothing after its colon; **a named error class, whatever is
     above it,** since a class is named to be caught, and so is an outcome someone handles; a held value thrown later
     (`throw refused`, `throw thrown.error`); a wrap (`throw new CommitFailed(thrown)`).

   **When the world outside may throw** (devalbo, 2026-12-22): "if it's not your fault and it's reasonable not to anticipate a
   failure, it's OK to throw". The rule can't judge that: it holds that a why is written, and the review reads the why
   against the test. `RelaySlow` fails it, since dalbo sets the wait and so expects it: it's counted, and becomes a result
   in item 198's slice, as each like it does.
   **A second rule, `unwritable/throw-fails-loudly`,** reports each throw that passes by `// fails loudly:`, since oxlint's
   output has only what's reported; it's counted under its own name, never as an offence (cl-rp1's 14).
   **One named class passes, `StoreLocked`,** under `// fails loudly:` (devalbo, 2026-12-22: "yes, locks that take too long are ok
   to throw with a timeout"): it's on a list in the rule's options, which only devalbo adds to. cl-rp1 counts 88 lines with `throw` in `src`, `bin` and `scripts` at `cad2af2d`,
   eight of them the migration script's, which part 12 of slice-012f removes.

3. **Run with the dailies, warnings only.** A second config beside `oxlint.config.ts` (`oxlint.dailies.config.ts`), with
   **every rule bfg has on,** at warn: bfg turns `style` and `perf` on whole and some 30 rules off by name. Here **no category is
   on: every rule is turned on by its name, from the list below,** so an oxlint upgrade adds none unseen (cl-rp1's 13). A rule `pnpm check` already holds is left out, so nothing is counted twice (cl-rp1's 8). A moon task of its own,
   `lint-dailies`, not in the gate, never failing on a warning.
   - **Each rule is marked `design` or `layout`,** in one TypeScript list. **The test** (cl-rp1's 9): a rule is layout when
     putting it right changes only blank lines, braces, or the order or grouping of statements, and no name, type, value or
     call. So `one-var` and `group-exports` are layout, `func-style` and `max-params` design. A unit test holds that each
     rule the config names has a mark, and each mark a rule; another names each rule bfg's categories hold and the list
     doesn't, so an upgrade's new rules are seen, and marked or left out with why (6, 13).
   - **The task counts, in TypeScript,** over oxlint's `-f json` parsed by a schema, and prints one JSON object, the contract
     below; `run-parts.py`'s part 8 only keeps it, in place of its own reading of `eslint(…)` lines (5).
   - **It passes `--type-aware`,** and fails when the rules oxlint ran aren't the number the list has on: without the flag
     those rules don't run, and oxlint says nothing (4).
   - **The smells' seven rules keep their thresholds and leave tests out,** so their trend goes on unbroken: 293 without
     tests, 763 with. Every other rule reads tests too, a folder of their own in the counts (7).
   - **Two complexity measures side by side** for a while (devalbo), oxlint's `eslint/complexity` and the plugin's, each by
     its name; which stays is asked once both have been read for some weeks.
   - **Tried 2026-12-22,** oxlint's own rules at bfg's settings, over `packages/`: more than 13,000 warnings, 4,700 of them
     blank lines in tests.

   **What the task prints,** slice-023a's contract, since each day's file keeps it and every trend is read from it:

   ```ts
   const dailyLintCountsSchema = z.strictObject({
     oxlintVersion: oxlintVersionSchema,
     rulesRun: lintRuleCountSchema,
     /** Each design rule with a warning, by its full name, as `eslint/max-params`; then by folder. */
     design: z.record(lintRuleNameSchema, warningsByFolderSchema),
     /** Every layout rule's warnings, one number. */
     layoutTotal: warningCountSchema,
   });
   ```

   `warningsByFolderSchema` is a record of `lintFolderSchema` to `warningCountSchema`; a folder is `<package>/src/<folder>`,
   as the smells' now, or `<package>/tests`. Every key in byte order. slice-023c adds no
   key: its rules are counted in `design`, by name, so an older day's object still parses.
   **Exits:** 0 with the object printed, whatever it counted; 2, nothing printed, when oxlint couldn't run, its output
   didn't parse, or the rules run differ from the list.

4. **Nothing in `pnpm check` changes.** `oxlint.config.ts` and its gate are as they were; a rule moves into the gate
   only by a ratchet, later (Design 6).
5. **Three subslices, each landing alone** (devalbo: "Three subslices"), in this order:
   - **slice-023a, oxlint's own rules:** the dailies' config and list of marks, the moon task, part 8 and its counts, the
     smells file folded in. No dependency but the complexity plugin.
   - **slice-023b, knip:** its config for `packages/*`, its production run in the dailies' part 2. Its task tells
     "found some" from "couldn't run": findings are counted and exit 0, anything else fails, which of knip's own exits is
     which confirmed from its docs at the build (cl-rp1's 11).
   - **slice-023c, bfg's eleven plugins:** `packages/lint`, ported with their tests, and the fittings.
6. **After it, two slices of their own,** neither changing this one:
   - **item 197, the layout rules fixed in bulk** (devalbo: "Fix in bulk, own slice"): it touches most files, so it lands
     while nothing else is being built.
   - **item 198, every design rule a gate** (devalbo: "Every design rule"): each by a ratchet, today's offenders listed and
     approved, the list only shrinking, as slice-017 holds the limits.

## Implementation steps

Each subslice begins with `main` merged in, a file at its limit split first, and `pnpm outdated -r` read, and ends with the
docs, `pnpm check --force` and the hand-off.

1. **slice-023a:** Design 3's config, marks and moon task; part 8 and `run-parts.py`; the first count, in the record.
2. **slice-023b:** `knip.jsonc`, its task, part 2; what it first finds, in the record.
3. **slice-023c:** Design 1, `packages/lint`, the plugins and tests ported, branded, 100%; Design 2, the fittings, each with
   its record line; their rules in the config, and their first count.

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
- **2026-12-22:** interviewed by cl-albo1, eight answers (Interview). bfg's `main`, as this machine
  has it, is still at the draft's `7ce6e0de0`, so its reading stands; the built-in rules tried here from a scratch config. `max-params` in the source: 97 on 2026-12-15, 136 now.
  Re-cut into three subslices; items 197 and 198 written for what follows.
- **2026-12-22:** cl-rp1's round 1 at blob `03caaab8` (msg 211), twelve findings, all taken: the third kind of throw, devalbo's
  answer to its ask 18; named classes never passing by a comment; the counts made by the task, their shape a contract;
  `--type-aware`, and the rules run held to the list; the smells' trend kept; a test for `layout`.
- **2026-12-22:** devalbo's test for a throw when the world outside fails, in principle 4 and Design 2.
- **2026-12-22:** approved by cl-rp1 at round 2 (msg 214), with 13 to 15 written in: rules turned on by name, never a category;
  a second rule to count the throws that fail loudly; which line the comment is above.
- **2026-12-22:** approved by devalbo.
- **2026-12-22:** devalbo, after approving it: "23 is going to be about code and pattern smells"; said in the Goal. No rule added or taken out.
