# slice-002e1: dalbo installs in another repo

Branch `slice-002e1-installs`. Decided by devalbo.

Affects: `packages/limits`, a package rule; `packages/vitest-preset`, the list of checks; `packages/dalbo`: its `package.json`, `defaults/`, `src/commands/`, `src/workspace/shipped/`, `skills/dalbo-init/`, a new kind of test

**State: the third version, for its readers,** 2026-12-27 (UTC), by cl-albo1, up to date with `main` at `770e7a53360ba1466b822067ab7e3a05f0c10c31`. Its definition of done is agreed by devalbo, 2026-12-27. It starts once slice-045d has landed. slice-002e1, `GLWIzagi`, a subslice of slice-002e.

## Why this slice

dalbo runs in this repo alone. bfg is to use it, and any repo after that, and each is to have what's on `main` with no release made (devalbo, 2026-12-24).

## Interview

- devalbo, 2026-12-24: "ideally, i'd like any consumer to be able to benefit from every push to main without having to do a release", then "this isn't long term solution, but use for now until things slow down, maybe".
- devalbo, 2026-12-24: "i want bfg to be able to be used from different machine, though"; "bfg doesn't need dalbo's records... or it shouldn't"; "it'd be a generic dalbo release".
- devalbo, 2026-12-24: "those complete e2e type tests for "real" projects should run after pushes to main"; of real git in this one test, "yes"; "and the skill would have to walk through this process as well".
- devalbo, 2026-12-27: "installing from a public repo/no ssh access required is a critical requirement".
- devalbo, 2026-12-27, to the definition of done: "yes, acceptable version of definition of done".

## Goal

In another repo: dalbo installed from this one's `main`, set up, a slice added and started, a message sent and polled, and dalbo brought up to date with one command.

## Done when

- [ ] **Installed and updated from the public repo with no ssh access, key or sign-in.** Critical: it doesn't land without it, and a push that breaks it is put right first.
- [ ] **Installed from a git address,** with no release, and `dalbo --version` there names the commit of `main`.
- [ ] **`init`, `slice add`, `slice start`, `sliks tx` and `poll` work there,** in a repo that has nothing of ours but the package.
- [ ] **`pnpm dalbo update` takes it to `main`'s newest;** till it's run, the lockfile holds the one they have.
- [ ] **A clone on another computer** installs the same one, and has the same slices.
- [ ] **What's installed is the program alone:** none of this repo's messages, plans or records.
- [ ] **A test does all of it on real git,** in throwaway folders, after each push to `main`, and in no `pnpm check`.
- [ ] **`dalbo-init` gives the same steps, and the test runs the skill's own lines.**
- [ ] The docs in the same commits: the README; on `records`, `commands.md`, `concepts.md`, `merging.md`.

Then bfg is tried, in a branch there, by whoever devalbo says. It isn't a box: it's bfg's repo.

## Design and contracts

### The subslices

One slice, whole: a builder, and a reviewer who isn't the builder.

### What was tried, 2026-12-27

By cl-albo1, in scratch folders with a home of their own: a copy of `main` at `770e7a53` with the `package.json` of Design 1, installed from its folder by a git address, in a repo with bfg's `catalogMode: strict` and `engineStrict: true`. pnpm 12.30.1.

| Step                                                      | What came of it                                                                                                                              |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Install, and update                                       | about 6 s each, from what pnpm has on the computer; `--version` named the right commit each time                                             |
| `init`, `slice add`, `slices`, `sliks tx`, `poll`         | work                                                                                                                                         |
| **`slice start`**                                         | **fails in any repo but this one:** it reads `docs/dalbo/plans/TEMPLATE.md`, and shows Node's own error. With one there it works, `--in` too |
| Its store on a `records` branch, in a worktree of its own | works, `records checkpoint` too                                                                                                              |
| A clone, with another home                                | works, once `init` is run there: it keeps the store that git brought, and `slices` lists them                                                |
| Allowed by name, `permissions: dalbo: build: true`        | pnpm refuses it: a package from git needs its whole address in `allowBuilds`, the commit in it                                               |
| Built by `prepare`                                        | builds dalbo at every `pnpm install` in this repo too. By `prepack`, only as it's packed for somebody                                        |

### The design

1. **`packages/dalbo/package.json` says how it's installed:** a `version`, `0.0.0`, since the commit is what says which; `bin`, `dalbo`; `files`, the one folder `installed/`; `engines`, Node 26.15.1 or later; and `prepack`, `node bin/build.ts installed`. pnpm runs it on the consumer's computer as it installs.
   - **`installed/` and not `dist/`:** `dist/` holds the builds this repo runs (slice-045d). It's in `.gitignore`.
   - **Our own five packages go to `devDependencies`,** since they're inside the build, and pnpm can't find them from another repo. The outside libraries are its `dependencies`, by slice-045d.
   - **So `package-rules` learns that a package can be built:** `PACKAGE_RULES` marks dalbo as one, and for it ours are held in `devDependencies`, by the same row. For any other package nothing changes.
