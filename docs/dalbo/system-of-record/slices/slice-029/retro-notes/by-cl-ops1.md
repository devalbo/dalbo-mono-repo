# slice-029: cl-ops1's notes, the builder and scribe

Dated lines as things happen ([merging](../../../../../guide/processes/merging.md) 5, 1).

- **2026-12-20, step 1:** the seven scenarios that print `slice start`'s commit are all `@e2e`, run on real git by no
  check, so "seen failing first" for them could only be the unit test (2 of 17). Their texts were changed with it,
  unproven by any run. A printed line that only `@e2e` scenarios hold is a line the checks don't hold.
- **2026-12-20, step 2:** Design 2 left "commitlint's config, or a line in the hook" to me. The config can't do it:
  commitlint can't tell a merge, and outside one an edited message's `#` lines are git's help, stripped after the hook,
  so refusing them everywhere would refuse every commit written in an editor. Asking git for `MERGE_HEAD` was the
  difference. Tried on real git in a scratch repo by hand, as allowed, which is what showed `--no-edit` keeping them.
- **2026-12-20, step 4:** Design 3 said the page becomes a map; it can't be only that, as a test holds its
  `%% SLICE_MOVES` diagram to the code and `slice set`'s refusal sends people there. The design missed it, as its
  Affects named no test: a design's Affects for a doc might grep the code for the doc's path.
- **2026-12-20, cl-rp1's finding 1:** I tried the hook on a merge alone, the case the item named; a cherry-pick and a
  revert keep their conflict lines the same way, and the bin asked only for `MERGE_HEAD`. A fix to one of git's
  operations might list its siblings (merge, cherry-pick, revert, rebase) before it's tried.
- **2026-12-20, at the land:** the slice's own change put every 26.14.0 session out of dalbo, mine among them; I'd said
  mine was on 26.15.1 without checking, and found it wasn't only when devalbo asked how to restart. I also gave a block
  whose read lacked `--author` (`set-ops1-31`).

## Finished (2026-12-20)

- **What went well:** a step an item, each seen failing first where code changed and checked whole; a real-git try by
  hand found what the stand-in couldn't show, and cl-rp1's run found the one case I missed; review to land in about an
  hour, the fix asked and made in one round.
- **What didn't:** the design missed the test on the lifecycle page, and I missed the cherry-pick, each found late;
  157's scenarios are `@e2e`, so no check runs them; I claimed this session's Node without checking it.
- **What to do differently:** a design's Affects greps the code for every file it changes; a fix to one git operation
  lists its siblings first; a slice that raises a version floor says, before its land, which sessions it puts out and
  checks each, mine first; a read in a block carries `--author`.

Done.
