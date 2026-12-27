# slice-031f's contract

The [design](031f-tags.plan-draft.md)'s, by cl-albo1, 2026-12-23, read against slice-031b's head `5ac8477f`. As code: [031f-tags.contract.ts](031f-tags.contract.ts), typechecked and linted there. Built by cl-vk7, checked by cl-rv1 (devalbo, 2026-12-23: "yes, let's do 31f"), once slice-031b lands. No file under any `src/` changes but the preset's, and no dalbo command.

## The interfaces

All in `packages/vitest-preset/src/tags/`, pure, but for the last two.

| What                                    | Does                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testTagSchema`                         | reads a tag; `TagOf` makes one. Nothing else does                                                                                                                                                                                                                                                                                                                                      |
| `TaggedInFeature`, `TaggedInTypeScript` | every tag in a file as it's written, and what each is on; or that it doesn't parse. A feature by quickpickle's `parseGherkin`, handed to it, since the preset hasn't quickpickle; TypeScript by `parseSync`, of `vite` 8.4.1, added to the preset, the version Vitest has here already (devalbo, 2026-12-23, to cl-vk7: "yes"): `parseAst`, which `vitest/node` exports, is deprecated |
| `TagFaults`                             | what's wrong, over every file, given the catalog's commands and the retired tags                                                                                                                                                                                                                                                                                                       |
| `TagsReport`                            | the check's lines and its exit, from what was read and what's wrong                                                                                                                                                                                                                                                                                                                    |
| `TagsForVitest`                         | the list a run's config gives Vitest, each with its `skip`                                                                                                                                                                                                                                                                                                                             |
| the plugin                              | after quickpickle's, gives each test it wrote its tags and its scenario's own line, and the feature and each `Rule` theirs, or a scenario's line could run its whole `Rule` (cl-vk7/340)                                                                                                                                                                                               |
| the check                               | `packages/dalbo/tests/tags/testTags.ts`, moon's `dalbo:test-tags`, in `pnpm check`: it has the catalog, and quickpickle. Not in `bin/`, where the lint refuses the preset (cl-vk7/330#2)                                                                                                                                                                                               |

- **The check reads the files git lists,** tracked or new, under each package's `tests/`, each `shared-test/`, and `docs/dalbo/features/`; not `texts/`, and no fixture.
- **The task's inputs,** or moon passes it from its cache: every package's `tests/` and `shared-test/`, the features, the preset's `src/` and `dalbo-brands`', dalbo's `src/catalog/`, the check itself, and `/pnpm-lock.yaml`.
- **A run's list has every value of the four closed groups,** `test-type`, `test-phase`, `flaky` and `store-setup`, written anywhere or not: a filter naming a tag that isn't in the list stops the run, so Design 10's last one did, with no scenario at `daily+` (cl-vk7/339#1). A `slice:` nobody has written still stops one.
- **A run's list has its own files' tags and those of every package's `shared-test/`.** A store's package runs the shared test by importing it, and Vitest stops a suite with a tag it wasn't told of (found by cl-vk7 and cl-rp1, apart).
- **All 13 of the test configs give the list,** through `settingsOf`, and so do the scenarios' four projects, each its own.
- **The steps ask by the new names,** `world.tagsMatch(["@store-setup:with-json"])`, in the six files that ask now. Making them one is slice-031d's.
- **`DALBO_TEST_RUN`** is an input of every test task. Not set, it's `check`; any other word stops the run, naming the two.

## What a tag does to a run

| Written                   | In a check | In a daily |
| ------------------------- | ---------- | ---------- |
| `blocked-by:…`            | skipped    | skipped    |
| `test-phase:by-hand`      | skipped    | skipped    |
| `test-phase:daily+`       | skipped    | runs       |
| `test-type:stress`        | skipped    | runs       |
| anything else, or nothing | runs       | runs       |

Tried on Vitest 5.1.2, with three tests and these filters. quickpickle's `skipTags` goes: one thing decides. **A stress test in the `stress/` folder, with no tag, is slice-031e's to run.**

**What a filter finds and skips, `vitest list` shows:** a run says `skipped` of the test asked for and of the rest alike (cl-rp1/301#6). So Design 10's rows for what's blocked and what the check leaves out are asked with `vitest list --tagsFilter`. One by-hand test is run by `file:line`, which runs it, `skip` and all.

## What the check says

```text
$ node packages/dalbo/tests/tags/testTags.ts
test tags: 2 to put right
  docs/dalbo/features/label.feature:98  ID_TWICE  test-id:LABEL-06, also at docs/dalbo/features/label.feature:79
  packages/facts/tests/unit/factId.test.ts:12  TAG_NOT_KNOWN  test-phase:chek+: check+, daily+ or by-hand
