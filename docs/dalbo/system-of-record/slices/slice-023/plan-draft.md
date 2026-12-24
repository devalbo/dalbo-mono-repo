# slice-NNN: code and pattern smells, as bfg-mono-repo keeps them

Branch `slice-NNN-<short>`. Built by <clanker, to choose>, signing as `<short form>`; reviewed by <clanker>. Designed by cl-albo1. Decided by devalbo.

Affects: a new package of lint plugins (`packages/lint`), ported from bfg-mono-repo with their tests; the root's lint config for the dailies beside `oxlint.config.ts`; moon's tasks; the dailies' part 8; the style guide and the concepts. `pnpm check` gains one gate, `code-smells`, passing at today's counts; the rest is unchanged. Risk: low, since no code of dalbo's changes; the new gate can stop a slice that adds a smell.

**State: approved, all four parts,** by cl-rp1 and then devalbo, 2026-12-22: oxlint's rules, knip and bfg's plugins first, then, the same day,
bfg's `code-smells` check and its trend, 023a, which comes before them (devalbo: "i think i talk about smells in bfg repo and
would like to replicate that here"). It waits its turn, after slice-033 and slice-031, and its builder and
reviewer are named closer to its start ("let's designate that closer to implementation"). Added as slice-023 (`AenO_sww`), its subslices 2026-12-24 (UTC): 023a `n1oMow0w`, 023b `02ky_iaM`, 023c `JBwFQHtS`, 023d `Z12FdmVj`. **It comes first now** (devalbo, 2026-12-24: "i want to get code smell and checks from bfg monorepo all integrated ASAP"), copied and then fitted ("yes, feel free to copy them"; "they should be reviewed, but hopefully not much to tweak/implement"). Slices 023a, 023b and 023c have plans of their own, in their folders, which say what differs from this one; their contracts are in `contract/`, in place of those written out below.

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

