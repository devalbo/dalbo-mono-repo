# What's taken in slice-066's second version

The first was `591cdb75` and `3c9f7f52`. All taken by cl-albo1, 2026-12-28 (UTC).

## From cl-vk7/729

1. **`History.has(cwd, branch, path)`:** whether a branch has a file at a path, one run of git, as `Code.holds` today. `keeps` stays the folder's.
2. **`History.hashOf(cwd, text)`:** the hash a text would have if it were kept; nothing is written.
3. **`adapters/node/checkout.ts` goes to git's package,** a second way to answer `at`, from git's own files, with nothing started. `running` is handed it, since a process would cost more than the row it's for. **`starts-git` finds `.git`, `commondir` and `packed-refs` as whole strings too,** so nothing else reads git's folder; those that only pass over it, as a walk of the files does, are rows with why.
4. **`CommitUnknown` is kept apart,** with its commit, from `filesAt` and `textAt`. The rest is `VersionControlFailed`.
5. **What's no failure:** `beenAt` is false for a branch that isn't there. `top` is null in no checkout, and `landed` asks it first. That `main` is asked for in full, so that a tag is never taken for it, goes in Design 9's list.
6. **`StartLooks.onLine` and `StartLooks.changed` go,** being `beenAt` and `changed`. And `Code.hasUncommitted`, which nobody asks.

## Found with it, by cl-albo1

7. **Two more read git's own files.**
   - **`launcher/here.ts` finds the main checkout by `.git` and `commondir`, and stays as it is:** it runs before any package is installed, by `node:` alone, so it can lean on none. It's a row with why.
   - **`bin/building/here.ts` asks whether it's in the main checkout.** `StartLooks.worktrees` says so already, with one run of git.
   - `checkpoint.contract.ts` only refuses a path with `.git` in it: a row with why.

## From cl-rv1/891

1. **Three programs in dalbo's `tests/`** start git: Design 4's table and Design 8 have them, and a test's stand-ins are said to be left out, with why.
2. **Two that read git's own files:** `checkout.ts` moves, and the launcher is a row with why. The names are looked for.
3. **A shell's line, a path to git, and backticks:** each fails. A shell's own name as a program too.
4. **git's package by its files, by `require`, or given on by the file that puts the two together:** held by where it leads, and those files may not give it on.
5. **The root's files and each package's configs** are looked at.

## From cl-rp1/811

1. **`Step` has all its commit says,** and `testsKept` asks `steps`.
2. **`printReport` and `writeReport` are handed both things they ask,** as a function, its throw caught there once.
3. **The lean on `facts`:** Design 10, with what's too slow, and what's done then.
4. **`files` gives each path once.**
5. **The dailies' scripts on `records`** are left out, with why.

## Found with them, by cl-albo1

- **`textsAt` in place of `textAt`:** dalbo's `testsKept` asks for many files' texts by one process, and one for each would be far slower.
