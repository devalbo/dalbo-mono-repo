# slice-040: checks switched off in the code

Branch `slice-040-switched-off`. Decided by devalbo.

Affects: `packages/limits`: a new check; `packages/vitest-preset`: `allowOnly`, and a test skipped with no tag; `oxlint.config.ts`: warnings refused, and three folders left out at the root alone; `pnpm check`; a new approved list at the root; the style guide and the README

**State: approved** (devalbo, 2026-12-23: "i approve slice 40"), the design and the contract; what's changed since, signed by all four, was told to devalbo the same day. Drafted by cl-albo1, from cl-rp1's trial (cl-rp1/352). **slice-040** (`dSqbeC01`), backlog item 237. **Starts after slice-038, before 031c** (devalbo, the same day).

## Why this slice

One comment can switch a check off, and nothing says so. Tried by cl-rp1: a lint comment hides any rule; `/* v8 ignore next 3 */` passes the 100% coverage gate over untested code; `it.only` passes with the same file's failing test skipped. The style guide says "No rule disabled in the code", and nothing holds it.

**On `main` at `cab91f6f`:** 9 `@ts-expect-error`, all in tests, each showing that a wrong type is refused; and one rule set to `off` in `oxlint.config.ts`, `typescript/prefer-readonly-parameter-types`. None of any other kind. So it costs least now.

## Interview

| When       | Asked                                              | Answered, in their words                                                                             | Leads to |
| ---------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------- |
| 2026-12-23 | said to cl-rp1                                     | "we might to review use of // oxlint-disable-next-line instances if it impacts checks/testabilities" | Goal     |
| 2026-12-23 | the same                                           | "i think we used an exception list for this type of thing in bfg monorepo"                           | Design 3 |
| 2026-12-23 | a small slice right after slice-038?               | "yes... and we should keep track of their counts over time as a code/process/tooling smell"          | Design 5 |
| open       | `vite` 8.4.1 as a dependency of `packages/limits`? | asked with the approval. It's in the repo already, for `packages/vitest-preset`. Recommended: yes    | Design 2 |

## Goal

```text
$ pnpm check
✗ packages/dalbo/src/poll/poll.ts:41: lint-rule-hidden no-explicit-any: not in switched-off-checks.approved.json. Put the code right, or ask devalbo for a row
✗ packages/dalbo/src/poll/poll.ts:60: type-error-hidden @ts-expect-error: not in switched-off-checks.approved.json. Put the code right, or ask devalbo for a row
switched-off-checks ✓: 1 approved: 1 lint-rule-off; and 9 type-error-hidden in tests, each showing a type is refused
```

## Done when

- [x] Each kind in Design 1 fails `pnpm check` where it isn't listed, by file and line (OFF-01, 02). **Shown by** `found.test.ts`, `judged.test.ts`, `config.test.ts` and `warned.test.ts`, and one of each kind planted in the repo at `ae348e0c`.
- [x] A row gives its kind, file, what it switches off, how many, why, and who approved it; one that matches nothing, or too many, fails (OFF-03). **Shown by** `judged.test.ts` and `command.test.ts`.
- [x] The one lint rule turned off today is listed, with why; the nine `@ts-expect-error` in tests are counted and need no row. **Shown:** the row has devalbo's word; they're eleven now, not nine, and the last line counts them.
- [ ] The run's last line says how many, by kind (OFF-04), and the daily's part 8 takes it from there. **The line is shown,** by `judged.test.ts`. **Open:** the daily reading it is cl-ops1's, as this lands.
- [x] Its time is given, alone and in `pnpm check`. **In Timings:** alone, and in `pnpm check`; the time before it wasn't measured at the same load, and that's said there.
- [ ] The style guide, the README, `dailies.md` and `concepts.md` name it. **Open:** both READMEs and `AGENTS.md` are in; the guide's words on `records` are cl-albo1's.

## Design and contracts

**The contract, as code:** [switchedOff.contract.ts](switchedOff.contract.ts), and [writtenOff.contract.ts](writtenOff.contract.ts) for a test skipped where it's written. What they settle that the words didn't: each kind names what its own tool can, a rule for the lint and none for the formatter; a comment naming two rules is two; **a disable comment naming no rule can't be listed,** since it hides every rule, those to come too; coverage's `stop` alone switches nothing off, so only `start` is found; and a test is what's under `tests/` or `shared-test/`.

