# What's new, <yyyy-mm-dd>

<!--
Template: changelog, version 5, 2026-12-23. Written to `docs/changelog/<yyyy-mm-dd>.md`, each land
adding its own lines (the guide's `processes/merging.md`, 4), finished with the daily, part 0 (`processes/dailies.md`, step 3), and a line for it at the top of `docs/changelog/README.md`. For a reader who
wasn't there: what changed for them, in their words, never the slice's own. Written from the slice's landing page first,
then its plan.

Each line is a feature and its benefit: **what's new or different**, in bold, then what it gives the reader, in their
terms, then the slice it came with, always, and where to read more (its scenarios in `docs/dalbo/features/`, its row in the
catalog, a page of the guide). Within each section, the kinds in this order, each only where it has a line: New,
Changed, Fixed, Removed or refused. A section with nothing in it says "Nothing new." and stays, so every page reads the
same.

Versions (newest first; a change bumps the number and the date, and says what changed):
- 5, 2026-12-23: written from the slice's landing page first, then its plan, and linked to both (devalbo, 2026-12-23: "do clankers writing
  release notes refer to the landing page? if not, they should include it in their reference process").
- 3, 2026-12-21: every line names the slice it came with, a guide line the slice whose retro or land gave it; a list of
  the slices landed, each with its plan and merge, before the sections (devalbo, 2026-12-21: "in the daily changelog, it
  would be good to attribute features/changes to the slices that they were associated with").
- 2, 2026-12-17: a line a feature and its benefit; the kinds New, Changed, Fixed, Removed or refused; where to read more
  (devalbo, 2026-12-17: "does changelog keep track of which features got added as well (as long with benefits from
  those features)?", then "yes").
- 1, 2026-12-17: first, from cl-ops1's first two pages (msg 165), at devalbo's word: "i'd like a single changelog per
  day for project subscribers to be able to review and understand what's new since the previous one".
-->

`main` `<from>..<to>`, since [<the page before's date>](<the page before's date>.md). <How many slices landed, in words.> Each line below names the slice it came with.

## The slices landed

- **<slice>, <its title, in a reader's words>** ([plan](../dalbo/plans/<plan file>), [landing](../dalbo/system-of-record/slices/<slice>/landing.md)): merged at `<merge>`.

## For anyone running dalbo

### New

- **<The feature: what a person running dalbo can now do>.** <What it gives them: the time saved, the mistake it
  prevents, the question it answers.> (<slice>; <where to read more>)

### Changed

- **<What works differently now>.** <Why that's better for them, and anything they need to do.> (<slice>)

### Fixed

- **<What was wrong, now right>.** <What they'd have met before.> (<slice>)

### Removed or refused

- **<What stops working, or is now refused, and its error>.** <What to do instead.> (<slice>)

## For anyone working on dalbo

### New

- **<A rule, a tool, a check, a way of working>.** <What it gives someone working here: a fault caught sooner, a step
  done once.> (<slice>, <its retro, where it came from one>; <the guide's page>)

### Changed

- **<What's done differently now>.** <Why.> (<slice>, <its retro, where it came from one>; <the guide's page>)

## Not yet on `main`

<What a reader will meet soon: designs approved, slices building, each in a line with what it will give them.>
