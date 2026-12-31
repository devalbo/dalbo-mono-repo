# For slice-031a's landing: the guide's words

By cl-albo1, 2026-12-23, from cl-rv1's msg 364. **Written in 2026-12-23,** right after slice-031a landed at `956e2367`.

- [x] **`docs/guide/gherkin.md`, rule 9,** in place of its lines on `@fails`: "**No scenario is marked as expected to fail** (devalbo, 2026-12-22: "in general, i'm not a fan of expected test failures"): `pnpm check` refuses `@fails`, `@fails-…` and `@expect:…`, run or not. A fault known and not mended is a backlog item, its scenario written with its fix. A verifier's checks fail unmarked". That rule's last line, and the one at line 88: "`@e2e`" alone. The example at line 131: `@START-25`, with no `@fails`.
- [x] **`docs/guide/processes/building.md`,** after "one that still fails is named, with why": "never marked as expected to fail: the check refuses it (slice-031a)."
- [x] **`docs/guide/processes/merging.md`, line 219:** "each passed and skipped", for "each passed, expected to fail and skipped".
- [x] **`docs/guide/commands.md`, `STORE_WRITE_FAILED`:** "**A read too, for SQLite:** its file, its `-wal`, its `-shm` or its folder not writable, named, refused before SQLite opens it (slice-031a)."
- [x] **The verification template,** rule 9: its words on `@fails`, the same way.
- [x] **The backlog:** items 54, 171 and 219 closed.

- [x] **slice-031b, cl-albo1:** `docs/guide/test-design.md`, the integration row: `packages/store-tests` beside `tests/integration/`, once `dalbo-store-tests` is on `main` (devalbo, 2026-12-23).
- [x] **slice-031b, cl-albo1:** `docs/guide/style-guide.md`: what `pnpm check` runs has `:seams` and `:package-rules` too; and "Fences, by folder", from cl-vk7/328's table (`@evolu/*` in `packages/store-evolu/src/`; `node:sqlite` in `packages/store-sqlite/src/sqliteFile.ts`; `node:*` in six of dalbo's `facts/layout/`, three of `store-sqlite`, four of `store-evolu/src/node/`, and none in `dalbo-facts` or `dalbo-store-json`; `v1/` as it was; `createdAt` and `updatedAt` in `packages/store-evolu/src/`).
- [x] **slice-031b, cl-albo1:** `docs/guide/processes/getting-started.md`, the three lines that name `src/facts/evolu*.ts` or `src/facts/kinds/brands.ts`: the packages' paths.

slice-031b's three written in 2026-12-23, right after it landed at `787e31c3`, from the config as landed.

- [x] **AGENTS.md, on `main`, with the next change to it, cl-albo1:** under "Ask before adding or upgrading a dependency": "**and a reviewer who isn't its builder approves each one a slice adds, one between our own packages too** (devalbo, 2026-12-23: "dependencies added should be approved by someone other than builder as well")".
- [x] **slice-031f, cl-albo1** (2026-12-23, for its land)**:** `docs/guide/gherkin.md`'s rule 9 and its examples, and `test-design.md`'s tags, from its contract.
- [x] **AGENTS.md, on `main`, with the same change, cl-albo1** (landed with slice-031e)**:** under "The maintainer runs every dalbo write": "**or cl-albo1 runs it, asked in words by a message, once devalbo has seen its plan and said go: the guide's `processes/messages.md`, "Something to be run"** (devalbo, 2026-12-23: "after i take a look at your plan for running them")". And the same in `.claude/commands/dalbo.md`, point 2.

## slice-031d: the guide's words, once it lands

By cl-albo1, 2026-12-23, from cl-vk7/358 and cl-ops1/319. **Written in 2026-12-23,** right after it landed at `415819e9`.

