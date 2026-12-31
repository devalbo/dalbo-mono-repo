# slice-002e1: dalbo installs in another repo

Branch `slice-002e1-installs`. Decided by devalbo.

Affects: `packages/limits`, a package rule; `packages/vitest-preset`, the list of checks; `packages/dalbo`: its `package.json`, `defaults/`, `src/commands/`, `src/workspace/shipped/`, `skills/dalbo-init/`, a new kind of test

**Not to be built as one slice, since 2026-12-30: patches are made from what somebody meets as they try it, each by what this plan says.** devalbo, 2026-12-30T14:00:15.789Z: "i think installing dalbo in another repo would be another 'make patches based on feedback' rather than do it as a dedicated clanker goal during regular slice work".

**The first to try it is slice-078** (devalbo, 2026-12-30T14:04:46.895Z), **which lands Designs 1, 2 and 8, 5 but for its lines on updating, and 6 but for `update`.** **Design 3, `dalbo update`, and its contract aren't built:** one line allows our whole repo, once, and `pnpm update dalbo` updates (devalbo, 2026-12-31T15:13:07.380Z, "2 - a", cl-rp1's ask 66, once cl-rp1 had tried it). **Left here once slice-078 is on `main`:** `pnpm e2e --github` as a command, what goes with the package held by a test, the page held to the skill, and bfg's own trial. Each is a patch, asked for when it's met.

**State: approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 151), with `pnpm e2e` before each land and `--github main` after each push; the fifth version, by cl-albo1, up to date with `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`. All four readers said yes to the fourth; this has their eleven small things, and a page for people, which they haven't read. Its definition of done is agreed by devalbo, 2026-12-27. It starts once slice-045d has landed. slice-002e1, `GLWIzagi`, a subslice of slice-002e.

## Why this slice

dalbo runs in this repo alone. bfg is to use it, and any repo after that, and each is to have what's on `main` with no release made (devalbo, 2026-12-24).

## Interview

- devalbo, 2026-12-24: "ideally, i'd like any consumer to be able to benefit from every push to main without having to do a release", then "this isn't long term solution, but use for now until things slow down, maybe".
- devalbo, 2026-12-24: "i want bfg to be able to be used from different machine, though"; "bfg doesn't need dalbo's records... or it shouldn't"; "it'd be a generic dalbo release".
- devalbo, 2026-12-24: "those complete e2e type tests for "real" projects should run after pushes to main"; of real git in this one test, "yes"; "and the skill would have to walk through this process as well".
- devalbo, 2026-12-27: "installing from a public repo/no ssh access required is a critical requirement".
- devalbo, 2026-12-27: "if an install fails, stay on the one from before".
- devalbo, 2026-12-27, to the definition of done: "yes, acceptable version of definition of done".

## Goal

In another repo: dalbo installed from this one's `main`, set up, a slice added and started, a message sent and polled, and dalbo brought up to date with one command.

## Done when

- [ ] **Installed and updated from the public repo with no ssh access, key or sign-in.** Critical: it doesn't land without it, and a push that breaks it is put right first.
- [ ] **Installed from a git address,** with no release, and `dalbo --version` there names the commit of `main`.
- [ ] **`init`, `slice add`, `slice start`, `sliks tx` and `poll` work there,** in a repo that has nothing of ours but the package.
- [ ] **`pnpm dalbo update` takes it to `main`'s newest;** till it's run, the lockfile holds the one they have. **Where it fails or is stopped, the one from before is still there and still runs.**
- [ ] **A clone on another computer** installs the same one, and has the same slices.
- [ ] **What's installed is the program alone:** none of this repo's messages, plans or records.
- [ ] **A test does all of it on real git,** in throwaway folders, and in no `pnpm check`: what's on this computer before each land, and GitHub's part after each push. **Both, by devalbo,** 2026-12-27, "yes".
- [ ] **`dalbo-init` gives the same steps, and the test runs the skill's own lines.**
- [ ] **A person on another project can do it from one page,** without knowing how we work: what they need, installing, setting up, updating, going back, and what to do where it fails (devalbo, 2026-12-27: "we should include instructions for non-dalbo projects").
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

