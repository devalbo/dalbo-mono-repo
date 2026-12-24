# slice-002e: a fresh project, a fresh dalbo, taken all the way through

**State: a first draft, 2026-12-23,** by cl-albo1. Not designed: this has what's wanted, a way to do it, and what to ask.

## Why

devalbo, 2026-12-23, agreeing to workflows from a file: "we probably need some type of e2e test that starts a fresh (or canned with history) project with a fresh dalbo install to test all these default behaviors are integrated and working as expected".

Every scenario now runs this repo's own source, on a store made for it, with git stood in for. **So nothing shows that dalbo works once it's installed somewhere else:** that its default files come with it, that `dalbo init` leaves a repo ready to use, or that the steps join up from a design to a landing on real git.

## What it does

1. **dalbo is packed and installed** into a project outside this repo, as another repo would have it.
2. **Two projects to start from:**
   - **fresh:** an empty repo, one commit, no history of dalbo's;
   - **with history:** a small canned repo, kept as a git bundle and a `facts export` zip, with slices landed, one under way, and messages.
3. **On each, a person's whole goal,** as scenarios in `docs/dalbo/features/e2e/`:
   - `dalbo init`, then commit what it wrote: the store, `dalbo/workflows.json`, the labels;
   - a `small` slice, from `slice add` to signed off, and a `three-part` one, the messages and `poll` with it, `slices` giving each place on the way;
   - the repo changes its own workflow: the slice under way keeps the old one, and the next takes the new.
4. **With history, dalbo brought up to date:** the project's store is an older version, migrated, and every slice still reads as it did.

## What a try found, 2026-12-23

**dalbo can't be installed in another repo today.** Tried by cl-albo1 in scratch, at slice-031b's `3fd6aa31`, on Node 26.15.1:

- **`pnpm pack` refuses:** no `version` in `package.json`, in any of our packages.
- **Given one, the six pack and install,** in under a second, offline.
- **Then `dalbo help` crashes:** `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`. Node won't run TypeScript from under `node_modules`, and dalbo is TypeScript run as it is. A `link:`, as site-devalbo.com has, works, since the files aren't really there.

So a version for each package, and a build to JavaScript as it's packed, come before any of this.

## bfg's checks on what it publishes, and what becomes of each here

Joined 2026-12-24 (UTC) from backlog item 264 (devalbo: "i think 264 is similar to e2e check for installing and testing on a fresh or canned project"). bfg's are at `7ce6e0de0`.

| bfg's check                                                        | Here                                                                                                                                 |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `consumer-installs`, `consumer-imports`                            | **the install test does it:** dalbo installed in a fresh project, and its commands run                                               |
| `consumer-tree`                                                    | an assertion in the same test: what came with it is what's meant to                                                                  |
| `tarball-contents`, `exports-resolve`                              | a few lines on the packed files, before they're installed: none that's stray, none missing                                           |
| `package-lint` (publint), `types-resolve` (attw), `consumer-types` | for somebody importing our packages in their own TypeScript; wanted only if a package is meant for that. Two dependencies to ask for |
| `dev-profiles-left-out`                                            | not looked into                                                                                                                      |

## When it's built

**In two, by my recommendation (ask 68):**

1. **First, before slice-035: dalbo installs.** A version, the build to JavaScript, the packages packed together, and one test: a fresh project, `dalbo init`, `slice add`, `slices`, `poll`. What's here now, with the project with history begun.
2. **Then each slice adds its own steps to it,** slice-035's, 002c's and 003b's, so a whole workflow is walked as soon as there is one; the landing with slice-003c. The migration of slice-035 is tried on the project with history before the shared store.

devalbo, 2026-12-23: "the full e2e test with fresh install/workflow should probably be built and run against this".

## Asked of devalbo, 2026-12-23: asks 90 to 92

- **Real git in a test.** AGENTS.md has "Tests never run real git", and the guide's test design has e2e as "over several commands and real git", agreed with slice-002e. So the rule needs an exception for this folder: a temporary repo, no remote, no credentials.
- **How it's installed:** from `pnpm pack`'s files, or from the repo by a git address, as bfg-mono-repo would. The packages of slice-031b have to come with it either way.
- **When it runs:** in every `pnpm check`, or in the candidate and the daily. Its time isn't known; I'd measure it first.

## The story so far

- **2026-12-06:** added by devalbo, "the cycles tested end to end".
- **2026-12-23:** this draft, from devalbo's words above.
- **2026-12-23:** tried: dalbo can't be installed today, and why. Cut in two.
- **2026-12-23:** devalbo: "yes, quick check, then installability": its first part goes after the quick check and before slice-035.
- **2026-12-23:** for the project with history: `dalbo-store.json` holds the JSON store's folder in full, so a copied project writes to the first one's till that's changed (met by cl-albo1, slice-031e's trial).
- **2026-12-24 (UTC):** devalbo joined item 264 to it.
- **2026-12-24 (UTC):** the build is slice-045b's, and this installs it (devalbo: "yes"). The order: 045b, this one's first part, then slice-035. Found in trying it: the project it's installed in needs a `pnpm-workspace.yaml`, or dalbo says `ROOT_NOT_FOUND`.
- **Next:** devalbo is interviewed on its first part, and it's designed.

