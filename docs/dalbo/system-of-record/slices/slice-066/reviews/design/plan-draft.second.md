# slice-066: version control is asked through an interface, and git is behind it

Branch `slice-066-version-control`. Decided by devalbo.

Affects: `packages/version-control` and `packages/version-control-git`, both new; `packages/dalbo`, three programs in its `tests/` too; `packages/limits`; and, in its second part, `packages/brands`, `lint` and `vitest-preset`

**State: the second version, 2026-12-28 (UTC), by cl-albo1, each find of its three readers in it, for them to look at what changed,** read against `main` at `cf563f06`. Its definition of done is agreed. Built after slice-063, and before slice-049.

## Why this slice

devalbo, 2026-12-28: "the version control interface needs to become the "thing other code talks to" and we need to put git behind it so it can't be imported willy nilly". dalbo has the interface, `Code`, since slice-002. But git is started in 18 files, 8 of them in the checks' packages and 3 in dalbo's `tests/`, each with its own way to say it failed. Two more read git's own files. slice-049 cuts dalbo into packages, and each would take its git calls along.

## Interview

- devalbo, 2026-12-28, of what done means: "yes".
- 2026-12-06: "there should be an interface at a higher level that maps to these commands, but the interface should be WAY more intent based, and git just happens to be the store where it resolves".

## Goal

Everything that wants to know what's committed asks in dalbo's words, and one package knows it's git.

## Done when

- [ ] **One package has the interface,** in dalbo's own words, and names no system.
- [ ] **One package has git, and it's the only code that starts it,** but for a line a person typed in a block.
- [ ] **Anything else that starts git, or imports git's package, fails `pnpm check`,** but the one place that puts the two together.
- [ ] **The checks' packages use the same interface.**
- [ ] **Nothing dalbo does changes:** the same git commands are run for each thing asked.

## Design and contracts

### The subslices

Two, each signed by itself. **slice-066,** the two packages, dalbo on them, and the check, with the checks' files on its list. **A second, to be added:** the checks' packages on them, and the list empty. Each has a builder, and a reviewer who isn't the builder.

### The design

Contract: `versionControl.contract.ts`, beside this.

1. **`packages/version-control` has the interfaces,** over `brands` and `facts`, which have the words for a commit, a branch and a path. It starts nothing, and runs in a browser.
2. **`packages/version-control-git` has git,** all that's in `adapters/git/`, `commits/gitCheckpoints.ts`, `gitStatus.ts`, `triedMerges.ts`, the git half of `committedFiles.ts`, and `adapters/node/checkout.ts`. Its first entry is given what runs a program; `./node` runs it itself, for the checks.
3. **Small interfaces, and each user takes what it needs.** `Checkpoints`, `TriedMerges`, `StartLooks` and what makes and finds a slice's branch move as they are. `WorkingFolder` and `History` are new, and take the rest of `Code`.
   - **What's dalbo's own stays in dalbo,** made of what's asked: `landed`, which knows dalbo's folders, and asks `top` first; and `running`, which reads files.
   - **The commit a run is at is asked with nothing started,** `atByFiles`, from git's own files, as `checkout.ts` does today: it's asked on every run, and a process would cost more than the row it's for. `running` is handed it.
   - **`StartLooks` loses `onLine` and `changed`,** being `beenAt` and `WorkingFolder`'s `changed`. `Code.hasUncommitted` goes: nobody asks it.
   - **`runSteps` and `printSteps` stay as well,** in `commands/starting/`: they take a list of steps, whoever made it. git's package makes the list.
