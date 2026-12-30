# slice-069a: StrykerJS's library, its settings and how it's used are in the repo and the guide

Branch `slice-069a-stryker-library`. Decided by devalbo.

Affects: `package.json`, `pnpm-lock.yaml`, `stryker.config.json` (new), `.gitignore`, `knip.jsonc`, `packages/vitest-preset/src/pool/withWorkers.ts` and its test, `docs/guide/`

**State: approved by devalbo, 2026-12-30T15:29:00.784Z: "yes to 69a plan" (ask 324). By cl-albo1, 2026-12-30 (UTC), read against the open candidate at `c461041d4`. That it joins this landing is devalbo's word, 2026-12-30T15:21:38.530Z; the two packages and their version are approved, 2026-12-30T15:24:29.660Z.** Nobody else has read it. slice-069a, `NxBPtSqa`, a part of slice-069. Nobody owns it.

## Why this slice

StrykerJS plants small faults in our code and lists those that no unit test catches. Its trial found gaps in code that several of us had reviewed ([trial.md](../trial.md)). After this landing all new work uses it, so the landing has to bring what's needed to run it.

## Interview

- devalbo, 2026-12-30T15:21:08.297Z: "we should pause using it now and do a more concerted sweep slice up to and including this candidate merge at some point... we should use it after landing this candidate for all new work, but focus on landing this candidate now".
- 15:21:38.530Z: "but let's merge in the library with this candidate and the docs/learning".
- 15:23:21.518Z: "add stryker usage to our testing process docs, similar to our gherkin tool/runner".
- 15:24:29.660Z, "yes", to `@stryker-mutator/core` and `@stryker-mutator/vitest-runner`, both at 10.2.0, for development, told of the 154 packages new to our lock file and the six known faults, all moderate.

## Goal

After the landing, somebody who has changed a package runs one line in it, and reads which small faults no unit test caught.

## Done when

- [x] **It runs from a fresh checkout of the candidate,** in a package whose tests stay in their folder, and in one whose tests reach outside it. _Shown by:_ one run in `packages/brands` and one in `packages/limits`, in this slice's folder, cut from the candidate and installed by its lock file.
- [x] **The guide says** what it's for, how it's run, how its list is read, and what it can't find, as it does for Gherkin. _Shown by:_ `docs/guide/planted-faults.md` on `records`, cl-albo1's, whose line is the one that ran.
- [x] **What the trial didn't answer is said to be unknown.** _Shown by:_ the same page.
- [x] **No check runs it,** and nothing of dalbo's that's shipped has it. _Shown by:_ no task in any `moon.yml` and no script names it; and a build of dalbo at `c3c06ad07` with no file naming it.

**When:** with the open candidate, before slice-057i. Whether the landing waits for it, if it isn't ready by then, is devalbo's to say.

## Design and contracts

No contract is changed.

1. **The two packages, 10.2.0 exact,** in the root's `devDependencies`, beside Vitest and knip. If it can't find its runner from there, they go in each package that needs them, and that's written down.
2. **One settings file at the root,** `stryker.config.json`, as the trial's came to be ([stryker.config.used.json.txt](../stryker.config.used.json.txt)), for every package, though its last two settings were tried on `limits` alone, so Validation runs it in another too: `forks`, one process, the copy beside `packages/`, its rewriting of `tsconfig.json` off, and two reporters, neither of which sends anything out. It has no `mutate`: the files are given on the line, so it never plants in a whole package by accident.
3. **The copy's folder and the list's file,** `packages-planted/` and `planted.json`, are in `.gitignore`. It never plants in the real files: `inPlace` isn't set.
4. **`withWorkers.ts` takes the folder's name in small letters,** the one line the trial needed, since the copy's folder has capitals. Every name there is today is in small letters already, so none changes. Going by the package's own name would change what every suite is called, and is for slice-069's own part (cl-vk7/1004).
5. **What's typed till `pnpm plant-faults` is built,** in the package's folder, with `HOME` a new folder: `pnpm exec stryker run ../../stryker.config.json --mutate "src/a.ts,src/b.ts"`. `--mutate` on the line hasn't been tried (cl-vk7/1006): the builder runs it first, with `--dryRunOnly`, and the guide gets the line that worked. If it can't be done, each run has a settings file of its own, outside the repo.
6. **It's outside the shared count of workers,** which doesn't see it. So the settings have one process, and the guide says to run one at a time on a computer, and none while a landing's check runs. **The reason goes with it:** with two at once, a run had up to nine processes that the count can't see (cl-vk7/1006), and with one it hasn't been counted. Step 1 counts it. The command to come asks for workers as a suite does, and the rule goes then.
7. **`// Stryker disable` is kept out by review till the next part.** Having `switched-off-checks` refuse it changes that check's contract, and needs tests by somebody other than its builder: too much to add to a landing for a comment that nobody has written yet.
8. **knip is told of the two packages,** as nothing imports them.

