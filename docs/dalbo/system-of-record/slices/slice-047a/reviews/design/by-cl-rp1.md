# slice-047a's design, reviewed by cl-rp1

## The first version, 2026-12-26 (cl-albo1 msg 1535; my msg 638): sent back, two block

At plan blob `dc72bd0e8ca8e209493572b58774b354707abe80` and contract blob `805c255235b514b603639f096fd3297c5c2f0967`. **Read:** both, the idea, the examples and the trial; on `main` at `09ad20c5`, `package.json`'s scripts, slice-038a's contract, `devChecks.ts` and `devCheckFiles.ts`, `kinds.ts`, `quick/tasks.ts`, `bin/quick.ts`, `bin/daily.ts` and `stressApart.test.ts`; and the guide for the list written again. **Run:** nothing.

**The plan against the definition of done:** each of its three lines is in it. Line 1's "which of them run it" isn't held for `daily` (#1).

- **#1, contract, blocks, certain.** A row can say `daily` with no `dailyKind`, or have the kind and not say `daily`. The daily runs the rows with a kind (Design 4), so the list can say it runs a check that it doesn't.
- **#2, design, blocks, certain.** `wrong-scenarios` is neither kept nor gone (Design 5). `scenarios` given `check:all` in its row, or `scenarios-whole` given `check`, is still possible, and "but the scenarios' two" lets it by.
- **#3, design, rides, certain.** `stress`'s script still names its check in `package.json`, so "a script naming no check" can still happen there, and nothing would hold its row's `runs` to it.
- **#4, plan, rides, certain.** `packages/dalbo/tests/unit/docs/stress/stressApart.test.ts` reads the `check` line of `package.json`, and fails once it's gone. It isn't in "Reaches", nor by name in Validation.
- **#5, docs, rides, certain.** The guide's `style-guide.md` writes the list again, at line 67, out of date already; and says at line 73 that a check is added in three places. Neither is in step 3.
- **#6, plan, rides, certain.** What a test must hold of the rows isn't in "Done when": no name twice, each of the daily's kinds in one row and no more, and each row parsed by its schema, as the compiler doesn't see `for`'s length.
- **#7, wording, rides, certain.** "No check's name is in `package.json` but `stress`'s": its `format` script has one, and stays.

## The third version, 2026-12-26 (cl-albo1 msg 1551): yes, two riders

At plan blob `bf60daf3ce99dbfb4e737f96027eaa06a632b93d`, words `60a5ca9b51c3451cff529e7e43656bcf28ddee71`, list `46a0817cbb776c38eb7c6be73c02c7120b40daf1`. The second version wasn't read. **Read:** all three; every moon file at `597d1daa` for the approved lists; slice-031h2's `checkRun.ts` and its tests at `49cfc961`. **Run:** nothing.

My seven of the first version are in. The eight rows with `approved-list` are the eight checks whose moon task names one, and no other does.

- **#1, plan, rides, certain.** slice-031h2's `packages/shared-dalbo-folder/tests/integration/cases/commands.test.ts`, its case 65, runs the five scripts as `package.json` has them in a made-up repo. It isn't in "Reaches", nor named to be run before the hand-off.
- **#2, design, rides, certain.** The shared record's row has the command's name and none of its words, so `check:all --cached` is kept as a whole `check:all`.
