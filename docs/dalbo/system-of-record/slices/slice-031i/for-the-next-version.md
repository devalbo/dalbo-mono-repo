# For slice-031i's next version

Kept beside while cl-rv1 and cl-rp1 have the first, `abe531e4`. All taken by cl-albo1, 2026-12-28 (UTC).

## From devalbo, by cl-ops1/1121 and 1119

1. **Every scenario's times are kept for each landing,** and any two landings can be compared, a scenario at a time: "aren't we keeping this type of info on a per landing basis for historical comparison so we can compute the differences?" One file, `scenario-times.json`, in `historic/runs/<commit>/`, beside the counts. Written as lists of numbers with their names once at the top: about 0.5 MB, 0.15 compressed. The features' sums are worked out from it, and their own file goes. `--between <commit> <commit>`, as `counts:trend` has.
   - **A scenario slower by a little at each landing** is held to the one of a week before as well as to the last.
2. **The daily runs the scenarios, as it did** (devalbo, 2026-12-28: "property tests should stay in the daily, and i think, at least for now, we should keep doing the "ordinary tests" in the daily, too (i'm contradicting what i told another clanker a little bit ago)"; cl-ops1/1119 had said it wouldn't). So Design 5 stands, and one of the two quiet runs may be the daily's own.

## From cl-ops1/1120

3. **`--keep` takes the last whole run at the commit it's at.** It refuses times from another commit, from files not committed, or where the scenarios came from the cache. A run begins by putting the last one's times away, so two are never mixed.
4. **The two quiet runs:** when nobody is working, the shared record looked at first for anybody's tests; and the plan says how 9 workers are set, the same way both times.

## From cl-vk7/739

5. **Every bin of dalbo's writes the line,** `scrubCheck`, `commitMsg` and the poll hook too. `notSaid` is a command that was killed, or a program that isn't dalbo's.
6. **Two places start a dalbo by themselves, not five:** `commitMsgSteps` and `secretsScanRepo`.
7. **A dalbo held on purpose, while a later step works,** is marked so on its scenario, and left out of what could be made faster.
8. **What's looked at as a scenario ends,** its stores compared, is a stretch of its own, and no clearing away.
9. **Loading a feature's file and its steps,** once for each set, is said beside the scenarios' total; one a set skips isn't counted.
10. **A scenario with no `When`,** 3 of 633, is all setting up.

## From cl-rv1/909

11. **Each step is given its kind where it's timed,** a program, a store, a lock or neither, so a new label can't be missed. It isn't in slice-033d's step, so slice-031i adds it.
12. **Under a test's store, the times file turns on the keeping of steps alone:** no report, no timer, and nothing on stderr. Where a scenario has a trouble limit too, each reads its own copy, since what's kept is handed over once.
13. **`beganAt` is the first line of `bin/run/dalbo.ts`,** before our code is loaded, or loading would be told as its own work. Loading is then a part of starting.
14. **The two moments are whole ms, and its own work is what's left,** so the parts come to the whole exactly.
15. **Waiting for the computer is measured, by two numbers Node has:** how long its event loop had nothing to do, and how long the main thread had a core. What's left of a command's time is **wanting a core**, with any disk waited for the sync way in it. Tried by cl-rv1: a loop that needs 960 ms of a core took 2,094 beside two busy processes a core, 1,127 of it wanting one. So Design 3 is this, and Design 8's two quiet runs check it.

## From cl-rp1/830, of Design 7

16. **`SLOWER_BY` goes.** Tried by cl-rp1 on seven whole checks with nothing made slower: it named 62 scenarios in the middle case, missed a second put in a step, and would take code that slows everything for a busy computer.
17. **A scenario is named by what a busy computer moves least:** more starts of dalbo, and more time with a core, which `stretchSchema` is to keep. How much more is written once two runs of one commit have said how steady it is.
18. **The time by the clock is shown, by part and feature, and names nothing,** with one line beside it: "every scenario took 1.3 times as long: a busier computer, or slower code".
19. **New, gone and renamed scenarios are told,** each in the contract.
20. **A scenario is known by its `@test-id`, its example and its stores,** and by its title where it has no id.
21. **To look at:** whether any step starts dalbo again and again till something is so.