2. **A plan's template comes with dalbo,** `defaults/plan-template.md`. `slice start` reads the repo's own `docs/dalbo/plans/TEMPLATE.md` where there is one, in the folder or the commit the branch is made at, and the shipped one where there isn't. A refusal names the one it read.
   - It's written for any repo: the same `##` headings as ours, held by a test, and none of our rules, quotes or links. Ours stays as it is, so nothing changes here.
3. **`dalbo update`,** new, takes the installed dalbo to `main`'s newest:
   1. reads the one line in `pnpm-workspace.yaml` that allows dalbo's build. The repo's address and the commit are both in it, so nothing else has to be told;
   2. asks that address for `main`'s commit, by `git ls-remote`; for GitHub's archive, `https://github.com/<owner>/<repo>.git`. The same one: it says so, and nothing's changed;
   3. writes the new commit in that line, every other byte left, and runs `pnpm update dalbo`;
   4. starts the new dalbo's `--version`, and prints it.
   - **Where anything fails after 3, the line is put back,** and what pnpm said is printed. The lockfile is pnpm's: it changes it only once an install is good, which the test looks at.
   - **It commits nothing.** What changed is the line and the lockfile, and it says so.
   - **It loads all it needs before pnpm runs,** since pnpm takes away the files of the dalbo that's running.
   - **It opens no store,** so it needs no author, and works where the store is newer than the dalbo there.
   - **Refused,** each saying what to do: no such line, or two; an address in neither shape; run in dalbo's own repo.
4. **The first install is by hand, from the skill,** since there's no dalbo yet to do it: `git ls-remote` for the commit, the line, then `pnpm add --save-dev github:devalbo/dalbo-mono-repo#main&path:/packages/dalbo`, in quotes.
5. **`dalbo-init` gives the steps,** in place of what it says of installing: Node's version; the line and the install; one commit first, since dalbo names a repo by its first; a `records` branch in a worktree of its own; `init --store jsonl-fs --root <that worktree>/docs/dalbo`; a slice, a start, a message, a poll; `sliceStart.install`, so a new slice's folder is installed; updating; and another computer.
   - **The store is `jsonl-fs` alone:** it's files in git, so another computer has it by a pull, and it was tried so. The others can be added later.
   - **The lines are between two marks in the skill,** and the test takes them from there, the address and the folders put in. So a step that's wrong in the skill fails the test.
6. **The test is a kind of its own, `installed`:** `packages/dalbo/tests/installed/`, with `vitest.installed.config.ts`, run by **`pnpm check:installed`**, a row in `CHECK_LIST` under a command of its own: before "the next push", by `running-program`, held to a `fixed-rule`.
   - **Real git, here alone** (ask 90): a copy of this repo at its `HEAD`, on a branch `main`, in a throwaway folder, and a repo made beside it. A home of its own, and no credentials in any part: git is told to ask for none.
   - **The build coordinator runs it in the main checkout after the push,** and says what came back in `landing.md`. One that fails is told to devalbo at once: whoever updates then would meet it.
   - **From GitHub itself, with no access at all:** once what was pushed is there, the skill's install and `dalbo update`, with an empty home, `ssh` on the `PATH` a program that fails and says it was called, git's credential helpers off and its prompts too. It names no commit but the one pushed. **It's the one part that needs the network,** and where GitHub doesn't answer it says that, and not that dalbo is broken.
   - **Both ways in, on this computer too:** by the folder's git address, all the steps; and by an archive of the same commit, served from the computer itself, with a lockfile written as GitHub's are, installed and its `--version` read. pnpm takes a package's folder from an archive only where the lockfile says it's a git host's.
   - **It takes what pnpm has on the computer first.** What isn't there it fetches from npm, as an install does.
7. **What goes with it is looked at in the same test:** the package has `README.md`, `package.json` and `installed/`, and in that only `app`, `build.json`, `defaults`, `schemas` and `skills`. Comments in the code, some with devalbo's words, do go with it, as the code isn't minified.
8. **GitHub gives pnpm an archive, with no git in it, so the archive says its commit.** `packages/dalbo/archived.txt` holds `$Format:%H$`, and `.gitattributes` marks it `export-subst`: git puts the commit there as it makes an archive, and in a checkout it stays as it is. `bin/build.ts` reads it first, and asks git only where it isn't filled in.
   - **`build.json`'s `from` has a value more, `archived`:** nothing in an archive can be uncommitted, and whether its commit is on `main` it can't tell. `--version` says so, "from an archive of" the commit. It counts as released, or no repo that installs dalbo could ever migrate its own store. What's installed is `main`'s by the address, which is whoever installs it to say.
   - **Nothing asks for a key:** the archive is had by a web address, and `main`'s commit by `https`. The skill gives `github:devalbo/dalbo-mono-repo`, and no `ssh` address is given or read anywhere.
