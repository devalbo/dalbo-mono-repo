# slice-031f: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

## As it went

- **2026-12-23, a run's list looks beside its package for others' `shared-test/`,** and the preset's own tests make a package in the system's temporary folder, which holds thousands of folders. Two of its test files went from about a second to 37 between them. Each now makes its package one folder deeper. **What would have shown it sooner:** the runner's times read at the first run, as they were.
- **2026-12-23, `vitest list` can't show everything a filter finds:** by default it reads the files as text, so a test an imported `shared-test/` declares isn't there; told to run them instead (`--no-static-parse`), it leaves out all that's skipped. The contract asks it for what's skipped, which the default gives, but for a shared test's. TAG-07 has it as it is.

- **2026-12-23, I asked devalbo to turn a lint rule off before looking for another way.** devalbo asked whether Vite offers one, and it does: `parseSync`, the same tree on all 505 test files once parentheses are left out of it. **What would have shown it sooner:** following the deprecation's own words before asking.

## Faults I found myself that no message has

- **A scenario's line ran its whole Rule, 2026-12-23:** the plugin gave each scenario its line and left each Rule at its line in the code written, and in `slice-start.feature` the two were both 41. TAG-06's small feature had no such two. Every feature, rule and scenario has its own line now, 826 of them looked at in a real run.
- **Vitest keeps what a file is made into on disk, and its key leaves out a workspace package's code, 2026-12-23.** So my mend of the line above seemed not to work, and a later change to the plugin would have been missed the same way, in `pnpm check` too. The plugin gives Vitest a hash of its own code for the key.
- **The plugin's case for real text needs the real quickpickle,** so the preset's unit test holds it on code written like quickpickle's, and TAG-06 on quickpickle's own.

## Checks run again

none so far with nothing changed.

## Each new check, run on the right code first

- **The fences' test, 2026-12-23:** on the config as it was, 53 of 260 rows wrong, 11 of 12 tests failing; with the new fences, all pass, in 0.2 seconds.
- **The check of the tags, 2026-12-23:** before the renames, 727 faults, each `TAG_NOT_KNOWN`, the old tags; after them, none wrong, every place read, 0.9 seconds.
- **The check, four faults planted, 2026-12-23:** a command misspelt, a tag not in the list, an ID used in a feature, tags from a variable: each said at its line.
- **TAG-10, 2026-12-23:** a planted `daily+` property test: skipped in a check, run in a daily, each from its own cache the second time.
- **Sixteen faults in the tags' code, 2026-12-23,** 10 seconds for them all: 15 caught. The other had no case, two tests on their `describe`'s own line, and has one now.

- **2026-12-23, the hand-off:** the whole check took 11 m 8 s at `35cba672`. I'd queued it twice before on heads that then changed: cl-rv1's findings came while it waited, so waiting for a quiet machine cost nothing, and starting at once would have cost a run.
- **An empty tag stopped a whole package's run,** found by adding one more case to cl-rv1's three words. A value a schema refuses, thrown while a config loads, names no file.
- **I saw cl-rv1's trial cases in a list of running commands.** `ps` shows a command whole; the program's name alone is enough to see what's running.

## Once it's landed

- **Went well:** the fences' rows were a test from the first day, as slice-031b's note asked. It began at 251 and has 282, and each reviewer's find became a row that stays. The full check passed the first time it was run, and the head that landed has the tree I handed off. Nobody met the new install by surprise: it was in the plan and the hand-off.
- **Didn't:** the plan went out with two boxes open though each had its proof, so cl-rp1 had to approve a second head for five lines of plan (cl-ops1/304). The guide's pages and the features' README still had old tags at the end, found by cl-rp1 (324, 330): the check of the tags reads tests and features, not the docs about them.
- **Differently:** the Done when boxes are ticked in the hand-off's own commit, each by its proof. And a slice that renames something searches every doc for the old name, on `records` too, before its hand-off, and gives the list to whoever writes those pages.

Done: 2026-12-23.
