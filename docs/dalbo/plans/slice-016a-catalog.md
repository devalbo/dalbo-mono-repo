# slice-016a: the catalog, with dalbo's parser, code and help on it

Branch `slice-016a-catalog`. Built by cl-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: the catalog, then recording, commands and cli.

**State: approved by devalbo, 2026-12-14 (slice-016's Interview), and by cl-rp1 (msg 73); refreshed 2026-12-16, R1 to R10
agreed by devalbo as amendments; building, cl-vk7, closed out to its review.**

## Why this slice

The first half of slice-016: one JSON file says what every built command is, and dalbo's code takes its words and its help from
it. Until now each command's words are spelled in the parser, the usage, the handlers and the commands dalbo suggests.
slice-016's plan (`slices/slice-016/plan-draft.md` on `records`) has the design both subslices share, its Designs by number here, and the whole interview.

## Interview

| When       | Asked                    | Answered, in their words                                                                         | Leads to                          |
| ---------- | ------------------------ | ------------------------------------------------------------------------------------------------ | --------------------------------- |
| 2026-12-14 | The shape of the catalog | "there should be a zod schema backing the catalog structure"                                     | slice-016's Design 2              |
| 2026-12-14 | Help's text              | "help should just be strings in the json though, right?"                                         | slice-016's Design 4              |
| 2026-12-14 | Split it, and halves?    | "yes, JSON and split it that way"; to both parts built without halves, reviewed by cl-rv1: "yes" | this slice, built by cl-vk7 alone |

## Goal

`dalbo slices --help` says what `slices` does and what each option is, from the catalog; and a command's word is changed in one
place, the compiler finding the rest.

## Done when

- [x] The catalog is parsed through its zod schema, and one that isn't valid is refused, saying where: a test a refinement. **Ticked:** `tests/unit/catalog/schema.test.ts`, step 1 (`b2d765f`), on TypeScript data since R12 (`c280108`).
- [x] Every built command and option is in it, and nothing the code hasn't: a test over the catalog and `COMMANDS`, failing both ways. **Ticked:** `tests/unit/catalog/againstCode.test.ts`, step 2 (`4b941d3`), each way's fault run.
- [x] No command's or option's word is spelled in `src/` but in what's made from the catalog: a check, with what it can't tell apart said. **Ticked:** `tests/unit/catalog/spelled.test.ts`, step 4 (`e0a964e`), what it can't tell apart in step 4's notes; its one exception, the usage, gone at step 5 (`057e383`).
- [x] The constants and the JSON Schema are what the catalog and the zod schema make: a check, as `generateSchemas.ts` has. **Finished otherwise, by R12** (devalbo, ask 7): the built commands are TypeScript data, so the data is the constants, and there's no JSON or JSON Schema to make; the looser schema for proposed commands is item 146's.
- [x] `--help` on every command and group prints the catalog's strings, as written, exits 0, and needs no store and no author: a test over the catalog, and a scenario of `dalbo slices --help`. **Ticked:** `tests/unit/cli/help.test.ts`, every command and group of the catalog (`2b5d4e6`); ALL-30 (`057e383`).
- [x] `dalbo help` names every built command and no other: a scenario. Every other scenario passes unchanged. **Ticked, with one difference:** ALL-06 prints `texts/usage.txt`, the page made from `ROOT`, which `tests/unit/cli/commands.test.ts` holds to `COMMANDS`, each way. The scenarios that print the usage (ALL-05 to 07, ALL-17's tail, START-25) pass against the new page, as Design 6 said they'd be read again; every other passes unchanged.
- [x] slice-012a's leak property test, cl-rv1's, passes unchanged (cl-rp1's 9). **Ticked:** `tests/property/` has no change against `main`; 54 passed at `9bf22f6`.
- [x] dalbo's load is within 150 ms: the Timings. **Ticked:** 126.7 ms, `main` 118.3 (the Timings, step 5).
- [x] The docs brought up to date in the same commits: the README, the data page's `catalogBlob`, the guide's commands page by hand, as it's kept until slice-016b. **Ticked, with one difference:** the README in each step's commit; the data page and the guide's commands page are on `records`, written at step 6, uncommitted, for devalbo to commit, not in the step's commits.
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

slice-016's Designs 1 to 4 and 6 to 8, and:

1. **Where things are.** `catalog/commands.json`, the data; `src/catalog/`, its zod schema, the types inferred from it, and the one
   function that parses it; the constants and `schemas/commands.schema.json`, both made by `bin/generateSchemas.ts`' way and held
   to it by a check. Nothing in `src/catalog/` is Node's: the JSON is imported, not read from disk.
2. **What the code keeps.** Each command's parser is still written in the code, an option a line, its word and its help taken from the
   catalog's entry: `state: optional(given(SLICES.state, sliceStateSchema, …))`. The value's zod schema, its placeholder, and whether
   it may be left out stay in the code, since they're what gives the body its types; the test both ways holds each to what the catalog
   says of it. Run by cl-albo1, 2026-12-14, on 1.4.0 and the repo's `tsconfig`: every type kept, with no cast. Building
   the whole parser from the entry also keeps them, but takes three `as`, which the style guide refuses. Words read straight from the
   JSON are plain strings to the compiler, so the constants are needed (slice-016's Design 3).
3. **The marks come from the catalog.** `safe(…)` and `withheld(…)` in the code go, the entry's `mark` in their place, so an option with none
   isn't a valid catalog. slice-012a's scrubber asks the same question of the same place.
4. **The commands dalbo suggests** ("run `pnpm dalbo facts copy`") are built from the constants, by one function that takes a command and its
   options, so a suggestion can't name an option its command hasn't.
5. **A word that isn't a command, or a mistake in one,** prints what it prints now: the refusal, then what `dalbo help` prints.
6. **`dalbo help`** is each built command's usage line, as Optique writes it, under the catalog's groups, then the options every command
   takes, once. Those are hidden from each command's line with Optique's `hidden: "usage"`, and stay on its own page (cl-rp1's 2,
   run). Its words change from today's, so START-25 and the scenarios that print the usage are read again.
   - **What a line can't say goes in the command's longer words** (cl-rp1's 3): that `slice add` needs a name or a purpose, that
     `slice assign`'s agent is given one way or the other, which start takes no plan. "Needed" can be "needed, unless `--purpose`".
   - **`--plan`,** which `slice add` takes only to refuse, is hidden from every page.
7. **`--help` is Optique's help option** (cl-rp1's 4, run: `--note --help` is a note, which a search of the words would miss). It's
   in the catalog, an option every command takes, so no code spells it. A `--help` is a run, recorded as `help` is.
8. **The schema refuses a withheld argument,** as `marks.ts` does now (cl-rp1's 8).
9. **`ping`** isn't here: `poll` isn't built until slice-012. The schema has the field for another word and its note, and a test uses it.

**Refreshed (2026-12-16),** by cl-albo1 at devalbo's "yes" to refreshing it before cl-vk7 starts it (devalbo's rule for a
plan that waited: "if it's planned but in backlog, the first thing to do is refresh the plan"), read against `main` at
`f268453`. Nothing in the design is wrong; these say what it meets now. **Agreed as amendments** by devalbo, 2026-12-16: "i agree to R1 to R10 as amendments to slice-016a".

- **R1, the parsers' words are dalbo's own now** (slice-012b): `option`, `argument` and `value()` in `src/cli/args.ts`,
  one reader of a command's words in `src/recording/reader.ts` held to Optique's trace in tests. Design 2's example reads
  `safe(valued("--author", agentSchema, "AGENT", AGENT))` today, not `given(…)`; the catalog's words go into these, and
  the reader's test both ways stays green.
- **R2, the marks are the scrubber's input** (slice-012a): `safe` and `withheld` in `src/recording/marks.ts`, read by
  `src/secrets/` (A2, C7, A5: a value kept only if its option's brand parses it and no shape is in it). Design 3 holds, the
  entry's `mark` in their place; the scrubber's tests and slice-012a's V2 and `scrubPlaces` property tests pass
  unchanged (Done when 7, now V2 and `scrubPlaces` by name).
- **R3, slice-022c is changing the secret tests at the same time** (cl-rv1, building): `tests/property/secrets.ts`,
  `scrubCheck`'s `--text`, the seeded helper moved to `dalbo-vitest-preset`. Whichever lands second merges `main` and
  says so; neither waits.
- **R4, the folder limits** (slice-017; style guide, 12 a folder, a listed one only shrinking): `src/cli` and
  `src/recording` are at 12, so Design 1's `src/catalog/` is the new code's place, `src` at 6. Whether
  `packages/dalbo/catalog/commands.json` fits the package root's count is read at step 0, by the `sizes` task; if not,
  the JSON goes in `src/catalog/` beside its schema, said in the record. `sliceCli.ts` is at 285 of 300: a file
  near its limit split first.
- **R5, commands built since its approval** (slice-003a3, 012a, 013a, 022b): `usage`, `cmd`, `facts copy`, `init`'s
  `--store` and `--root`, `relay` in its own file. Design 1's "every built command" takes them; `--store`'s choices stay
  `STORE_TYPES`' in the code (`JSONL_FS` one constant, slice-022b's B6), the catalog naming the option, not its values.
- **R6, recording** (slice-013a): every run is a `commandRan`, a read's too; Design 7's "a `--help` is a run, recorded as
  `help` is" holds, and `usage` shows it.
- **R7, the tests' ways since** (slice-022a): files run together in every kind, temp folders through `tempFolder` alone
  (the lint refuses `mkdtemp` in `tests/`), the folders' ratchet on `tests/` too.
- **R8, Optique** still 1.4.0, the newest (`npm view @optique/core version`, 2026-12-16): Design 2's run on 1.4.0 holds.
  `pnpm outdated -r` read at step 0, as each slice does.
- **R9, its reviewer:** cl-rv1, as approved, who is building slice-022c; its review comes at the hand-off, after or
  beside 022c's.
- **R10, the template's form:** the headings and the one-line branch line pass `slice start`'s plan check (run on a
  scratch store, 2026-12-16).
- **R11, two sources: built commands in the JSON, the rest free-form** (devalbo, 2026-12-16, cl-vk7 ask 6's option 1:
  "yes, i like option 1 so we can get our check definitions in as we're learning them (we can free form them for the
  JSON-based catalog)"). `catalog/commands.json` holds built commands only, through the schema; a command not built stays
  free-form in the guide's tree, where what's learned of it is written down as it's learned, and the slice that builds
  it moves it into the JSON. The schema loses `status`, `brings`, `byHand` and `differs`; `concept` and `contract` are
  needed. Done when 2 reads "every command in the catalog is built". slice-016b's check refuses a command in both.
- **R12, R11 turned around: built commands in TypeScript, proposed ones free-form in JSON** (devalbo, 2026-12-16, cl-vk7
  ask 7's option 1: "the JSON catalog is the freeform version, and maybe that location is what gets configured", then
  "yes"; R11 had read their "(we can free form them for the JSON-based catalog)" the other way). The built commands are
  TypeScript data in `src/catalog/` (`options.ts` and a file of commands a group), parsed by the schema at load and
  literal to the compiler, so a parser names an entry by an id the compiler checks. `catalog/commands.json`,
  `schemas/commands.schema.json` and the generated `words.ts` go, and with them Done when 4's check: nothing is made
  from the catalog to fall out of step. An argument carries its word (`SLICE`). Proposed commands, JSON at a place `dalbo init`
  writes into the repo's config, are backlog item 146, not this slice; R11's guide tree holds them until then. That JSON
  is looser than the built commands' data, never schemaless (devalbo, the same day: "free form JSON should still
  conform to schema, so not _really_ free form").

## Implementation steps

0. `main` merged in; `pnpm outdated -r` read; R4's counts read, a file near its limit split first.
1. The zod schema and its refinements; the JSON Schema made from it (Design 1).
2. The catalog, every built command in it; the check both ways against `COMMANDS`.
3. The constants; each parser's words and help from the entries, the marks with them (Designs 2 and 3).
4. The suggested commands (Design 4); the check that no word is spelled.
5. `--help`, then `dalbo help`, `USAGE` gone (Designs 5 to 7); `catalogBlob`.
6. The docs review, the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

dalbo's load, before and after, over nine runs interleaved, within slice-013a's Design 24 (150 ms): parsing the catalog on each run is what's new.

- **Step 5, 2026-12-16:** `await import` of the command line (`src/cli/commands.ts`), nine runs interleaved, medians: `main` at
  `93f9ebc` 118.3 ms, this branch at step 5's work 126.7 ms: +8.4, within 150. The whole of `dalbo help`, by the wall, nine
  runs: 248 ms on `main`, 258 here, `node -e ""` alone 24.

## Verification record

One row per step: its commit, what was run, what came back.

| Step                                        | Commit               | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Came back                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0, `main`, outdated, R4's counts            | `ee140b9`            | `main` is `f268453`, the branch's base: nothing to merge. `pnpm outdated -r`. The `sizes` task, and each folder counted from `git ls-files`. `USAGE`'s text moved from `sliceCli.ts` to `words.ts`, beside `usageSchema`; `pnpm check --force`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | outdated: `@moonrepo/cli` 2.6.8 (2.6.10), `@types/node` 26.6.11 (26.6.12), `oxfmt` 0.81.0 (0.83.0), `oxlint` 1.96.0 (1.98.0), `pnpm` 12.25.1 (12.29.0), `quickpickle` 1.11.2 (1.12.0), the drizzle pair at rc.6 (its "latest" an older rc); none upgraded, none asked. Counts: `src` 6, `src/cli` 12, `src/recording` 12, the package root 15. `sizes` holds only each package's `src/` and `tests/` (`limits`' `sizes.ts`, `HELD`), so `catalog/commands.json` at the root is allowed, as R4 asks; the root goes to 16. `sliceCli.ts` 285 to 258 lines, `words.ts` 60 to 87 |
| 1, the schema                               | `b2d765f`            | `src/catalog/`: `schema.ts`, the zod schema and its JSON Schema; `refine.ts`, the refinements; `read.ts`, `catalogOf`. `SECRET_KINDS` a list in `shapes.ts`, its type from it, so the schema names the kinds. `schemas/commands.schema.json` by `schemas:generate`. `tests/unit/catalog/schema.test.ts`: a valid catalog read, its lists given; shapes refused, saying where; each refinement a case; the file held to the zod schema. Each of the four refinement groups removed in turn; `pnpm check --force`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | 11 passed; with each group removed, 2, 2, 3 and 2 of them fail. A list that isn't one stops the refinements; a word that's wrong lets them read on, so what follows from it is said too. `pnpm check --force`: 23 tasks, unit 1417 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 465                                                                                                                                                                                                                                                           |
| 2, the catalog                              | `4b941d3`            | `catalog/commands.json`: the 14 commands `COMMANDS` declares, their 25 options and their arguments, from each parser's usage, marks from the code's, lines from the guide's tree. `src/catalog/catalog.ts`: imported, parsed once, `CATALOG`, refused at load (`CatalogInvalid`). `tests/unit/catalog/againstCode.ts`: each declared command's usage walked, options and arguments, needed or not and taken many times, against the catalog's; each mark and kind of secret against `marks.ts`'. `catalog/` added to dalbo's `sources`, then the typecheck run twice and once after a change to the JSON alone; `pnpm check --force`                                                                                                                                                                                                                                                                                                                                                           | no difference, both ways; each way seen failing: a command, an option and a mark the catalog lacks, a command, an option, a need and an argument the code lacks. moon: cached on the second run, run again after the JSON's change (before, `sources` was `src/` alone). `pnpm check --force`: 23 tasks, `scrub` 278 files, unit 1421 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 465                                                                                                                                                        |
| R11, two sources                            | `f0b6cf4`            | the schema's `status`, `brings`, `byHand` and `differs` taken out, `concept` and `contract` needed; `statusHeld` gone from `refine.ts`; the JSON's `status` lines out; `schemas/commands.schema.json` made again; the catalog tests, the fixture's second command built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | a command with no concept or contract refused, saying where, and one with a status or `brings`, as a key the shape hasn't; the check both ways unchanged; `pnpm check --force` below                                                                                                                                                                                                                                                                                                                                                                                         |
| 3, the parsers from the catalog             | `de50ea7`            | `src/catalog/made.ts` makes the words by id; `bin/generateSchemas.ts` writes them to `src/catalog/words.ts`, formatted; `src/catalog/parsers.ts` builds each option, flag, argument and command from its entry (word, help, mark), the code giving schema, metavar, placeholder and needed. Every `*Cli.ts` and `why.ts` moved onto it; `safe`, `withheld` and `valued` no longer called outside `parsers.ts`; an option's help required in `args.ts`. `tests/unit/catalog/parsers.test.ts`: `words.ts` equal to what the catalog makes; each kind of parser's help its entry's line; marks safe and withheld from the entry; a missing entry and a withheld one with no secret refused. The catalog's `--port` made `--ports` without regenerating; `pnpm check --force`                                                                                                                                                                                                                      | stale `words.ts` caught: the words test and the three tests against the code fail; restored. `pnpm check --force`: 23 tasks, `scrub` 279 files, unit 1425 and 1 expected fail, coverage 100%; property 54, the leak test unchanged; integration 103; scenarios 465, unchanged                                                                                                                                                                                                                                                                                                |
| R12, built commands in TypeScript           | `c280108`            | `catalog/commands.json` made TypeScript: `src/catalog/options.ts` 199 lines, `sliceCommands.ts` 201, `factsCommands.ts` 124, `runCommands.ts` 94, the commands split by group (413 lines in one), not squeezed; `catalog.ts` parses them at load; `parsers.ts` takes each word from the data by an id typed from it, one lookup (`entryIn`) for options, arguments and commands. Gone: the JSON, its JSON Schema and test, `made.ts`, `words.ts`, the generator's lines, the script's, moon's `sources` line (back to `cfdb291`'s). An argument's `word` in the schema, compared by step 2's test. `relayCli.ts` given `"ports"`; `pnpm check --force`                                                                                                                                                                                                                                                                                                                                         | `"ports"` refused by the typecheck, naming the ids there are; restored. `pnpm check --force`: 23 tasks, `scrub` 279 files, unit 1422 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 465, unchanged                                                                                                                                                                                                                                                                                                                                              |
| 4, suggestions and the no-word check        | `e0a964e`            | `src/catalog/said.ts`: `suggested(command, parts, asMe)` writes a suggestion from the catalog's words, its options typed as the command's (`OptionOf`), the author's only for a command taking `--author`; `optionNamed(id)` for an option a message names. `src/catalog/ids.ts`: the lookups by id, out of `parsers.ts` so `src/commands` takes them without the CLI. Every `pnpm dalbo …` and `optionName("--…")` in `src/` moved onto them, 22 files; `asMeOf` writes the catalog's `--author`. `tests/unit/catalog/spelled.test.ts`: no option word, `dalbo <command>` or `safe(`/`withheld(` call in `src/` outside the catalog's data and `parsers.ts`/`marks.ts`, `cli/words.ts` excepted until step 5; `said.test.ts`, with `@ts-expect-error` for an option, an author and a command not taken. `init.ts` reached 301 with an import: made a folder, `store/init/init.ts` 194 and `asked.ts` 119, `store/` still 13. `--owner` spelled by hand in `sliceSet.ts`; `pnpm check --force` | the check named `commands/sliceSet.ts spells --owner`; restored. The three `@ts-expect-error` lines each a compile error (the typecheck passes with them). `pnpm check --force`: 23 tasks, `scrub` 281 files, unit 1425 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 465, unchanged: every suggestion prints as before                                                                                                                                                                                                                        |
| 5a, Optique's runner and `--help`           | `2efaef2`            | Every command line read by Optique's runner (`runParserSync`, `src/cli/commands.ts`), its first word's parser; `--help` its help option, in the catalog (`runner: true`), printing Optique's page, kept as a run of `help` (`tests/unit/cli/help.test.ts`); `running` and `HANDLERS` gone, `commandTooLong` and `sayUnread` kept in `args.ts`; groups by `groupOf`, with the catalog's line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `pnpm check --force`: 23 tasks; unit 1431 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 465, unchanged                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 5b, `dalbo help` from Optique, `USAGE` gone | `057e383`            | `USAGE` made from `ROOT`, every command's parser (`usageOf`, `src/cli/commands.ts`): each line `formatUsage`'s, under the groups' headings, then every command's options once (`hidden: "usage"`), then `--help`; `--plan` hidden everywhere (`hidden: true` in the catalog); a value of an enum names its choices on its page; a command's `more` its page's footer; an argument's line its help. `words.ts`' `USAGE` gone, and `spelled.test.ts`' exception with it; `texts/usage.txt`, the four features' `usage:` lines and the README's block are the new page; ALL-30, `dalbo slices --help`. A fault: `slices`' line changed and `--plan` unhidden                                                                                                                                                                                                                                                                                                                                      | `tests/unit/cli/help.test.ts` failed 2, the page's line and `--plan` named; restored, 7 passed. `pnpm check --force`: 23 tasks, `scrub` 283 files; unit 1434 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 469 (ALL-30's four), the rest unchanged but those printing the usage, read again against the new page                                                                                                                                                                                                                               |
| 6, the docs, the closeout                   | `2b5d4e6`, `9bf22f6` | `--help` over every command and group of the catalog (Done when 5's test over it); `main` merged (`93f9ebc`, docs only); `records`: `docs/guide/commands.md`, `--help` in the tree's footnotes and `dalbo help`'s section; `docs/guide/data/commands-run.md`, `catalogBlob` as the usage's SHA-256, made from the catalog; both format-checked. A fault: `slices`' line changed (step 5's row)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `pnpm check --force` at `9bf22f6`: 23 tasks, `scrub` 283 files; unit 1435 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 469                                                                                                                                                                                                                                                                                                                                                                                                                    |
| round 1's findings and nits                 | `35620d1`            | cl-rv1's round 1 at `f2fb1ab` (`slices/slice-016a/reviews/code/by-cl-rv1.md` on `records`): 1, an argument found by its command and id (`argumentIn`, `ArgumentOf<C>`; `argumentOf(command, id, …)`), `zip` and `slice` each their command's own; 2, `help.test.ts` checks every string of each command's entry on its page, its line, longer words, each shown option's and argument's line; 3, `cmd`'s `--` in its longer words; 4, item 138, A16's comment in `init/init.ts` written whole from slice-022a's A16; 5, `dalbo help` says arguments may come before options. A fault: `slice start` given `slice set`'s argument                                                                                                                                                                                                                                                                                                                                                               | the test named "the slice, or a purpose subslice of it" missing; restored. `@ts-expect-error` on another command's argument and on one with none, each refused when run. `pnpm check --force`: 23 tasks; unit 1435 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 469                                                                                                                                                                                                                                                                           |
| round 2's finding                           | `9ba1eaf`            | cl-rv1's 3 (round 2 at `b500925`): `help.test.ts` matched by substring, so a longer line given wrongly passed. Each option's and argument's row is now read by its word and matched whole (the values one of a few takes left off), and a command's line and longer words as whole lines. cl-rv1's probe: every command given `slice start`'s argument                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | the test named `SLICE: the slice` missing; restored, 8 passed. `pnpm check --force`: 23 tasks; unit 1435 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 469                                                                                                                                                                                                                                                                                                                                                                                     |
| landing review's finding                    | `8c5c0c3`            | cl-rp1's 1 (msg 106, at `88d43c1`): a wrong entry could loosen what's withheld, the catalog the only place a mark is written. `tests/unit/catalog/withheld.test.ts` pins the withheld options apart from it, `--relay` and its kind of secret, changed only with devalbo's word. Fault: `--relay` made `safe`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | the new test failed, and three others that use `--relay` as their withheld example, an incidental guard, not a pin, which a new withheld option wouldn't have; restored. `pnpm check --force`: 23 tasks; unit 1436 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 469                                                                                                                                                                                                                                                                           |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Step 0, `sliceCli.ts` split by a move, not a new file.** `src/cli` is at 12, so a second file for `slice start` would
  pass the limit, and a `slice/` folder of two would make an import cycle (`SLICE_GROUP` needs `SLICE_START`, which needs
  `sliceArg`, `author`, `relay` and `writeOf`). `USAGE`'s text went to `words.ts`, beside its schema, its importers
  pointed there; step 5 removes it, as Design 6 says. `words.ts` now imports `JSONL_FS` from `storeWhere.ts`, which
  `src/recording` already loads.
- **Step 1, the shape's choices, within Design 1:** each option defined once, a command naming it with whether it's needed
  there, and the options every command takes listed once (`everyCommand`), never named again by a command; a group its own
  entry, a command naming its group; a command's id its name as `commandRan` keeps it (`slice start`), apart from its word;
  a withheld option naming its kind of secret (`secret`), as `withheld("a relay address")` does now; what brings one not
  built is `brings`, a slice or `item N`; a built command that isn't yet as described, `differs`; how one not built is done,
  `byHand`. Lists left out are given empty.
- **Step 2:**
  - **`many` on an argument,** for `cmd`'s lines, taken one or more times: "needed" can't say it.
  - **`$schema` in the catalog,** so an editor finds the JSON Schema; the shape takes it.
  - **`refuses` left empty in 016a.** The guide's page is the only list of each command's codes, and nothing holds
    it to the code, so copying it in would put words no check reads into the source of truth. Filled with slice-016b,
    when the page is made from the catalog; until then each command's codes are the page's.
  - **The options every command takes are `WHY`'s four** (`--because`, `--prompted-by`, `--asked-by`, `--keep-output`);
    `--author` and `--relay` aren't on `relay` and `help`, so each command names them. `--help` joins at step 5.
  - **Concepts:** the slice commands `Slice`; `facts`, `init` and `relay` `Store`; `usage`, `cmd` and `help` `Run, and
    its stages`, the nearest the concepts page has for `help`. `help`'s contract is `common.feature`, where its scenario
    is.
  - **`catalog/` an input of dalbo's tasks:** the shared `sources` group was `src/` alone, so a change to the JSON
    alone was served from the cache, as slice-022c's seed was (its finding 2).
- **Step 3:**
  - **The words are generated into `src/catalog/words.ts`, checked as values.** The test compares the module's constants
    to what `wordsOf(CATALOG)` makes, not the file's text, so the formatter that runs after `schemas:generate` can't make
    them differ.
  - **An argument's word is its id in capitals** (`slice`, `SLICE`), as every one was; an option's placeholder word
    (`AGENT`, `URL`) stays in the code with its schema and value, as Design 2 keeps them. The catalog gives an option's
    kind of value in words, for the help to come.
  - **Arguments are marked safe in `argumentOf`,** not read from the entry: the schema refuses a withheld one (Design 8),
    so the entry can say nothing else.
  - **The marks check in step 2's test now reads the catalog against itself** for every parser built through
    `parsers.ts`, since the marks come from it (Design 3). What keeps a mark from being set elsewhere is that `safe` and
    `withheld` are called only in `parsers.ts`: step 4's check, to hold it.
  - **`valued` is gone from `args.ts`,** `valuedOf` in its place; `option`'s help is required, every option having one.
  - **Help added to every option, flag and command** (Optique's `description`): nothing prints it until step 5, and no
    scenario's output changed.

- **R12:** step 3's generated words, and what's said of them above, went with it: the data is TypeScript, and the
  compiler reads its ids straight. The marks check reading the catalog against itself stands as step 3 says.
- **Step 4:**
  - **`asMe` kept, made from the catalog.** It's threaded through 23 files, 112 uses, as a string; the author's id in
    its place would have touched each. `asMeOf` writes the catalog's word, and `suggested` takes it only for a command
    taking `--author`, so the compiler refuses one that doesn't.
  - **A suggestion's option always has a value.** One with none (a flag) was never suggested, its branch uncovered, so
    it isn't offered.
  - **What the check can't tell apart:** a word built from parts, and a command named without `dalbo` before it ("where
    slice start writes the plan"), which it doesn't look for, a command's own words being everyday ones (`set`, `add`).
    It reads a file with its block comments and `//` lines taken out; a `//` after code is read. `<withheld(` in
    `secrets/withheld.ts`, a pattern, isn't a call.
  - **`init.ts` split, outside the slice's own work.** It was at 300 (backlog item 138), and `optionNamed`'s import made 301. `store/` is at its approved 13, so `init.ts` became a folder: the asking (`--store`, `--root`, the terminal's
    questions) in `asked.ts`. Item 138's other half, A16's doc comment written whole again, isn't done.

- **Before step 5, what of dalbo's own Optique does** (devalbo, 2026-12-16: "we're converting everything to be optique
  friendly (getting rid of our own stuff where it is redundant with optique), right?"; read against Optique 1.4.0's
  types and the Optique skill, each run where it says so):
  - **Replaced, step 5:** the hand-written `USAGE` and `dalbo help`, by Optique's usage lines (`formatUsage`, run: every
    command's line from one parser, the catalog's lines as help); `--help`, by the runner's help option
    (`runParserSync`'s `help`, run: `dalbo slices --help` prints Optique's page, `slice set --note --help` reads a note);
    the dispatch by first word (`HANDLERS`, a parse a group), by one parser over every command, as the skill says ("Do
    not hand-write argument scanners around Optique parsers").
  - **Kept, Optique having none:** the marks (safe, withheld; what's kept of a run); the suggestions (Optique prints a
    usage, not a command with its values); the refusal of a value in dalbo's words (`option` and `argument` are
    Optique's, with its `errors.invalidValue`, a hook, not a copy); a refusal printed as dalbo prints it (the runner's
    `onError` gives the message, `stderr` given nothing, so Design 5 holds).
  - **Kept, with its reason** (devalbo, 2026-12-16, asked what `@optique/standard-schema` is for and whether it's
    redundant with ours): `value()`, a zod schema read so the value arrives branded. Only its `safeParse` call, about 10
    lines, is what `standardSchema()` does; the refusal in dalbo's words (`tooLong`, `unreadValue`) reads zod's issue
    codes, maximums and enum options, which Standard Schema's issues (a message and a path) don't carry, and the
    choices on a page come from the enum, which it doesn't give. `@optique/zod` gives both, but types a brand as its
    base (slice-012b). So neither replaces it; revisited if dalbo leaves zod or `@optique/zod` keeps brands. Optique's
    completion (`completion`) is item 51's; `@optique/man`'s Markdown reference could make the guide's commands page
    (slice-016b); `@optique/testing`, a dependency, isn't needed by tests that parse with `parseSync`.

- **Step 5:**
  - **Each command line is read by its first word's parser, not by `ROOT`** (run, Optique 1.4.0): `or()` over every command
    answers a branch's mistake in its own words, "Unexpected option or subcommand: `--store`.", losing the branch's
    "Did you mean `--state`?" that ALL-17 prints; `longestMatch()` the same. So `runParserSync` reads the words with the
    parser of their first word, a group's or a command's; `ROOT`, every command's as one, makes the usage, and reads
    `dalbo --help`. Optique's own dispatch, still: the map is from first word to its `command()`, no words scanned.
  - **The page's form, as Design 6 leaves open:** `usage:` kept as its first line, so a refusal still reads as one; a
    group's heading is `dalbo slice: <its line>`, its commands under it; the options every command takes, once; then
    `--help`'s line. The old page's `<writes>` and `<reads>` went: each line names its own `--author` and `--relay`.
    `states:` and `purposes:` went from the page to each option's: Optique's `choices`, given by `value()` for a zod enum,
    printed with `showChoices`. `author:` went to `--author`'s line, which says it. Optique's metavars (`SLICE`,
    `AGENT`) for the old `<slice>`.
  - **Two forms on one line:** `slice add`'s two lines and `slice start`'s, and `facts migrate`'s, are one each now; what
    a line can't say is the command's `more`, its page's footer (Design 6). `facts import` and `facts migrate` gained a
    `more` for `DALBO_STORE`, which the old lines carried; the features' `usage:` lines keep it in front.
  - **The schema gained two fields of an option:** `runner` (`--help`, given by Optique's runner, not by a parser, so the
    test both ways leaves it out), and `hidden` (`--plan`).
  - **A command's body is given the usage** (`Body`'s fourth argument): `slice start`'s refusal of neither plan and
    `cmd`'s block printed `USAGE`, which is now made from the parsers that hold theirs.
  - **`catalogBlob`** is still the SHA-256 of the usage, which is now made from the catalog: its value changes with this
    slice, and with any change to what a page says, as it changed with the hand-written one. The data page says so at step 6.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

**Closed out to its review, 2026-12-16 15:36 UTC, by cl-vk7.** Every Done when line but the review holds, by the
verification record; two with a difference said on their line (the scenarios printing the usage read against the new
page; the `records` pages written at step 6, not with each step), and one finished otherwise, by R12. The branch,
`slice-016a-catalog`, 24 commits on its first-parent line from `80ca32d` to `9bf22f6`, where `main` was last merged; `pnpm check --force`
passes there. No validation by hand (none required). The changes from the plan: R11 and R12, and each step's notes
above. dalbo records the slice `planned`, owner cl-vk7, though it's been building since 2026-12-14: devalbo's
`slice set` puts it right. **What's left:** cl-rv1's review; items 146 (the repo's proposed commands) and 138's other
half (`init.ts`' A16 doc comment); `@optique/zod` revisited if it keeps brands. **Not landed, not merged.**

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

- **Went well:** running each Optique question before writing to it (the root `or()`'s lost suggestion, `longestMatch()`,
  the doc fragments, `choices`) found the one difference from the plan before the code did. Each step's fault, run and
  restored, caught a test that said less than its name.
- **Didn't:** I read devalbo's option 1 of ask 6 the wrong way round, and built a JSON catalog for built commands that
  R12 then took out: a step's worth of work. Done when 5's "a test over the catalog" was first met by two commands, not
  every one, and found at the closeout. The `records` pages waited for step 6, where the rule says each step's commit.
- **Next time:** when an answer picks an option, say back what it means in a line before building on it. Read each Done
  when line against its proof at the step that meets it, not at the end. Write the guide's page with the step, on
  `records`, left for devalbo to commit, as the README is.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

**Round 1, cl-rv1, 2026-12-16, on `f2fb1ab`** (`slices/slice-016a/reviews/code/by-cl-rv1.md` on `records`; msgs 195 and
196): approved once two findings and nits 3 to 5 are in. **My answers, at `35620d1`:**

- **1, an argument found across commands:** fixed. An argument is named by its command and its id, typed by the
  command's own (`ArgumentOf<C>`), so another command's doesn't compile; `facts import --help` says "the export to read",
  `slice start --help` "the slice, or a purpose subslice of it". Ids stay unique within a command only, as the schema has
  them.
- **2, the test read each page's own line alone:** fixed. Every string of a command's entry is looked for on its page; it
  fails on 1 put back.
- **3, `cmd`'s `--`:** still taken, and needed for a line starting with `-` (run: `-x` alone is refused, after `--` read).
  Optique writes no `--` in a usage line, so `cmd`'s longer words say it.
- **4, item 138:** A16's comment written whole. The words slice-022a trimmed were never committed (its one commit,
  `8eece3e`, has the short form; its retro quotes none), so they're written again from A16's text in slice-022a's plan,
  not restored; the folded branch isn't named anywhere, so it's left as it is, and cl-rv1 asked.
- **5, arguments after options:** Optique's usage sorts its terms, with no setting to keep the data's order, so `dalbo
  help` says arguments may come before them too; both orders run.

**Round 2, cl-rv1, 2026-12-16, on `b500925`** (msg 199): 1, 2 and the nits in; item 138 met ("your comment says all of what
I cut and more"; the fold, an early return for `namedUnderLock`'s ternary, the same in behaviour, stays); one finding, 3.
**My answer, at `9ba1eaf`:** 3, the help test matched by substring: fixed, each row matched whole by its word; it fails on
cl-rv1's probe.

## The story so far

- **2026-12-14:** Added by devalbo, `fvugEBW9`; drafted by cl-albo1 from slice-016's plan.
- **2026-12-14:** cl-rp1's round 1 (msg 72), on the three plans: 1 to 5 in, and 6 to 10; 11, the head, is the template's.
- **2026-12-14:** **Approved** by devalbo, with slice-016 (its Interview).
- **2026-12-16:** **Refreshed** by cl-albo1 (R1 to R10), against `main` at `f268453`; agreed by devalbo as
  amendments ("i agree to R1 to R10 as amendments to slice-016a"); next, `slice start` by cl-vk7.
- **2026-12-16:** **Started** by devalbo for cl-vk7 (`start-vk7-1`, `start-vk7-2`), on `slice-016a-catalog` from `main` at
  `f268453`; the plan `80ca32d`. Step 0: outdated read, R4's counts read, `sliceCli.ts` brought to 258 lines.