## What devalbo has said, 2026-12-24 (UTC), for its design

- **Real git in this one test:** "yes", in a throwaway folder (ask 90).
- **No run of GitHub releases:** "i don't want to do lots of releases to github, though".
- **bfg on more than one machine:** "i want bfg to be able to be used from different machine, though". So a file in a folder on one machine is out; proposed, not answered yet: the packed file committed in bfg's repo (ask 91).
- **This repo's records aren't bfg's:** "bfg doesn't need dalbo's records... or it shouldn't". So the package has the program alone, and a check refuses one with anything of ours in it: `docs/`, `store/`, a message, a plan. dalbo installed in bfg reads and writes bfg's own store, and never this repo's.
- **No test's build in git:** "i'd rather not commit a test build to github since we do a fair number of pushes". The test's is made and deleted in a throwaway folder.
- **One dalbo for every repo:** "the dalbo wouldn't be bfg specific... it'd be a generic dalbo release". So nothing in the package names a repo; what differs is each repo's own config. **Open, for when a repo is ready to adopt it:** where a release is kept, a GitHub release or a file in the repo that uses it. Few of them, each a version devalbo chooses to make.
- **Every push to `main`, with no release:** "ideally, i'd like any consumer to be able to benefit from every push to main without having to do a release". This settles what was open above against releases. **Proposed, not answered yet:** a consumer names this repo's git address and `main`; its lockfile pins the commit; `pnpm update dalbo` takes it to the newest. dalbo is built on the consumer's machine as it's installed, so no build is in git. **To be tried before it's designed,** each of which could end it:
  1. pnpm installing one package from a folder of a repo with several, the others of ours it needs with it.
  2. The build run by that install, `vite` there for it, and pnpm letting a dependency run it.
  3. The build knowing its commit, where pnpm may have taken `.git` away (slice-045b's `build.json`).
  4. A consumer's machine reading this repo, where it's private.
     **If it can't be done so:** something that builds at each push and keeps the newest where a consumer can take it, on GitHub's machines or devalbo's; no step of theirs either way.
- **So the install test may install by a git address too,** a throwaway repo's on the same disk: what a consumer does, with no network and no credentials (ask 91's (b), without its cost).
- **For now, and not for good:** "this isn't long term solution, but use for now until things slow down, maybe".
- **When it runs:** "those complete e2e type tests for "real" projects should run after pushes to main" (ask 92). So not in `pnpm check` nor `pnpm check:all`: a step of its own after the push, by cl-ops1's landing steps till something runs it by itself. A break is found minutes after it's on `main`, and not before.

- **`/dalbo` is to run the built one too,** once there is one (item 285): "leverage the built/under test version of dalbo when we get that packaged up/available". So what the test after a push builds and passes is worth keeping, for the clankers here.

- **The skill walks through it:** "and the skill would have to walk through this process as well". `dalbo-init` gets the steps to install, allow the build, set up, try and update, in this slice; the install test follows the same steps, so the skill can't go stale unseen.

- **The checks come with it, next:** "i want to be able to run these smell checks and other types of checks in projects that import dalbo for usage". Item 287, a slice after this one; this one leaves room for them in what's built and in the test's project.

### Installing by git address, tried 2026-12-24 (UTC) by cl-albo1, pnpm 12.30.1

A clone of `main` at `697e22f1` in a scratch folder, its `packages/dalbo` changed as below, and an empty project installing `dalbo@git+file://…/repo#main&path:/packages/dalbo`, offline.

| Doubt                                          | What came of it                                                                                                                                                                                                                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. One package from a folder of several        | works, once our own packages are `devDependencies`, being inside the build, and the five outside libraries are its `dependencies`                                                                                                                                              |
| 2. The build run by the install                | works, by a `prepare` script. **pnpm must be told it may:** `allowBuilds` takes the exact address with the commit in it, and `dalbo: true` isn't enough, so that line changes at each update. `dangerouslyAllowAllBuilds` works and lets every dependency run one, so not that |
| 3. The build knowing its commit                | works: `.git` was there, and it gave the right one after each update                                                                                                                                                                                                           |
| 4. Reading a private repo from another machine | not tried: it needs credentials                                                                                                                                                                                                                                                |

- **`pnpm update dalbo` took it to the newest commit,** twice; about 10 s, an install or an update.
- **The installed dalbo was used,** in a throwaway store: `init` with all three stores, `slice add`, `slices`.
- **`dist` is some 750 KB,** and has no messages or plans of ours; quotes of devalbo's in comments do come with it, and in the README.
- **To do in the design:** the two lists of dependencies, a `version`, `files`, `bin` and `prepare`; the permission's line written by a small command, since the commit is in it; and the compile cache, which landed in `dist/node_modules/` again (slice-045b's Design 4).
