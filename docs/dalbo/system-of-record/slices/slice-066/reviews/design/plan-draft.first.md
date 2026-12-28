# slice-066: version control is asked through an interface, and git is behind it

Branch `slice-066-version-control`. Decided by devalbo.

Affects: `packages/version-control` and `packages/version-control-git`, both new; `packages/dalbo`; `packages/limits`; and, in its second part, `packages/brands`, `lint` and `vitest-preset`

**State: drafted 2026-12-28 (UTC), by cl-albo1, for its readers,** read against `main` at `824fe408`. Its definition of done is agreed. Built after slice-063, and before slice-049.

## Why this slice

devalbo, 2026-12-28: "the version control interface needs to become the "thing other code talks to" and we need to put git behind it so it can't be imported willy nilly". dalbo has the interface, `Code`, since slice-002. But git is started in 15 files, 8 of them in the checks' packages, each with its own way to say it failed. slice-049 cuts dalbo into packages, and each would take its git calls along.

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
2. **`packages/version-control-git` has git,** all that's in `adapters/git/`, `commits/gitCheckpoints.ts`, `gitStatus.ts`, `triedMerges.ts` and the git half of `committedFiles.ts`. Its first entry is given what runs a program; `./node` runs it itself, for the checks.
3. **Small interfaces, and each user takes what it needs.** `Checkpoints`, `TriedMerges`, `StartLooks` and what makes and finds a slice's branch move as they are. `WorkingFolder` and `History` are new, and take the rest of `Code`.
   - **What's dalbo's own stays in dalbo,** made of what's asked: `landed`, which knows dalbo's folders; and `running`, which reads files.
   - **`runSteps` and `printSteps` stay as well,** in `commands/starting/`: they take a list of steps, whoever made it. git's package makes the list.
4. **What each place asks now, by its new name:**

   | Where                                                     | What it asks                                  |
   | --------------------------------------------------------- | --------------------------------------------- |
   | `bin/building/asked.ts`                                   | `changed`, within the lockfile                |
   | `bin/run/commitMsg.ts`                                    | `joining`                                     |
   | `bin/run/scrubCheck.ts`, `limits/bin/nodePorts.ts`        | `files`                                       |
   | `brands/bin/printReport.ts`, `vitest-preset`'s `checkRun` | `at`, `changed`, `top`, `onBranch`            |
   | `limits`' `commitMessages`                                | `isWhole`, `headOf`, `sharedHeadOf`, `said`   |
   | `lint`'s `codeSmellsDaily` and `countsKeep`               | `at`, `steps`, `textAt`                       |
   | `vitest-preset`'s `quick` and `testsKept`                 | `partedFrom`, `changedSince`, `changed`, `at` |

5. **The checks' own reading of git's print goes with it,** as `changedIn` for `quick`, and the log's for the dailies: each is git's form, and its tests go too.
6. **`brands` can't use the interface,** being under it. So `printReport` is handed what says the commit, by each of the 19 checkers that call it, in place of asking.
7. **A question that failed throws,** `VersionControlFailed`, git's words in it. A check that goes on without, as today where it had null, catches it where it asks.
8. **The check, `starts-git`,** in `packages/limits`, as `naked-types` is built. In every package's `src/` and `bin/`, but git's own:
   - **a string that is `git`, whole,** fails. A sentence with the word in it doesn't: a refusal may say git.
   - **an import of git's package** fails but in the files that put the two together: `dalbo`'s `adapters/node.ts` and `bin/building/asked.ts`, and one file in each of `limits`, `lint` and `vitest-preset`.
   - **Both kinds of exception are a row with why,** `starts-git.approved.json`, devalbo's to approve. For a line somebody typed: `block.ts` and `runBlock.ts` in `commands/cmd/`, `scrub.ts`, `typed.ts` and `usage.ts` in `recording/`.
   - **Those still to be moved are a list that only goes down,** the checks' files, till the second part ends it.
9. **Where two places ask one thing in two ways, one way is kept, and the hand-off says which.** One is known: `checkRun` and the checkpoint ask with `--no-optional-locks`, so that a look never holds git's lock, and the others don't. All that only read ask so from now on.

### Two things done means differently, for devalbo

- **"The one place that puts the two together" is one file in a package,** five in all, each named in Design 8. One for all of them would be a package that every checker leans on, and that leans on git.
- **"The same git commands" is but for Design 9,** a read that takes no lock.

### What it changes, and what that reaches

- **Adds:** two packages, their rows in `PACKAGE_RULES` and `PART_TABLE`; the check and its lists; its row in `CHECK_LIST`.
- **Reworks:** `Code`, taken apart; the 13 commands that list files, whose ports are now had by `await`; `printReport`'s callers.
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
- **Planted, and each fails `starts-git`:** `spawn("git", …)`; the name in a `const`; an import of git's package, one by `import()` too. A refusal that says "git failed" passes.
- **No network and no lock:** `index.lock` there, every read answers.
- `pnpm check`.

## Timings

The `limits` and `lint` checks, `pnpm quick` and `dalbo slices`, before and after, three times each. None starts git more often than it did. The commit hook, since it's run at every commit: no more than 50 ms slower.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** added; what done means agreed; moon's interface looked at, in `idea.md`; drafted.
- **Next:** its readers; then devalbo's approval, and its second part added.