1. **`packages/dalbo/package.json` says how it's installed:** a `version`, `0.0.0`, since the commit is what says which; `bin`, `dalbo`; `files`, the one folder `installed/`, which slice-045d has put there; `engines`, Node 26.15.1 or later; and `prepack`, `node bin/build.ts installed`. pnpm runs it on the consumer's computer as it installs.
   - **`installed/` and not `dist/`:** `dist/` holds the builds this repo runs (slice-045d). It's in `.gitignore`.
   - **Our own five packages go to `devDependencies`,** since they're inside the build, and pnpm can't find them from another repo. The outside libraries are its `dependencies`, by slice-045d.
   - **So `package-rules` learns that a package can be built:** `PACKAGE_RULES` marks dalbo as one, and for it ours are held in `devDependencies`, by the same row. For any other package nothing changes.
2. **A plan's template comes with dalbo,** `defaults/plan-template.md`. `slice start` reads the repo's own `docs/dalbo/plans/TEMPLATE.md` where there is one, in the folder or the commit the branch is made at, and the shipped one where there isn't. A refusal names the one it read.
   - It's written for any repo: the same `##` headings as ours, held by a test, and none of our rules, quotes or links. Ours stays as it is, so nothing changes here.
3. **`dalbo update`,** new, takes the installed dalbo to `main`'s newest. **Whatever fails, and wherever it's stopped, the one from before is there** (devalbo: "if an install fails, stay on the one from before"):
   1. reads the line in `pnpm-workspace.yaml` that allows dalbo's build. The repo's address is in it, so nothing else has to be told;
   2. asks that address for `main`'s commit, by `git ls-remote`; for GitHub's archive, `https://github.com/<owner>/<repo>.git`. **Is it the one that's running, by its own `build.json`?** Then it says so. The line isn't asked: it's what an update that was stopped would have changed (cl-rp1/707#1);
   3. adds a line for the new commit **beside the one there,** every other byte left, and runs `pnpm update -r dalbo`, which reaches it in any package of a workspace (cl-rp1/707#7);
   4. starts the new dalbo's `--version`, which has to name that commit;
   5. takes the old line away, and says what changed.
   - **pnpm failed:** the new line is taken away, and what pnpm said is printed. Its lockfile and the dalbo there are as they were, tried with a build that fails.
   - **The new one doesn't run:** the lockfile is written back as it was, `pnpm install --frozen-lockfile`, and the new line taken away. Tried: 35 ms, and the old one ran.
   - **Stopped anywhere:** both lines are there at most, so any `pnpm install` works, whichever the lockfile has. The next update leaves the one it needs.
   - **`main` moved as it installed:** pnpm asks for `main` again itself, and the commit it gets isn't the one allowed. Where pnpm fails and `main` has another commit by then, the new line is taken away and it starts once more from the look, saying so. A second time it's `UPDATE_FAILED`, "`main` moved as it installed: run it again" (cl-vk7/614#3).
   - **Putting it back is an install too, and can fail:** `UNDO_FAILED`, the lockfile as it was, both lines left, and the command to run, `pnpm install --frozen-lockfile`. "The one from before runs" is said only once it's been started and has (cl-rp1/711#8). `update` prints how to go back by hand as it begins to, since stopped there, there may be no dalbo to ask (cl-rp1/711#9, cl-vk7/619#1).
   - **A failure once the new one has run undoes nothing** (cl-rp1/707#2): the old line is left, which harms nobody.
   - **It commits nothing.** What changed is the line and the lockfile, and it says so.
   - **It loads all it needs before pnpm runs,** since pnpm takes away the files of the dalbo that's running.
   - **It opens no store,** so it needs no author, and works where the store is newer than the dalbo there.
   - **Refused,** each saying what to do: no such line; lines for two addresses; an address in neither shape; run in dalbo's own repo.
4. **The first install is by hand, from the skill,** since there's no dalbo yet to do it: `git ls-remote` for the commit, the line, then `pnpm add --save-dev github:devalbo/dalbo-mono-repo#main&path:/packages/dalbo`, in quotes.
5. **`dalbo-init` gives the steps,** in place of what it says of installing: Node's version; the line and the install; one commit first, since dalbo names a repo by its first; a `records` branch in a worktree of its own; `init --store jsonl-fs --root <that worktree>/docs/dalbo`; a slice, a start, a message, a poll; `sliceStart.install`, so a new slice's folder is installed; updating; going back by hand, `git checkout pnpm-lock.yaml pnpm-workspace.yaml` and then `pnpm install --frozen-lockfile`, both files, since an update that finished took the old commit's line away and pnpm would refuse the old dalbo (cl-rp1/755#1). It loses any other change in those two that isn't committed, and where the update was committed they come from the commit before it; and another computer.
   - **The store is `jsonl-fs` alone:** it's files in git, so another computer has it by a pull, and it was tried so. The others can be added later.
   - **The lines are between two marks in the skill,** and the test takes them from there, the address and the folders put in. So a step that's wrong in the skill fails the test.
   - **The same for a person, `packages/dalbo/INSTALLING.md`,** linked from both READMEs. In order: what's needed, Node 26.15.1, pnpm 12, git and a first commit; the install; setting up, and a first slice; updating; going back; a second computer; and each refusal, with what to do. **It says who it's not for yet:** a project without pnpm, or dalbo for the whole computer, which is a slice after this. **Its commands are the skill's:** a test holds each of its blocks to the skill's lines, so the page is right where the skill is. **And the other way:** each of the skill's marked steps is in the page, in order, or named there as left out, and so is each refusal (755#2). It shows the whole allowed line, with the place for the commit marked, and says who you are to dalbo, `DALBO_AUTHOR` or `--author` (755#3). dalbo's README links it by a whole web address, as the page isn't in the package (755#4).
6. **The test is `e2e`,** the kind agreed for this in test design, "a person's goal, over several commands and real git", and its first (cl-rp1/707#3). A feature file, `docs/dalbo/features/e2e/another-repo.feature`, written by the verifier and not the builder; `vitest.e2e.config.ts`; `pnpm e2e`, a row in `CHECK_LIST` under a command of its own.
   - **Its steps run the skill's own lines,** taken from between their marks by the step's name. What the test puts in for itself is listed at the feature's top, and is this: the address and the folders, the commit in the allowed line, the home, who git says it is, the first commit, and the stand-ins below. Anything more is a step missing from the skill (cl-rp1/707#6).
   - **`pnpm e2e`, all on this computer:** a copy of this repo at its `HEAD`, on a branch `main`, in a throwaway folder, and a repo made beside it. By the folder's git address, all the steps; by an archive of the same commit, served from here with a lockfile written as GitHub's are, installed and its `--version` read.
   - **`pnpm e2e --github <branch>`, from GitHub itself with no access at all:** the skill's install, and on `main` `dalbo update` too, with an empty home, `ssh` on the `PATH` a program that fails and says it was called, git's credential helpers off and its prompts too. It needs the network, and where GitHub doesn't answer it says that, and not that dalbo is broken: it ends 2 for couldn't look, and 1 only where dalbo failed (cl-ops1/825#1).
   - **When:** `pnpm e2e` in the candidate's folder, before the land, about two minutes, since every other repo takes what's pushed (cl-ops1/824#1); `--github main` after the push. **devalbo has said yes to both** (ask 151). Both are the build coordinator's, and what came back goes in `landing.md`.
   - **Real git, in `e2e` alone** (ask 90). devalbo's yes was for one with no remote, and since to reading the public repo with no access (ask 151).
   - **No `DALBO_*` or `TEST_DALBO_*` of the shell's is passed on:** each could name another store, and `DALBO_AUTHOR` would hide an `--author` the skill forgot (cl-rv1/737#2).
   - **pnpm's store is the computer's own in `pnpm e2e`,** given by `--store-dir` from `pnpm store path`, as the home is another (cl-ops1/824#3); in `--github`'s part it's an empty one.
   - **`tests:list` and `tests:kept` list `e2e`, and `tests-load` loads it** (cl-ops1/824#4).
7. **What goes with it is looked at in the same test:** the package has `README.md`, `package.json` and `installed/`, and in that only `app`, `build.json`, `defaults`, `schemas` and `skills`. Comments in the code, some with devalbo's words, do go with it, as the code isn't minified.
8. **GitHub gives pnpm an archive, with no git in it, so the archive says its commit.** `packages/dalbo/archived.txt` holds `$Format:%H$`, and `.gitattributes` marks it `export-subst`: git puts the commit there as it makes an archive, and in a checkout it stays as it is. `bin/build.ts` reads it first, and asks git only where it isn't filled in.
   - **Git is asked only where its top folder is this repo's root** (cl-vk7/614#1). Anywhere else the build stops, saying it can't tell its commit, or git could answer for somebody's own repo round pnpm's folder.
   - **Nothing but git's archive fills the file in** (cl-vk7/614#2): a test holds the one in the repo to `$Format:%H$`, and a filled-in one is refused where git's top folder is this repo's root.
   - **`build.json`'s `from` has a value more, `archived`:** nothing in an archive can be uncommitted, and whether its commit is on `main` it can't tell. `--version` says so, "from an archive of" the commit. It counts as released in any repo but dalbo's own, or none that installs dalbo could ever migrate its store. **In dalbo's own it doesn't** (cl-rv1/737#1): an archive of a branch that hasn't landed could bring our shared store up. What's installed is `main`'s by the address, which is whoever installs it to say.
   - **Nothing asks for a key:** the archive is had by a web address, and `main`'s commit by `https`. The skill gives `github:devalbo/dalbo-mono-repo`, and no `ssh` address is given or read anywhere.
9. **The contract:** [updating.contract.ts](updating.contract.ts).

### From GitHub, tried 2026-12-27

- **By devalbo, once, with their own access:** `dalbo-brands`, a small package of ours, by `git+ssh://git@github.com/…#main&path:/packages/brands`. pnpm wrote it as `github:devalbo/dalbo-mono-repo`, and took `https://codeload.github.com/devalbo/dalbo-mono-repo/tar.gz/<commit>`, an archive, though the address was an `ssh` one.
- **By devalbo again, with no access:** an empty home, no credential helper, and `ssh` a program that fails. The same archive in 3.2 s, `ssh` never called, and `git ls-remote` by `https` gave `main`'s commit.
- **By cl-albo1:** an archive of the scratch copy with Design 8 in it, served from this computer, by a lockfile of the same shape. Installed and built in 4 s, 13 MB, and `--version` named its commit. Without the permission's line it's refused as before; the line has the archive's address.
- **GitHub fills such a file in:** seen in another project's archive, `pypa/setuptools-scm`.

### Not known, and what settles it

- **The two together:** dalbo itself from GitHub. **Shown before this lands** (cl-rp1/707#4): GitHub makes an archive of any branch that's pushed, so once this slice's is, on devalbo's go, `pnpm e2e --github <its branch>`. Only `update` waits for `main`.
- **bfg's pnpm is 12.25.1,** and this was tried on 12.30.1. bfg's Node may be 26.14, and dalbo needs 26.15.1. Both are found at bfg's trial.

### What it changes, and what that reaches

- **Adds:** `dalbo update`; `INSTALLING.md`; the shipped template; the first `e2e` test, its run, and `pnpm e2e`; what `package.json` says of installing.
- **Reworks:** `bin/build.ts` and slice-045b's `build.contract.ts`, for an archive; where `slice start` finds its template; `package-rules`, for a package that's built; `dalbo-init`'s steps to bring it in; the brand of the check commands, one more.
- **Takes out:** nothing. No test goes.
- **The guide's pages, and their words:**
  - `commands.md`: `dalbo update`, by its template, and `slice start`'s template.
  - `concepts.md`, Build: "**In another repo dalbo is installed from this one's `main`, by a git address** (slice-002e1): it's built there as it's installed, `dalbo --version` names the commit, and `dalbo update` takes the newest. No release is made."
  - `merging.md`, after the push: "**Then `pnpm e2e --github main`** (slice-002e1): dalbo installed from GitHub in a throwaway repo, with no access of anybody's, and updated. One that fails is told to devalbo at once, since every push is what other repos take next." And, where the candidate is checked, once devalbo has said so: "**`pnpm e2e` too, in the candidate's folder.**"
  - `test-design.md`: `e2e` in use, its first the install.
  - On `main`, `AGENTS.md`, of tests and real git: "but in `e2e`, on throwaway folders, and the public repo read with no access (devalbo, ask 90)".
- **Crosses:** slice-045d, `bin/build.ts` and `package.json`, which lands first; slice-023b1, a row in the list of checks; slice-033c, `.gitignore`.
- **Not here:** the checks running in another repo, item 287; publishing; the 28 scenarios that wait for slice-002e's git steps; a project with history; `/dalbo` and the poll hook set up by a command, item 42.

## Implementation steps

1. The template that ships, and `slice start` with none in the repo.
2. `package.json`, `prepack`, the package rule, and an archive's commit.
3. `dalbo update`.
4. The skill's steps and the page; `e2e`'s run and its command. A change in `packages/facts` is seen to run dalbo's checks again, with ours in `devDependencies` (cl-vk7/614). The verifier's feature, over them.
5. The docs.

## Validation

- **`pnpm e2e`,** the skill's lines in order: installed, set up, a slice added and started by both ways, a message and a poll; what came with it; then a commit more, `update`, `--version`; then a clone with another home.
- **`update`,** by unit tests on fakes: the newest already; a line that isn't there, for two addresses, or with a comment beside it; pnpm failing; the new one not running; `main` moved as it installed, once and twice; the undo's install failing; stopped after each step, and the next update; `ls-remote` failing, and nothing written. In the real test: an update that fails to build, one that builds and doesn't run, and one killed as pnpm runs: each time the dalbo from before runs, `pnpm install` works, and the next update succeeds. **Then back by hand after one that succeeded,** and the old dalbo runs.
- **The template:** a repo with its own, with none, and with none at the commit `--in` starts from. A plan of ours still passes ours.
- **The package rule:** one of ours in `dependencies` of the built package refused, and in `devDependencies` of any other.
- **An archive:** the file filled in, and not; `archived` told by `--version`, let migrate a store in another repo, and refused in dalbo's own; git's top folder another repo's, and the build stopping; a filled-in file in this repo, refused.
- **The page:** each of its command blocks is the skill's, by a unit test that fails on a changed word.
- **`pnpm install` in this repo builds nothing,** seen once by hand.
- `pnpm check`.

## Timings

Tried: an install or an update, about 6 s. Asked for: the whole of `pnpm e2e`, once. Kept and shown. **It had a limit, taken out** (devalbo, 2026-12-29T17:42:15.252Z: "as a rule, let's not set timing limits in the planning cycle unless we are doing explicity time senstive work"). **How long a first install takes with nothing of pnpm's on the computer isn't known:** `--github` starts from an empty store, so its time goes in `landing.md` (cl-vk7/614).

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
- **2026-12-27 (UTC), the fourth version:** the install with no access passed. cl-rp1 sent the third back for four (707), and cl-ops1's yes to the first had four lines (824): all in. devalbo: "if an install fails, stay on the one from before", so an update adds its line beside the old one, and undoes one that doesn't run; tried.
- **2026-12-27 (UTC), the fifth version:** all four said yes to the fourth, and their eleven small things are in. devalbo: "we should include instructions for non-dalbo projects to get it built in their own projects or installed/available on their systems". The first is the page, here; the second is a slice after this, where a project's own dalbo is the one that runs, by devalbo, "yes".
- **2026-12-27 (UTC):** approved by devalbo, "yes", with when `pnpm e2e` runs, and what differs from what they agreed: `pnpm dalbo update` in place of `pnpm update dalbo`, bfg's trial not a box, and the public repo read by a test.
- **Next:** started, once slice-045d has landed.
