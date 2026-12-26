# slice-047a: for its next version

**Taken into the second version, 2026-12-26:** the brands, `checkCommandSchema`, what's under review, held to, thoroughness. **Agreed by devalbo, the same day:** "yes" to seams folded into integration; "i like frameworks 1 and 3 in terms of decisions about what and when to run... i think framework 2 is useful in terms of how to guide new test development, because of the risks it helps to minimize/mitigate". **Left:** the list where dalbo can read it (slice-003a4), and the kinds of test in one list ([the subslice after](../slice-047/kinds-folded.idea.md)).

Kept apart while its readers have the plan and contract, so their blobs stay as sent.

- **devalbo reviews the list of checks, row by row,** and asks that they're "all branded types/enums" (devalbo, 2026-12-26).
- **Every list is an enum already; only the check's name is branded** (`DevCheckType`). cl-albo1 proposes a brand for the commands and the daily's kinds too: `stress` is a check, a command and a kind, and `scenarios` a check and a kind, so one passes for another today and nothing says so. For devalbo to say.
- **`checkCommandSchema` takes the place of slice-038a's `checkScriptSchema`,** the same five words. The contract doesn't say so.
- **Kinds of test are in three lists on `main`:** `DAILY_KINDS` (six, which this contract takes over), `testKindSchema` (eight, for reports) and `testTypeSchema` (six, for tags). slice-047f ties the last two. Whether the first is made from `testKindSchema`.
- **The list where dalbo can read it,** for slice-003a4.
- **slice-003a4's seven, beside these:** five are here by other names or the same, `every-kind-of-test-run` is three of these, and `tests-in-their-kind-folder` is no check here.

## The categories, reconsidered

devalbo, 2026-12-26: "i think we need to reconsider the categories and see if they're still accurate". cl-albo1's proposal, not agreed:

- **What's off today:** `scenarios` is a way of writing a test, not a kind (the guide's test design has them as integration); three names are one check at three sizes, and `coverage` and `quick-unit` one at two; `contract` judges nothing, it writes the fingerprint `quick-unit` goes by; `coverage` is the unit tests by another name; e2e is a kind with no test yet.
- **Three facts for each check, never one name for all:** its group (what it judges), its size (`quick`, `usual`, `whole`) and its stage (slice-047b).
- **Groups:** code: typecheck, lint, naked-types, code-smells, closed-sets-spelled-once, brand-names. Structure: sizes, package-rules, config-by-convention. Nothing loosened: limits, exclusions, switched-off-checks. The tests' own upkeep: test-tags, tests-load. The repo: format, doc-links, commit-messages, secrets-scan. Tests: unit, property, seams, integration, e2e, stress.
- **Where it goes:** the group and size as fields in slice-047a, which keeps every task's name, as its definition of done has it. Renaming tasks is a subslice of its own.

**What each is held to, a fourth fact** (devalbo, 2026-12-26: "are there some that collect stats vs others that compare a stat collection (e.g. today's run) vs a historic collection?"). cl-albo1's proposal, not agreed. `held to`: `a rule`, the code alone; `an approved list`, committed beside it; `an earlier run`, which is history; or `nothing`, it only counts. Of the 28, seven are held to an approved list and none to history. `lint-dailies` and `dead-code` only count, and aren't on the list, being no gate. History comes with slice-023h (`counts:keep`, `counts:trend`) and slice-047f (`tests:kept`). Collecting and comparing stay two steps: a checker gives its counts once, and each comparison reads them.

## Frameworks proposed in place of the groups

devalbo, 2026-12-26: "now that we have quick checks, can we eliminate contract checks?"; "is "seams" really a kind of test/check?"; "i think "what's under review?" might be a way to organize thinking about code vs. folder/package layouts vs. the whole repo"; "the Tests group is about what tests to run because of what kinds of changes are being made/where the risk is"; "i'm not sure what to think about "tests kept in order""; "i think size might better be thought of as "thoroughness" - what level of risk is acceptable when transitioning between process stages?". cl-albo1's proposal, not agreed:

- **`contract`** stays as a step of `quick`, which picks other packages' tests by it, and leaves the list of checks.
- **Under review, by held to:** source code; package and folder layout; the test suite; the whole repo; the change itself (`commit-messages`, and slice-047f's `tests-kept`). "Tests kept in order" goes: the suite is one more thing under review.
- **Tests, by scope and by how they're tried.** Scope: one function, two parts meeting (seams), one command, a whole goal. Tried by: chosen examples, made-up input (property), many at once (stress). So seams is a scope, and property and stress are ways of trying.
- **Which tests, by what changed and its risk.**
- **Thoroughness, by the step it lets a change take:** between edits, hand-off, onto `main`, each day; each with the risk still accepted.

## From what happened, and not from the guide

devalbo, 2026-12-26: "the guide might not be accurate/up to date/useful for proposing a more useful structure". So, looked at by cl-albo1:

- **The 23 retros that have the table of what was sent back:** 416 in all. Contract 129, design 98, plan 31: 258, or 62 in 100. The tests and checks being written 71; code 36; docs 32; wording 19. It's what readers sent back, so a fault its maker's own `pnpm check` found isn't in it.
- **The 28 checks look at none of the first group.** The contract check does, in part, and is run by hand (item 240).
- **The table of tests by scope and by how they're tried was wrong.** The property tests aren't on single functions: some send messages from several processes at once, and some migrate whole stores. So its "gaps" weren't found. The kinds in the folders don't sort the tests by either.
- **Proposed in its place, not agreed:** what's under review starts with the design and its contract, and each step from idea to daily says what's looked at, by a check or a reader, and what risk goes on.

## Contract and seams, folded

devalbo, 2026-12-26: "can we fold contracts checks into quick?"; "can seams be folded into something else?"; "a seam is really defined by a pair of packages... testing a package's seams is really testing all packages it connects to, right?". cl-albo1's proposal, not agreed:

- **`contract`,** the step that writes what a package offers, is run by `quick` alone already: off the list. **The design's contract check** (item 240) runs by itself while there's no branch, and in `quick` on a branch that has a contract.
- **`seams` goes into `integration`:** the same three commands run both, and neither is in `quick`. Each test says the pair it joins.
- **A pair isn't always two packages.** Of the seven, three join packages (`otherAuthors`, `storeParity`, `lockTold`); three hold a real thing and its stand-in to the same cases (`workspaceConfig`, `checkpoints`, `codeFilesAt`: files and git); one is timing inside dalbo (`boxesFirst`).
- **The pairs can be read from each `package.json`:** 31, or 9 without `brands`, `vitest-preset` and `store-tests`. So which pairs have a test of their own could be counted.

## The step as a word

`THOROUGHNESS` has each command's step in words for a person. To be an argument of `dalbo check` (slice-003a4's notes), it's an enum too: `next-edit`, `review`, `main`, `next-day`; and `stress`, which comes before no step, has none.

## What it adds, reworks and takes out

The templates ask it since 2026-12-26 (devalbo: "decisions about adding code vs deleting/reworking should be handled in design"). The next version's Changes says it, the tests of the lists that go among them: which go, and which tests have their job.

## One more that reads the `check` line

Found 2026-12-26 by cl-albo1, after the third version was sent: slice-047c's `kindsNoCheckRuns`, in `bin/testsList.ts`, reads `package.json` for the kinds `check` runs, so `tests-load` loads the rest alone. With the names gone from there it would load every kind, a minute in place of 7 seconds, or none. It reads the list instead, whose file goes in the inputs of `tests-load`; a test that it still loads stress alone. Into "Reaches", beside `stressApart.test.ts`.
