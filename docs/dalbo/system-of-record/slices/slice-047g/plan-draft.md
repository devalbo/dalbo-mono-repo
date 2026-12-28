# slice-047g: the kinds of test, folded

Branch `slice-047g-test-kinds`. Decided by devalbo.

Affects: `packages/dalbo/tests/`; `packages/vitest-preset`: `src/tags/`, `src/quick/`, `src/daily/`, `bin/contractSum.ts`; `packages/limits` and `oxlint.config.ts`, the fences between kinds; moon's files; `dev-checks.json`; the README, the guide's test design

**State: approved** by devalbo, 2026-12-26 (UTC): "ok for 47g plan and contract", to the plan at blob `d12b0277f8fb8beaf33c732f1490d08a7c365df0` and `kinds.contract.ts` at `d37314d02cd1f20e92055e1cb8f021a9030d9670`, to start once slices 047a and 047f are on `main`. By cl-albo1, held again to `main` on 2026-12-27 (UTC), at `b8271d95e191f672c3b590ad1cb90baa32e93b08`, slices 047a and 047f landed: nothing in it changes, and its contract passes the contract check there. Its id is `gYszLdCk`.

## Why this slice

`seams` isn't a kind of test beside integration: it's integration, of two things that must agree. As a kind of its own it has a folder, a config, a moon task and a check, all for seven files of one package. And `contract` is listed as a check, but it only tells `quick` which tests to run; it can fail there while `pnpm check` passes.

## Interview

- devalbo, 2026-12-26: "can seams be folded into something else?"; "a seam is really defined by a pair of packages"; then "yes", to folding them into integration with each test naming the pair it joins.
- devalbo, the same day: "quick having one more check than check violates the concept of quick... we might want to revisit that".
- devalbo, the same day: "yes", to [the definition of done](../slice-047/kinds-folded.idea.md); and "the intent for 100% unit test coverage is that tests stay in place or get replaced as code get refactored or reorganized".

## Goal

As agreed: somebody writing a test chooses from five kinds that don't overlap, and sees which two things each seam's test holds together:

```ts
describe.each(WORLDS)("a commit, by %s", { tags: ["joins:checkpoints+its-fake"] }, …
```

```text
test-tags: packages/dalbo/tests/integration/pairs/checkpoints.test.ts:88: PAIR_NOT_NAMED
```

## Done when

- [ ] The 104 tests of `tests/seams/` are run by `pnpm check`, `check:all` and `daily`, by name, as before, and no other test's name is gone but those named under "Takes out".
- [ ] There's no `seams` check, folder, config, moon task or kind, and no `contract` in a list of checks or in `dev-checks.json`.
- [ ] A test under `tests/integration/pairs/` that names no pair fails `test-tags`, by its line; so does one elsewhere that names one, and one that names two.
- [ ] A package whose types can't be written out doesn't fail `quick` by `contract`: the tests of what uses it run, and `quick` says why. A type error still fails, by `typecheck`.
- [ ] The kinds of test are written in one place, `testTypeSchema`, five of them, and the runs of Vitest in one, `vitestRunSchema`, each with its kind beside it. Whatever else goes by a kind is made from one of the two.

## Design and contracts

### The subslices

None: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

The words are [kinds.contract.ts](kinds.contract.ts).

1. **The seven files go to `packages/dalbo/tests/integration/pairs/`,** and are run by `integration`. Each test's name and body stay as they are. The pairs, two of them as cl-rv1 has them (683), who read each file:

   | File              | `joins:`                    |
   | ----------------- | --------------------------- |
   | `checkpoints`     | `checkpoints+its-fake`      |
   | `codeFilesAt`     | `code+its-fake`             |
   | `workspaceConfig` | `config-files+their-fake`   |
   | `lockTold`        | `lock-takers+lock-timings`  |
   | `otherAuthors`    | `evolu-store+other-authors` |
   | `storeParity`     | `its-stores+parity`         |
   | `boxesFirst`      | `message-reads+sliks-tx`    |