4. **What each place asks now, by its new name:**

   | Where                                                     | What it asks                                |
   | --------------------------------------------------------- | ------------------------------------------- |
   | `bin/building/asked.ts`                                   | `changed`, within the lockfile              |
   | `bin/building/here.ts`                                    | `worktrees`, of `StartLooks`                |
   | `bin/run/commitMsg.ts`                                    | `joining`                                   |
   | `bin/run/scrubCheck.ts`, `limits/bin/nodePorts.ts`        | `files`                                     |
   | `brands/bin/printReport.ts`, `vitest-preset`'s `checkRun` | `at`, `changed`, `top`, `onBranch`          |
   | `limits`' `commitMessages`                                | `isWhole`, `headOf`, `sharedHeadOf`, `said` |
   | `lint`'s `codeSmellsDaily` and `countsKeep`               | `at`, `steps`, `textsAt`                    |
   | `vitest-preset`'s `quick`                                 | `partedFrom`, `changedSince`                |
   | `vitest-preset`'s `testsKept`                             | `at`, `changed`, `steps`                    |
   | dalbo's `tests/tags/testTags.ts`                          | `files`                                     |
   | dalbo's `tests/tags/testsKept.ts`                         | `partedFrom`, `changedSince`, `textsAt`     |
   | dalbo's `tests/stress/stress.ts`                          | `at`                                        |

5. **The checks' own reading of git's print goes with it,** as `changedIn` for `quick`, and the log's for the dailies: each is git's form, and its tests go too.
6. **`brands` can't use the interface,** being under it. So `printReport` and `writeReport` are handed it by each of the 19 checkers that call them, in place of asking:
   - **both things they ask,** the commit, and whether anything's changed;
   - **as a function,** called only with `--json`, so a check in words still starts no git;
   - **a throw is caught there, once:** it exits 2, says so, and prints nothing on stdout, as today.
7. **A question that failed throws,** `VersionControlFailed`, git's words in it. A commit that isn't there is `CommitUnknown`, with the commit, from `filesAt` and `textsAt`, as today. What's no failure is said at each: a branch that isn't there, a folder in no checkout. A check that goes on without, as today where it had null, catches it where it asks.
8. **The check, `starts-git`,** in `packages/limits`, as `naked-types` is built. **It looks at every TypeScript file of ours but git's own package and the tests:** each package's `src/`, `bin/` and `shared-test/`, its configs, the root's, and dalbo's `tests/tags/` and `tests/stress/`, which are programs and no tests. The other files under `tests/` are left out: they put a stand-in on the `PATH` by git's name, and make git's files for it. Each of these fails:
   - **a string that is git's name, whole, or a path that ends in it,** in quotes or backticks. A sentence with the word in it doesn't: a refusal may say git.
   - **a string that is a name of git's own files,** whole: `.git`, `commondir`, `packed-refs`.
   - **a shell, whatever it's for,** since its line can start anything: `exec` and `execSync` of `node:child_process`, `shell` given as anything but `false`, and a shell's own name, `sh`, `bash` or `zsh`, as a program. None is used today.
   - **whatever leads to git's package,** by where it leads and not by its name: an import, `import()`, `require`, or `export … from`, by the package's name or by its files. It passes only in the files that put the two together: `dalbo`'s `adapters/node.ts` and `bin/building/asked.ts`, and one file in each of `limits`, `lint` and `vitest-preset`. **Those may import it, and never give it on:** what they export has the interface's types, and an `export … from` it fails there as well.
   - **An exception is a row with why,** `starts-git.approved.json`, devalbo's to approve:

     | Files                                                                                               | Why                                                                                |
     | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
     | `block.ts` and `runBlock.ts` in `commands/cmd/`; `scrub.ts`, `typed.ts`, `usage.ts` in `recording/` | a line somebody typed                                                              |
     | `workspace/shipped/launcher/here.ts`                                                                | it finds the main checkout before any package is installed, so it can lean on none |
     | `commits/checkpoint.contract.ts`                                                                    | it only refuses a path that has `.git` in it                                       |
     | the check's own file                                                                                | it has the names it looks for                                                      |

   - **Those still to be moved are a list that only goes down,** the checks' files, till the second part ends it.
   - **Not seen by it:** a name put together from pieces, which is somebody who means to; and the dailies' scripts on `records`, in Python, which are no package's and run beside dalbo, not in it.
9. **Where two places ask one thing in two ways, one way is kept, and the hand-off says which.** Known now:
   - **A look never holds git's lock.** `checkRun` and the checkpoint ask with `--no-optional-locks`, and the others don't. All that only read ask so from now on.
   - **`main` is asked for in full,** `refs/heads/main`, so a tag of its name is never taken for it.
   - **Files' texts at a commit are asked for all at once,** as dalbo's `testsKept` does, where the smells' daily has a process for each.
   - **A step has all its commit says,** where the log's readers ask for the hash alone, or its subject too.