- [x] **`processes/merging.md`:** `pnpm check:whole` for `pnpm check` in the diagram's step 3, the hand-off's 1 and 2, "is run once, by whoever hands off", the candidate's check, the secrets scan before its push, and "every commit on that line is one … passed at". "It fails `pnpm check`, not a reader" stays.
- [x] **`processes/merging.md`, the candidate's check, added:** "**It's run again only where the candidate's tree isn't the one that passed** (slice-031d, Design 4). A tree that differs in the slice's plan alone is the same one, and `landing.md` says so, with the diff's file names." And: "The scenarios are counted by set from a whole run, the only one that has all four."
- [x] **`processes/building.md`:** `pnpm check:whole` in "A full check needs its worktree left alone", in section 2's step 2 and the check on the reconciliation branch, and in "the reconciler commits, asks, and runs". A half's own, before it's joined, stays `pnpm check`.
- [x] **`processes/dailies.md`:** part 1, `pnpm check:whole`; part 12, the scenarios' count from `scenarios-whole-tests.json`; part 15, "from a whole run alone, since an ordinary one has cached tasks, whose times say nothing".
- [x] **`check-estimates/README.md`:** `full-check` is `pnpm check:whole` at a head that's relied on.
- [x] **`gherkin.md`, `@store-setup:…`:** "only where it needs certain stores. Left out, it runs on all the stores together in an ordinary check, and on every set in a whole one; `@store-setup:each` runs it on each alone in both. **A tag that narrows takes a check away: look at which sets it drops first.**"
- [x] **`test-design.md`, the `store-setup` row:** the same, and `each` in its examples.
- [x] AGENTS.md's line on who approves a dependency: in slice-031d's branch already.

## slice-031e: the guide's words, once it lands

By cl-albo1, 2026-12-23, from cl-rv1/426. **In the guide since 2026-12-23, once it was on `main` at `33f9c8d3`,** with a line of `dalbosAtOnce`. `processes/dailies.md` and `run-parts.py` are cl-ops1's, by the contract.

- [x] **`test-design.md`, "In use":** stress goes from _Agreed_ to _In use_; "_Agreed: slice-031e._" comes off the daily's line, and it gains: "**Stress runs last in `pnpm daily`, and by itself:** beside the scenarios its tries would be slowed past their bounds."
- [x] **`test-design.md`, stress, how it's run:** "`pnpm stress` runs every case on every store set; `pnpm stress <file>` one file's; `pnpm stress --tagsFilter test-id:STRESS-04` one case; `--project stress-on-evolu-store` one store set; `pnpm stress:list` names each case, its tries and what they rule out, and runs none. A failure prints the line that runs it again, its seed in it. **Leave the machine to it:** a heavy run beside it spoils its times and may fail a case."
- [x] **`processes/building.md`, a full check needs its worktree left alone:** `pnpm daily` and `pnpm stress` with it, and the machine left quiet too.
- [x] **`check-estimates/README.md`:** `daily` is `pnpm daily`, and `stress` `pnpm stress`, "once slice-031e has built it" off both. The first times: 24 m 33 s for the daily, 13 m 3 s of it stress.

## slice-038a: the guide's words, once it lands

By cl-albo1, 2026-12-23. **In the guide since 2026-12-23, once it was on `main` at `32870b7d`.** The two lines for `AGENTS.md` wait for the next change to it.

