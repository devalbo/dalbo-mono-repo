# slice-078: a tooling spike, and first dalbo installed from the public repo as a stranger would

Branch `slice-078-tooling-spike`, merged since the amendment of 2026-12-31. Decided by devalbo.

Affects: `packages/dalbo`, its `package.json`, build, `defaults/`, `slice start`, the `dalbo-init` skill and `INSTALLING.md`; `packages/limits`, a package rule; `docs/dalbo/features/e2e/`, new, and its runner; both READMEs; `docs/dalbo/system-of-record/slices/slice-078/` on `records`

**State: approved by devalbo, 2026-12-30T16:27:27.029Z: "yes" (ask 327), to be done once the open candidate has landed. By cl-albo1, 2026-12-30 (UTC), read against `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`. What it's to find out is agreed by devalbo, 2026-12-30T14:01:13.913Z, and that this comes first, 14:04:46.895Z. Nobody else has read it.** slice-078, `r7u6dxCi`; second on the roadmap, in quality of life improvements. Nobody owns it. **Its second part, what costs us most, is a weekly now** (devalbo, 2026-12-31T14:50:16.890Z), [its first page](../system-of-record/weeklies/2026-12-31.what-costs-most.md) kept, so nothing of it is left here, **and the slice ends with this part** (devalbo, 2026-12-31T15:09:27.724Z, "yes", ask 349).