10. **`limits` and `vitest-preset` come to lean on `facts`,** by the interface, which they don't today. So a change in `facts` runs all their checks again; and each of their tasks names `facts` and both new packages in its inputs, or it would pass from the cache on old code. `taskInputs.test.ts` holds that. **It's timed before the second part starts:** if `pnpm check` after a change in `facts` takes a minute longer than today, `Commit`, `BranchName`, `FilePath` and `FileText` go down to `brands` first.

### Three things done means differently, for devalbo

- **"The one place that puts the two together" is one file in a package,** five in all, each named in Design 8. One for all of them would be a package that every checker leans on, and that leans on git.
- **"The same git commands" is but for Design 9's four.**
- **One file outside git's package still reads git's own files,** the launcher, `launcher/here.ts`: it runs before any package is installed. It starts nothing.

### What it changes, and what that reaches

- **Adds:** two packages, their rows in `PACKAGE_RULES` and `PART_TABLE`; the check and its lists; its row in `CHECK_LIST`.
- **Reworks:** `Code`, taken apart, and the fakes that stand for it; the 13 commands that list files, whose ports are now had by `await`; `printReport`'s callers.
- **Takes out:** each place's own way to start git. **Tests:** they move with what they test, and none goes but where two tested the same thing, each named at the hand-off.
- **Crosses:** slice-064b, whose moves would do much of this by command: if it's there, it's used. slice-060's public reads and slice-062, which use `Code`: after both.
- **Not here:** jujutsu, slice-028's spike. A second package behind the same interface is how it would come.
- **The guide's pages, and their words:** `packages.md`, the two packages' rows. `style-guide.md`: "Ask what's committed through `dalbo-version-control`. Only `packages/version-control-git` starts git; `starts-git` holds it." AGENTS.md, by cl-ops1 at the landing: the same, in a line.

## Implementation steps

1. The two packages, with what moves as it is.
2. `WorkingFolder` and `History`; `Code` taken apart.
3. `starts-git`, its rows and its list.
4. The second part: `limits`, `lint`, `vitest-preset` and `brands`, a commit each, the list down with each.

## Validation

- **The commands given to git, before and after,** by the scripted git the tests have: the same words for each question, but for Design 9's, listed.
- **The interface against a real repo, once,** in the end-to-end test, which may run git: each question of `WorkingFolder` and `History` asked of a repo made for it.
- **Every checker's `--json` on `main`,** before and after: the same but for the times.
- **Planted, and each fails `starts-git`:** `spawn("git", …)`; the name in a `const`; in backticks; `/usr/bin/git`; `execSync("git status")`; `spawn` with `shell: true`; `spawn("sh", …)`; `.git` read; git's package by its name, by its files, by `import()`, by `require`, and given on by `adapters/node.ts`; one in `tests/tags/`, and one in a package's config. **And each passes:** a refusal that says "git failed"; a test's stand-in.
- **A file in conflict:** `files` gives it once. **A branch that isn't there, a folder in no checkout, a commit that isn't there:** each answers as the contract says.
- **A checker where git can't say:** exit 2 with `--json`, nothing on stdout; in words, no git started.
- **A change in `facts`, and one in each new package:** each task that leans on it runs, and none passes from the cache.
- **No network and no lock:** `index.lock` there, every read answers.
- `pnpm check`.

## Timings

The `limits` and `lint` checks, `pnpm quick` and `dalbo slices`, before and after, three times each. `pnpm check` after a change in `facts` (Design 10). None starts git more often than it did. The commit hook, since it's run at every commit: no more than 50 ms slower.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** added; what done means agreed; moon's interface looked at, in `idea.md`; drafted.
- **2026-12-28 (UTC):** read by cl-vk7, cl-rv1 and cl-rp1. The second version: `has`, `hashOf`, `textsAt` and `atByFiles`; a step's words; three programs under `tests/`; what gets past the check; git's own files; `printReport` handed a function; the lean on `facts`.
- **Next:** they look at what changed; then devalbo's approval, and its second part added.