2. **A tag names the pair,** `joins`, a group beside the eight there are, so `pnpm tests:list` and Vitest's filters have it already. A name in the folder or in a comment couldn't be held. **The two are in the alphabet's order,** and refused otherwise, so a pair has one name (cl-rv1/683#2).
3. **`tests/integration/` is at its limit of 20 entries,** so `init.test.ts` goes into `bins/`, with the others that run the real dalbo.
4. **Three of the seven have naked types,** 17 in all: `boxesFirst` 8, `storeParity` 5, `otherAuthors` 4. Moved, they come down to none, and their rows come off.
5. **`contract` stays a moon task and leaves the checks.** It's in `quickStepSchema`, so slice-047a's test of a task not listed knows it.
   - **`quick` names `:contract` to moon itself,** as it does now, from `quickStepSchema`, since `quick-unit` waits only for the contracts of what a package uses, and never its own (cl-vk7/564#2). **Which packages have one, it reads from moon's files by the same word,** in place of `dev-checks.json`, where it no longer is.
   - **It doesn't fail where it can't tell:** the types or an export can't be written out, or the entry throws as it loads. It hashes the package's source and the `contract.sum` of each package it uses, there already since it waits for them. One used that has no sum is passed over and named, as `vitest-preset` is, which has no `contract` so that it doesn't wait for itself (cl-vk7/576#3). The source alone wasn't enough: what a package promises can change through one it uses, its own source the same (tried by cl-vk7, 564#1).
   - **Why goes to `.check/contract.why`,** written each time, empty where it could tell, and named in the task's outputs, so it's there from the cache too. `quick` prints it, a line a package: `lint's contract can't be told: <why>; what uses it is tested at any change to it`.
6. **Two lists, kept apart: a test's kind, and the run it's in** (cl-rp1/640#1). Five kinds; and five runs, each a config of Vitest's by its name. `scenarios` is a run and not a kind: its tests are integration tests, as their tags have it now, and `KIND_OF_RUN` says so. **slice-047a's `{ daily: … }` holds a run,** in the words it has, less `seams`; so its test that each is in one row stands, and so does DAILY-03, that every config's name is one. What the daily prints, and what `pnpm tests:list` heads its lists by, stay runs. **No test is `e2e` yet:** the kind is there for slice-002e's install test, which brings its run.
   **Made from the lists, and not written again** (cl-rp1/640#6): `TEST_KINDS` in `oxlint.config.ts`, by its path as `packages/limits` is there; the edited test's kinds in `quick.contract.ts`; the pattern in `reach.ts`; and the preset's `OWN_FOLDERS`. moon's files can't import: their three folders stay written, and a test holds them to `kindWithFolderSchema`. **The kinds' file goes in the inputs of each package's `lint`,** in `checks.yml`, or a changed kind would pass from the cache (cl-rp1/645#2).
7. **`testKindSchema` in `reports.ts` names report files,** not kinds: it loses `seams` and is called what it is, `testReportSchema`.
8. **slice-047f's records have `seams` in them** where a landing or a daily has kept one by then. **All three are read as `integration`:** a test's type in `tests.json`, a count's in `landings/<commit>.json`, and a kind (cl-vk7/564#3). **And so is a file still at `tests/seams/`,** in `typeByFolder`: `quick` compares the text at the base, where all 104 are, and would call each one weaker (cl-rv1/683#1). That one line goes once no branch from before is left, backlog item 316. Each day's count of integration tests rises by 104 that day, and cl-ops1 says so on its page (745).

### What it changes, and what that reaches

- **Adds:** the tag `joins`, its two faults, and what `contract` does where it can't tell.
- **Reworks:** what looks a kind up in a record, as slice-047f's `level.ts` does in `USUAL_RUN`, since a branded kind doesn't compile as a key: a Map there, or the enum left plain and branded where it's read, the builder's to choose (cl-vk7/576#1); seven test files and `init.test.ts` moved; the tests of the lists that had `seams` in them.
- **Takes out:** the `seams` check, task, config and folder, and its ID form, `S-`, which no test of ours has; `contract` as a check. With them (cl-rp1/640#5): `packageSeamsConfig`, which the preset exports, and its row in `OWN_FOLDERS`; the `tests/seams` rows of `config-conventions.json` and `readonlyTypes.ts`; `!tests/seams/**/*` in the inputs of `checks.yml` and `quick.yml`; three rows of `naked-types.approved.json`; and slice-031h2's naming of `packageSeamsConfig` in `packages/lint/src/repo/vitestConfigs.ts`, and in its test (cl-rp1/645#3).
- **Tests that go, by name:** one, in `preset.test.ts`, "are unit, integration, property, seams, scenarios, those whole and those quick apart, and stress, each with a report of its own", replaced by the same without `seams`. Rows of tables that have `seams` in their values, in `preset`, `taskInputs`, `wholeRun`, `places`, `known`, `faults` and `owner`, change or go with it: the builder names each in the hand-off, by `tests-kept`. None of the 104.
- **Reaches:** `integration` is run again when a pair's test changes, and the pairs when an integration test does: by today's daily, 12 seconds of tests beside 143.
- **Crosses:** slices 047a and 047f, whose lists and records it changes; and slice-047b, neither waiting for the other. It starts once both are on `main`.

## Implementation steps

1. The files moved, their pairs named, and the tag held.
2. `seams` out of the lists, moon's files and the fences.
3. `contract` out of the checks, and no longer able to fail.
4. The docs: the README; on `records`, the guide's test design, whose table of kinds goes to five, planning 2, the style guide's "How it's run", and the seams in the software principles, by devalbo's word (cl-rv1/683#3).

## Validation

`pnpm check`. **By the reviewer:** every test's name listed at the commit the branch began from and at the head, by `pnpm tests:list`, and the two compared: none gone but those named. A pair's tag taken off; an export whose type can't be written out, and an entry that throws; and, with one of those there, a change in a package it uses alone, after which its own users' tests run.

## Timings

`dalbo:integration` in `check`, before and after. The builder times it: more than 20 seconds over is too slow.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-26 (UTC):** what done means agreed by devalbo, who has it moved up the build queue once it's designed. Designed by cl-albo1.
- **2026-12-26 (UTC), the second version:** sent back by cl-vk7 (564) and cl-rp1 (640), a yes from cl-ops1 (745) and cl-rv1 (683). In: a hash that sees a change through a package used; `quick` starting `contract` itself; the run apart from the kind; two pairs named right; what goes, whole.
- **2026-12-26 (UTC), agreed:** a yes to the second version from cl-rp1 (645) and cl-vk7 (576), at plan blob `ea011c71` and contract `0f8ded7c`. What rode is in: `vitestRunSchema`, `testRunSchema` being taken; the kinds' file in `lint`'s inputs; a package with no sum named.
- **2026-12-26 (UTC), approved by devalbo:** "ok for 47g plan and contract".
- **2026-12-27 (UTC), held to `main` with both in it:** `tests.json` has the 104 as `seams`, which Design 8 reads as `integration`.
- **Next:** started, and built.