**Amended, 2026-12-31: what was found is mended here, and lands.** [What that changes](#amended) is in the design, and goes before the lines below.

## Why this slice

dalbo runs in this repo alone. How another repo would install it was planned on 2026-12-27, and never tried whole from GitHub. What's in the way is better met by somebody than planned for.

## Interview

- devalbo, 2026-12-30T14:04:46.895Z: "maybe installing from public repo with no SSH should be the first quality of life improvement/tooling spike - on dalbo itself... but it doesn't have to stay in ops1 build queue for now...".
- 2026-12-30T14:00:15.789Z: "i think installing dalbo in another repo would be another "make patches based on feedback" rather than do it as a dedicated clanker goal during regular slice work".
- 2026-12-27: "installing from a public repo/no ssh access required is a critical requirement"; "if an install fails, stay on the one from before".

## Goal

devalbo can read, on one page, everything that stops a stranger from installing dalbo and using it, in the order it's met, and what would mend each.

## Done when

- [x] **It was tried as a stranger would:** a throwaway folder, an empty home, no key, no sign-in, and `ssh` a program that fails and says it was called. _Shown by:_ `installed-by-a-stranger.md`, How it was tried, and `trial/` beside it.
- [x] **Each thing that stops one is written down, in order,** with the words it was met with, what would mend it, and whether slice-002e1's approved plan has it already. _Shown by:_ the same page, What stops a stranger: seven, in order.
- [x] **It went on past each,** to a slice added and started, a message sent and polled, and dalbo brought up to a newer commit; or the page says what couldn't be got past. _Shown by:_ the same page: all of it, past the seventh.
- [x] **The page says which patches come first,** each small enough to be asked for by itself. _Shown by:_ the same page, The patches: four, and devalbo's yes to them, 2026-12-31T15:13:07.380Z.
- [x] **Nothing is mended on `main`,** and nothing of ours outside the throwaway folders was touched. _Shown by:_ `main` is at `d7c4090e` still, and each run had a home of its own.

## Design and contracts

### <a id="amended"></a>Amended, 2026-12-31: what was found is mended here, and lands

devalbo, 2026-12-31T15:13:07.380Z: "1 - a, as long as we get a couple of feature/scenario files for the happy path; 2 - a; 3 - a; maybe we should do this as a single slice candidate - ask ops1 and see if it can find a clanker to do the testing for it" (cl-rp1's ask 66). So the trial is done, its page is [installed-by-a-stranger.md](../system-of-record/slices/slice-078/installed-by-a-stranger.md), and its three patches and the install guide land, as a candidate of their own (cl-ops1/1749). **Where the lines here and above say that no code lands, that nothing is merged from the branch or mended on `main`, or that nothing is added, this takes their place.**

**Done when, for this part:**

- [x] **A stranger can install dalbo from the public repo and use it, by `INSTALLING.md` alone,** with no key or sign-in, and `ssh` never called. _Shown by:_ the guide's own blocks, followed from an empty home at `8f57e3ce`, `ssh` never called; GitHub's archive by a stand-in till the push.
- [x] **They allow our whole repo to build, by one line, once,** and `pnpm update dalbo` updates. There's no `dalbo update`. _Shown by:_ `installed-by-a-stranger.md`, The question that came first.
- [ ] **Two feature files hold the happy path, on real git in throwaway folders, and run the guide's own commands:** a stranger installs dalbo and uses it; they update it, and carry on from a second computer. Written by somebody other than the builder, and run before the land.
- [ ] **It's tried from GitHub itself straight after the push,** and what came back is in `landing.md`. If it fails, that's told to devalbo at once, since the guide is on `main` by then.
- [x] **An archive of a commit never counts as released in dalbo's own repo,** so it can't bring our shared store up. _Shown by:_ `releasedBuild.test.ts`, "is refused in dalbo's own repo from an archive".
- [x] **What's installed is the program alone,** with none of our messages, plans or records: looked at once, and said in the hand-off. _Shown by:_ the files listed from that install: the code and its migrations, `defaults`, `schemas`, `skills`, `build.json`, `package.json` and the README.

**The design is slice-002e1's, approved 2026-12-27:** its Design 1 for `package.json` and the package rule, 2 for the template, 5 for the guide and the skill, 6 for the `e2e` runner, but for `update`, and 8 for the archive. What's built differently is said under "What went differently". Its Design 3, `dalbo update`, isn't built, by the answer above.

**Adds:** `INSTALLING.md`, the shipped template, the `e2e` kind of test with its runner and two features. **Reworks:** dalbo's `package.json` and build, where `slice start` finds its template, `package-rules`, `dalbo-init`. **Takes out:** nothing.

**The guide's pages, at the landing:** `concepts.md`, Build: "**In another repo dalbo is installed from this one's `main`, by a git address** (slice-078): it's built there as it's installed, `dalbo --version` names the commit, and `pnpm update dalbo` takes the newest. No release is made." `merging.md`: before the land, "**`pnpm e2e` too, in the candidate's folder**", and after the push, "**Then dalbo is installed from GitHub itself, in a throwaway repo with no access of anybody's** (slice-078). One that fails is told to devalbo at once, since every push is what other repos take next." `test-design.md`: `e2e` in use, its first the install. `AGENTS.md`, of tests and real git: "but in `e2e`, on throwaway folders, and the public repo read with no access (devalbo, ask 90)".

### The trial, as it was planned

No contract: no code of this lands.

1. **It starts where a stranger starts,** at the repo's page on GitHub, and does only what's written there. The first thing missing from what's written is the first finding.
2. **Then the install, from GitHub, as it is today.** slice-002e1's address, `github:devalbo/dalbo-mono-repo#main&path:/packages/dalbo`. It's expected to stop: `package.json` on `main` names our own packages by `workspace:*`, and has no `bin`.
3. **Past each stop by the smallest mend, in a throwaway clone of this repo,** each a commit there, and installed from that folder by its git address. So the page has a list of mends that were seen to work, in the order they were needed. slice-002e1's design is where to look for each; where something smaller does, that's said.
4. **One question comes first of all, since it could make slice-002e1 much smaller: can the whole repo be allowed to build, once?** Its plan has a line for each commit, and most of `dalbo update` is there to add one and take one away safely. pnpm's docs say a line may name the repository and no commit, and that it holds for what comes from GitHub as an archive too. If that's so here, an update may be no more than pnpm's own. **What's looked at:** two commits, one line; an update that fails halfway, and whether the one from before still runs.
   - It's a choice as well: a line for the repo lets any later commit of ours run its build on that computer. The page says so, for devalbo.
5. **What can't be shown without a push:** the mended package from GitHub itself. The page says what's left to see. A branch pushed for it would be asked of devalbo then.

**It's safe to run:** with a home of its own it has its own `~/.dalbo` and stores, so neither ours nor the shared count of workers is reached. No `DALBO_*` variable is passed on. Only the public repo and the registry are read.

**When:** on `main` as it is once the open candidate has landed, since that moves the packages this installs. It isn't in the build queue; anybody with room can do it.

**Adds, reworks, takes out:** nothing.

**The guide's pages:** none. What it finds may change slice-002e1's, which has its own.

### What it rests on

| It relies on                                    | The source says                                                                                                                                                              | Where                                                                                     | So                                                                                                         |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| a folder of a repo can be installed by itself   | "You may also install just a subdirectory from a Git-hosted monorepo using the `path:` parameter"                                                                            | pnpm's docs, `package-sources.md`                                                         | the address in 2                                                                                           |
| no `ssh` for GitHub, whatever is typed          | "pnpm never records an SSH URL for these hosts"; "Each resolves through the host's canonical HTTPS URL"                                                                      | the same, "How Git dependencies are resolved", since 12.0.0                               | an `ssh` that's called at all is a finding                                                                 |
| a repo can be allowed whole                     | "Approves any commit from this repository"; "A `foo@git+https://github.com/org/foo.git` entry approves `foo` whether pnpm clones the repository or downloads a tarball"      | pnpm's docs, `settings/build.md`, `allowBuilds`, as they were for 12.25.0 and for 12.30.0 | 4 asks it of our own package; slice-002e1 has "pnpm takes no shorter name", tried with `permissions` alone |
| a package that's source is built as it's put in | "A Git-hosted dependency that ships sources rather than a built package has to be prepared (its dependencies installed and its build script run) before it can be installed" | pnpm's docs, `package-sources.md`, "How a Git dependency is built"                        | dalbo's build runs on the stranger's computer, and has to work there                                       |
| not used: npm, yarn and bun                     | "pnpm prepares it with the package manager the dependency asks for"                                                                                                          | the same                                                                                  | dalbo is for pnpm's monorepos, so a stranger without it is a finding to write down, and isn't tried        |

## Implementation steps

1. **The question in 4,** by itself.
2. **The stranger's folder, and what's written for them.**
3. **Each stop, and its mend,** to the end of the list in "Done when".
4. **bfg's pnpm, 12.25.1, once,** with all the mends in.
5. **The page,** `installed-by-a-stranger.md`, in this folder.

## Validation

- **Everything on the page can be run again:** each step's command is beside what it printed.
- **All the mends together, from nothing:** a new home, a new folder, and the list followed once from the top. What that shows is what the page says.
- **Read by somebody who didn't do it,** for whether each patch could be asked for from the page alone.

No two callers: nothing here is built.

## Timings

None is taken.

## Verification record

| What                                                              | Command                                                             | Result                            | When                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------- | ---------------------------------------- |
| each static check                                                 | `static-checks.sh`                                                  | exit 0                            | 2026-12-31, at `8f57e3ce`                |
| the unit tests of dalbo, limits and codemods, coverage 100%       | `moon run dalbo:coverage limits:coverage codemods:coverage`         | 3,419, 881 and 568 passed         | the same                                 |
| dalbo's integration and property tests, and codemods' integration | `moon run dalbo:integration`, `codemods:integration dalbo:property` | 362, 102 and 91 passed            | the same                                 |
| every scenario, and quick                                         | `moon run dalbo:scenarios`, `pnpm quick`                            | passed                            | the same                                 |
| the install guide's own commands, from an empty home              | `trial/follow.sh.txt`                                               | each exit 0, `ssh` never called   | the same                                 |
| `pnpm dalbo:build`, into a scratch folder                         | `TEST_DALBO_DIST_DIR=… pnpm dalbo:build`                            | built, tried and put in use there | on `552afe32` and what became `8f57e3ce` |

## What went differently from the plan, and why

- **Its code lands.** The plan says none does. devalbo, 2026-12-31T15:13:07.380Z, to whether the three patches and the guide go in: "1 - a, as long as we get a couple of feature/scenario files for the happy path". Amended by cl-albo1, above.
- **An install guide was asked for as the trial went,** devalbo, 2026-12-31T14:57:58.102Z: "add install guide and instructions with skill", and 14:58:32.371Z: "also, basic install instructions for somewhat technically capable reader who is unfamiliar with project".
- **GitHub's archive was tried with no push,** by a stand-in for its download server on this computer. The mended package from GitHub itself is tried straight after the push (devalbo, the same answer: "3 - a").
- **Design 8 of slice-002e1 was built short of one line, and is whole since cl-vk7's review:** a filled-in `archived.txt` is refused in a checkout, and git is asked only there. cl-vk7 also has INSTALL-04, dalbo installed from an archive, which had been left for after the push.
- **RUNS-06's stand-in is mended here:** it killed dalbo once the log of runs was there, which can be before its first line is written, and failed once so on a busy computer. It waits for a line now. It's no part of this slice, and was found by its checks.
- **Moving our packages to `devDependencies` reached three places no plan named:** the check that a build's libraries agree, the `move` codemod, and the test of dalbo's own folders. Each is mended.

## Closeout

## Retro

## Review

## The story so far

- 2026-12-30, cl-albo1: written, with pnpm's docs read first. That a repo can be allowed whole was found there.
- 2026-12-30T16:27:27.029Z, devalbo: approved.
- 2026-12-31, cl-rp1: the trial done, and its page written. dalbo can't be installed today, and can with three small patches.
- 2026-12-31T15:13:07.380Z, devalbo: the patches and the guide go in now, with feature files for the happy path. Amended so by cl-albo1.
- 2026-12-31, cl-rp1: built to land, and the candidate merged in.
- 2026-12-31, cl-vk7: the two features and `pnpm e2e`; read and joined by cl-rp1, who has "no key and no password" asked at the end of each, and each block of the page counted.
- 2026-12-31, cl-vk7: reviewed, three things sent back, and INSTALL-04; each mended or joined by cl-rp1.
- **Next:** cl-vk7's yes, then the candidate.