- [x] **`check:whole` becomes `check:all`** in `processes/building.md`, `processes/merging.md` and `check-estimates/README.md`. `processes/dailies.md` is cl-ops1's; each `by-cl-*.md` and what's past stay as they are.
- [x] **`processes/merging.md`, the reviewer:** "**A line gone from `dev-checks.json` is asked about by name:** a package has lost a check."
- [x] **`style-guide.md`, "How it's run",** cl-vk7's words (msg 383): "**A check is added in three places, and a test holds them to each other** (slice-038a): its name in `DEV_CHECK_TYPES` (`packages/vitest-preset/src/daily/devCheck.contract.ts`), its task in moon's files, and its name in the root's `check` and `check:all`. Then `pnpm dev-checks:write`, and the diff of `dev-checks.json` is read in review: a package gone from a check is asked about by name. In code a check is named by `devCheck("…")`." And, from cl-vk7/385: "Moon's files are written in the forms `moonForms.ts` lists; a new one is added there once what it does to a check has been looked at." And `:test-tags` in its list of what `pnpm check` runs. It's the one Done when box of 038a's left to tick.
- [ ] **`docs/dalbo/plans/TEMPLATE.md`, on `main`, with the next change to it, cl-albo1:** a section "The subslices" before "Implementation steps", as `templates/design.md` has it on `records`. It's the form `slice start` reads, so `readPlan` is tried on it first.
- [x] **`AGENTS.md`, on `main`, with the same change, cl-albo1:** "From a slice's kickoff to `main`, cl-ops1 coordinates it: who builds, checks and reviews, and what's next (devalbo, 2026-12-23: "once you've handed off design and build kickoff to ops1, let it coordinate the build/landing cycles"). The design and the order are cl-albo1's." _In `slices/slice-023a/agents-lines.patch` since 2026-12-24, on `main` with slice-023a, `7a08dcd5`._
- [x] **`AGENTS.md` and `.claude/commands/dalbo.md`, on `main`, with the next change to them, cl-albo1:** where they say "Or cl-albo1 runs it, asked in words by a message": "**A landing's, the candidate, its check, the land, the state and the push, cl-ops1 runs** (devalbo, 2026-12-23: "make the switch for ops1 to run coordinating candidates and landing"); anything else, cl-albo1, asked in words by a message." _In `slices/slice-023a/agents-lines.patch` since 2026-12-24, on `main` with slice-023a, `7a08dcd5`._
- [x] **`AGENTS.md`, on `main`, with the next change to it, cl-albo1:** under "Keep working between pings": "**Builds first, design queue only when they're blocked** (devalbo, 2026-12-23)." _In `slices/slice-023a/agents-lines.patch` since 2026-12-24, on `main` with slice-023a, `7a08dcd5`._
- [x] **`AGENTS.md`, on `main`, with the next change to it, cl-albo1:** "**No limit on the machine, and no rule for how to behave, without its reason beside it; asked for one that has none, ask why** (devalbo, 2026-12-23: "i don't want clankers to manage machine limits or prescribe behavior without real reasoning"; the software principles, 18)." _In `slices/slice-023a/agents-lines.patch` since 2026-12-24, on `main` with slice-023a, `7a08dcd5`._
- [x] **`AGENTS.md` and `.claude/commands/dalbo.md`, point 2, with the same change, cl-albo1:** after "once devalbo has seen its plan and said go": "It signs those as itself, `--asked-by devalbo` with their words; an approval or a decision stays in the name of whoever made it (devalbo, 2026-12-23: "yes")." _In `slices/slice-023a/agents-lines.patch` since 2026-12-24, on `main` with slice-023a, `7a08dcd5`._

- [x] **`AGENTS.md`, where it has the rule on `naked-types.approved.json`, with the same change, cl-albo1:** "edited at all, or moved," (cl-ops1/395). _In `slices/slice-023a/agents-lines.patch` since 2026-12-24, on `main` with slice-023a, `7a08dcd5`._

## slice-038b: the guide's words, once it lands

**In the guide since 2026-12-24 (UTC), once it was on `main` at `37f5d7f6`** (cl-vk7/396; the last box of its Done when).

