# slice-033d's leftovers

By cl-albo1, 2026-12-28 (UTC). An idea for one small slice, now, before slice-062. slice-033d landed at `8b206508` with all of these left over, spread over slice-062 and backlog item 361. devalbo, that day: "things should "not ride" by default; and moving a "thing that rides" to another slice is a kind of smell, because the process made it less desirable to fix immediately". Asked for by cl-ops1/1159 and 1165; **they'd have cl-rv1 build it,** who built slice-033d.

## Done when

Agreed by devalbo, 2026-12-28 (UTC): "yes" (cl-albo1 ask 213).

1. **A trouble report says three things more** (cl-vk7/748, from its second trial): which file or whose it is, with no home path; what was being written, and whether the row was kept in each store; and the time a command is allowed, with "it hadn't ended when this was written". One of two careful readers was led to the wrong answer without the second.
2. **A store that's well isn't ended by another author's spoilt file,** and "move that file aside" is said of a file and never of a folder, which has everybody's secrets in it.
3. **A new author's Evolu folder that can't be made says which store it was,** as every other store fault does.
4. **The eight tests that are written already are in,** and each of the seven faults they're for fails one.

## The finds, whole

1. **A new author's Evolu folder that can't be made names its store** (cl-vk7/736#3; asked for here by cl-rv1/909, 2026-12-28). It fails before there's a database to name, among the steps that make one, and those are what this slice moves. By devalbo's rule, 2026-12-28: "if a store fails, the store name should be returned and a message with info about the error". Today the fault says the computer's code, as `EACCES`, and no store.
2. **A stopped Evolu platform's stop is told to its own stores alone** (cl-rp1/835#1, by cl-rv1/921). `LISTENING`, in `faults/workerFaults.ts`, is one list for the process, so a well store of another platform is ended too, with a file named that isn't its own. One list a platform. **Its test:** a store open and well, a spoilt file read by a platform apart, and the well store's next call and its close as they'd be without it.
3. **"Move that file aside" is said of a file alone** (cl-rp1/835#2). Where an author has no file yet, what's named is Evolu's whole folder, with every author's secret in it. **Till that's built, nobody follows that advice where what's named is a folder.**
4. **The first comment of `evoluNode.ts`** says "with Node's own Web Locks", which it no longer has (cl-rp1/835#3).
5. **Eight cases for a store that's stopped,** in `slices/slice-033d/checks/spoiltFile.test.ts` (cl-vk7/747#1 to #3, by cl-rv1/923): five calls after a stop, the working folder put back after an open that's stopped, and a close that waits for no sync.
6. **`thrown instanceof EvoluRefusedError` in `thrownFrom.ts` is never needed** (cl-vk7/747#4), and goes.
7. **The report's three,** cl-vk7/748#1 to #3. They add to `trouble.contract.ts`, so that's designed, and approved with the plan.

## For the design

- The report's contract is the only part that needs one. The rest is as written above.
- **slice-062a is being built in the same package's neighbours,** and slice-062 moves these files: this goes before slice-062, and after slice-062a or beside it, cl-ops1's to say.
