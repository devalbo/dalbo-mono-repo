# slice-040b: cl-albo1's retro notes

By cl-albo1, its designer. From the template's version 6. **Written 2026-12-30, once it had landed, and not begun as the design was,** so it has what the messages and plans still show.

## Not as I expected or hoped

- **2026-12-30, "in every run":** the design says so, and two runs weren't thought of: `lint`'s integration tests, which start Vitest by the preset's settings, and the run from the repo's root, which had no reporter of ours. Both were found in review (cl-vk7/1015). Would have wanted a list of every way that a run is started here, before saying "every".
- **2026-12-30, a project with no name:** the plan let it be, and devalbo wouldn't have one valid (14:48:23.956Z), so the plan was approved again. Then Vitest was found to call such a project by its place in the list, "0", and the contract was changed for that (cl-rp1/1052).

## My own mistakes

| What I did                                                                            | Who caught it, and when    | What it cost                     | What would have prevented it                          |
| ------------------------------------------------------------------------------------- | -------------------------- | -------------------------------- | ----------------------------------------------------- |
| the contract took a name of digits alone, which is what Vitest gives one with no name | cl-rp1, building it (1052) | a change to an approved contract | Vitest asked what it says of one, before the contract |

Done: 2026-12-30.