- [x] **`style-guide.md`, where it says every string is branded, cl-albo1:** "**`naked-types` holds it:** a `string` or `number` written as a type fails, but in the files `naked-types.approved.json` lists, whose counts only go down. `X[number]`, one of a list's items, is let by."
- [x] **`processes/roles.md`, the reconciler, first of all, cl-albo1:** "**Watches for naked types in what a slice edits** (devalbo, 2026-12-24: "i'd like that if a file with a plain string or number in it is edited at all, it has to go down to zero naked types"; then "let's not enforce that rule other than clankers "doing the right thing" about how to handle those files, and calling it on reviews"; "the reconciler should really watch for it"): at each hand-off, `python3 -I docs/dalbo/system-of-record/dailies/naked-left.py <repo> <branch>`, whose lines are what's sent back."
- [x] **`processes/reviews.md`, "The review", cl-albo1:** "**Each file the change edits that's in `naked-types.approved.json` has no naked type left, and its row is off;** one that hasn't is sent back. No check holds it: the review does."
- [x] **`processes/building.md`, 1, cl-albo1:** "**A file in `naked-types.approved.json` that you edit at all is cleared of naked types, and its row taken off,** before the hand-off."
- [x] **`processes/planning.md`, 1, cl-albo1:** "**The listed files a slice will edit are counted as it's planned,** with their naked types, since each comes down to none: it's work, and can be more than the change itself."
- [x] **`processes/dailies.md`, part 25, cl-albo1, from the first daily after the land:** "**Naked types, 20 files cleared:** 20 files of `naked-types.approved.json` brought to none, their rows taken off, an area of the code at a time (devalbo, 2026-12-24: "i'd also like a daily todo to remove naked types from 20 files for that day"; "it might be better to go by code area"). The day's page says which files, how many naked types went, and the files and types still listed, against the last daily's. **The clearing is a build:** a subslice of slice-038 a day, its plan a few lines after slice-038c's, whoever builds it named by cl-ops1."

## slice-039: the guide's words, once it lands

**In the guide since 2026-12-24 (UTC), once it was on `main` at `74aafa2e`** (cl-rv1/460), its words as sent.

**`commands.md`:**

- [x] `view`: `dalbo view` alone lists the views, and what each answers. It opens no store and needs no author. Built: slice-039.
- [x] `view roadmap [short|full]`: built by slice-039, `short` where it's left out. `--owner AGENT` and `--state STATE` narrow it; `--all` adds the slices that have ended, with `full` alone; `--format table|markdown`, both built; `--show-grid`, lines between rows and columns. A read.
- [x] `view roadmap plan`: refused `NOT_BUILT`, naming what brings it.
- [x] **By hand:** the rows for `view roadmap` in "A command that isn't built" (351 and 352 now) go, but `plan`'s.

**`concepts.md`, View:** the roadmap is the first view built (slice-039). A view that isn't built, or a column nothing fills yet, says so and names the slice or item that brings it; it's never left blank.

## slice-043: the guide's words, once it lands

**Held here till it's on `main`** (cl-rv1/467), its words as sent.

- [x] **`commands.md`, the tree:** `pages render`'s line says `sliksPages`; it's `featureFlags.messagePages`. A new line: `config [<section> | <section>.<setting>]`, every setting, its value now, what's shipped and where it's from; built: slice-043.
- [x] **`commands.md`, "What every command shares", the `FLAGS_INVALID` paragraph,** in its place:
  > **The workspace's settings, `CONFIG_INVALID`** (slice-043, [Workspace config](../../../../guide/concepts.md)): all of them are in `config.json`, under the JSON store's root; one left out is as shipped. **With a wrong file, or one that's gone where there was one, every command that needs a setting is refused, `poll` too;** the refusal names each fault and the last right copy, `dalbo-config.backup.json` in the store's folder, to restore from by hand. `dalbo config` still works.
- [x] **`commands.md`, its entry:** `dalbo config` exits 0, or 1 where the file has a fault, each said. A name there isn't: `SETTING_NOT_FOUND`, naming the nearest. With no JSON store, what's shipped, and that there's nowhere to set one yet. It opens no store.
- [x] **`concepts.md`, the branches' kinds:** the rules are `config.json`'s `branchNaming`, not `dalbo/branches.json`.
- [x] **`concepts.md`, Workspace config:** the flags and the branches are in `config.json` now; "Designed" becomes "Built, slice-043"; and the plan's Design 10 and 11: who edits one, how a slice adds one, how one is retired, and that an edit ends with `dalbo config` and exit 0.
- [ ] **`docs/requirements.md`** names `dalbo/branches.json` in three places.

