# slice-066a: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

- A package's `bin/` is in its `sources` group only where somebody thought of it (`limits`, `codemods`), so what other packages load from `version-control-git/bin` was in nobody's inputs. The test that holds tasks' inputs doesn't look at what's loaded. A script of mine did, for the root's tasks and then the packages': worth being a check?

## As it went

- **2026-12-30, about 02:15 UTC:** the review begun, at `3bc132c3`, beside no other run of mine.
- **2026-12-30, about 02:20 UTC:** sent back with three: the cache's inputs, a filter no test holds, and a wrong reason given. 27 faults planted, 26 caught.

## Faults I found myself that no message has

none

## Joining the candidate

- **2026-12-30T03:15Z:** the candidate merged in by cl-vk7, at `3a18afd4`, six clashes; I read each and signed it.
- **2026-12-30T03:18:36Z:** joined, as `b3b16432`, ahead of slice-062f at my asking, which cost slice-062f one more merge.

## My own mistakes

- My first script counted every package a test loads as missing from its inputs, though moon names one package deep on purpose. Narrowed to the packages newly leaned on before I believed it.

## Once it's landed

- **Went well:** 26 of 27 planted faults were caught by its own tests, and all three finds were mended in one round.
- **Didn't:** the first find, a file loaded from another package that no task names, is one that no check would show: the cache would have passed an old answer.
- **Differently:** a check that asks it: what a package's tests load, held to what its tasks name. I had a script that does. For the retro: is it worth being one?

Done: 2026-12-30.
