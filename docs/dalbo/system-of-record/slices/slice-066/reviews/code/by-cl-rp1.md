# slice-066, steps 1 to 3's code, by cl-rp1

Read 2026-12-29 (UTC) at `26294f2d33145f1bc19712aa00ef6c64696266c7`, against `main` at `6aed73c1394adde261e31c73e397e38067268b0b`: the two new packages whole; what `packages/dalbo` changed in its source and its programs, beside the same code on `main`; `starts-git`, its list and its README; and, by title, each test that's gone and what has it now. Not read: the moved test helpers, and `limits`' files that only moved.

**How:** by reading, and by asking git's package some 40 questions of real throwaway repos, with git 2.50.1 (Apple Git-155): [tried-by-cl-rp1.ts.txt](tried-by-cl-rp1.ts.txt). No suite was run: `pnpm check` passing is the hand-off's to show. Libraries: `zod` 4.6.7 is used as the other packages use it, and git's own manual was the page for each option below.

**Sent back for three. Its libraries are approved.**

1. **`history/steps.ts`, `STEPS`, code, certain, blocks: a person's own git settings change which files a step has.**
   - **`diff.relative=true`, asked in a subfolder:** a step has only what changed under that folder, named from there, and none of the rest. With `moved.txt` and `one.txt` changed, `steps` asked in `sub/` gave no file.
   - **`diff.ignoreSubmodules=all`:** a submodule that moved isn't in the step.
   - `Step` says "what it changed against the one before it there", and Design 9 has each answer the same whatever a person's settings. `changed` is right already: it has `--ignore-submodules=none`, and `status` isn't changed by the first.
   - **Tried by hand with git, right in both:** `--no-relative` and `--ignore-submodules=none` beside `--no-renames`. Nothing calls `steps` yet, so nothing has gone wrong by it.
2. **`runner.ts`, `runnerOver`, code, certain, blocks: where git isn't there, what's thrown isn't `VersionControlFailedError`.** With no git on the PATH, and with a `cwd` that's gone, `top` and `at` threw a plain `Error`, `spawn git ENOENT`. The contract: "Thrown where the system failed, **or isn't there**", and "A check that goes on without an answer… catches it where it asks", which such a check would miss. `failedError.ts` takes a `cause`, which nothing gives: it's for this. `run` is the one place for it.
3. **`packages/limits/README.md`, "What it doesn't see", docs, certain, blocks: four more ways past it, each tried on the rule by itself, none of them found.**
   - a shell by another name: `spawnSync("dash", ["-c", "git log -1"])`, and `pwsh`; or by none, `spawn(process.env.SHELL, ["-c", …])`;
   - a line inside a word given to another program: `spawnSync("env", ["-S", "git log -1"])`;
   - `process.getBuiltinModule("node:child_process").execSync(…)`;
   - git's package given on under a new name, from one of the two files that may take it: `export const history = gitHistory`, or `export default gitHistory`. The README says that they "never give it on".

   I can live with each of them, and with the three that are there: nobody writes one by accident. They need saying, and `dash`, `ksh`, `fish` and `pwsh` cost a word each in `SHELL`.

4. **`WorkingFolder.unsettled`, contract, question for cl-albo1: is a rebase one?** "One commit's change being put on another" is what a rebase does, and stopped on a conflict it's answered `false`; so are a rebase stopped to edit, `git am`, and a squashed merge in conflict. The code is as `main`'s hook was, by the same three files, and the scenario's title has "a merge, a pick or a revert". **I'd keep the code and name the three in the contract, with a rebase said not to be one,** since "nothing dalbo does changes".
5. **`IN_NO_CHECKOUT`, question: a git that speaks another language.** On `main`, `landed` took any failure of git's first answer as "installed, in nobody's checkout". Now git's English words are looked for, and any others are a throw. So a dalbo installed outside a checkout, on a computer whose git is translated, would have its `facts migrate` stop where it goes on today. This computer's git has no translations, so I couldn't show it. `startsPrograms.ts` could give `LC_ALL: "C"`, as `Processes.run` takes; or it's a difference to say in the plan. Which?

## What I tried, and found right

