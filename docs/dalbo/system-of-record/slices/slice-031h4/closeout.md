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

## Whether it helped

**Yes, for landings, and the three-minute pause is off for good** (devalbo, 2026-12-29: "yes, and leave the pause off for good"). The numbers are cl-ops1's (1305):

| Landing               | The pause | The scenarios waited | Workers | They took |
| --------------------- | --------- | -------------------- | ------- | --------- |
| the one before        | yes       | 18 m 26 s            | 4       | 38 m      |
| 003a4, 031h4 and 057j | yes       | 3 m 12 s             | 9       | 27 m 11 s |
| 033d2 and 049a        | no        | 8 m 3 s              | 8       | 31 m 7 s  |
| 062 and 063           | no        | 5 m 38 s             | 9       | 27 m 36 s |

- **Two of the three had no pause, not all three:** the first still had it, by [its landing page](../slice-003a4/landing.md).
- **For everybody else it can't be told yet.** By cl-albo1's count of the worker record over 4.2 hours, no suite had more than 9. A wait of a minute or more was 6.4 minutes on average, against 4.9 before, in four busy hours.
- **One check can still hold more than 9 with several suites together.** A limit on a whole check waits for the simulator, item 372.

## What's left

- **The three points put off:** the choice of shapes as a setting, to slice-031h5; how long workers stood free with somebody waiting, and a quick check going first, each to a slice of its own.
