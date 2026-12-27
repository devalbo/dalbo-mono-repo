# slice-047a: one list of the checks

Branch `slice-047a-check-list`. Decided by devalbo.

Affects: `packages/vitest-preset`: `src/daily/`, `src/quick/tasks.ts`, `bin/`; the root's `package.json`; the README, `AGENTS.md`; the guide's concepts

**State: approved** by devalbo, 2026-12-26 (UTC): "yes", to the plan at blob `3b6b7deb2bcb8681b1895b8e79b5621f4c403dd3`, `checkWords.contract.ts` at `ca778a67dc01c88efa85cce2d93befe5b0dd2953` and `checkList.contract.ts` at `46a0817cbb776c38eb7c6be73c02c7120b40daf1`, to start once slice-031h2 is on `main`. **Amended since, Design 11, approved by devalbo the same day:** "yes", at plan blob `f7c0228587fb06c9439bd5ac81081d03a0218f9b` and `checkList.contract.ts` `22888bbfe94c7560a57cd96779742e9fbf6400a5`. By cl-albo1, up to date with `main` at `2a13ca37cbfe963a7d1241dbfb4cca05f543b585`, slice-031h2 landed. Its id is `OAjp13JK`.

## Why this slice

Which checks `pnpm check` runs is written twice in `package.json`, twenty names each on one line; `quick` and `daily` each have a list of their own; and the names are a fifth. What a check is for is in none. slice-038a's test finds where they disagree. This leaves one, so they can't.

## Interview

- devalbo, 2026-12-24: "yes, slice/design to bring stages concept over, but i'm willing to formalize checks/organization while it's open"; "yes, avoid duplicate definitions with the check".
- devalbo, 2026-12-23: "we should be ok with refactoring code and tests relentlessly... just not at the same time".
- devalbo, 2026-12-26: "yes", to [the definition of done](idea.md).
- devalbo, the same day, of the list itself: "i want to review the list of check types, as well as make sure they are all branded types/enums"; "what's under review?" as "a way to organize thinking about code vs. folder/package layouts vs. the whole repo"; "thoroughness", "what level of risk is acceptable when transitioning between process stages?"; then "i like frameworks 1 and 3 in terms of decisions about what and when to run".

## Goal

As agreed, [whole](idea.md): somebody can look in one place to see every check there is, what it's for, and which of `pnpm check`, `check:all`, `quick` and `daily` run it. To add a check, they add it there, and can't forget to say when it runs. A row of it:

```ts
{ name: "doc-links", for: "each link in the docs goes somewhere", underReview: "whole-repo", heldTo: "fixed-rule", runs: ["check", "check:all", "quick"] },
```

## Done when

- [x] Each of the four commands, and `pnpm stress`, starts the checks it started before, compared by name; so does each with a word typed after it, as `pnpm check --force`. `pnpm check:all --cached` starts the same without moon's `--force`.
      _Shown by:_ each command of `main` and of the branch run with a moon that stands in, its words compared, the story's last entry; `moonStart.test.ts`, `checkProcess.test.ts`.
- [x] A made-up check that doesn't say when it runs doesn't compile; one that's in the list and in no moon file, or in a moon file and not the list, fails a test by its name.
      _Shown by:_ `checkRows.test.ts`, "a row"; `devChecks.test.ts`, DEVCHECK-02.
- [x] A check can't say the daily runs it without the kind of test, or the other way about: neither compiles. A name twice, a kind in two rows or in none, `stress` run by another row, and `scenarios` and `scenarios-whole` changed about each fail a test, by the row.
      _Shown by:_ `checkRows.test.ts`, "a row", "the daily's kinds" and DEVCHECK-04; `devChecks.test.ts`, DEVCHECK-03.
- [x] No check's name is in what a script of `package.json` has moon run but `stress`'s, and `DAILY_TASKS`, `QUICK_TASKS` and `DEV_CHECK_TYPES` aren't written out anywhere.
      _Shown by:_ `devChecks.test.ts`, DEVCHECK-03, "a command that isn't the one that reads the list"; under `packages/` the four are only named, in the contract's comments, and written out nowhere.
- [x] `pnpm check` stopped by a SIGTERM leaves no moon and no suite running, and its exit isn't 0.
      _Shown by:_ this slice's own check stopped while its scenarios ran, 2026-12-26 23:40 UTC: 33 programs under it, none left after 0.4 s, exit 1; `checkProcess.test.ts`, "told to stop".
- [x] A failed check ends `pnpm check` and `check:all` with an exit that isn't 0, and moon's own words are shown as they are now.
      _Shown by:_ `checkProcess.test.ts`, "ends as moon does where a check failed"; moon has the terminal itself, `stdio: "inherit"`, as before.

