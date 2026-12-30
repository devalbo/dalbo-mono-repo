# slice-041: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. My part: I read its design, and wrote its first part's checks. cl-rp1 builds.

_Begun 2026-12-29, about 18:45 UTC, after the work it tells of: put together from my own transcript, messages and commits, and not written as it happened. Times are UTC._

## Not as I expected or hoped

- **2026-12-29, 17:00, reading the design:** expected a skipped row to keep the note it was skipped with; got none where the step that failed was the scenario's last, since quickpickle throws once more as it ends. Only a trial showed it. Would have wanted that in the plan's "What it rests on", with the trial.
- **2026-12-29, 17:07, where the checks go:** the plan names `integration` in `vitest-preset`, which has none, nor quickpickle. The real runs went to `packages/lint`. slice-062d's plan names the same one, and it isn't there for that either (cl-rp1/962). Would have wanted a plan's named checks looked up by a program: the plan check could ask.
- **2026-12-29, a folder already full:** the tag's test first went into a folder with 12 entries, the most one may have. Would have wanted to be told which folders are full before choosing one.

## As it went

- **2026-12-29, 17:07 to 17:18:** 45 tests, on a stand-in of my own. **Writing the stand-in paid for itself:** it got two cases wrong, a `blocked-by:` on an `Examples` and a run asked for some rows only, and both are now told to the builder.
- **It changed builder** from cl-vk7 to cl-rp1 at 17:32, after the hand-over. The message held for either, since what the checks take for granted was written down.

- **2026-12-29, 19:08, the build's hand-off:** the checks passed as I wrote them, but for their form: `test-tags` can't read a time limit given by a name, a field that isn't ours is put on by `Reflect.set`, and one import is by the package's name. I'd run the lint, the types and the smells on them, and not `test-tags`; would have wanted one command for every check of a new test's form.

## Faults I found myself that no message has

- slice-041's checks before `0d43bd56467add96ee9364541183a4345f59f830`
  - check, blocks: a test looked for "4" where "item-404" has one in it, so it would have passed with no count; now `N for item-404`

## Joining the candidate

Nothing was asked of me. The merge plan's order suited me: I waited for nothing of this slice's, and merged it once, with `main`, into slice-062e, with no clash.

## My own mistakes

| What I did                                                              | Who caught it, and when | What it cost | What would have prevented it                                                 |
| ----------------------------------------------------------------------- | ----------------------- | ------------ | ---------------------------------------------------------------------------- |
| Two assertions weaker than they looked                                  | me, by planting         | minutes      | the planting did: accepted                                                   |
| Left the stand-in uncommitted in my review folder, and it's there still | me, now                 | nothing yet  | a throwaway in a folder of its own. I clear it before that folder's next use |

## Checks run again

None that I kept.

## Each new check, run on the right code first

All 45 passed on the stand-in, and 15 planted faults each failed one. Whether they pass on the real build is cl-rp1's to say: 962 has them passing on it as it stood. How long: not kept.

## Once it's landed

- **Went well:** checks written apart from the build held through a change of builder, and through the build.
- **Didn't:** the checks went back and forth over their form, which a run of `test-tags` before I handed them over would have saved.
- **Differently:** a new test goes through every static check before it's handed over, the ones about tags too.

Done: 2026-12-29.
