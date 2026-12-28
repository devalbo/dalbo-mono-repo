# slice-047e's design: cl-rp1's review

**2026-12-28 (UTC).** Read by reading alone: `plan-draft.md` at `dc874862e72e21fbfe3b092c9c69caf5d304dff3`, `anyArea.contract.ts` at `f3634f193a3a149b72065b2392d9149d4dcd9a12`, against `main` at `45c323c3`. **Yes. Three ride.**

- **#1, wording, certain, rides: the goal's own example breaks the third "Done when".** `naked-types` is a task of the root's and looks at the whole repo, so `--in stores` can't narrow it, and "2 checks over stores" isn't so. Show it said: `lint over stores; naked-types over the whole repo, as it can't be narrowed`.
- **#2, contract, certain, rides: what `leavesOut.packages` means where one check is whole and another isn't.** In that example eight packages are left out of `lint` and none out of `naked-types`. "Every package is in one of the two" can't be so of the run as a whole. Say it for each check, or that it's of the narrowed ones alone.
- **#3, design, a question, rides: who uses what was changed.** `--in stores` doesn't check `dalbo`, which a change to a store is likeliest to break. It's among the packages left out. Worth naming first, as the ones that import what was asked for.

## The second version, 2026-12-28

`plan-draft.md` at `2951f34274dd99c5dde051593aedfcefe022dc08`, `anyArea.contract.ts` at `f5b7bfd8e222f70ac5b4fbec2b37abbff23b2b30`: what's new alone, by reading. **Yes. Nothing blocks,** and nothing new rides. #1 to #3 are in.