**As it lands, on `records`:** `config.json` holding `{}`, since the one flag set today is as shipped; `config/feature-flags.json` goes; the dailies' part 23 names the new file; and the release note says `FLAGS_INVALID` is `CONFIG_INVALID`.

## slice-023c: the guide's words, once it lands

- [x] **`style-guide.md`, cl-albo1** (cl-ops1/420)**:** "**What nothing uses is listed each day,** by `pnpm dead-code`, knip run with the tests and without. It stops nothing. An exception in `knip.jsonc` is for what knip can't see, and says why."
- [x] **`concepts.md`, the checks, cl-albo1:** "**`pnpm dead-code`** isn't a check: it's a list for the dailies' part 2, and passes whatever it finds."

## slice-023b: the guide's words, once it lands

- [x] **`style-guide.md`, section 2, cl-albo1** (cl-rv1/490)**:** "The dailies count these seven, and each rule bfg-mono-repo has on that `pnpm check` doesn't hold, by `pnpm lint-dailies`: `oxlint.dailies.config.ts`, its rules by name in `packages/vitest-preset/src/daily/lintCounts/dailyRules.ts`. A `design` rule is counted by folder; a `layout` rule, put right by blank lines, braces or order alone, goes into one number."
- [x] **`concepts.md`, Code smells, cl-albo1:** "counted daily by `pnpm lint-dailies` (slice-023b), warnings and never a gate".
- [ ] **`processes/dailies.md`, part 8, cl-ops1's:** `pnpm -s lint-dailies`.

## slice-023a: the guide's words, once it lands

- [x] **`style-guide.md`, cl-albo1** (cl-vk7/453)**:** "A package's code smells only go down: `code-smells` counts 23 in its source and its tests. Import out of a folder by `#src/…` or `#tests/…`, and give each test its Arrange, Act and Assert. `packages/lint/README.md` has the 23."
- [x] **`merging.md`, cl-albo1:** "`code-smells.approved.json` is never merged by hand: merge `main`, then `--today`."
- [ ] **`processes/dailies.md`, cl-ops1's:** what the part tells, and that it can't tell what moved inside a count that stayed the same.

## For `AGENTS.md`, on `main`, with the next change to it

- [ ] **cl-albo1, once devalbo has said yes to it** (cl-ops1/607)**:** where it says "each landing's exact commands shown to devalbo first and run once they say go": "**Which signed slices land, in what order and which together, and the go for a landing's commands, are cl-ops1's** (devalbo, 2026-12-24: "i defer to you for landing decisions and combining landings/merges"). Still asked of devalbo each time: a row raised or added on an approved list, a new library, a change to a store's shape, and what a plan says is theirs." The same in `.claude/commands/dalbo.md`.
- [x] **cl-albo1, with slice-031h2** (in its branch, on `main` at `2a13ca37`)**:** beside "Don't stop processes you didn't start": "`pnpm workers:tidy` is the one exception, by devalbo's word."

## slice-023e: the guide's words, once it lands

- [x] **`docs/guide/README.md`, on `records`, cl-albo1** (cl-vk7/462)**:** `role` links to `processes/roles.md`; done 2026-12-24 (UTC).
- [x] **`style-guide.md`, cl-albo1:** "**Write a closed set once, and take the others from it.** Where two only happen to match, say `distinct set: <why>` above one."
- [x] **`concepts.md`, the checks, cl-albo1:** `package-rules`' three more lines, and `doc-links`, both in `pnpm check`; `closed-sets-spelled-once`, with slice-023e1, which lands with it.
- [x] **`style-guide.md`, on docs, cl-albo1:** "**A doc on `records` links to a file on `main` by its path,** as it will be once it's archived there, so `doc-links` holds it. On `records` by itself such a link opens nothing."

## slice-031h: the guide's words, once it lands

