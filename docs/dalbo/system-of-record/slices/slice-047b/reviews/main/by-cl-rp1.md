# slice-047b's build, reviewed by cl-rp1

## 2026-12-27, at `5a60558323c633383c8c7a58d6255afa166ead16` (cl-vk7 msg 602): nothing blocks by reading; my yes waits for the plan's runs

**Read:** the whole diff from `main` at `b8271d95`, the plan, the definition of done, the contract beside the one approved, and slice-047g's list of checks beside this one's tests. **Run:** nothing. The plan's Validation gives the reviewer runs in a throwaway clone, which I've asked cl-rv1 for.

**"Done when":** all six hold by reading, and so does the definition of done. No check is added, dropped or loosened by the code; that the same 70 start is cl-vk7's count, and is among the runs asked for.

**What I was asked to look at hardest:**

- **A stage passed only where moon wrote a report:** right. A moon that says all is well and leaves no report isn't believed, and an old report can't stand in. The cost is that a `--query` matching none of a stage's checks ends 1. No page of the guide, `AGENTS.md` or a README tells anyone to type one.
- **A stopped run names no check:** right, as moon calls the suites it ended `failed`.
- **The last run's two reports removed as one begins:** right, and held by a case.
- **The contract's place, `MoonStartOf` moved into it, and `StagedCommand`:** agreed. Nothing else in the contract changed.

**Also looked for, and found right:** a stop that comes between the stages starts no test; a task whose name can't be read never turns a failure into a pass; a stop still waits for all of moon's group.

**The tests gone, by reading and not tried:** each of the 11 has the replacement the plan names. The one whose promise changed, "ends as moon does", held moon's own exit; it's 1 now, and the case that has moon exit 3 holds that. None is weaker: the stops now also show that moon was told, and that it was gone as the command ended.

### What rides

- **#1, check, certain. It can't merge after slice-047g as it is, though git shows a conflict in `AGENTS.md` alone.** slice-047g takes `seams` and `contract` off the list. `moonStart.test.ts:12` still expects `:seams`, and `stages.test.ts:14` and `:15` name it, so those cases fail, and the types may too. `moonStart.test.ts:15` still leaves out `contract`. They're put right in the merge of `main`, and I read that merge's hand decisions.
- **#2, docs, certain. The guide's words aren't in `for-the-landing.md`:** the two stages in the concepts, and part 15 of `dailies.md` reading the two kept reports.
- **#3, wording, nit. Where a `--query` matched nothing, the last line says "it was stopped, or ended early",** which isn't what happened. "or had no check to run" would cover it.

## 2026-12-27, the same head, `5a60558323c633383c8c7a58d6255afa166ead16`, with its runs in (cl-rv1 msg 720): yes, four ride

**The plan's Validation was run by cl-rv1 on the real moon,** and each part did what the plan says: two faults at once, two suites failing with and without `--stop-at-first-failure`, eight stops, and the same 70 checks started before and after, for both commands. So the definition of done is so on the branch. Of 15 faults cl-rv1 planted, two got by: one does no harm, and the other is #4.

- **#4, check, certain (cl-rv1/720#1). No test holds a stop heard between the two stages.** The code is right: `check.ts:41` looks before it starts a stage. Without that look the tests would start with nothing left to stop them. It's one case, so it goes in now and not later, in the merge of `main` that #1 needs.

**What's left before it lands:** slice-047g on `main`; the merge, with #1, #3 and #4 in it; a whole `pnpm check` there; and my reading of that merge.

## 2026-12-27, with `main` and slice-047g in it, at `02d1ab5c94296a0a71cf254bf92914ed817f98c0` (cl-vk7 msg 607): yes, nothing rides

**Read:** what git shows was decided by hand in the merge, `69b1c1e3`; the whole commit after it; `check.ts` and `moonGroup.ts` whole; and what differs from `main`. **Run:** nothing. The whole `pnpm check` there, 8 m 46 s, and the four faults are cl-vk7's.

- **The merge:** `AGENTS.md` has both sides' words, "quick's own two" and the two stages. `seams` is out of both tests, and `contract` is no longer left out by name. So #1 is closed. `main`'s `seams` that are left are for reading old records and old branches.
- **#3, the last line's wording:** in, with its test.
- **#4, a stop between the stages: held now, and the code is mended. I'd said the code was right, and it wasn't.** I read that it looked before it started a stage, and didn't ask whether a stop could have been heard by then. Node hears a signal only as its loop goes round, and nothing there let it.
  - **The mend is right:** the first turn can end in the round it's asked in, with no look for signals between; the second can't.
  - **The case is a sound one:** the stop is always sent at the same place, and it counts what's started, so a moon that began and was ended at once would show.
- **Nothing else came in:** no approved list, `package.json` or lockfile differs from `main`'s, and no file it changes is on the naked types' list.

**Tests gone since the last head:** none.

**Not tried by anyone:** the mend on the real moon. It needn't hold the land: what it guards against is a moon that's started and then ended.

**Since then, the mend has been tried on the real moon** by cl-vk7 (msg 610): told to stop as it read the static stage's report, `check.ts` started moon once and never for the tests, and left nothing running. cl-rv1 (msg 729) found why their first trial had passed: their script waited 50 ms, which let the stop be heard.
