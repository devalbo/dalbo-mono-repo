# One contract for the environment, apart from what reads it

An idea of devalbo's, written by cl-albo1, 2026-12-28 (UTC). slice-003f, added that day; after slice-003a4, and before slices 003e, 049 and 003d. **What done means is agreed.**

## devalbo's words, 2026-12-28

- "if we're doing this, i think we need another subslice for code smells that access environment info/libraries (e.g. env variables, change working directories) in the source and test code".
- "make that check a dependency/subslice to be handled first".
- "we should have a single access/interface/contract to do this, separated from implementation".
- "i feel like we might be re-inventing parts of the zig language with some of this".

## The order

slice-003a4; this one, the contract and its counts; slice-003e; slice-049, each part moved onto the contract as it's split out; slice-003d (devalbo, 2026-12-28: "i think we can do this stuff after we've re-organized the scenario and dalbo subpackages, right?", then "yes" to this order). It takes the place of "handled first".

## Done when

1. **Each kind is counted,** by package, source and tests apart, and only goes down: environment variables, the working directory, the computer, the platform and versions and arguments, the clock, chance.
2. **There's one contract, in a package apart from what does it on Node.** Only where a program starts is the Node one used, and what it gives is handed on.
3. **A test is given its environment,** and never changes the process's own.
4. **A new place that goes around it fails `pnpm check`,** naming the contract.
5. **Each variable a program reads is in one list,** the contract's, and each check's inputs and the clean room are held to it.

**After it, in subslices by package:** the places there are moved over, dalbo's `Environment` and `SharedFolderNeeds` with them, so there aren't several. The clean room can be trusted whole once they are.

## Counted, roughly, at `cf563f06`

By a search of the text, so to be counted again by the check.

| Kind                                            | Source | Tests |
| ----------------------------------------------- | ------ | ----- |
| Environment variables                           | 20     | 67    |
| The working directory                           | 14     | 10    |
| `node:os`                                       | 24     | 20    |
| Platform, versions, arguments, process's number | 33     | 51    |
| The clock                                       | 15     | 44    |
| Chance                                          | 8      | 6     |

**Changed, and not only read:** the working directory in `packages/dalbo/bin/building/bundled.ts` and in `store-evolu`'s `app.ts` and `evoluRelay.ts`; variables in some dozen places of the tests, and in `withWorkers.ts`.

## For the design

- **Small parts,** so a function is given the clock alone where that's all it needs.
- **From Zig, by cl-albo1, from memory:** a program's first function is given everything, and nothing below reaches out. A test's own fails it where something is asked for that it wasn't given.
- **Not in it:** files, other programs and git, which have their interfaces.