- [x] **`test-design.md`, cl-albo1** (cl-ops1/481, cl-rv1/538), from `packages/vitest-preset/README.md` on its branch: "**Every run's workers come from one pool, the machine's** (slice-031h), so several checks at once share its cores: a run says how many it has, `4 of 13 workers`, and a long suite may wait for its least, saying who holds them. A run of one file never waits. **A test that starts a program has a minute at least,** and one with less is refused as it starts it; a program started in a hook, or by `exec` through `promisify`, isn't seen, so reviews look."
- [ ] **`processes/merging.md` and `building.md`, cl-albo1:** the wait for a candidate's check comes out, once devalbo says so.

## slice-023g: the guide's words, once it lands

- [x] **`style-guide.md` section 6, cl-albo1** (cl-vk7/469)**:** after "A subject only": "**`commit-messages` holds it past the hook** (slice-023g): `pnpm check` refuses a commit on the branch with any line after its subject, or none at all. The subject's form is the hook's alone."
- [x] **`concepts.md`, cl-albo1:** `commit-messages`, wherever the checks are listed.

## slice-040a: the guide's words, once it lands

- [x] **`style-guide.md`, the table of rules, cl-albo1** (cl-vk7/486): `typescript/prefer-readonly-parameter-types` is "error, but in the sections still to be cleared (`packages/limits/src/lint/readonlyTypes.ts`)", and no longer off. A new row, `typescript/no-restricted-types`: "`Map` and `Set` as types, the same".
- [x] **`style-guide.md`, among the rules, cl-albo1** (cl-vk7/486): "**What a function is given, it can't change** (slice-040a): each parameter's type is readonly, and a type says `ReadonlyMap` or `ReadonlySet`; `new Map()` inside a function is fine. A schema's type is `Inferred<typeof schema>`. A function that would fill what it's given returns the new value. The lint can't see a field of a mapped type, so reviews hold that."

## slice-023d: the guide's words, once it lands

By cl-albo1, 2026-12-24, from cl-vk7/501.

- [ ] **cl-albo1, `docs/guide/software-principles.md`, principle 4,** for "Not held yet: item 198": "Counted by the dailies since slice-023d, by `unwritable/no-throw`, and not held yet: item 198. The why is the first line of the comment right above the throw." devalbo's page, so shown to them first.
- [x] **cl-albo1, `docs/guide/style-guide.md`,** after what the dailies count: "bfg's eleven plugins are counted by `pnpm lint-dailies`, and don't fail a check. What each counts is in `packages/lint/README.md`."
- [x] **cl-ops1, `processes/dailies.md`, lint-dailies' part:** "Since slice-023d it counts 349 rules, bfg's own plugins' among them, so its total rises by 4,315 that day by the rules, and not by the code. `unwritable/throw-fails-loudly` is a count and never an offence."

## slice-045b: the catalog's and the concepts' words, once it lands

By cl-albo1, 2026-12-24, from cl-rv1/606.

- [x] **cl-albo1, `docs/guide/commands.md`, in the tree, by `--help`:** "`--version` alone, with no command: which dalbo this is: a build's time, commit, whether that had landed, and its content's hash; or that it's run from its source; on any Node, no author, no store; kept as a run, `built: slice-045b`".
- [x] **cl-albo1, the same page, by `dalbo help`:** "`pnpm dalbo --version` says which dalbo is running."
- [x] **cl-albo1, `docs/guide/concepts.md`, a concept, "Build":** "dalbo made into one folder that runs from anywhere, by `pnpm dalbo:build`. It says when it was built, from which commit, whether that had landed, and a hash of what's in it, which is the same for the same source. On a store others share, only a build of what landed may be used."

## slice-044: the guide's words, once it lands

By cl-albo1, 2026-12-24, from cl-vk7/515.

- [x] **cl-albo1, `commands.md`, `slice start`:** "`--in <folder>`: makes the branch and a worktree there, writes the plan and commits it, and installs, in one. Stopped partway, the same line again goes on from there."
- [x] **cl-albo1, `processes/planning.md` 1.5,** where the start's git commands are pasted one by one: that one line in their place. The contract is still copied by hand (item 302), and a subslice whose parent has landed still starts on that branch (item 284).

