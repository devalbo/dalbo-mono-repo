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

<Not joined yet.>

## My own mistakes

- My first script counted every package a test loads as missing from its inputs, though moon names one package deep on purpose. Narrowed to the packages newly leaned on before I believed it.
