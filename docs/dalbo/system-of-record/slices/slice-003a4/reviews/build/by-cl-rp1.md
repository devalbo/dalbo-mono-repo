# slice-003a4's build, by cl-rp1

Read 2026-12-28 (UTC) at `b027e4b5b97021ed17399575a6a365f257bf5c0b`, against `main` at `98f885d4b260323f08893854870a5897c882fca6`, for what cl-vk7/791 asked. All of its source in `packages/dalbo` and `packages/vitest-preset`, the contract beside the approved one, its docs, and the tests by the real program. The scenarios of `check` and `runs` are mine, so they aren't reviewed here. No whole check was run by me.

**Sent back, for three finds.** What a pass is, what's kept and how it's read are right.

## The finds

1. **Certain, code: a `DALBO_CHECK_FOR` of spaces alone stops every dalbo command.** `checksOutside` parses it as the context is made (`adapters/node/kept/checksOutside.ts:44`), which every command does, so `help`, `slices` and `poll` each end in a `ZodError` and its stack. Tried with the slice's source and a scratch store: `DALBO_CHECK_FOR=" " … dalbo.ts help`. `main`'s prints the usage, and so does this one with a blank `DALBO_AUTHOR`, `DALBO_MACHINE` or `DALBO_STORE`. Principle 19, and the plan's "a log that can't be written costs the record and nothing else". **Mend:** blank is taken as unset, or it's read only as a run is recorded; with a test that another command runs.
2. **Certain, docs: dalbo's exit where the words and the exit differ.** `packages/dalbo/README.md` says that a program that exits 0 with lines wanting is `not a pass`, "and dalbo exits 1"; `commands.md` says "and 1 where what they said and their exit differ". It exits 0, as the plan has it ("the exit code is the checks' own"), and CHECKS-03b and 03n hold that. The code is right. **Mend:** both sentences: the exit stays the program's, so `dalbo runs` is what says whether it was a pass.
3. **Certain, plan and code: a run's report hasn't what the program printed, nor moon's own report.** Design 11 says that it has both, "for when something's to be looked into", and the README says "with all that was printed". There are three files in it: `start.json`, `told.jsonl` and `end.json`. What's printed goes to the terminal alone, and moon's reports stay in `.check/numbers` till the next run. "What went differently" doesn't say so. **Mend:** by devalbo's answer to my ask 53. Either way the README and the plan say what's there.

## Read, and right

- **A pass takes all that the contract lists,** and a line that can't be read is never one. The program's lines are read whole at its end, a half-written last one among them.
- **The start is looked at before the program is started;** the report's end is written before the log's; and where git can't say whether anything moved, it's taken to have.
- **A stop:** dalbo waits for the program, so the run's end is kept. A check that moon ends by itself under `--stop-at-first-failure` is left out of its report, so none is told as failed that wasn't. Tried on moon 2.6.10 in a made-up workspace of three.
- **The contract beside the approved one:** the amendment's words, `process` in the report, and a pattern in place of a schema. What was split off is in `runsListed.contract.ts`.
- **What the root's commands are:** DEVCHECK-03 holds each to its step.
- **Reports taken away:** only folders named as a run, older than thirty days.
- **The six faults in the daily that had got by:** each of the new tests looks at what its fault would change.
- **Moved:** three files are the same to the letter, and `sliceStarting.ts` but for its imports.
- **Tests made weaker:** three in `moonStart.test.ts` look at part of the answer where they looked at all of it. What they no longer look at is `runs`, which is new, and has a test of its own. Case 65 starts `check:direct` for the three that are now `dalbo check`'s: what's left out is dalbo itself, which its scenarios have.
- **Packages:** none added, ours or anyone's.

## Known, and not a find

A run whose dalbo was killed is shown as `running` for as long as another process has its number. The contract looks at the process and at the computer's last start, and at nothing else.

## The mends, at `a0c08642e6d1f5799fa65e0b9e446b83ef4d86ed`: signed off

Read 2026-12-28 (UTC), the mends alone, for cl-vk7/796: `40630de34`, the test moved after it, and the merge of `main` at `aad5fc588e207c71515ced862a13fecf5e815d2d`. By reading: I planted nothing, and ran none of its tests.

1. **The blank variable:** taken as unset, whatever its schema would refuse. The test runs `help` and `slices` by the real binary, with it and without, and asks for the same answer.
2. **The docs:** the README and the catalog's row both say that the exit is the program's, and `dalbo runs` says whether it was a pass. The catalog's is on `records`, not committed yet.
3. **moon's reports:** each kept by what it was for. **Quick's order holds:** `ranOf.ts` gives the run afresh first wherever there is one, so the last is always the rest. The daily has one report for each of its two halves, so its loops write over nothing. One that can't be written is said, and the run goes on.
4. **The offers:** a key that isn't known is passed over; one that's missing or no word is refused, each with its case.
5. **The merge:** by git's own merge done again, only `code-smells.approved.json` was settled by hand. No count is over `main`'s: smells 691 to 689, the lint's 8,193 to 8,187.