**Adds:** two packages, a settings file, a page of the guide. **Reworks:** one line of `withWorkers.ts`. **Takes out:** nothing.

**Not in it, and after the landing:** slice-069's own package and command, with item 7; and slice-069b, the sweep over all the code there is.

**The guide's pages, written with this plan by cl-albo1,** each saying it's from this slice's landing: `planted-faults.md`, a page of its own as `gherkin.md` is; `test-design.md`; `processes/building.md` 1; `practices.md`, P44; `processes/getting-started.md`, a row; and the guide's README. **For AGENTS.md, by cl-ops1 at the landing,** among the commands: "`pnpm exec stryker run …`, in a package's folder: small faults planted in the files you name, and those no unit test caught; a list, never a failure. How: `docs/guide/planted-faults.md` on `records` (slice-069a)".

### What it rests on

StrykerJS 10.2.0, which the trial ran.

| It relies on                                               | The source says                                                                                                                                        | Where                                                                                                            | So                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| it can be held to one process                              | "This defaults to `n-1` where `n` is the number of logical CPU cores available on your machine"                                                        | [configuration](https://github.com/stryker-mutator/stryker-js/blob/v10.2.0/docs/configuration.md), `concurrency` | the settings always give it; the trial counted up to nine processes with two                                |
| it plants in a copy                                        | "When `false` (default) Stryker will work in the copy of your code inside the temp directory."                                                         | the same, `inPlace`                                                                                              | it isn't set                                                                                                |
| the copy is taken away                                     | "Always delete the temp dir, regardless of whether the run was successful"                                                                             | the same, `cleanTempDir`                                                                                         | `always`; one killed outright left its copy in the trial, so the guide says to look for it and take it away |
| the files can be given on the line                         | only tried: not yet, since the trial gave them in the settings                                                                                         | our own trial                                                                                                    | a test by hand, step 1, before anything else is done                                                        |
| not used: its incremental mode, which reads less each time | "Any other changes to your environment are not detected, such as updates to other files, updated (dev) dependencies, changes to environment variables" | [incremental](https://github.com/stryker-mutator/stryker-js/blob/v10.2.0/docs/incremental.md), "Limitations"     | not tried: by its own words it would say "caught" of what isn't, after a change it doesn't see              |

## Implementation steps

1. **The packages, the settings and the line,** run once on one small file that a test is known to cover, to see that it works. It's the one use before the landing, and plants in nothing else, by the pause.
2. **`withWorkers.ts`,** with its test; `.gitignore`; `knip.jsonc`.
3. **The guide's line and settings put right** by what ran, told to cl-albo1.

## Validation

- **In `packages/brands` and in `packages/limits`,** one file each: a list is written, the copy is gone, and nothing is left running.
- **A folder's name with capitals** is taken by `withWorkers`, and one in small letters is as it was.
- **`git status` is clean** after a run.
- **No file of the build has Stryker in it,** by a search of `packages/dalbo/dist/`.
- **The lock file is read by the reviewer who isn't its builder:** the two packages, the licences, nothing that runs at install, and whether the known faults are still six and moderate. If not, devalbo is told before it's signed.
- **Nothing in it can stop partway,** so it has no case of two callers.

## Timings

None is taken.

## Verification record

| What                                      | Command                                                                                         | Result                                                                             | When                       |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------- |
| it runs in `brands`                       | `HOME=<a new folder> pnpm exec stryker run ../../stryker.config.json --mutate "src/nfcText.ts"` | 17 faults, 16 caught, 1 left; no copy left                                         | 2026-12-30                 |
| it runs in `limits`                       | the same, `--mutate "src/partRules/against.ts"`                                                 | 39 faults, 32 caught, 7 left; at most 8 processes; none left running, no copy left | 2026-12-30                 |
| `git status` after each                   | `git status --short`                                                                            | neither the copy nor the list                                                      | 2026-12-30                 |
| `vitest-preset`'s unit tests              | `moon run vitest-preset:coverage`                                                               | 1,084 passed, 100%                                                                 | 2026-12-30, at `c3c06ad07` |
| `shared-dalbo-folder`'s integration tests | `moon run shared-dalbo-folder:integration`                                                      | 79 passed                                                                          | 2026-12-30, at `c3c06ad07` |
| dalbo with the checks' programs           | `vitest run --config vitest.integration.config.ts tests/integration/pairs/checks`               | 21 passed                                                                          | 2026-12-30, at `c3c06ad07` |
| the name's small letters taken out        | the new test, in a throwaway copy                                                               | that test alone fails                                                              | 2026-12-30                 |
| a build of dalbo                          | `node packages/dalbo/bin/build.ts <a new folder>`, searched                                     | no file names Stryker                                                              | 2026-12-30, at `c3c06ad07` |

## What went differently from the plan, and why

- **`knip.jsonc` isn't changed** (Design 8). knip knows StrykerJS and reads `stryker.config.json`, so it counts both packages as used: `pnpm dead-code` names neither.
- **`secrets-scan-allowed.approved.json` has a new row.** The scan took the version of `@inquirer/password`, a package StrykerJS brings, for a password. devalbo, 2026-12-30T15:41:36.469Z: "yes" (cl-vk7's ask 23). When that version changes, the row has to be asked for again.
- **Six of the packages it brings are each a release older than the newest,** so that none is under a week old (cl-rp1/1058#1): `chardet` 2.2.1, `electron-to-chromium` 1.5.514, `get-intrinsic` 1.3.1, `iconv-lite` 0.7.3, `node-releases` 2.0.70 and `update-browserslist-db` 1.4.0. The rule was in slice-069's plan and hadn't come over to this one. Both runs were with the newer six; since then its program has only been loaded, by the pause.
- **How many processes one comes to was counted in `limits` only.** In `brands` the count followed the wrong thing and saw pnpm alone; its one run was used, so there's no number for it.

- **After its landing: it stopped in every package whose tests look beside their own folder,** and Validation had run it in two that don't (cl-rp1/1068; asked for by cl-ops1/1639). In StrykerJS's copy, in `packages-planted/`, there's no package beside it. `tagsOfPackage` looks in `packages/` by its name now, and so do four tests' files that listed the packages, three of `dalbo`'s and one of `vitest-preset`'s. Two that make up a workspace put its packages in a `packages/` folder now. **Every package's unit tests have passed in a copy made by hand as StrykerJS lays one out;** in StrykerJS itself, the three stores are cl-rp1's to try.

## Closeout

## Retro

## Review

## The story so far

- 2026-12-30, cl-albo1: asked for by devalbo, by cl-ops1/1586, 1589, 1592 and 1594; added and drafted, with its pages of the guide.
- 2026-12-30, cl-albo1: what cl-vk7 ran, and its numbers, by cl-vk7/1004 and 1006. What's to be done is as it was.
- 2026-12-30T15:29:00.784Z, devalbo: approved.
- 2026-12-30T15:43Z, cl-vk7: built. The eight faults left by the two runs aren't sorted: they're slice-069b's.
- 2026-12-30T15:56Z, cl-vk7: the lock file made again for cl-rp1/1058#1, by its own steps; `pnpm-workspace.yaml` is as it was.
- 2026-12-30T19:08Z, cl-vk7: mended after its landing, on `slice-069a.mends`, for packages whose tests look beside their own folder.