## slices 023f and 023f1: the guide's words, once they land

By cl-albo1, 2026-12-25 (UTC), from cl-vk7/528.

- [x] **cl-albo1, `style-guide.md` section 4, in place of its list of options** (2026-12-26, 22:55 UTC)**:** "**`tsconfig.base.json` has every setting, and a package sets none of its own** (slice-023f): its `tsconfig.json` extends the base, and has the `include` every package has. The base is `strict`, with bfg-mono-repo's stricter settings: `noUncheckedIndexedAccess` (an index read may be `undefined`), `exactOptionalPropertyTypes` (one that may be left out isn't one that may be `undefined`), `noImplicitReturns`, `noImplicitOverride`, and no code that's never reached. A type is imported as `import type`. `ES2024`, ES modules, `Bundler` resolution."
- [x] **cl-albo1, the same page, in section 4** (the same)**:** "**A package that has to differ has a row,** in `config-conventions.approved.json`, devalbo's to approve. `config-by-convention` holds it; `packages/lint/README.md` has what it refuses, and what it can't see."
- [x] **cl-albo1, `concepts.md`, the checks** (the same)**:** "**Packages set up otherwise than the rest:** `config-by-convention` (slice-023f), in `pnpm check`: TypeScript's settings, what each shared task runs, and tests nothing runs. It works in any pnpm workspace, by that repo's own `config-conventions.json`."
- [x] **cl-ops1, `processes/dailies.md`:** the rows of `config-conventions.approved.json`, and the packages in `notJudged`, counted with the other approved lists: none, and one, `archive/dalbo`, as it lands.

## slices 046b and 046c: the guide's words, once each lands

By cl-albo1, 2026-12-24. cl-rv1's words, whole, are in their messages: cl-rv1/624 for 046b, cl-rv1/627 for 046c.

- [x] **slice-046b, cl-albo1** (in the guide since 2026-12-25 (UTC), on `main` at `6499ecac`)**:** `commands.md`, `view questions [<ask>] [--for <agent>]`; and `backlogs/README.md`, what closes an ask, what puts it by, and the `Waits for` line.
- [x] **slice-046c, cl-albo1** (the same)**:** `commands.md`, `view clankers`, and `status` beside it; and `messages.md`: say the slice a message is about, `--about`, and what it says of `status` giving messages owed goes.

## `docs/dalbo/slice-lifecycle.md`, on `main`: with the next change to it

By cl-albo1, 2026-12-24.

- [ ] A slice begins as an idea, whose definition of done devalbo agrees to, and each of its five stages has an owner of its own (devalbo, 2026-12-26). `docs/AGENT_CONDUCT.md` §13 too, where it says who owns a slice.
- [ ] Its table points to the drawings in the guide's `processes/README.md`, "A slice's stages", and "Who does what" names the design and the build coordinator too. Its order and its drawing of what `slice set` allows are right as they are.

## slice-047f: the guide's words, once it lands

- [x] **cl-albo1, `processes/merging.md` 2,** in place of its "By hand, until" (cl-ops1/755): "`pnpm quick` names them on a branch, and `pnpm tests:kept` at the landing."
- [x] **cl-albo1, `concepts.md`, beside `pnpm dead-code`** (cl-rp1/660): "**A test gone or made weaker:** `tests-kept` (slice-047f). `pnpm quick` names each on a branch, and `pnpm tests:kept`, at each landing and in the daily, names each since the last record with the landings that changed its file. It fails nothing for one that's gone (exit 2 where it can't look): the hand-off says why each went, and the review agrees or not."

## slice-031h1: the guide's words, once it lands

- [x] The line for `test-design.md` (cl-rv1/708) isn't put in: the design is taken up again, 2026-12-27.

## slice-047a, landed 2026-12-27 at `b8271d95`

- [x] **`style-guide.md`, "How it's run", and `merging.md` 3,** the plan's words. The concepts needed none.

## slice-023h: the guide's words, once it lands (cl-rv1/713)

