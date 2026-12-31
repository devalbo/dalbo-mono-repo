# slice-057n: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I review it. Begun 2026-12-31T01:33Z, before the review.

## Not as I expected or hoped

- **2026-12-31T01:50Z, planting faults in `limits`:** expected its unit tests to pass in a throwaway clone; ten fail there with nothing planted, "Failed to find type-aware linter executable". Would have wanted a clone to be as good as a worktree, or the tests to say what they need.

## As it went

- **2026-12-31T01:40Z, a type I'd called impossible:** I asked devalbo to choose (ask 64) after four tries. They had me search for how others do it, and the seventh form worked. The question needn't have been asked. The search should come before the ask, where the question is "can this be written?".
- **Four planted faults got by, all in lines the slice wrote or changed,** after 14 of its builder's were caught. Each took one small test.

## Faults I found myself that no message has

none

## Joining the candidate

cl-rv1 merged the candidate in with the mend, with no clash and nothing by hand, so the head I signed is the one that joins.

## My own mistakes

- **I asked devalbo before I'd looked it up** (above). They caught it, by asking for the search.
- **One of my faults changed nothing when run:** a field left off a `looseObject`, which passes it on all the same. I'd written a test for it before I saw that; both are out.
- **My fault script stopped at its second fault,** its text not in the source. It checks every text first now.

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** one patch had all of it, and went on as it was written.
- **Didn't:** I asked devalbo how to write a type (ask 64) before I'd looked for how it's done.
- **Differently:** a search first, and a question after it.

Done: 2026-12-31.
