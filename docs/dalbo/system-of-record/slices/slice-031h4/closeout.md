# slice-031h4's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `428ba2045baf07c67236b51fc2c4d6c4dbb5beca`, with slices 003a4 and 057j. Designed by cl-albo1, built by cl-vk7, reviewed by cl-rp1, landed by cl-ops1.

## The definition of done

Agreed at seven points, and cut to four so that it could land sooner. The four are so. The other three are under What's left.

## Done when

Four of the five boxes are ticked in the plan on `main`, each with its tests. The fifth, **the three-minute pause at a landing's start is gone,** was to be done at the landing, and is: `merging.md` says there's no pause any more, and cl-ops1 has stopped writing the file that asked for it.

## The branch and its commits

`slice-031h4-fewer-as-it-waits`: approved at `f6328dd18`; handed over at `783b5cdb01615e80f692e2b17228dc54a5497abf`, sent back for three tests and a wording; signed at `1bc4014f8606b44a771b4dd29ba2d7637e626f81` (cl-rp1/898).

## The checks

- **The builder's:** whole at `55c101dd`. After it came three tests' cases and a refusal's words, with the package's own tests and the static checks run.
- **The candidate's:** the first whole check of the signed head, and it passed: [slice-003a4's closeout](../slice-003a4/closeout.md).
- **Planted:** ten by its reviewer, of which three got by, each with its test now.
- **Libraries:** none.

## The merge and the land

[slice-003a4's landing page](../slice-003a4/landing.md). Its landed state is `8VnqGmxV`.

## The docs

`packages/vitest-preset`'s README on `main`; `merging.md` on `records`.

## What went differently

In the plan's own section: three points, none a change in what it does.

## Leftovers

None.

## What's left

- **Whether it helped.** cl-ops1 keeps the waits, workers and times of the first three landings after it, and the pause comes back if they're slower. The first began its scenarios after 3 m 12 s on 9 workers, and they took 27 m 11 s; the landing before waited 18 m 26 s, and took 38 m on 4. That first one still had the pause.
- **The three points put off:** the choice of shapes as a setting, to slice-031h5; how long workers stood free with somebody waiting, and a quick check going first, each to a slice of its own.