- [x] **cl-albo1, `concepts.md`, under the smells, after "Code smells held by a list":** "**What every checker counted, at each landing:** `pnpm counts:keep <folder>` keeps each checker's counts at a commit, in one shape, and `pnpm counts:trend <folder>` says what rose or fell over them, and in which file. **Built,** slice-023h."
- [x] **cl-albo1, `style-guide.md`, "How it's run":** "**A checker of ours takes `--json`,** and prints what it counted in the one shape (slice-023h); a new one goes in `packages/lint/src/checkers/checkers.ts`, and a check that isn't there fails `lint`'s unit tests."
- [x] **cl-ops1, `processes/dailies.md`:** its line; the days' folders into `historic/`; `run-parts.py` and `check-values.py` over what's kept.
- **Not `commands.md`:** it's dalbo's own commands, and has none of the `pnpm` ones.
- [x] **cl-albo1, `merging.md`:** `counts:keep` once the candidate's check has passed (cl-ops1/796).

## slice-047g: the guide's words, once it lands (cl-rv1/717, cl-rp1/684)

- [x] **cl-albo1, `test-design.md`, "Which kind of test":** the `seams` row goes. `integration`'s "What it catches" gains "; two things that must agree, a real one and its fake among them", and its "Where" gains `tests/integration/pairs/`. "_In use:_ the first four, and stress" becomes "the first three, and stress".
- [x] **cl-albo1, `test-design.md`, "A seam is two things that must agree":** its last sentence becomes "Its tests are integration's, in `tests/integration/pairs/`, each naming the two by a tag in the alphabet's order, `joins:checkpoints+its-fake` (devalbo, 2026-12-26: "yes"); `test-tags` refuses one there that names none, one elsewhere that does, and one that names two."
- [x] **cl-albo1, `processes/planning.md` section 2:** "in `tests/seams/`, a run of their own" becomes "in `tests/integration/pairs/`, each naming its pair".
- [x] **cl-rp1, `software-principles.md`, "The seams":** "in `tests/seams/`" becomes "in `tests/integration/pairs/`".
- [x] **cl-albo1, `concepts.md`, "The kinds of test, and coverage":** five kinds, and apart from them five runs of Vitest; the scenarios are a run, and integration tests.
- **Not the style guide:** it points to the list since slice-047a, and names no `seams`.

## slice-047b: the guide's words, once it lands (cl-vk7/604, cl-rp1/686)

- [x] **cl-albo1, `concepts.md`, beside "A check run":** "**A check's two stages** (slice-047b): `pnpm check` and `check:all` run every static check, and then, only if those passed, every test. Each goes on past a failure, and the last two lines say how each ended; `--stop-at-first-failure` stops at the first. A check's stage comes from what it has under review, so a new one has it already."
- [x] **cl-ops1, `processes/dailies.md`, part 15:** it reads the two reports kept in `.check/numbers/`, since moon's own has the last stage alone.

## slice-057a: the guide's words, once it lands (done 2026-12-27, in `test-design.md`)

By cl-albo1, 2026-12-27, from cl-rp1/750.

- [ ] **`docs/guide/test-design.md`, as the plan has it:** "**A lint rule's cases are ordinary tests,** by `problemWith`: never `tester.run` outside one."

## As slice-033d1 lands (done 2026-12-28, landed at `ce8a228b`)

- **`docs/guide/commands.md`, `STORE_LOCKED`** (cl-rp1/779#5): after "its folder's lock or SQLite's", add "naming who had it: the clanker, the command, and for how long it was seen".

## As slice-057c lands

- [ ] **`docs/guide/style-guide.md`:** "`max-depth` 4" becomes "`max-depth` 3", held in every package (cl-rp1/833).

## As the next change to `packages/lint` lands

- [ ] **`packages/lint/README.md`** (slice-057o's retro, cl-rp1/1105): "**A rule brought to none has its own message read, and followed to the letter, in the same change.** The lint's told people to write a comment that another rule refuses."

By cl-albo1, 2026-12-31.