read: 32 features, 510 scenarios; 412 files in tests/, 2,760 tests; 6 in shared-test/, 41 tests
no test-id: 9 of 510 scenarios, 2,790 of 2,801 tests
```

(Made up, the numbers too.) Exit 1; with nothing wrong, `test tags: none wrong`, the last two lines, exit 0. **A place that gave nothing,** the features, `tests/` or `shared-test/`, is said, `nothing read in shared-test/`, and exits 1: a list that's empty isn't one with nothing wrong (cl-rv1/379#2).

| Code                  | When                                                                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TAG_NOT_KNOWN`       | not `group:value`, or not in the list: the group's values, or the groups                                                                                                              |
| `TAG_RETIRED`         | in `RETIRED`: what ended it, and what to write                                                                                                                                        |
| `TAG_SAID_TWICE`      | two of a group that takes one, on it and what it's under. The same tag twice is two                                                                                                   |
| `TAG_NOT_READ`        | a TypeScript test's `tags` that isn't a list of plain strings; the rest of its file is read                                                                                           |
| `FILE_NOT_PARSED`     | a feature or a TypeScript file that doesn't parse. The configs' lists pass over it, so it fails alone                                                                                 |
| `ID_TWICE`            | one ID in two places                                                                                                                                                                  |
| `ID_OF_ANOTHER_TYPE`  | an ID not of its type's form: a feature's, or by its `test-type`, or its folder's. In TypeScript an e2e test's is `E-` and words, a stress test's `T-`; one in a `shared-test/`, `C-` |
| `TYPE_IN_UNIT_FOLDER` | under `tests/unit/`, a `test-type` that isn't `unit`                                                                                                                                  |
| `TYPE_IN_SHARED_TEST` | in a `shared-test/`, any `test-type`: each run gives it its own                                                                                                                       |
| `COMMAND_NOT_KNOWN`   | no such command in the catalog, but for `commit-msg` and `secrets-scan`                                                                                                               |

A tag that's wrong in two ways is said once, by the first of these. `slices --changed` is the command `slices`.

**A test-id is its own scenario's or test's,** never a `describe`'s, a Rule's or a Feature's, or it would be on several: `ID_TWICE`, of the first test under it. An `Examples` table may have one, where the scenario has none.

## What's renamed

The design's table, by a script, in one commit, with what has to change beside them for the scenarios to pass: the steps' asking by tag in six files, `skipTags` and `featureMarks.test.ts` gone, `docs/dalbo/features/README.md` (cl-vk7/337). **In the features, tags alone change.** On this tree:

- **30 of the 31 IDs used twice.** `label-build`'s `LABEL-01` to `04` are `LABEL-BUILD-…`; `pages-render`'s seven, `PAGES-RENDER-…`; `secrets-scan-repo`'s eleven, `SCAN-REPO-…`; `secrets-scan-row`'s seven, `SCAN-ROW-…`; `label.feature`'s two `LABEL-06` are `LABEL-06a` and `LABEL-06b`. The other file of each pair keeps its own.
- **The 31st comes off.** `CLANKER-03` is a second ID on `POLL-11` and `POLL-11b`, the only two scenarios with two, and a test has one.
- **Store tags, in every combination there is,** counted over 510 scenarios: 298 with none, 66 `@parity`, 61 `@json-store`, 34 `@storeless`, 15 `@holds-sqlite` and 5 more with `@one-store`, 12 `@holds-evolu` and 3 more, 6 `@trio`, 4 `@no-json-store`, 4 `@folder-locked`, 1 `@one-store`, 1 `@json-store @one-store`. Each has one value in the design's table, but `@parity`, which has two.
- **`@parity`'s 66 are read one by one:** `none` where no store is opened, 26 by the design's count, **`all-together` for the six that set up the three themselves,** COPY-09 and MIGRATE-06, 07, 12, 13 and 14, and `sqlite-and-evolu` for the other 34 (cl-rv1/387). Three of those are nearer another value, COPY-10, INIT-04 and INIT-05, and stay, so they stay on their set. `@parity` also sets a scenario up as the two, by `aboutThePair()`, which those six lose with the tag; each sets up its own first. The hand-off lists which got which.
- **`none` runs on SQLite's set,** as `@storeless` does now, till slice-031d moves it. So those 26 move from the paired set to SQLite's, and nothing else moves (cl-rp1/301#2).
- **No scenario's words change, and no test moves to another file.**
- **`tests/unit/docs/featureMarks.test.ts` goes:** a mark for an expected failure isn't of the form, so it's `TAG_NOT_KNOWN`. TAG-04 plants each it has now.

## Cases

| Case   | How         | What                                                                                                                                                                                                                                                                                                                                          |
| ------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TAG-01 | unit        | each group's every value taken; one wrong of each refused; `TagOf` and the reading agree                                                                                                                                                                                                                                                      |
| TAG-02 | unit        | `TaggedInFeature`: its own, a Rule's, a scenario's, two `Examples`; the same words in a comment and a doc string aren't tags; one that doesn't parse                                                                                                                                                                                          |
| TAG-03 | unit        | `TaggedInTypeScript`: `it`, `test`, `describe` in `describe`, `describe.each`, `it.each`, `it.for`; code only TypeScript has; `tags` from a variable is not read, and its file's others are; one that doesn't parse                                                                                                                           |
| TAG-04 | unit        | each fault, planted, `TAG_RETIRED` by a list given; each beside one that's nearly it and is right                                                                                                                                                                                                                                             |
| TAG-05 | unit        | `TagsForVitest` in each run; a wrong tag is in the list still; `test-type:stress`; a file that doesn't parse is passed over. `DALBO_TEST_RUN` unset is `check`, and another word stops the run, naming the two; and every value of the closed groups, with no file at all                                                                     |
| TAG-06 | integration | the plugin on a feature with an Outline of two `Examples`, a Rule and a doc string: each test's tags, and `file:line` runs that scenario alone                                                                                                                                                                                                |
| TAG-07 | integration | each filter of Design 10, on small files: the tests it names and no more, by a run or by `vitest list` as above; and a tag on an imported `shared-test`, run and skipped                                                                                                                                                                      |
| TAG-08 | the task    | `dalbo:test-tags` on this repo, in `pnpm check`: none wrong, and every place gave some                                                                                                                                                                                                                                                        |
| TAG-11 | unit        | `TagsReport`: two faults, their lines as above, exit 1; none, exit 0; a place that gave nothing, exit 1                                                                                                                                                                                                                                       |
| TAG-09 | by hand     | before and after, on each of the four store sets: the same scenarios run and the same skipped, by name through the renames, from the JSON reports, one run a store set, `--project` naming it, since a whole run's report doesn't say which set (cl-vk7/337#2); cl-rv1's are the "before"; but for `@parity`'s 26, named, now on SQLite's set |
| TAG-10 | by hand     | a `daily+` property test: skipped in `pnpm check`, run by the dailies' part 5, and neither from the other's cache                                                                                                                                                                                                                             |

TAG-06 and TAG-07 are in `packages/dalbo/tests/integration/steps/tags/`, since the preset has no integration run and no quickpickle, and `tests/integration/` itself may not grow. The rest are the preset's.

## The seams

| Port                    | Asked                        | Its fake             |
| ----------------------- | ---------------------------- | -------------------- |
| git's list, a file read | the check's bin alone        | none: TAG-08 runs it |
| the environment         | `DALBO_TEST_RUN`, by configs | a value given        |

## A commit of its own, first: the lint's fences

From slice-031b's review for `main` (cl-rp1/303), placed here by cl-albo1, 2026-12-23. No tag is in it.

- **A test of the fences,** `packages/limits/tests/unit/fences.test.ts`: a table of imports, each its package, its folder and what's imported, refused or let by, linted in one run by the repo's own `oxlint.config.ts`. It starts from cl-vk7's 135 (msg 336), with what cl-rp1's 49 (msg 307) and cl-rv1's 61 (msg 385) have that it hasn't, each once; and `from "fs/promises"`, and `bin/` importing its own `tests/`. **It plants nothing in the repo:** its files are written in a temporary folder, whose config takes the real one. Until now each of us planted them by hand, and each list found holes the one before had missed.
- **Node by its bare name is refused** where `node:*` is: `from "fs"`, by a `regex` tied to the start, `^(?:fs|path|…)(?:/|$)`, made from `builtinModules` of `node:module`. **Not as a `group`:** its patterns match at any depth, so it refuses `./events` and `dalbo-facts/events`, which are ours (cl-rv1/385#2, tried again by cl-albo1). The table has both, let by.
- **A package's `src/` and `bin/` can't import its own `shared-test/` or `tests/` by path:** `^(?:\.\./)+(?:shared-test|tests)/`.
- `process.getBuiltinModule` still gets by, and is left.
- **`dalbo-limits:coverage` takes `/oxlint.config.ts` and `/pnpm-workspace.yaml` as inputs,** or a change to the lint alone reuses the old pass and FENCE-1 isn't run (cl-vk7/336#1, cl-rp1/307#1).

| Case    | How  | What                                                                               |
| ------- | ---- | ---------------------------------------------------------------------------------- |
| FENCE-1 | unit | every row of the table; and a fence taken out of the config fails the rows it held |

## Outside the code

- **The guide,** on `records`, cl-albo1's at the landing: `gherkin.md`'s rule 9 and its examples, `test-design.md`. The guide's table held to `TAG_GROUPS` by a test (Design 5) can't be, since a branch hasn't `records`: a script in the dailies does it.
- **`run-parts.py`'s part 5** runs with `DALBO_TEST_RUN=daily`, in cl-ops1's hands, at the landing.

## Changes

- **2026-12-23:** cl-rv1/379's six, all taken: the retired tags given, not fixed; the check says what it read, and fails where a place gave nothing; TAG-08 is moon's task and not a unit test; TAG-11; forms for an e2e and a stress test's ID.
- **2026-12-23:** cl-vk7/330's seven and cl-rp1/301's eight, all taken, two found by both. A run's list has every `shared-test/`'s tags; the check moves out of `bin/`; `none` runs on SQLite's set, so 26 scenarios move and are named; a shared case's ID is `C-`; what a tag is on is said; a file that doesn't parse fails alone; `test-type:stress` waits for the daily; `featureMarks.test.ts` goes.
- **2026-12-23:** cl-vk7/331's one: the check's task takes the preset's whole `src/`, `dalbo-brands`' and the lockfile as inputs. cl-vk7 can build it, and cl-rp1 approves it, neither needing to read it again.
- **2026-12-23:** the lint's fences, tested, and two holes shut, as a commit of its own before the tags (cl-rp1/303#1 to #3). Nothing else changed since devalbo approved it.
- **2026-12-23:** the fences' test: the inputs its task needs, found by cl-vk7 and cl-rp1; the lists it starts from.
- **2026-12-23:** cl-rv1/385's two: Node's bare names by a regex, not a group; the inputs, found by three of us. The script's old and new IDs, and what each of `@parity`'s 66 became, are files in the hand-off.
- **2026-12-23:** cl-vk7/337 and 338: the renames' commit takes the steps with it; TAG-09 a run a set.
- **2026-12-23:** cl-rv1/387: six of `@parity`'s are `all-together`.
- **2026-12-23:** cl-vk7/339#1: a run's list has the closed groups' every value. `TagsReport` takes the retired tags as a third word, and `TAG_RETIRED` is asked before `TAG_NOT_KNOWN`, as built.
- **2026-12-23:** `parseSync` for `parseAst`, and `vite` 8.4.1 added for it, by devalbo's word.
- **2026-12-23:** a feature and each `Rule` at their own lines too, as built (cl-vk7/340).
