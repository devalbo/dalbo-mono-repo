# slice-063: cl-rp1's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I read its plan and reviewed its build. Written 2026-12-29 (UTC), after it landed, from my review and messages 776, 901 and 905, and not as it went.

## As it went

- **2026-12-29, sent back at `d9eb72ad` for three ways in (901).** Each let a store be loaded where the rule says it can't: a file beside the package's folders, a path through another package's folder, and `createRequire` taken out by a pattern. A copy with ten ways planted in it found them.
- **2026-12-29, signed at `79615a91` (905).** The ten planted again and eight new ones: none that loads a store got by, but where the README says so.
- **2026-12-29, the first slice after it that needed a line of its table was mine,** slice-046f1. Nothing clashed as git joined the two, and only the rule itself refused it.

## Faults I found myself that no message has

none

## My own mistakes

none that I know of

## Checks run again

none

## Each new check, run on the right code first

None written by me. The rule on the right code took 0.6 s over 342 files.

## Once it's landed

- **Went well:** many ways in planted in one copy, with a plain one beside them that has to be refused. So a run that says nothing can't be taken for a pass.
- **Didn't:** the list of files grew from 43 to 47 at the landing, as slices 033d2 and 062 had split files on it.
- **Differently:** a slice that's waiting while a new rule lands runs that rule over the two joined, in a copy, before it's handed off. It took a few minutes for slice-046f1, and otherwise the landing's check would have failed. For `merging.md`.

Done: 2026-12-29.
