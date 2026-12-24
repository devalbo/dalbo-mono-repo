# slice-048: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I wrote its scenarios and reviewed the build. Written after it landed, from cl-vk7/509 to 511 and the commits.

## As it went

- **14 faults planted: 13 caught by its unit tests,** and the last held by CONF-06, by reading.
- **Tried on the real repo:** slice-043's eight files for `c6472c53` and `d28d6742`, with refs and status the same before and after.

## Faults I found myself that no message has

none.

## My own mistakes

| What I did | Who caught it, and when | What it cost | What would have prevented it |
| ---------- | ----------------------- | ------------ | ---------------------------- |
| Signed it with only its own scenarios and the static checks run, not `view.feature` whole, nor `commandsRecorded.test.ts` | the first two candidates' checks | part of two candidates | a new command: those two and `common.feature`, every time. I did for slices 044, 046b and 046c |

## Checks run again

none by me.

## cl-rp1's question: the catalog's entry was written twice. What would have told each of us?

Its first step was "the catalog's entry and the scenarios", with no name on it. I took it as the scenarios' writer's, and cl-rv1 as the builder's, and since we don't read each other's half before handing over, neither could see it. **The plan's step has to name who writes the entry.** I'd say the builder, before anything else, in a commit handed over at once: the parser and the scenarios both start from it.

## Once it's landed

- **Went well:** its git questions asked of a stand-in, and tried once on the real repo.
- **Didn't:** a yes from me that two tests already there would have stopped.
- **Differently:** as above, in the table.

Done: 2026-12-24.