| When       | Asked                                                                                         | Answered, in their words                                                                                                           | Where it's written                                     |
| ---------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 2026-12-16 | Are bfg's code checks all here?                                                               | "some say no default parameters or no more than 3 arguments"; "there were some custom checks, if i recall"                         | Why this slice.                                        |
| 2026-12-16 | Bring them over, and how they run?                                                            | "ok, i would like them all in to run with the dailies"                                                                             | Goal; Designs 2 to 4.                                  |
| 2026-12-16 | When?                                                                                         | "yes, draft slice to be done after sliks"                                                                                          | The head's State.                                      |
| 2026-12-22 | Which rules, over 13,000 warnings being mostly layout?                                        | "All, layout counted apart"                                                                                                        | Design 4.                                              |
| 2026-12-22 | `no-throw` and `site-paths`, which seem bfg's alone?                                          | "i want no-throw in general, and i will have a future website project, likely"                                                     | Design 3.                                              |
| 2026-12-22 | How cut?                                                                                      | "Three subslices (Recommended)"                                                                                                    | Design 6.                                              |
| 2026-12-22 | `@oxlint/plugins` 1.98.0, `oxlint-plugin-complexity` 4.2.1, `knip` 6.57.0?                    | "Yes, all three (Recommended)"; then "i'm OK with having 2 complexity metrics side by side for a while"                            | Designs 2, 4.                                          |
| 2026-12-22 | What `no-throw` means, principle 4 having what can't happen throw?                            | "Refusals never throw (Recommended)"                                                                                               | Design 3; principle 4.                                 |
| 2026-12-22 | The layout warnings, after this lands?                                                        | "Fix in bulk, own slice"                                                                                                           | Design 7; item 197.                                    |
| 2026-12-22 | When a rule holds new code?                                                                   | "Every design rule"                                                                                                                | Design 7; item 198.                                    |
| 2026-12-22 | Who builds it, and when?                                                                      | "let's designate that closer to implementation"                                                                                    | The head.                                              |
| 2026-12-22 | git or the machine failing: thrown or returned (cl-rp1's ask 18)?                             | "Throw, own words (Recommended)"                                                                                                   | Design 3; principle 4.                                 |
| 2026-12-22 | (devalbo's own)                                                                               | "23 is going to be about code and pattern smells"; "i think i talk about smells in bfg repo and would like to replicate that here" | Design 1.                                              |
| 2026-12-22 | Fail a rise at once, or count first?                                                          | "As bfg: gate at once (Recommended)"                                                                                               | Design 1.                                              |
| 2026-12-22 | bfg's import smells and its Arrange, Act, Assert ones, which dalbo's code doesn't follow yet? | "Yes, both, as bfg has them (Recommended)"                                                                                         | Design 1; item 199.                                    |
| 2026-12-22 | Which part first?                                                                             | "Smells and their trend first (Recommended)"                                                                                       | The parts.                                             |
| 2026-12-22 | What the gate asks of every slice, day to day (cl-rp1's 17)?                                  | "Yes, as in bfg (Recommended)"                                                                                                     | Design 1.                                              |
| 2026-12-22 | Is a landing one commit on `main`, by rule (cl-rp1's 18)?                                     | "Yes, one commit each (Recommended)"                                                                                               | Design 1; merging.md 4.                                |
| 2026-12-22 | Is slice-023a's design approved, joining the rest?                                            | "Approve (Recommended)"                                                                                                            | The whole slice; starts after slice-033 and slice-031. |

## Goal

**Code and pattern smells, seen each day** (devalbo, 2026-12-22: "23 is going to be about code and pattern smells"). A code smell
is in one place: a function too long, too many arguments, too complex. A pattern smell is a way of doing things the repo has
settled against, wherever it turns up: a default argument, a refusal thrown, a bare string where a brand belongs. bfg's `code-smells`
check (023a) counts 24 named ones and lets none grow; oxlint's own rules (023b) find more of the first, bfg's plugins (023d) more
of the second, and knip (023c) code nothing uses.

**What the monitoring is for,** as bfg's slice-424 has it, from devalbo there: "yes, i want the trend monitoring and observations
about opportunities to reduce code smells"; "i'd really like the dailies to remind me about code smells as well"; "separating
new code smells from code changes and code smells from new kinds of classifications is important" (2026-12-12). So: devalbo
stays aware without going to look; can tell whether the code is getting cleaner; smells come down by restructuring, with
someone pointed at where; and a rise is never quiet.

Beside the smells, every other check bfg-mono-repo holds its code to is run over dalbo-mono-repo's code with each daily, as
warnings: each design rule counted by folder, the layout rules one total, so what's off shows and its trend is kept. Those
fail nothing; the smells' ratchet is the one gate `pnpm check` gains.

## Done when

**023a, the smells and their trend:**

- [ ] **`code-smells` in `pnpm check`:** bfg's 24 smells, each package's `src` and `tests` counted apart against
      `code-smells.approved.json`; a count over its row fails, naming each site, and one under it fails until the row is lowered.
- [ ] **The list set at the counts of the day it lands,** by the check's own `--today`; a row raised only by devalbo.
- [ ] **The dailies' last lines carry one for the smells,** the total, the change by code and by classification, and the rows
      one small change from gone. _Why:_ "remind me".
- [ ] **The day's report:** where they stand, by smell, package and part; the change since the last report, each landing
      counted once; what the code did and what the rules did, never netted; each raised row, with its approval; and where a
      small change would help. bfg's slice-424's nine criteria, each with a test.
- [ ] **Each package's `imports` map,** so a new file can import by `#src/…` and `#tests/…` from the day the gate lands.
- [ ] **Its fixture fails as it should:** a count past its row, and a row for a smell that's gone.

**The other parts:**

- [ ] **The plugins here:** bfg's eleven, ported into `packages/lint` with their tests, every string branded, coverage
      100%; each fitted where it read bfg's own layout (Design 3). _Why:_ dalbo's code, not a reach into another repo.
- [ ] **One config for the dailies:** every rule of Why this slice, at warn, with the smells file's, in one config the
      dailies run. _Why:_ all of them, as devalbo asked, in one run.
- [ ] **knip here, its production run in the dailies' part 2,** with a `knip.jsonc` for this repo's packages; part 2's
      reminder ends. _Why:_ tests-only exports found, as devalbo asked.
- [ ] **A moon task for it,** run by the dailies' part 8: each design rule's count by folder, the layout rules' one total,
      kept in the day's file with the day before's beside them, both complexity measures named apart. _Why:_ the trend, as the smells' now.
- [ ] **The other parts gate nothing:** what `pnpm check` passed before each of them, it passes after; `lint-dailies` isn't in it.
- [ ] **`no-throw` in dalbo's form,** a throw with its reason said passing and any other counted (Design 3); principle 4's
      line beside it. _Why:_ devalbo: "i want no-throw in general"; "Refusals never throw".
- [ ] **The first count,** every rule's warnings by folder, in the plan's record and the first daily after the land.
- [ ] **The docs:** the style guide's rules each with its why, the concepts' checks, the dailies' part 8, the catalog if a
      command changes; the plan's record.

## Design and contracts

1. **bfg's `code-smells` check, and its trend (023a).** Ported from bfg at `7ce6e0de0`: `tooling/scripts/src/ratchets/codeSmells/`
   (its plugin, 24 rules, and the check, about 1,170 lines), its tests and fixture, and slice-424's dailies part, planned there and written
   here, below. Into `packages/lint`, which 023a therefore makes.
   - **Since this was written:** `raw-type` comes out of the smells, slice-038's check having it, listed by file (cl-rp1/355, 2026-12-23). `lint-disable` and `ts-suppression` stay in the trend, read from item 237's list and not counted again here (devalbo, the same day: "we should keep track of their counts over time").
   - **The smells,** a closed set: `unknown`, `any`, `satisfies`, `cast`, `as-const`, `non-null`, `ts-suppression`, `lint-disable`,
     `loose-shape`, `mutable`, `untyped-argument`, `deep-import`, `folder-reach`, `parent-import`, `subfolder-import`,
     `stray-re-export`, `default-export`, `let`, `raw-type`, `hand-narrowing`, `aaa-crowded`, `no-aaa`, `near-file-cap`,
     `near-function-cap`. The two caps read `packages/limits`, as bfg's do its own.
   - **The ratchet:** `code-smells.approved.json` at the root, beside the other approved lists: a row a package, part and smell,
     `most` its count, and `approvedBy` on one raised since (cl-rp1's 21). Over or under fails; so a slice that removes a smell lowers its row in the same commit.
   - **Tried 2026-12-22,** bfg's plugin over `packages/` at `cad2af2d`: 666 files in about a second, **11,936 sites, 3,503 in `src`
     and 8,433 in tests** (bfg's own were 11,248). The largest: `parent-import` 2,911, `raw-type` 2,384, `deep-import` 2,047,
     `folder-reach` 1,928, `no-aaa` 1,644. No `any`, `cast`, `non-null` or `lint-disable`.
     As the list would hold them: 64 rows, 12 of them at 1 or 2.
   - **Its habits taken on:** imports by `#src/…` in place of `../`, and Arrange, Act and Assert in tests. 6,939 sites are imports,
     which a codemod can mostly put right: item 199.
   - **The trend, by landing:** a landing is one commit on `main`'s first-parent line, by rule (devalbo, 2026-12-22: "Yes, one commit
     each"; merging.md 4), so `pnpm check` passed at each and its list equals its counts: the trend is read from git with no lint run,
     from the first land after 023a's. Only a commit that changed what's counted, or
     its rules, is a landing here: an archive of the records changes neither. The kinds are the contract's, below. A change to the rules lands on its own.
   - **`#src/…` can be written from the day it lands:** 023a gives each package its `imports` map, `#src/*.ts` and `#tests/*.ts`, tried
     with Node, tsc and vitest, and item 199's codemod goes straight after it, before another slice that builds (cl-rp1's 16).
   - **What it asks of every slice from then on** (devalbo, 2026-12-22: "Yes, as in bfg"): Arrange, Act and Assert in each new test; and a new
     bare `string` or `number` type, or a `let`, made up for in its package, or its row raised by devalbo.
   - **Fitted to dalbo:** dalbo's packages have no owners, so opportunities go by package; no stories, so no third part; the
     part is a TypeScript task printing one JSON object that `run-parts.py` keeps, as 023b's (cl-rp1's 5).
   - **The line,** the last of the dailies:
     `code-smells: 11,936 (−17 by code, +0 by classification since 12-21); 12 rows at 1–2`, a ⚑ after it for a mixed landing.

   **slice-023a's contract:** the list, and what the dailies' part prints, which each day's file keeps.

   ```ts
   const smellRowSchema = z.strictObject({
     package: packageFolderSchema, // or `.`, the root
     part: z.enum(["src", "tests"]),
     smell: smellSchema, // the 24
     most: smellCountSchema, // one or more: at none, the row goes
     /** Set on a row raised since the list was made: devalbo's words, and the day. */
     approvedBy: z.optional(approvalSchema),
   });
   const codeSmellsListSchema = z.strictObject({
     approval: approvalSchema,
     rows: z.array(smellRowSchema),
   });

   const landingSmellsSchema = z.strictObject({
     commit: commitSchema,
     kind: z.enum(["code", "classification", "mixed", "unreadable"]),
     /** Null when unreadable. */
     added: z.nullable(smellTotalSchema), // summed over the rows that rose, never netted
     removed: z.nullable(smellTotalSchema),
   });
   const codeSmellsDailySchema = z.strictObject({
     commit: commitSchema,
     total: smellTotalSchema,
     rows: z.array(smellRowSchema),
     /** The commit the last daily read, or null at the first. */
     since: z.nullable(commitSchema),
     landings: z.array(landingSmellsSchema),
     raised: z.array(
       z.strictObject({ row: smellRowSchema, from: smellTotalSchema, commit: commitSchema }),
     ),
     /** The rows at 1 or 2; the ten largest; and each package holding over half of a smell. */
     opportunities: z.strictObject({
       nearlyGone: z.array(smellRowSchema),
       largest: z.array(smellRowSchema),
       concentrated: z.array(
         z.strictObject({ smell: smellSchema, package: packageFolderSchema, share: shareSchema }),
       ),
     }),
     line: dailyLineSchema,
   });
   ```

   Rows by package, then part, then smell, in byte order; landings oldest first. **Exits:** the check, 0 within the list, 1 a count off its row, a
   row listed twice or a finding not the plugin's, 2 oxlint couldn't run; the part, 0 with the object, 2 when git or the list couldn't be read.

   **A landing's kind,** in bfg's words (slice-424's plan, 3, as its reviews changed it; cl-rp1's 24 and 25):

   - **classification:** it changed a file that decides a count: the plugin and the smells' modules in `packages/lint`, the smells' oxlint config,
     oxlint's version in the catalog, or `packages/limits`' numbers, which the two caps read. The check's own words don't decide one, and the rules'
     own tests and fixtures go with the rules, not as code.
   - **mixed:** a classification landing that also moved a row, up or down, of a smell the list already held, in a package whose code it changed. Its
     figure is its own, in neither of the other two, a ⚑ beside it in the line.
   - **code:** any other.
   - **unreadable:** its list doesn't parse, or git can't show it: its figures are none, a ⚑ in the line with why, and the rest of the report is given. Exit
     2 is for today's list or git itself failing.

   **The nine criteria,** bfg's slice-424's, written here from its notes, as its code isn't on bfg's `main` (cl-rp1's 20): (1) a part of the dailies,
   a finding and never the day's failure, saying what it can't tell; (2) where the smells stand: the total, by smell, package and part; (3) the
   change since the last report, each landing counted once; (4) what the code did and what the rules did told apart, never netted, a mixed landing
   as neither; (5) each row raised, with its commit and approval; (6) opportunities, none a raise; (7) the one line, last; (8) the record kept with
   the day's; (9) the dailies' list says what the part tells, and where each finding goes.

2. **Ported, not reached for.** The plugins' code and tests are copied from bfg-mono-repo at a named commit into
   `packages/lint` (a package of its own, as `limits` and `vitest-preset` are, so any package's lint takes it), each
   file with its source's path and commit in its head. dalbo's rules hold them: every string branded (`packages/brands`),
   the folder and file limits. It's Node
   tooling, as `limits` is, and never ships to a browser: `boundaries` reads files through `node:fs`, so its reads are
   injected, for the tests (cl-rp1's 10). **Three dev dependencies, approved**
   (devalbo, 2026-12-22): `@oxlint/plugins` 1.98.0, the plugins' API, at dalbo's `oxlint` 1.98.0;
   `oxlint-plugin-complexity` 4.2.1; and `knip` 6.57.0. The complexity plugin has peers, `diff`, `oxc-parser` and
   `estree-walker`: any that must be added is asked first, with its exact version.
3. **Fitted where it read bfg's layout.** `flow` imports bfg's `brands`: dalbo's own instead. `boundaries` reads bfg's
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

4. **Run with the dailies, warnings only.** A second config beside `oxlint.config.ts` (`oxlint.dailies.config.ts`), with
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

   **What the task prints,** slice-023b's contract, since each day's file keeps it and every trend is read from it:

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
   as the smells' now, or `<package>/tests`. Every key in byte order. slice-023d adds no
   key: its rules are counted in `design`, by name, so an older day's object still parses.
   **Exits:** 0 with the object printed, whatever it counted; 2, nothing printed, when oxlint couldn't run, its output
   didn't parse, or the rules run differ from the list.

5. **`pnpm check` gains 023a's gate alone.** `oxlint.config.ts` and its gate are as they were; a rule moves into the gate
   only by a ratchet, later (Design 7).
6. **Four subslices, each landing alone** (devalbo: "Three subslices", then "Smells and their trend first"), in this order:
   - **slice-023a, the smells and their trend:** Design 1; `packages/lint` made; `@oxlint/plugins`.
   - **slice-023b, oxlint's own rules:** the dailies' config and list of marks, the moon task, part 8 and its counts, the
     smells file folded in. No dependency but the complexity plugin.
   - **slice-023c, knip:** its config for `packages/*`, its production run in the dailies' part 2. Its task tells
     "found some" from "couldn't run": findings are counted and exit 0, anything else fails, which of knip's own exits is
     which confirmed from its docs at the build (cl-rp1's 11).
   - **slice-023d, bfg's eleven plugins:** `packages/lint`, ported with their tests, and the fittings.
7. **After it, three slices of their own,** none changing this one:
   - **item 199, `../` imports to `#src/…`** by a codemod, over half the smells.
   - **item 197, the layout rules fixed in bulk** (devalbo: "Fix in bulk, own slice"): it touches most files, so it lands
     while nothing else is being built.
   - **item 198, every design rule a gate** (devalbo: "Every design rule"): each by a ratchet, today's offenders listed and
     approved, the list only shrinking, as slice-017 holds the limits.

## Implementation steps

Each subslice begins with `main` merged in, a file at its limit split first, and `pnpm outdated -r` read, and ends with the
docs, `pnpm check --force` and the hand-off.

1. **slice-023a:** each package's `imports` map; the plugin and check ported with their tests and fixture; the list set by `--today`; the moon task, in the gate; the
   dailies part and its line; the style guide's smells, each with its why.
2. **slice-023b:** Design 4's config, marks and moon task; part 8 and `run-parts.py`; the first count, in the record.
3. **slice-023c:** `knip.jsonc`, its task, part 2; what it first finds, in the record.
4. **slice-023d:** Design 2, `packages/lint`, the plugins and tests ported, branded, 100%; Design 3, the fittings, each with
   its record line; their rules in the config, and their first count.

## Validation

Each plugin's tests, ported, pass on dalbo's code; the task runs over every package and prints its counts; `pnpm check`
passes, 023a's gate the only new one; the dailies' part 8 run once by hand, its lines read back.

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
- **2026-12-22:** devalbo: "i think i talk about smells in bfg repo and would like to replicate that here". Read in bfg's `main`: the
  `code-smells` check (slice-221, "Gate from the start"), slice-158's review checklist, slice-424's notes and plan. Missed at the
  first interview, since the draft was made from bfg's lint config and the ratchets were left to later. Now 023a; the approved
  parts became 023b to 023d.
- **2026-12-22:** cl-rp1's round 1 on 023a (msg 216), 16 to 22, all taken: the `imports` maps, one commit a landing, the contract, the nine criteria here.
- **2026-12-22:** cl-rp1's round 2 on 023a (msg 224), approved once 23 to 25 were written in: they are, with 26; 23 in merging.md 3.
- **2026-12-22:** devalbo approved 023a's design, so all four parts are approved. Its builder and reviewer are named closer to its start.
