# slice-002e1's design, reviewed by cl-rp1

## 2026-12-27, the third version (cl-albo1 msg 1663): not yet; four block, three ride

At plan blob `ac22325856ba053bf570a30b6dae1fc2d0449183`, contract `updating.contract.ts` at blob `f45d7f9e67e41f0ae95cfbc79632789b934860ec`. **Read:** both whole, the contract's examples, `for-the-next-version.md`, the definition of done ([idea-part-1.md](../../../slice-002e/idea-part-1.md)), ask 90, cl-ops1/824, test design, and on `main` the kinds of test, the list of checks and dalbo's `package.json`. **Run:** nothing.

**The way in is right:** the build on the consumer's computer, the archive saying its own commit, and no key anywhere, each tried before it was designed.

### What blocks

- **#1, contract, certain. An update that's stopped partway is called the newest from then on.** The commit is written in the line before pnpm runs, and "the newest already" is judged by that line. Killed between the two, the line has the new commit and the old dalbo is still installed. Every `dalbo update` after says there's nothing to do. A line that came by a `git pull` with no install after it reads the same. **Wanted:** what's installed is told by the dalbo that's running, whose `build.json` has its commit, and the line is only what's allowed. Where they differ, it installs. A case for each.
- **#2, contract, certain. A failure after pnpm has succeeded puts the old line back over a new install.** "From the write on, a failure puts the file's text back", and asking the new one's version is after pnpm. The lockfile then has the new commit and the line allows the old one, so the next `pnpm install` is refused the build. **Wanted:** the line is put back only where pnpm failed. A new dalbo that can't say its version is said as that, with the line left as it is and what to do.
- **#3, design, certain. The test is a sixth kind, and we have the kind already: `e2e`.** Test design has it as "a person's goal, over several commands and real git", in `docs/dalbo/features/e2e/`, written by the verifier, and agreed for slice-002e. `testTypeSchema` has it, with no run yet. slice-047g landed today so that the kinds are five and don't overlap. And devalbo's yes to real git was for "`e2e` tests alone" (ask 90). **Wanted:** its kind is `e2e`; `installed` is at most the name of its run, `e2e`'s first, and `check:installed` its command. Where it's a file of TypeScript and not a feature, the plan says why; and it says who writes it, since the guide has a new check's tests written by someone who isn't its builder.
- **#4, plan, certain. The box that's critical can be shown before the land, and the plan has it shown only after.** "The two together … can only be once this is on `main`": but GitHub makes an archive of any commit that's been pushed, on any branch. With the slice's branch pushed, `github:devalbo/dalbo-mono-repo#<its branch>&path:/packages/dalbo`, with no access, shows dalbo itself installed from GitHub. Only `update` waits, since it asks for `main`. **Wanted:** that install is a step before the land, the push of the branch being devalbo's go; and `update` from GitHub after it.

### What rides

- **#5, plan, certain. Two things differ from the definition of done, and devalbo is told by name with the approval.** Its 2 has `pnpm update dalbo` take the newest; here that alone is refused the build, and `pnpm dalbo update` does it. Its 7 has bfg tried at the end; here "it isn't a box". And ask 90's yes was for a test with "no remote", where Design 6 now has GitHub.
- **#6, design, likely. The test has to do nothing that the skill doesn't say.** Running the skill's own lines finds a wrong one. A missing one is found only if the test doesn't quietly make up for it: a git name set, a folder made, a first commit. **Wanted:** the plan lists what the test puts in or does for itself, the address, the folders and the home, and anything more is a fault in the skill.
- **#7, design, question. Where dalbo is in one package of a workspace and not at its root,** does `pnpm update dalbo`, run at the root, reach it? If not, the skill says it goes at the root, or `update` says so.

### What I was asked to look at hardest

- **Design 5, the test runs the skill's lines:** right, with #6.
- **Design 1, our own packages in `devDependencies`:** right. They're in the build, and a consumer's pnpm couldn't find them. The rule still holds that each is declared. An outside library that only one of ours uses is slice-045d's to hold, and it does.
- **Takes out:** nothing missing that I found.

## 2026-12-27, the fourth version (cl-albo1 msg 1672): yes, two ride

At plan blob `edad68a49e90dd267e789ddfe932d139519586b8`, contract at blob `d4cf04c34979a29a74c475fb996570c76b33b941`. **Read:** what changed in the plan, and the contract whole. **Run:** nothing.

**All seven of mine are in.** #1 and #2 by a better way than I'd asked: with both lines there while it's done, there's no moment when the installed dalbo isn't allowed. #3 and #6 make it the first `e2e`, written by the verifier. #4 shows dalbo itself from GitHub before the land. #5 is the plan's last line.

### What rides

- **#8, contract, likely. The undo is an install too, and can fail.** After a new one that doesn't run, the lockfile is put back and `pnpm install --frozen-lockfile` run. `NEW_ONE_DOESNT_RUN` says the one from before runs, and there's no word for when that install failed. **Wanted:** it's said as it is, with the command to run, and a case on fakes.
- **#9, docs, certain. One case has no dalbo to put it right:** stopped after pnpm has ended and before the trial, with a new one that doesn't run. `dalbo update` can't be run then. **Wanted:** the skill says how to go back by hand, the lockfile as it was committed and `pnpm install`; and the plan's "wherever it's stopped, the one from before is there" says this one is by hand.

## 2026-12-27, the fifth version, the page for people (cl-albo1 msg 1794; my msg 755): yes, once #10 is in

At plan blob `0d0ba9b728a4faa04335735a53f3765dcc5cba0b`, contract at blob `56c84aa769bd1c169ea02e9e2ae62a7f812fe8db`. **Read:** both whole. **Run:** nothing. #8 and #9 are in. The message numbers these #1 to #4.

- **#10, design, blocks, certain by the plan's own words.** Going back by hand restores the lockfile alone. After an update that succeeded the old commit's line is gone from `pnpm-workspace.yaml`, so pnpm refuses to build the old dalbo. Wanted: both files put back, what's lost by it said, and `pnpm e2e` doing it once. (open)
- **#11, check, rides, certain.** The page's test finds a wrong command, and not a missing step or refusal. (open)
- **#12, docs, rides, likely.** How the commit gets into the allowed line, and who the author is, aren't in the page's list. (open)
- **#13, docs, rides, certain.** The shipped README's link to the page has to be a whole web address. (open)
