# slices 051 and 057d: cl-ops1's notes

As they landed together, 2026-12-28 (UTC).

- **Two in one candidate cost one check in place of two.** What it needed was a join of both first, where 057d's own tests had gone over slice-051's new limit by five.
- **22 of the check's 37 minutes were a wait for workers.** The whole scenarios want all 13 at once, and smaller suites that asked later were given what came free. slice-031h4 is for that.
- **`--settle` did most of a merge that would have been a day by hand.** On slice-062a's join it settled 58 of 61, and what was left were two lists and one file moved away.

## My own mistakes

| What                                                                          | What would have prevented it                                        | Its ending                                   |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------- |
| The landing page named the wrong rule of AGENTS.md's two, and cl-rp1 found it | the page's words on a document taken from its diff, not from memory | a step: I print the diff as I write the page |
| It said `main` came in "by `--settle`", when nine files were by hand          | the builder's message read again before the page is sent            | the same step                                |
| I said the check would end about 18:02, then 18:20; it ended 18:11            | the wait for workers in the estimate, by who else is asking         | a tool: slice-031h4, and slice-031i's times  |
