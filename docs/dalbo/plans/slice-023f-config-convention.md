# slice-023f: each package set up as the rest are, or listed with why

Branch `slice-023f-config-convention`. Decided by devalbo.

Affects: `packages/lint/src/convention/`; a moon task, `check` and `DEV_CHECK_TYPES`; an approved list at the root.

**State: approved again** 2026-12-24 (UTC) by devalbo: "yes, but reserach turbo and maybe another similar kind of runner cache to make sure interface doesn't overfit to moon or turbo or other stuff". That's done, and changed `TaskRunner`, in Design 9. Changed before that at devalbo's word, the same day: "23f also needs to work for projects/non-dalbo repos, not just this one". **Approved before that,** the same day, by devalbo: "yes", asked "Do you approve the plans for slices 023f and 023f1?", at blob `c509a041e06332a9e7eba5185699081954805d62`. Agreed before that by cl-rp1 (508) and cl-ops1 (425), once what they asked was in, and it is. Drafted by cl-albo1. Part of [slice-023](../slice-023/plan-draft.md), added after that plan was approved, so none of it has been. Read against `main` at `7e2828bb` by cl-rp1 (585), and what that asked is in. It needs nothing first.

## Why this slice

bfg-mono-repo refuses a package whose TypeScript settings or scripts differ from the rest with nobody having said why. dalbo has ten packages, set up by hand.

## Interview

- devalbo, 2026-12-24: "i want to get code smell and checks from bfg monorepo all integrated ASAP"; then, of copying bfg's files, "yes, feel free to copy them" and "they should be reviewed, but hopefully not much to tweak/implement".
- devalbo, the same day: "does some of the bfg check apply to moon instead of turbo? also, the react part might apply if we start a web project here"; and "does store-tests need to opt out of coverage and exclusoins!...".
- devalbo, the same day, as its start was asked for: "23f also needs to work for projects/non-dalbo repos, not just this one".
- The rest is in slice-023's plan, "Interview".

## Goal

a package whose TypeScript settings are looser than the base's, or that changes a shared moon task or leaves one out, is named, or has its row, with why.

## Done when

- [x] **`config-by-convention` in `pnpm check`,** each difference refused or on the list. _Shown by:_ the root's task, in `check` and `check:all`; nine differences planted in this repo's own files, each refused.
- [x] **`config-conventions.approved.json`,** a row for each difference there is, with why, while this is built; none as it lands, by slice-023f1. _Shown by:_ three rows at `715f38c9`, none since `447d11a6`.
- [x] **A row nothing needs any more is refused.** _Shown by:_ `conventionToday.test.ts`, and a row for `brands` planted on the real list.
- [x] Its fixture fails as it should, for each kind. _Shown by:_ `tests/integration/conventions.test.ts` over `fixtures/config-conventions/`.
- [x] **It judges a repo that isn't dalbo's:** the same command on bfg-mono-repo's own files gives what bfg's own check gives there of its TypeScript settings, each difference written down with why, and says its tasks weren't judged, since it hasn't moon yet; and on a made-up repo with moon, its packages in folders of other names. _Shown by:_ "On bfg-mono-repo's files", below; and the fixture, a made-up repo with moon whose packages are in folders of other names.
- [x] **Nothing of this repo's is in its code:** no package's name, folder or task. A test reads the check's source for them. _Shown by:_ `ownRepo.test.ts`.
- [ ] The docs in the same commits: the style guide, the concepts' checks and the dailies' part, on `records`, and `AGENTS.md`'s list of checks where it changes.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Copied, then fitted, in commits of their own.** The first has bfg's files as they are at `7ce6e0de0`, with their tests, each with its source's path and commit at its head. Every one after it is a fitting. So the review reads the fittings, by `git diff` from the first, and doesn't read bfg's again.
2. **bfg's has three parts, and each was read against dalbo's packages** (nine, on `main` at `b13771a6`; `packages/lint` is the tenth), after devalbo asked whether some apply to moon in place of turbo, and React's to a web project here:

   | bfg's part                                            | Here                                                                                                  |
   | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
   | **TypeScript's settings,** about 200 lines            | as it is: a package setting looser what its shared file sets, or extending something else, is refused |
   | **Scripts,** 279 lines                                | written again for moon, and much smaller: see 3. A repo with turbo changes to moon first: see 9       |
   | **React with the browser's settings,** about 90 lines | not yet: see 5                                                                                        |

   The approved list, and refusing a row nothing needs, come over with the first.

