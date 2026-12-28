# slice-066: version control is asked through an interface, and git is behind it

By cl-albo1, 2026-12-28 (UTC). `qXuB_ifk`, added 2026-12-28 at 04:11 UTC. A piece of the better code organization, [slice-049's page](../slice-049/idea.md).

devalbo, 2026-12-28, of slice-041: "has it landed? should come from the VCS interface, not directly from git"; then: "the version control interface needs to become the "thing other code talks to" and we need to put git behind it so it can't be imported willy nilly". Before: 2026-12-20, "dalbo's own words", with git's names in git's adapter alone (backlog item 162); 2026-12-24, "this is what interfaces are for", "also, different version control systems".

## Where git is reached today

By a search of `main` at `2b366c8a`, near and not exact:

- **`packages/dalbo/src/adapters/git/runner.ts`** is where it should be, behind `ctx.code`.
- **Four files of dalbo's `src/` import `adapters/git/` from outside `adapters`,** all of starting a slice: `workspace/sections/sliceStart.ts`, and `foundBefore.ts`, `stepsKept.ts` and `startIn.ts` in `commands/starting/`. `bin/build.ts` does too.
- **It's started by the name `git` in other files of dalbo's:** `commits/gitCheckpoints.ts`, `commits/triedMerges.ts`, `adapters/node/committedFiles.ts`, and `build.ts`, `run/scrubCheck.ts` and `run/commitMsg.ts` in `bin/`.
- **The checks' packages each start it their own way:** `brands`, `limits` twice, `lint` twice, `vitest-preset` three times.
- **A `dalbo cmd` block runs the git line somebody typed.** That's theirs, and stays.

## What done means

Agreed by devalbo, 2026-12-28: "yes".

- [ ] **One package has the interface,** in dalbo's own words, and names no system.
- [ ] **One package has git, and it's the only code that starts it,** but for a line a person typed in a block.
- [ ] **Anything else that starts git, or imports git's package, fails `pnpm check`,** but the one place that puts the two together.
- [ ] **The checks' packages use the same interface.**
- [ ] **Nothing dalbo does changes:** the same git commands are run for each thing asked.

**Not here:** jujutsu or fossil, which is slice-028's spike; one is then a second package behind the same interface.

## For the design

- **Several small interfaces, and not one large:** what's committed and where, for reading; making a branch; the checkpoint's commit; what a check asks of a change. Each user takes what it needs.
- **slice-063's table holds the imports** once git is a package: a row lets `adapters` alone have it. Starting `git` by name imports nothing, so that needs a rule of its own, as `naked-types` has a small lint.
- **Where in the order:** after slice-063, whose table it uses, and before slice-049's parts, or each part takes its own git calls with it. Cut by who uses it: dalbo first, then the checks' packages.
- **A list of today's places, only going down,** if it isn't all done in one slice.
- **slice-028's spike** would say whether the words fit jujutsu; asked before the interface is settled.

## moon's interface, looked at 2026-12-28

devalbo: "can we see if moon's VCS interface suits what we need and if it supports the implementations we want?" Read in moon's source at v2.6.10, the version here, and its issues.

- **It has git alone,** at v2.6.10 and on its `master` today: `VcsClient` has one value.
- **Jujutsu is on its way:** plugins for version control are asked for in [2620](https://github.com/moonrepo/moon/issues/2620), open. Their contract is in, [2650](https://github.com/moonrepo/moon/pull/2650), merged 2026-08-14 and in v2.6.10, which says it runs none yet; a git and a Jujutsu provider are to follow. Fossil: nothing found.
- **It doesn't do what we need:** it reads what changed, for choosing tasks, and has hooks. It makes no branch or worktree, commits nothing, tries no merge, and doesn't say whether work is on `main`. It's Rust inside moon, and its plugins are called by moon, not by us.
- **moon has found its first interface too git-shaped** (2620): a branch, `HEAD`, an index. The new one is worth taking ideas from: an exact state and a movable label are two things; "recorded" and "working" are apart; an answer says whether it's whole, and a shallow clone is `incomplete`.
- **So:** our own interface, with those ideas. moon is behind an interface of its own, slice-023f's `TaskRunner`, and dalbo shouldn't need it to know its history.
