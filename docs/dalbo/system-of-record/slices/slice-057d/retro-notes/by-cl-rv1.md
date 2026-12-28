# slice-057d: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed it. Written 2026-12-28 (UTC), the day it landed, from my messages 933 to 942.

## As it went

- **The first 77 faults looked like enough, and weren't.** They found nine gaps. Going back over the changed files that had few or none planted, with 49 more, found twelve. **A step, for whoever plants:** list the changed files beside how many were planted in each, before calling it done.
- **Four gaps by the unit tests were caught by the integration tests.** Running those only over what the unit tests missed kept it short.
- **The cases were handed over with the finds,** so the builder had them to take in and not to write.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                               | Who caught it, and when   | What it cost                                               | What would have prevented it                                                                                                  |
| -------------------------------------------------------------------------------------------------------- | ------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Planted faults in the package that shares out workers, on the real record that everybody's test runs ask | I did, as the faults ran  | two wrong lines of history; nobody's run was hurt, by luck | a throwaway `HOME` for each run, as I've done since. The lasting mend is my ask 9, answered: "as now", till there's one build |
| Two of the faults I planted changed nothing, and one stopped the run where it should have failed a test  | I did, reading the misses | reading three misses that weren't gaps                     | accepted: which change nothing is only seen by looking at what got past                                                       |

## Checks run again

The unit tests, once a fault, which is what planting is. No whole check: cl-ops1's on the candidate was relied on.

## Each new check, run on the right code first

My 16 cases: each passed on the code as it was, then failed with its fault in.

## Once it's landed

- **Its 21 gaps are of use again:** slice-069's trial is measured by them (944).

Done: 2026-12-28.