3. **moon already does most of what the scripts part is for.** bfg writes each check's command in each package's `package.json`, and compares them as text. dalbo's are written once, in `.moon/tasks/`, and `dev-checks.json` names the packages each runs in. **What's left is a package going its own way:** its `moon.yml` giving a shared task another `command` or `args`, or leaving one out by `exclude`. Each needs its row, with why. Adding inputs to a shared task is fine. **Looked at: the tasks `check` and `check:all` name, in either** (cl-vk7/450), listed in `config-conventions.json` (Design 9). slice-031g's own, `contract`, `quick-unit` and `scenarios-quick`, only feed `pnpm quick`, and three packages have to leave some out.
   - **The one there is today goes** (devalbo, 2026-12-24: "does store-tests need to opt out of coverage and exclusoins!..."). It doesn't. `store-tests` leaves out both for having no `src/`. But `exclusions` passes there as it is, and `coverage` passes with a `vitest.config.ts` of its own that has `passWithNoTests`.
   - **It closes a gap:** left out, code put in `store-tests` later would go untested with nothing said. Tried in a scratch copy, one untested function in a new `src/` there fails at 0%.
   - **So the list starts with no row for moon.**
   - **Tests that nothing runs are refused too** (cl-rp1/508#1, #2): a package with `tests/property/`, `tests/integration/` or `tests/seams/` and no task that runs it; and a file under `tests/` named as a test that its runs don't read, as `a.spec.ts` here, where the ending is `.test.ts`: the ending is the repo's setting (Design 9). The unit run leaves those three folders out, so today nobody would say. `passWithNoTests` is in `store-tests`' `vitest.config.ts` alone.
4. **The ten agree already.** Each `tsconfig.json` extends the base, and sets the same three besides: `types`, `allowImportingTsExtensions` and `erasableSyntaxOnly`. Those go into the base, so a package's own file has nothing but what it includes. **And that's the same list in each, held by the check** (cl-rp1/508#3): six files are type-checked by nobody today, five of `dalbo`'s Vitest configs and `store-sqlite`'s `drizzle.config.ts`. What those six show is slice-023f1's.
5. **React's part waits for a web package,** since until then there's nothing for it to look at, and no test of it on real code. It's backlog item 263, taken by the slice that adds the first.

6. **The base takes bfg's stricter settings, all of them** (devalbo, 2026-12-24: "yes, and there should be a slice 23f1 to get the counts to zero"). Tried on the nine packages there were, on `main` at `b13771a6`. **Counted again over all ten as this starts,** since `lint`, slice-043 and slice-040a have come in: the builder runs the settings, and slice-023f1's plan takes the new numbers.

   | Setting                                                      | Errors today                                      |
   | ------------------------------------------------------------ | ------------------------------------------------- |
   | `noImplicitOverride`, `noImplicitReturns`, `isolatedModules` | none                                              |
   | `allowUnreachableCode` and `allowUnusedLabels` off           | 1, in `dalbo`                                     |
   | `exactOptionalPropertyTypes`                                 | 7 in `dalbo`; `store-tests` has one of them again |

   **A package with errors sets that one as it was, with its row:** two for `dalbo`, one for `store-tests`. The other eight packages are held from the day it lands. **slice-023f1 takes the rows to none, on this branch, and the two land together** (devalbo: "which follows it immediately", "and they land together"), so the rows are never on `main`.

7. **The contract is what a repo says of itself,** Design 9's. The approved list's shape is bfg's, copied with the TypeScript part, and what's fitted in it is said in its commit (cl-ops1/425#2). The new name in `DEV_CHECK_TYPES` is `config-by-convention`.

8. **What bfg's files are held to as they're fitted** (cl-rp1/585#3 to #5):
   - **No row of `code-smells.approved.json` goes up,** and no new file has a plain `string` or `number`. What bfg's files bring is cleaned in the fitting, never listed.
   - **`packages/lint/src/convention/` is readonly from the start.** `packages/lint/src` is on slice-040a's list of sections still to clear, so the lint would let it by: it's tried on the new folder with that line taken out, as slice-023d did.
   - **A comment of bfg's that switches a check off** comes out, or has a row of devalbo's (slice-040).

9. **It works in any repo** (devalbo: "23f also needs to work for projects/non-dalbo repos, not just this one"). As first designed it wouldn't have: bfg has turbo and no moon, packages in folders as deep as `packages/config/limits`, and four shared TypeScript files in place of one. So:
   - **What's one repo's own is in `config-conventions.json`, at its root,** and nothing of it in the check: the shared TypeScript files, the list every package includes, the tasks they share, and which task runs which folder of tests. The contract is [conventions.contract.ts](conventions.contract.ts), its examples beside it, one dalbo's and one bfg's.
   - **With no such file,** packages are held to a `tsconfig.base.json` at the root. Without that either it stops, not judged, and says what to write.
   - **The packages are those `pnpm-workspace.yaml` names,** less those it leaves out. A repo of one package is that one.
   - **What a package may not loosen is what its shared file sets,** read from it. bfg's own list of 17 options is in its code; here there's none.
   - **What starts the checks is behind an interface, `TaskRunner`** (devalbo, the same day: "i'm ok with pushing our opinions onto other repos/projects, it's up to them to take them... but we can also try to accommodate multiple styles (e.g. different store options)"; "this is what interfaces are for"). **It gives facts and judges nothing:** which package runs what, each with its runner's defaults already in it. The check works out who differs, the same for every runner. One set of cases is written for the interface, run on moon's and on one in memory, for any later one to pass.
   - **Held against four runners first** (devalbo, as they approved it: "reserach turbo and maybe another similar kind of runner cache to make sure interface doesn't overfit to moon or turbo or other stuff"): moon and turbo tried, Nx and Wireit from their docs, in [task-runners.md](task-runners.md). It had overfitted: it asked whether a task was as shared, changed or left out, which moon alone can say.
   - **So a repo lists the tasks it shares,** each for every package or for some. Those that have one run it by the same line, or have a row; one that's every package's and isn't there needs a row too. A task two packages have that isn't on the list is named, not judged, so a new one isn't forgotten.
   - **moon's reads what `moon query tasks` prints,** tried here, 11 projects; so Design 3's differences are seen as moon settles them, and none of its files is read by hand.
   - **moon's is the one shipped** (devalbo, the same day, of holding turbo's scripts as well: "no... i'm ok with converting bfg to use moon instead of turbo"; "it just shouldn't be hard for it to do the conversion"; "assuming they already have tests/checks in place"). So turbo's isn't built, and nothing here reads a `package.json`'s scripts. The conversion is backlog item 296.
   - **What a task runs has in it whatever changes whether a failure counts,** in words (cl-vk7/505#1, cl-rp1/591#1): moon's `allowFailure` and `runInCI`, which a package can set and leave its line as it was. A planted case: `allowFailure` on one package's `typecheck`. **What a package reads for a task isn't compared,** since it rightly differs; that a cut in it could let an old pass stand isn't seen, and the README says so.
   - **Shared tasks listed, and no runner we read, is a stop,** naming those we do (cl-rp1/591#3).
   - **A line taken out of dalbo's own settings is caught** by a test: every task `check` runs in more than one package is listed there (cl-rp1/591#4).
   - **It says what it judged:** "tasks: nothing said, not judged", so a part a repo hasn't set is never read as passed.
   - **The first list of a repo that has none:** `--today --approved-by "<their words>"` writes what's there now, as `code-smells` does.
   - **What this doesn't give yet:** installing it in another repo. A built dalbo has `packages/dalbo` alone; that's slice-002e and backlog item 287. Until then it's run from here on a folder, `node packages/lint/bin/configConventions.ts <root>`, which is how it's tried on bfg's.
   - **bfg takes its own out in item 287,** not here: this slice writes nothing in bfg's repo.

### What it changes, and what that reaches

- **Changes:** `lint/convention` (new), `tsconfig.base.json` and each package's `tsconfig.json`, `store-tests`' `moon.yml` and Vitest config, `vitest-preset/daily`'s list of checks.
- **Reaches:** every package's typecheck.
- **Crosses:** slices 023d and 047c, in `packages/lint`; slice-047c gives the root a `typecheck`, which the stricter base then reaches, so whichever lands second tries the other; and slice-031h2, whose new package is held to this from its first day if this is on `main` first.

## Implementation steps

1. bfg's TypeScript part and its list, copied, then fitted: what's bfg's own out of the code and into settings.
2. The three settings every package repeats, and bfg's stricter ones, into the base; the three rows.
3. `store-tests` takes both checks, `dev-checks.json` with it, and the test in `devCheckPlaces.test.ts` that uses its opt-out has another example.
4. moon's part, and the task: the root's, as `package-rules` is, its inputs each `tsconfig*.json`, `moon.yml` and `.moon/tasks/*.yml`; with it `quick.yml` and `dev-checks.json`.

## Validation

bfg's tests that still apply pass, and each kind of difference planted is refused. **On bfg's own files, by hand, once:** a copy of its tree at `7ce6e0de0` in a scratch folder, with a `config-conventions.json` written for it; bfg's check and this one run on it, and their findings laid side by side in the plan. Then `pnpm check`, and `pnpm check:all` once, on the one candidate it shares with slice-023f1.

## Timings

`node packages/lint/bin/configConventions.ts`, ten packages: 1.0 s. It asks moon once and git once.

## Verification record

| Step           | Commit                                     | Verified by | Came back                                                                                                                                                                                                                                                         |
| -------------- | ------------------------------------------ | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 to 3         | `715f38c94492d0608a05757bead372af216a6f0a` | cl-vk7      | lint's unit tests, 825; `vitest-preset`'s, 626; lint's integration tests, 5; types, lint, sizes, naked types and smells, no row up                                                                                                                                |
| 1 to 3, faults | the same                                   | cl-vk7      | nine planted in this repo, one at a time, all refused: an option weakened, `extends` taken out, `include` narrowed, a tsconfig that isn't JSON, a typecheck let fail, a lint that runs something else, a row not needed, a row taken off, and a test no run reads |

**On bfg-mono-repo's files,** a copy of its tree at `7ce6e0de0`, each check run once:

|                 | bfg's own                          | this one         |
| --------------- | ---------------------------------- | ---------------- |
| packages judged | 81                                 | 81               |
| refused         | none                               | two              |
| approved        | 4 rows, for `scripts` and `preset` | not carried over |

The two are `sites/setup/tsconfig.astro.json` and `tooling/storybook/tsconfig.json`, which set `types` otherwise than the shared one. bfg's looks only at files named `tsconfig.json` or `tsconfig.build.json`, and `types` isn't one of its 17 options; this one looks at each `tsconfig*.json` and every option the shared file sets. None of bfg's 4 rows is about TypeScript. It said that tasks and tests weren't judged, since bfg has no moon yet.

## What went differently from the plan, and why

- **`moon query projects`, and not `tasks`.** `tasks` gives each task's id and not its package's folder; `projects` gives both, with the tasks as moon has settled them. A project with no tasks has no such word at all, which the fixture found.
- **The contract has one thing more, `notJudged`,** a folder, why, and the words approving it. `archive/dalbo` is one of the workspace's packages, and isn't changed. cl-albo1 agreed, and added `approvedBy` (cl-albo1/1505#1); the words are devalbo's, ask 117.
- **`noCheck: false` is in the base** (cl-albo1/1505#2): with it on, a package's typecheck passes over every error in it, and no shared file set it, so it wasn't seen.
- **A workspace file it doesn't understand is refused, whole** (cl-rv1/656#2). One with its `packages` key in quotes was read as having no list, so as a repo of one package, and passed. Now each line at the margin is a setting with its name bare or quoted, and any other line is named and stops it.
- **A tsconfig in a folder of a package's is judged too,** by its options and what it extends (cl-rv1/656#4): the type-aware lint goes by the nearest. Its `include` is its own, and one under `fixtures/` is let be.
- **`exclude` and `files` in a package's tsconfig are refused,** since either narrows what's type-checked as `include` does.
- **A shared task that no package has is refused,** or a name mistyped in the settings would hold nothing.
- **With no list there, there are no rows approved,** so a repo needn't make an empty one.
- **A test in a folder the settings don't name isn't refused, and that's right:** the unit run takes every folder but the three it leaves to other runs, so it's run. Tried.
- **`writtenOff.ts` has a small mend for its types,** which the stricter options showed.
- **One test's planted code went unlinted once `types` was in the base,** and the whole check caught it: its temp folder has no Node types, and with a type library it can't find, the lint's type rules say nothing, and don't say so. `typesLinted.ts` gives it the root's. In a real package, `typecheck` fails for the same thing.
- **The six files nobody type-checked have no errors.**
- **What's left for slice-023f1 is nine:** in `dalbo`, `scrub.ts`, `import.test.ts`, `oldRowsSteps.ts` twice, `commands/store/import.test.ts` and `importRows.test.ts` twice, and unreachable code in `storeVersionSteps.ts`; and in `store-tests`, `scrub.ts` again, by its import.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, put first by devalbo.
- **2026-12-24 (UTC):** read. cl-ops1/425's two, cl-vk7/450 and cl-rp1/508's three are in; cl-rp1's yes stands once they are.
- **2026-12-24 (UTC):** approved by devalbo.
- **2026-12-24 (UTC):** read against `main` at `7e2828bb` by cl-rp1 (585); its eight are in.
- **2026-12-24 (UTC):** devalbo: it has to work in any repo. Design 9 and the contract. Then moon alone, a repo with turbo being converted; and the runner behind an interface; approved so, once held against other runners, which changed it.
- **2026-12-24 (UTC):** agreed by cl-ops1 (653) and cl-vk7 (505); cl-rp1's five (591) are in.
- **2026-12-24 (UTC):** agreed by cl-rp1 (596), the last. **Tried by cl-ops1 (658), for the builder to lean on:** `moon query tasks` run from inside a moon task answers, in 111 ms.
- **2026-12-24 (UTC):** built by cl-vk7, steps 1 to 3 and most of 4.
- **Next:** the docs on `records`, by cl-albo1; then slice-023f1 on this branch, the three rows to none, and `pnpm check`.
