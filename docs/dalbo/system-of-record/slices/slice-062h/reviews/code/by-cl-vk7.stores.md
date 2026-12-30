# slice-062h's stores' packages, read again, by cl-vk7

Read at `38e7fcabe484edf8a72bde4e2bc2561105033d8d`, 2026-12-30, before the hand-off, as cl-ops1/1606 asks: `store-sqlite`, `store-evolu`, `store-combined`, `store-interface` and `facts`, with `store-json`. Since my [first reading](by-cl-vk7.first.md), at `11244a5b95f0f10ba98d783be1758be3155f15b1`, only `store-combined` has changed among them: `madeWhole.ts`, `filled.ts` and their tests. **It's no sign-off of the slice.**

## My find 1 is mended

A store that lacks nothing, and fails as it closes, now stops `facts copy` as any other does, with which stores had theirs. The test for it fails where the close isn't watched.

## Found: nothing to change in these packages

**One for the words, in `dalbo`, and cl-albo1's to say.** A row too big for Evolu is left out of it, and `facts migrate` says `it's over the size evolu takes, whoever copies it`, and nothing more. By the code, two things follow, and I haven't tried either:

- The stores still differ by that row, so a command that reads rows of its kind is refused `STORE_PARITY`. The words for a row waiting for its author do say that.
- That refusal, and `facts copy` itself, lead nowhere: `facts copy` isn't told which rows are too big (`copying/filling.ts`, `tooBig: []`), so it gives Evolu its author's row, and stops there each time.

It was so before this slice, since only a row that Evolu lacked already is left. A new write of one is refused before any store has it.

## Planted

Seven faults in `madeWhole.ts` and `filled.ts`, one at a time, in a throwaway copy, with the tests of `tests/unit/whole`. With nothing planted 43 pass, and each fault is caught:

1. what a store never takes is given to it;
2. what it never takes is said to be left;
3. one that lacks nothing isn't said to have its rows;
4. a store is said to have them once it's closed, and not before;
5. or before it's given them;
6. its close isn't watched;
7. it's closed only at the end, with the others.