1. **The kinds, a closed set:**

   | Kind                | What's found                                                                                                                                               |
   | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `lint-rule-hidden`  | a comment starting `oxlint-disable` or `eslint-disable`, each form                                                                                         |
   | `type-error-hidden` | `@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`                                                                                                            |
   | `coverage-hidden`   | `v8`, `c8`, `istanbul` or `node:coverage`, then `ignore`: `next`, `if`, `else` and `file` in a comment; **`start` anywhere in the text**                   |
   | `format-hidden`     | `oxfmt-ignore`, `prettier-ignore`                                                                                                                          |
   | `lint-rule-off`     | a rule set to `off`, `allow` or `0` in any oxlint config of ours, alone or first in a list, `overrides` too; one the config's text doesn't name is refused |

   **`@ts-expect-error` in a test is let by, and counted** (devalbo, 2026-12-23: "ok"): there it shows that a wrong type is refused, and fails when it no longer is, so a list would have devalbo asked for each good test. In `src/` and `bin/` it needs a row.
   **`@ts-ignore` and `@ts-nocheck` can't be listed,** in tests either: `@ts-expect-error` does the first's job and fails when it's not needed, and the second hides a whole file.
   **`.only` is Vitest's own to refuse:** `allowOnly: false`, in the preset, for every kind of test. It fails each test marked so, by an option or on a `describe` too, which a search would miss (cl-rv1/410#3).
   **A test skipped or `todo` where it's written fails the run,** unless it has one of the tags Vitest is told to skip: `blocked-by:`, by hand, daily or stress. It's asked of Vitest, for each test it collected, beside `expectedFailures.ts`, and never listed (cl-rp1/364#1). **Only in a run with no filter,** since a test left out by one looks the same to Vitest (cl-rp1/382#1).
   **A rule lowered to `warn` is no way round:** `options: { denyWarnings: true }` goes in `oxlint.config.ts`, so any warning fails however the lint is run (cl-rp1/364#2). It isn't so today: a rule lowered to `warn` passed, tried (cl-vk7/366#1). All nine packages pass with it on. **Nor is a whole category turned down:** `correctness`, `suspicious` and `pedantic` are held at `error` in `oxlint.config.ts`, that config alone, and never listed (cl-rp1/367#1).
   **A rule set in a comment,** `/* eslint some/rule: "off" */`, isn't one: oxlint takes no notice of it (tried, cl-rv1/410#4).

2. **How it's found:** by the comments and calls of each file, as parsed, never by searching the text: a string that holds one isn't one, and nor is a comment that only speaks of one. **But coverage's `start` and `stop` are looked for in the text,** since the tool that obeys them reads each line so, a string's too (`ast-v8-to-istanbul` 1.0.8, `getIgnoredLines`; cl-rv1/410#1; tried twice, cl-vk7/366 and cl-rv1/421#2). So a test makes its sample with one helper, `coverageComment("start")`, which says why; the check's own source has a pattern, which doesn't match itself (cl-vk7/356#4; devalbo, 2026-12-23: "i like coverageComment helper"). `parseSync` in `vite` 8.4.1 gives the comments, tried 2026-12-23; TypeScript 7 has no such call. cl-vk7 read all 845 files with it in 0.27 s (355). **A file with an error gives no comments and doesn't throw,** so `errors` is read first. It's never imported by `packages/limits/src/index.ts`, which the lint's config loads (cl-rp1/364#4): **the lint refuses it,** a fence in `oxlint.config.ts` with its row in the fence tests (devalbo, 2026-12-23: "ok with lint refusing file"). Not by the lint, since the comment would switch that off too.
3. **`switched-off-checks.approved.json`,** in bfg's form (`tooling/lint-disables.approved.json`, at `7ce6e0de0`): a row a file, kind and thing switched off, with `count`, `why` and `approvedBy`. Never a line number, which moves. A count only goes down; a new row, or one raised, is devalbo's word.
4. **A file that doesn't parse fails the check,** and so do fewer files read than git lists, as slice-038 has it. **Once this lands, slice-038's own refusal of a lint comment comes out,** this having it for every rule.
5. **The count over time is a tooling smell** (the guide's concepts): an approved row is a smell accepted. The last line is what's counted; git keeps the list at each landing, and slice-023a's trend reads it from there, with no second count.
6. **A row added or raised is shown to devalbo before the land** (`processes/merging.md` 4), since the check sees only that a name is there; backlog item 238 is the row pointing at its approval.
7. **Not here, each to have a backlog item and what ends its wait, made as this slice lands** (devalbo, 2026-12-23: "when this slice goes live, we need to create backlog items/triggers as part of landing/completion"): whole folders left out, by `ignorePatterns` in `oxlint.config.ts` and by `.oxfmtignore`, but for the one mend in Design 8; a test that skips itself as it runs, `context.skip()`, as our store steps do. **Not here, and held elsewhere:** coverage's own exclusions list; and `brokenByHand`, by which one scenario turns the comparing of its rows off: a second one takes a row in `lookedAt.ts` (cl-rp1/381#2).
8. **`docs`, `ideas` and `legacy` are left out of the lint at the root alone,** `/docs` and so on in `ignorePatterns`. Written bare, each is met at any depth, so `packages/dalbo/tests/unit/docs/` has never been linted: three files of `main`'s, six more in slice-031e (cl-rv1/421#1). `dist` and `coverage` stay bare: each package makes its own, and git ignores them.
9. **A comment is judged by what its own tool does with it** (tried by cl-vk7, 366#2, and cl-rv1, 427#1), and not by one rule for all four:

   | Comment                                         | Lint          | Formatter     | TypeScript | Coverage      |
   | ----------------------------------------------- | ------------- | ------------- | ---------- | ------------- |
   | opened by `/**`                                 | hides nothing | hides nothing | hides      | hides         |
   | a longer word, `@ts-ignored`, `oxlint-disabled` | hides nothing | hides nothing | hides      | hides nothing |

### The cases

| Case   | How         | Shows                                                                                                                                                                                                                                                                                                                                                                                             |
| ------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OFF-01 | unit        | each form of each kind found, by line; in `src/` and in a test; in a string, in prose in a comment, let by, but for coverage's `start`, found in each; a `stop` alone not found; a comment naming two rules, one with a `-- why`, one opened by `/**` and one in a longer word, each by Design 9's table; one naming none, refused, listed or not; a rule listed by another of its names, refused |
| OFF-02 | unit        | one not listed; listed for another rule, file or kind; `@ts-ignore` and `@ts-nocheck` refused, listed or not; each of the three categories below `error`                                                                                                                                                                                                                                          |
| OFF-03 | unit        | a row at its count, over, under, and matching nothing; no why; no `approvedBy`; the same row twice                                                                                                                                                                                                                                                                                                |
| OFF-04 | unit        | the last line, with none and with several kinds; a file with a disable comment and a syntax error; fewer files read than git lists                                                                                                                                                                                                                                                                |
| OFF-05 | integration | a real run of Vitest and of oxlint: a test marked `only`, each way; `it.skip`, `describe.skip` and `it.todo` with no tag, and with each tag that's skipped; a rule at `warn`; a file in a folder named `docs`, `ideas` or `legacy` inside a package, linted by the repo's own config; a run of one test by its name, the others left out, passes, and with an `it.skip` there too                 |

**A new check: its cases are written by whoever isn't its builder,** from this, before it's built. cl-rv1 builds and cl-vk7 writes them, the other way round from slice-038 (cl-rv1/410: yes).

## Implementation steps

1. The kinds, the finding and the judging, with their cases; the list, with the one.
2. In `pnpm check`; slice-038's own refusal out; the docs, the times, the hand-off.

### Risks

- **A new tool brings a new comment,** which this doesn't know. A kind is added with the tool, in the style guide's list for a new dependency.

## Validation

`pnpm check`, whole. One of each kind planted, each named, then taken out.

## Timings

The check alone, and `pnpm check` before and after.

- **The check alone:** 0.5 to 0.64 s, three runs, with another whole check on; 2 to 3.4 s at a load near 200.
- **`pnpm check` with it:** 7 m 44 s at `ae348e0c`, 47 tasks, 31 of them cached, the load 58 as it began and 202 as it ended. **Before it: not measured on this machine at the same load,** so no difference is claimed; the check runs beside the others, and the scenarios set the length.

## Verification record

| Step                                     | Commit                                     | Verified by           | Came back                                                                                                                                                                                         |
| ---------------------------------------- | ------------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, but for the tests skipped with no tag | `8ae8295064cff271a5ac08baa1ce845b02d3b775` | cl-rv1, who builds it | `limits`' 380 tests pass, 157 of cl-vk7's 161 before the lint's config was changed and all after; the head after it, with cl-vk7's files cleared, passes `pnpm quick`                             |
| 1, 2                                     | `ae348e0c9723a7024b4bb6ce3acf4fff82ec7849` | cl-rv1, who builds it | `pnpm check` passed, 47 tasks, 725 scenarios, 142 integration. One of each kind planted in `packages/brands`, each named, and a skipped test refused, then let by in a run by name; all taken out |
| all                                      | `b66ae20e`                                 | cl-rv1, who builds it | `pnpm check` passed, `main` at `697e22f1` in it: 47 tasks, 34 cached, 725 scenarios, 147 integration, 8 m 6 s                                                                                     |

## What went differently from the plan, and why

- **11 `@ts-expect-error` in tests, and not 9:** two came with slice-038a. The last line says `@ts-expect-error in tests`, as cl-vk7's case has it, and not the Goal's `type-error-hidden in tests`.
- **`vite` was a dependency of `packages/limits` already,** by slice-038b.
- **More forms were tried on the real tools,** and four aren't as they'd be guessed: the formatter takes no notice of its comment with a why; TypeScript reads a block's last line alone; it takes `@TS-NOCHECK` in capitals, and never in a block. Each has its case, in `tried.test.ts`.
- **Five files came off `naked-types.approved.json`,** being edited: `rowsKept.test.ts`, whose long function is two, `notRead.test.ts`, `expectedFailures.ts` and its test, and `oxlint.config.ts` (cl-ops1/465#1, cl-rp1/522#1), in slice-023a's words for it, with `folderPathSchema` in the entry of `packages/limits`. The settings it gives are the same.
- **A test marked `only` has the rest of its file named too:** Vitest gives those left out the mode `skip`, the same as one written off, and nothing tells them apart. The run fails either way, and the refusal's first line says to take the `only` off.
- **A config of ours with `extends` is refused** (cl-rv1/496#4; cl-albo1/1264: yes): a rule turned off through it passed the lint and this check both. **It changes a contract devalbo approved, so it's asked of them before the land.**
- **The skipped tests' two files are in `packages/vitest-preset/src/expected/`,** with `expectedFailures.ts`, since `src/` was at its limit of 12 (cl-rv1/492#1; cl-albo1/1264: yes).
- **`rowsKept.test.ts` was split:** the lint had never read it, in a folder named `docs`, and one of its functions was 61 lines.
- **The fences' table is two files,** `planted.ts` with what makes a row, since the new rows took it past 300 lines.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** drafted by cl-albo1, the day devalbo asked for it.
- **2026-12-23:** cl-rv1's five in (410).
- **2026-12-23:** agreed by cl-vk7 (356), and by cl-rv1 (411) once cl-rp1/364#1, a plain `it.skip`, is in; it is, with cl-rp1's and cl-vk7's others.
- **2026-12-23:** cl-rp1's block closed, and signed off (367), its last rider in.
- **2026-12-23:** held to the software principles, at devalbo's asking. Changed: `@ts-expect-error` in tests let by, names that say which, the fence, OFF-05 a real run, and what's not here given its triggers. **Then settled:** the contract as code, and `coverageComment`.
- **2026-12-23:** the contract and the changed design signed off by cl-rv1 (414) and cl-vk7 (363), who tried how oxlint reads each comment. Their four are in. cl-rp1's answer is to come.
- **2026-12-23:** the contract check passed, against `main` at `cab91f6f`, once four naked strings of mine were out: the skipped tests' part is now [writtenOff.contract.ts](writtenOff.contract.ts), over the preset's own brands.
- **2026-12-23:** signed off by cl-rp1 (374), held to the software principles; its three are in: the words that turn a rule off as a schema, one turned off by code refused, and names that say which. **All three agree.**
- **2026-12-23:** signed off again by cl-rp1 (382), both contract files, with one found by reading Vitest: a filtered run isn't judged. In.
- **2026-12-23:** **approved by devalbo, the design and the contract, `vite` 8.4.1 for `packages/limits` in it** (ask 85, asked of all three at once): "i approve slice 40".
- **2026-12-23, after its approval:** cl-vk7 wrote the checks, and trying them on the real tools found Design 1 and the contract's comment not so in two places; cl-rv1 found the lint passing over folders. Designs 1, 8 and 9, OFF-01 and OFF-05.
- **2026-12-24:** started, devalbo's "yes". cl-rv1: step 1 but for the skipped tests, and the check in `pnpm check`, slice-038b's own refusal out.
- **2026-12-24:** both of cl-albo1's answers in, and steps 1 and 2 whole. `pnpm check` passed at `ae348e0c`; handed off.
- **2026-12-24:** signed off by cl-rp1 (522), once `oxlint.config.ts` had no plain types; it has none. 73 faults planted by cl-vk7 (466), 68 caught, and the five cases for the rest are in, with words that say a config in JSON may have no comments.
- **2026-12-24:** devalbo, by cl-rp1 (526): "i'm ok with refusing lint configs that use extends"; and of the readonly rule, "for slice 40, i'd rather try to enforce readonly if we can". Then, asked by cl-rv1 whether this can land with the rule still off, with the next slice turning it on: "yes". The row says so.
- **2026-12-24:** `main` at `697e22f1` merged in, with slices 023b and 023c. `knip.jsonc` lets by the skipped tests' planted config, as it does the other. This lands on one whole check with slice-023g (cl-ops1/474).
- **Next:** cl-rp1's review; the guide's words, by cl-albo1.