## Design and contracts

### The subslices

None: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **The list is [checkList.contract.ts](checkList.contract.ts), with its rows,** in the words of [checkWords.contract.ts](checkWords.contract.ts). `DevCheckType`, the daily's kinds and quick's own three come from it. **Each row says what's under review and what its result is held to,** and `THOROUGHNESS` says, for each command, the step it comes before and what can still be wrong. Each set of words is a brand over an enum, so a command isn't taken for a check of the same name.
2. **`check` and `check:all` are a command of ours,** `packages/vitest-preset/bin/check.ts`, started through slice-031h2's `checkRun.ts` as each of the five is (`checkRun.ts check -- node …/bin/check.ts check`), so the run keeps its row in the shared record. It has moon run what the list says, in moon's own words as today: `moon run :typecheck …`; for `check:all`, with `DALBO_TEST_RUN=whole` and `--force`. What's typed after either goes on to moon, last, as pnpm does now. **`--cached` is ours and isn't passed on** (cl-ops1/740#1): a lander runs the full check from the cache where its tree is one that passed ([merging](../../../../guide/processes/merging.md) 3), which was `check:all`'s line without its `--force`. **A run from the cache is kept in slice-031h2's record as `check:all:cached`,** by `checkRun.ts`, or it would pass there for a whole check that took a minute (cl-rp1/640#2). moon's output goes straight to the terminal, and its exit is the command's; where a signal ended it, 1.
3. **`quick` runs the rows that say so.** Today a new check in `check` is in `quick` unasked; from now its row says. What `check` runs and `quick` doesn't, `quick` names, as today, but the unit tests, which it has in part.
4. **`daily` runs the rows that name it,** each with its kind, stress last and by itself, as now.
5. **slice-038a's problems, afresh.** Gone, since they can't happen: `check:all` without what makes it whole, and a script naming no check, but in `stress`'s, which still names its own. **A check never run could still happen** (cl-vk7/558#1, cl-rp1/638#1, cl-rv1/678#2), so the daily and its kind are one word now, and a test holds `stress` to the one row and that row to its script. Kept: a task not listed, a check with no task, where each runs against `dev-checks.json`, one in `check` or `check:all` alone but the scenarios' two, a script with moon in it that nothing looks at, and **`wrong-scenarios`**, held against the rows: the two changed about would have a candidate checked on one store. **New:** `check`, `check:all`, `quick` or `daily` in `package.json` that isn't its command, in the form `checkRun.ts` gives it. **The rows are held by one test:** each parsed by its schema, no name twice, and each kind in one.
6. **What moves isn't also changed:** no check, no moon task and no approved list. The tests that change are those of the lists that go.
7. **Two things slice-047's outline had here are left to the slice that reads them:** each check's stage, slice-047b's, and its approved list, slice-047d's. Here nothing would read them, so nothing would show one was wrong. Each is a field more on a row. **What's under review and what it's held to are here, though no command reads them:** they're for whoever reads the list, which is what it's for. A test holds the second: a check has `approved-list` where its moon task names an `*.approved.json`, and nowhere else.
8. **What the names get wrong is left as it is here,** since nothing runs differently: `seams` going into `integration` (devalbo: "yes"), and `contract`, a step of `quick`, leaving the list, are [a subslice after this one](../slice-047/kinds-folded.idea.md).
9. **slice-023h's list of our checkers stays its own:** two on it, `lint-dailies` and `dead-code`, aren't checks. Its test ties the two by `DevCheckType`, which this keeps by name.
10. **The list is of moon's tasks.** slice-047f's `tests-kept` isn't one: it's a part of `quick`, and has no row till it's a check of its own ([the matrix](../slice-047/matrix.idea.md)).

11. **An amendment, 2026-12-26, two things found by its readers after the approval:**
    - **A stop is passed on** (cl-rv1/690#1). `checkRun.ts` passes a SIGTERM to the one program it started, which is moon today and `bin/check.ts` after this. So `check.ts` passes it on to moon, waits for moon to end, and ends as Design 2 says; without it, moon and its suites run on with nobody there. A test stops it and looks for what's left running.
    - **No smell's count rises** (cl-vk7/573#2). Three constants of `checkList.contract.ts` have a type in place of `as const`: `EVERY`, `FULL` and `THOROUGHNESS`. The list keeps its own, since `DevCheckType` is made from its names. No row, word or type that's read changes.

### Tried

The list's names beside `main`'s, by `trial.ts`, 2026-12-26, slice-031h2 landed:

| Command     | `main` at `2a13ca37` | In the list | In one and not the other |
| ----------- | -------------------- | ----------- | ------------------------ |
| `check`     | 25                   | 25          | none                     |
| `check:all` | 25                   | 25          | none                     |
| `quick`     | 23                   | 23          | none                     |
| `daily`     | 6                    | 6           | none                     |
| `stress`    | 1                    | 1           | none                     |

Nothing is there that the list hasn't. **The contract check passed with the two contracts given together,** since one imports the other; given `checkList.contract.ts` alone it can't find `checkWords.contract.ts`, which is the checker's fault and not the contract's (cl-vk7/563#1). A row with no `runs`, with an empty one, and with a command there isn't were each refused by the compiler.

### What it changes, and what that reaches

- **Adds:** the list, `bin/check.ts`, and `--cached`.
- **Reworks:** what `quick`, `daily` and slice-038a's test read; `stressApart.test.ts`, below; the tests of `DAILY_TASKS` and `QUICK_TASKS`, which hold the same of the list.
- **Takes out:** the names in `package.json`'s two scripts; `DEV_CHECK_TYPES`, `DAILY_KINDS`, `DAILY_TASKS` and `QUICK_TASKS` as written; and the tests of two problems that can't happen now, a script of `check`'s naming no check and `check:all` not whole, whose job the compiler and `MoonStartOf`'s own tests have.
- **Reaches:** every hand-off, candidate and landing, by `pnpm check` and `check:all`: the commands are typed the same, and print the same but for the order of the names. **`packages/dalbo/tests/unit/docs/stress/stressApart.test.ts`** finds `pnpm check`'s tasks in `package.json`, to keep stress out of them: it reads the list, whose file goes in the inputs of `dalbo`'s `coverage` and `quick-unit`, or it would pass from the cache. **slice-047c's `kindsNoCheckRuns`,** which `tests-load` goes by, reads `pnpm check`'s names in `package.json` too: it reads the list, and that file goes in the inputs of `tests-load`; a test that it still loads stress alone. **slice-031h2's case 65,** in `packages/shared-dalbo-folder/tests/integration/cases/commands.test.ts`, runs the five scripts in a made-up repo: `bin/check.ts` and the list have to be in that repo, and it's run before the hand-off (cl-rp1/640#1).
- **Crosses:** slice-031h2, which starts the five scripts through `checkRun.ts` and adds two checks, `one-way-to-home` and `vitest-configs-by-preset`; slice-047f, in `quick` and in `package.json`.

**Started once slice-031h2 was on `main`,** or the five scripts are merged twice, and its list is held to `main` again that day.

## Implementation steps

1. The list, with `DevCheckType`, the daily and `quick` reading it.
2. `bin/check.ts`, the two scripts, and the problems afresh.
3. The docs: the README; `AGENTS.md`'s line on `pnpm check`, which lists the checks again and will point to the list; the concepts; on `records`, the style guide's "How it's run", which lists them too, six short, and says a check is added in three places; and merging 3's words for the full check from the cache.

## Validation

`pnpm check`. **By the reviewer, before and after:** in a throwaway clone, each of the five commands run with a stand-in in the place of `node_modules/.bin/moon`, since pnpm puts that folder before the rest of `PATH`. It writes down every word it's given and `DALBO_TEST_RUN`, and passes a `query` on to the real one, which `quick` asks first. At the commit the branch began from and at the head: the names compared as sets, and every other word as it is, so `--force` and `whole` are seen to be there. And `check:all --cached`. And `check` once with a stand-in that fails, and once stopped while it runs.

## Timings

What `pnpm check` takes with everything cached, before and after: over a second more is too slow. The builder times it.

Taken 2026-12-26 by cl-vk7 in this worktree, `main`'s command line and this one by turns, three times each, on the same 70 tasks, 68 cached, load 13 to 16: **2.6, 2.7 and 2.3 s before; 2.7, 2.6 and 2.4 s after.** No slower.

## Verification record

| Step   | Commit     | Verified by                | Came back                              |
| ------ | ---------- | -------------------------- | -------------------------------------- |
| 1 to 3 | `d0622ec1` | cl-vk7, whole `pnpm check` | passed: 70 tasks, 49 cached, 15 m 34 s |

## What went differently from the plan, and why

- **A stop is sent to moon's whole group, and not to the program started** (Design 11). The `moon` on the PATH is a small program that starts the real one, and a SIGTERM to it alone left the real moon and its task running, tried 2026-12-26. So `bin/check.ts` starts it as a group of its own, sends SIGTERM, a Ctrl-C and a closed terminal to all of it, and waits till it's empty. **`stress` and `daily` have the same fault still:** no Done-when asks for them (cl-vk7/585): backlog item 322, by cl-albo1/1594.
- **`packages/lint`'s `ownRepo.test.ts` read the names in `package.json` too,** which Reaches hasn't. It reads the list, and its inputs name it.
- **`never-run` is `stress`'s alone, and has a problem beside it, `stress-names-another`,** in place of `script-names-no-check`: its script's names are held to the rows that say `stress`, either way.
- **Two words of the contract's copy in the code:** `moonWordSchema`'s brand is `MoonStartWord`, since `packages/lint` has a `MoonWord`, and `FULL` has a comment, `distinct set:`, that `closed-sets-spelled-once` asks for. No type is changed.
- **`stress`'s script is held to one form, whole,** and another script is found by any word of moon's, not `run` and `exec` alone. Before, `stress` with `|| true` after it, or only printed, agreed with everything; so did a script with `moon check --all`. Found by planting what switches a check off, and another way of writing what's read, once everything else was built.
- **`dev-checks.json` has two rows further down,** in the list's order. Nothing in them is changed.

### Tests gone, by `pnpm quick`'s own list against `main` at `d2df25e0`: 20, and 49 added

- **What they tested can't happen now:** a name changed in `check`'s script, or in every script and moon file but the list; `moon exec` in `check`'s script; `check:all` without `--force`, or without `DALBO_TEST_RUN=whole` (3). `package.json` has no names, and a script that isn't its command is refused whole. What `check:all` is started with has `moonStart.test.ts`.
- **The same, now said of the rows:** `check` and `check:all` told apart, and the scenarios' two (7), in `checkRows.test.ts`; a check no script runs, and the ones `daily` and `stress` run, in DEVCHECK-03.
- **Only named anew:** a name the list hasn't, added to moon's files; the inputs named; another script with `moon run` or `moon exec` in it (2).

### For the guide, as it lands

- **The style guide's "How it's run":** "`pnpm check` runs, through moon, every check whose row in `packages/vitest-preset/src/daily/checkList.contract.ts` says so, and passes only if all do." in place of its first sentence. And "**A check is added in two places, and a test holds them to each other** (slices 038a, 047a): its row in that list, which says what it's for and when it runs, and its task in moon's files." in place of the three.
- **Merging 3, the full check from the cache:** "`pnpm check:all --cached`" in place of "`check:all`'s line in `package.json` without its `--force`".

## Closeout

## Retro

## Review

## The story so far

- **2026-12-26 (UTC):** its definition of done agreed by devalbo, the first by the idea stage. Designed by cl-albo1, and tried against `main` and slice-047c.
- **2026-12-26 (UTC), the second version:** devalbo went through the list. What's under review, what a result is held to, and each command's risk are in; every set is branded. What was talked over is in [for-the-next-version.md](for-the-next-version.md).
- **2026-12-26 (UTC), the third version:** the first was sent back by all four, and what they found is in: a daily check that no daily ran, by three of them; the scenarios' two changed about; slice-031h2 in the same scripts; the full check from the cache; a stand-in that would never have been called.
- **2026-12-26 (UTC), agreed:** a yes from cl-ops1 (745), cl-rv1 (683), cl-vk7 (563) and cl-rp1 (640), at plan blob `bf60daf3`, words `60a5ca9b` and list `46a0817c`. What rode is in: `checkRunSchema`, a name slice-031h2 has, is `runByCommandSchema`; a cached full check is told apart in the record; two more readers of the scripts are in Reaches. Brought up to date with `main` at `597d1daa`.
- **2026-12-26 (UTC), approved by devalbo:** "yes".
- **2026-12-26 (UTC), amended,** Design 11: a stop passed on to moon, and three constants typed, from cl-rv1's and cl-vk7's reading of slice-047b.
- **2026-12-26 (UTC), the amendment approved by devalbo:** "yes".
- **2026-12-26 (UTC), held to `main` again** at `2a13ca37`, slice-031h2 landed: the list and the five commands are the same, by name.
- **2026-12-26 (UTC), built by cl-vk7:** the list, the command, and the docs. Each of the five commands was run on `main` and on the branch with a moon that stands in, some with a word typed after: the names are the same, and every other word. `quick`'s tasks are the same 71, and the 7 it leaves out. 30 faults planted, one at a time: 21 caught at once, six once `stress`'s script and moon's other words were held, two more at once. One isn't held: a row that says `quick` alone runs it, since the list is where that's said. `main` merged in at `d2df25e0`, slice-047f landed.
- **Next:** cl-rp1's review.
