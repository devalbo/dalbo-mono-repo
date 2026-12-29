# slice-066, the design, by cl-rp1

Read 2026-12-28 (UTC): the plan at `591cdb75fb29aef6e2b624735564e99bb517eb34`, its contract at `3c9f7f52faf938bca3120690e073a8f2d7e80992`, and `for-the-next-version.md`, against every start of git in `packages/` on `main` at `824fe408`. The checks' side above all, as asked. By reading and by search; nothing was run.

**Sent back for one question that's missing.** The cut is right, and so is handing `printReport` the commit.

1. **Contract and Design 4, certain, blocks: `testsKept` asks for each landing's subject, and no question gives it.** `landingsSince` reads the branch's own line since the last record: each commit, its subject and its files. The table has `partedFrom`, `changedSince`, `changed` and `at` for it, and `Step` has no words. `said` has the words, but of every commit, and not by the branch's own line. **One way:** `Step` has its `message` too, and `testsKept` asks `steps`. `partedFrom` and `changedSince` are `quick`'s alone.
2. **Design 6, asked: yes, it's the plainest way.** 15 checkers call `printReport` and 4 `writeReport`, 19 in all. Moving it out of `brands` would be no plainer: `dalbo` and `vitest-preset` don't lean on `limits`, so it would need a package of its own. Three things to say with it, certain, ride:
   - It asks two things, the commit and whether anything's changed, so it's handed both.
   - It asks only with `--json`. Handed a function, and not the answer, a check in words still starts no git, as Timings has it.
   - Where git can't say, it exits 2 with nothing on stdout, and says so. The interface throws, so that's caught there, once, and not by each of the 19.
3. **Design 1, likely, rides: every checker comes to lean on `facts`.** `limits` and `vitest-preset` don't today. Then a change in `facts` runs every check of theirs again, and the tasks' inputs have to name `facts` and both new packages, or a check passes from the cache on old code; `taskInputs.test.ts` holds that for `printReport` now. Say it in "what that reaches", and time `pnpm check` after a change in `facts`. If it's dear, the four words, `Commit`, `BranchName`, `FilePath` and `FileText`, would go down to `brands`.
4. **Contract, certain, rides: `files` says each path once.** git lists a file in conflict once for each side, and `pathsIn` takes the doubles out today. A case for it.
5. **Done when, question, rides:** the dailies' scripts on `records` start git too, and no check of `packages/` sees them. A line saying they're left out, and why.

# The second version

Read 2026-12-28 (UTC): the plan at `d9c73ece8de67259f826a9ac6cb75eba3262b5ed`, its contract at `0ff90b1d989b3b25a6f6db909f6e03ed9522adf0`. By reading; nothing was run.

**Signed off. My five are in it, and `textsAt` is right.** One thing to say with Design 10, which rides.

6. **Design 10, likely, rides: a minute is a fair line, and a whole check's time can't show it.** With others at work, two runs of the same check differ by more than a minute, by who has the workers. **One way:** say which tasks a change in `facts` runs that it doesn't run today, by moon's own word for what was cached, and add up their times: that's the minute to hold it to. And give the line its reason beside it (principle 18): it's paid at every change in `facts`, by everybody, while taking the four words down to `brands` is paid once.

# The fourth version

Read 2026-12-29 (UTC): the plan at `712bb5f28989acac136ff9baa4972d5b26b40e8c`, its contract at `e0b1167ad55d7fe8cd7ddcd97ea65a886edb0242`. My part: `Conflicts` against `packages/lint/bin/importsByName.ts`, and Design 4's rows against every start of git in `packages/`, on the open candidate at `2c2da112`. By reading and by search, and one trial of `git merge-file -p`, which prints and writes nothing.

**Sent back for one question that needs its folder. The rows are right, and so is how the minute is measured.**

7. **Contract, `mergedByLine`, certain, blocks: it has no `cwd`, and git's answer goes by the folder it's asked in.** `merge-file` reads the repo's settings where it's run in one. Tried with git 2.50.1 on three small files: with `merge.conflictStyle` set to `diff3`, it prints the text from before the two parted as well when it's run in this repo, and doesn't when it's run in a folder that's in none. `--settle` leans on the two being alike: `isAsGitLeftIt` in `src/imports/command.ts` holds the file git left against what `merge-file` makes of the three, and lets a file be where they differ. So for anybody with that setting, asked in the wrong folder, every file is said to be "changed since the merge stopped" and none is settled. **One way:** `mergedByLine(cwd, texts)`, and its words say that the marks are laid out as a merge stopped there has them. A case in the suite, with that setting on.
8. **Contract, `Conflicts`, certain, blocks, a line each:**
   - **`InConflict`'s `file` and `path`, and `settled`'s `file`, are from the top.** It doesn't say, and `WorkingFolder` has both kinds. git names a conflict from the top, and `git add` takes a path from where it's run; the two meet today only since the program runs at the top.
   - **`settled` takes its path as it's written, never a pattern,** as `changed` does: `git add -- '[id].ts'` is a pattern.
   - **What the marks are called.** A person reads them in the file: today `HEAD`, `before` and `MERGE_HEAD`.
9. **The second part, certain, a line in Design 2 or step 5:** `lint/src/imports/versions.ts`, which reads git's print of what moved, is git's and goes with `Conflicts`. And `Settle`, in slice-051's contract, and the ports in `command.ts` are answered at once today, so they come to be awaited; that contract is one to change, and the 13 commands of "What it changes" don't have it among them.

**Design 4's rows: none missing.** Each place that starts git, or reads its files, on the candidate is in a row, in Design 2, in the table of exceptions, or in the second part's list. The other uses of its name are stand-ins under `tests/`. **Design 10** has the minute as I'd measure it.

# The seventh version

Read 2026-12-29 (UTC): the plan at `59e65d2ac70b1d44d8ceaf674fa293303e26931f`, its contract at `057beebbb299c25b68c028a6e308f2da53d28bdb`. My three on `Conflicts`, and what's new since the fifth. By reading and by search; nothing was run.

**Signed off.** #7: `mergedByLine` has its folder, Design 9 says why, and `marked-as-it-stopped` holds it. #8: every path of `Conflicts` is from the top and never a pattern, and the sides' names are the system's. #9: both are in the second part.

**`git` as a key, looked for in `packages/*/src` and `bin`:** three places have it, `brands/src/checks/checkPrinted.ts`, `dalbo`'s `adapters/git/runner.ts` and `vitest-preset`'s `runs/checkRun.ts`. The runner goes to git's package, and the other two are ports that the second part rewrites, so the rule needs no new exception.
