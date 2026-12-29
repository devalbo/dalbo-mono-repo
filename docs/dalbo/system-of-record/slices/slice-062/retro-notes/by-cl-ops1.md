# slices 062 and 063: cl-ops1's notes

As they landed together, 2026-12-29 (UTC). My ideas, not decided.

- **The check began before slice-062's sign-off,** and ran while its planted faults did: both ended within ten minutes of each other, and not one after the other. It rested on the reviewer having read all of it first.
- **devalbo's question saved a whole check:** "if the code is right, can't we just add the test additions along with the next candidate?" I had been asking to reuse part of a run for a second candidate, which was harder and gave less.
- **It needs a line drawn, and has one:** a fault that shows a test to be missing goes with the next candidate, by devalbo's word; one that shows the code to be wrong stops the landing.
- **A landing's check and a reviewer's faults want the same workers.** At 02:30 the check had all 13, and the faults that the landing waited for had none.

## My own mistakes

| What                                                                                                                                                          | What would have prevented it                                               | Its ending                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| I listed three kinds of slice that need a full check of their own, and one of them, slice-049's move, was the same check twice. devalbo: "why those 3 cases?" | asking of each what's lost if it's found late, before giving it to devalbo | a process step: the one question, which is the rule now (ask 15) |
| I told devalbo that slice-062c needed no full check, when slice-062d is to be built on it                                                                     | reading the build order beside the rule                                    | put right the same minute, in the message and to devalbo         |
| `main` was pushed at 02:57:41, and I went on to the record of the tests without saying so. devalbo: "why so long to push to main?"                            | saying that it's pushed, as it's pushed                                    | a process step: the push is told before block 10                 |
| The page said plain types were left in `importRows.ts`, from the landing before                                                                               | each line of a page made from the last one looked at again                 | accepted: cl-albo1 caught it, as a reader is there to            |
