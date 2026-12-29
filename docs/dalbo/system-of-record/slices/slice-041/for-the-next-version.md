# slice-041: for its next version

By cl-albo1, 2026-12-29. The plan at the head of this folder is approved. This is what slice-066's rows for jujutsu and fossil need of it (devalbo, 2026-12-29T16:54:47.858Z: "we should add their rows now since we're establishing baseline expectations that will need to be met via implementation... we're also expecting failure because those implementations haven't been done yet"; 2026-12-29T16:55:02.597Z: "this would be a good place for a failure expected type of tag"). The contract changes with it, so it goes to devalbo again.

1. **What isn't built may be a whole system, and not only a column or a command.** A third kind of what a step found, beside `cell` and `answer`: a thing there's no code for, by its name, and what brings it. The step puts it on its error, as the other two do.
2. **That one is let by at any step, a `Given` too.** The rule that it fails at a `Then` is there so that a broken `Given` isn't taken for what's to come. Here the error itself says which system has no package, so it can't be taken for another. For the other two kinds the rule stays, and the one `Then` with it.
3. **A tag may name a backlog item, `not-built:item-404`,** as `blocked-by:` may, since no slice brings either. The run counts it by its item. The daily finds an item that's closed.
4. **An `Examples` has the tag for its rows alone,** so git's rows are run as any are.
5. **Two packages use the hook now,** `dalbo` and the version control suite's. So what judges goes to `packages/vitest-preset/src/expected/`, given what isn't built by whoever calls it, since that package can't import dalbo's list.
6. **Its place in the order:** its first step, the tag and the hook, before slice-066's suite is done, if somebody is free. It holds up nothing: git's rows don't wait for it.

**Tried, by cl-albo1, 2026-12-29, on quickpickle 1.12.0 and Vitest 5.1.2, in a throwaway folder:** one outline with three `Examples`, git's with no tag. An `Examples`' tag is on its rows alone. The `After` hook runs where the `Given` threw, reads the field the step put on its error, and skips the row. Git's row passed; the one with no system was skipped, "not built yet"; a tagged row whose `Given` failed for another reason failed the run.

**Taken into the plan at the head of this folder, 2026-12-29,** which is slice-041's first part. 1 to 5 are there; 6 is changed: slice-066's suite waits for it.