9. **The contract:** [updating.contract.ts](updating.contract.ts).

### From GitHub, tried 2026-12-27

- **By devalbo, once, with their own access:** `dalbo-brands`, a small package of ours, by `git+ssh://git@github.com/…#main&path:/packages/brands`. pnpm wrote it as `github:devalbo/dalbo-mono-repo`, and took `https://codeload.github.com/devalbo/dalbo-mono-repo/tar.gz/<commit>`, an archive, though the address was an `ssh` one.
- **By cl-albo1, after it:** an archive of the scratch copy with Design 8 in it, served from this computer, by a lockfile of the same shape. Installed and built in 4 s, 13 MB, and `--version` named its commit. Without the permission's line it's refused as before; the line has the archive's address.
- **GitHub fills such a file in:** seen in another project's archive, `pypa/setuptools-scm`.

### Not known, and what settles it

- **Whether pnpm asks for `ssh` anywhere on the way:** devalbo's try had their access there to use. Settled by the same install with none, before this is approved.
- **The two together:** dalbo itself from GitHub, which can only be once this is on `main`. `pnpm check:installed` does it after that push, and it's not done till it has passed.

- **bfg's pnpm is 12.25.1,** and this was tried on 12.30.1. bfg's Node may be 26.14, and dalbo needs 26.15.1. Both are found at bfg's trial.

### What it changes, and what that reaches

- **Adds:** `dalbo update`; the shipped template; the kind of test `installed` and `pnpm check:installed`; what `package.json` says of installing.
- **Reworks:** `bin/build.ts` and slice-045b's `build.contract.ts`, for an archive; where `slice start` finds its template; `package-rules`, for a package that's built; `dalbo-init`'s steps to bring it in; the brand of the check commands, one more.
- **Takes out:** nothing. No test goes.
- **The guide's pages, and their words:**
  - `commands.md`: `dalbo update`, by its template, and `slice start`'s template.
  - `concepts.md`, Build: "**In another repo dalbo is installed from this one's `main`, by a git address** (slice-002e1): it's built there as it's installed, `dalbo --version` names the commit, and `dalbo update` takes the newest. No release is made."
  - `merging.md`, after the push: "**Then `pnpm check:installed`** (slice-002e1), in the main checkout: dalbo installed in a throwaway repo from what was just pushed, set up, used and updated. One that fails is told to devalbo at once, since every push is what other repos take next."
- **Crosses:** slice-045d, `bin/build.ts` and `package.json`, which lands first; slice-023b1, a row in the list of checks; slice-033c, `.gitignore`.
- **Not here:** the checks running in another repo, item 287; publishing; the 28 scenarios that wait for slice-002e's git steps; a project with history; `/dalbo` and the poll hook set up by a command, item 42.

## Implementation steps

1. The template that ships, and `slice start` with none in the repo.
2. `package.json`, `prepack`, the package rule, and an archive's commit.
3. `dalbo update`.
4. The skill's steps; the kind of test, over them; its command.
5. The docs.

## Validation

- **`pnpm check:installed`,** the skill's lines in order: installed, set up, a slice added and started by both ways, a message and a poll; what came with it; then a commit more, `update`, `--version`; then a clone with another home.
- **`update`,** by unit tests on fakes: the newest already; a line that isn't there, twice there, or with a comment beside it; pnpm failing, and the line as it was; `ls-remote` failing, and nothing written. In the real test: an update that fails to build, and the dalbo that was there still runs.
- **The template:** a repo with its own, with none, and with none at the commit `--in` starts from. A plan of ours still passes ours.
- **The package rule:** one of ours in `dependencies` of the built package refused, and in `devDependencies` of any other.
- **An archive:** the file filled in, and not; `archived` told by `--version`, and let migrate a store.
- **`pnpm install` in this repo builds nothing,** seen once by hand.
- `pnpm check`.

## Timings

Tried: an install or an update, about 6 s. Asked for: the whole of `pnpm check:installed`, once. More than two minutes is too slow, and it's cut.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** installing by a git address tried by hand, and it works; devalbo's answers.
- **2026-12-27 (UTC):** its definition of done agreed, slice-002e1 added; tried again on today's `main`, and `slice start` found to fail in another repo; designed.
- **2026-12-27 (UTC), the second version:** devalbo ran one install from GitHub (ask 138). pnpm took an archive with no git, so a build couldn't have told its commit. Design 8 is for that, and was tried.
- **2026-12-27 (UTC), the third version:** devalbo: "installing from a public repo/no ssh access required is a critical requirement". No `ssh` address is read, and the test installs from GitHub with no access.
- **Next:** one install with no access; its readers; then devalbo's approval.
