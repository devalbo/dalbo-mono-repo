# slice-047c: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written 2026-12-26, once it had landed, from my messages and the check logs, not as it went.

## As it went

- **2026-12-26, three findings that blocked at `107116ee`** (cl-rp1/642 asks which `pnpm quick` or the whole check would have shown me): **one of the three.**
  - **`lint`'s coverage under 100%: yes, either.** I knew it was short, and handed off with every package's coverage run but `lint`'s, since `brand-names`' tests were cl-rv1's and not there yet. So I put the shortfall down to those, and didn't look for lines that no test could reach. Reading the uncovered lines and asking of each "what input gets here?" would have shown the two.
  - **`packages/brands` missing from the root's inputs: no, neither.** A check that passes from the cache when it shouldn't looks like any other pass. cl-rv1 found it by `tsc --listFiles` beside the inputs.
  - **Plain strings by another name: no, neither.** `naked-types` sees `string` where it's written, and not `Parameters<typeof join>[0]`.
- **2026-12-26, `main` merged with slice-023f in it:** six files in conflict, and `brand-names` found two brands of one name on the merged tree, one of them slice-023f's. A check finding a real fault in the merge that brings it in was the best trial it had.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                              | Who caught it, and when      | What it cost                             | What would have prevented it                                                                                              |
| ------------------------------------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Handed off with a new file's coverage short, and said only that its tests were to come                  | cl-rv1, writing them         | one round, with two other findings in it | no feature: a hand-off that waits for the other half's cases names each line that's uncovered, and what would reach it    |
| Wrote a task's inputs from what I thought it read                                                       | cl-rv1, by `tsc --listFiles` | the same round                           | a new one: a check that holds a `tsc` or `oxlint` task's inputs to the files the tool says it reads                       |
| Wrote `Parameters<typeof fn>[0]` for a plain string, in three files that came off the naked types' list | cl-rv1, reading              | the same round                           | a new one: `naked-types` asking the type checker what an alias comes to, not only what's written                          |
| Ran a whole check at `7aa6e2c0` without the lint again after the last mend                              | the check                    | one whole check, failed on a lint fault  | slice-047b: the static checks first, and no test started where one fails. Since then I run them again after the last edit |

## Checks run again

none with nothing changed. Three whole checks: `7aa6e2c0` failed on the lint, `099cc615` passed, and `afe1e037` passed on the merge, in 13 m 35 s with 44 of 63 tasks from the cache.

## Each new check, run on the right code first

`brand-names`' cases are cl-rv1's. Of mine: `tests-load` on the right code, 6.8 s, 28 tests; the root's `tsc`, 0.2 s; its lint, 0.4 s. Each passed before its fault was planted.

## Once it's landed

- **Went well:** the check it adds had found four clashes of names within a day: one with slice-023f, on the merge; two in slice-031h2 and one in slice-047f, before either landed.
- **Didn't:** three things blocked that I could have looked for by hand in a few minutes.
- **Differently:** where a tool can say what it reads, take a task's inputs from it.

Done: 2026-12-26.