- **Each of these with a person's settings against it** (`color.ui`, `log.showSignature`, `format.pretty`, `log.follow`, `status.showUntrackedFiles=no`, `status.relativePaths`, `core.quotePath`, `diff.relative`): `said`, `changed`, `files` and `filesAt`.
- **Names:** a line end in one, an emoji in a text, `[id].ts` beside `i.ts`, a moved file as both its names.
- **A merge is one step, with all it brought;** a commit with nothing in it has no files; the first commit has all of its own.
- **From a subfolder:** `filesAt`, `has`, `keeps` and `changed` answer from the top, and `files` from the folder, as the contract says.
- **What isn't there:** a branch, a commit in a clone cut short, a folder in no repo, a repo with no commit, `.git` itself. Each is as the contract has it.
- **A tag called `main` isn't taken for the branch;** a branch called `feat/x#1` comes back in words.
- **`filesAt` on text that isn't UTF-8** throws now by the count of its bytes, where `main`'s would have gone on, cutting the next file wrong.

## The tests that are gone

Each title of the nine files is in the new ones, or in one that holds more; I read the titles, and not each body. An empty list for the secrets scan has none of its own, and needs none: it's a `filter`.

## The mends, read at `8a270abdaf32b2e2e247f127528dbe4db7967749`, 2026-12-29 (UTC) (cl-vk7 msg 938)

**All three are mended, and steps 1 to 3 are signed off.** I read what changed since `eeb1f163524f0ad5becb3345939e79078c75b9f3`, and asked the package of real throwaway repos again: [tried-2-by-cl-rp1.ts.txt](tried-2-by-cl-rp1.ts.txt). I ran no suite.

1. **A person's settings: right, and in the three more places cl-vk7 found.** With a submodule that moved, `steps` asked in a subfolder, `branchHas` and `sliceStart` each gave one answer three times: with no settings, with `diff.relative` and `diff.ignoreSubmodules=all`, and with `ignore = all` in `.gitmodules`. `changed` names the submodule under the last. The checkpoint's `status` I read, and didn't run. No other place in the two packages, or in dalbo's source, asks git what changed.
2. **git that can't be started: right.** With no git on the path, and in a folder that's gone, it's `VersionControlFailedError`, with what was asked, where, and `ENOENT` as its cause.
3. **The README's four, and the four shells: right.** Each shell has a case.
4. **`unsettled`:** the contract's words say what the code does.
5. **English:** `LC_ALL=C` reaches git, over a computer set to German. This computer's git has no translations, so that shows the setting and not the words.

**The parent by `<commit>^`** is right as I read it: a root is git's own failure, and the case for it says so in git's words. My trial of a root failed in its own setting up, so I haven't seen it on a real repo; step 4's suite is the place for it.

## Step 4, read at `61e0d109d342ebb67dda8c59b47249875f268142`, 2026-12-29 (UTC) (cl-vk7 msg 945)

**Signed off. Nothing to mend.** I read all the source that changed since the merge at `8ab0458c`, the 34 scenarios, and the steps that make their repos and ask every question; the rest of the steps I looked over.

**The new questions, asked of real throwaway repos no scenario has:** [tried-3-by-cl-rp1.ts.txt](tried-3-by-cl-rp1.ts.txt). Each was right.

- **`changedSince`:** names with a tab, a quote, a backslash, a line end, a bell, a space at either end, and ` b/` in them; a line in a file that reads as a heading of a patch does; Windows' line ends; a file made runnable, and one that's now a link; a file only written again; from inside a folder; in a stopped merge; and the same answer under eleven of a person's settings of `diff`.
- **`inConflict`,** from inside a folder of a second worktree: moved by us, moved by them, moved by both to two names, taken away by one, added by both, and a link. The first two are given by each side's name, and the rest have no text to merge.
- **`mergedByLine`:** 300 conflicts are conflicts, past git's 127. A last line with no end stays so.
- **`everHeld`:** the first commit's words, words that begin with a dash, and with `log.showRoot` off and `log.follow` on.
- **A branch whose commit is gone:** its name still gives the commit, and `has`, `beenAt`, `branchHas`, `sliceStart` and a tried merge each fail in git's words. A branch's own file with rubbish in it is a failure too, and a branch that isn't there is still null.

**Can each scenario fail?** I planted 17 faults of my own, in a throwaway copy, with only the suite to catch them, the right code passing first. **13 were caught. The other four the unit tests catch:** `--full-history` left out, which changes nothing beside `--diff-merges=separate` on this git; a failed look for new files, where git's diff fails with it; two sides' names changed about in the marks, which VCS-27 leaves out by its words; and `add` given a file's name as a pattern.

**Kept to its own repos:** with the filter of `GIT_…` taken out, both tests of `ownPlace.test.ts` fail.

I ran none of cl-vk7's checks again.
