# slice-003a2a: the schema review, what was asked and answered

With devalbo, 2026-12-13, before the build ("we should review data schemas as part of pre-migration review"). A record of the round as it went, in the names used then, some
since changed. **The definitions now are [the data page](../../../../guide/data/README.md); from then to now, [the migration](migration.md).**

## What's been asked, and answered

| #   | Found                                                                                                                                                                    | devalbo, 2026-12-13                                                                                                                                                                                     | So                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | `decision` is written by nothing                                                                                                                                         | "can we stub out implementations for all of these commands with an instruction for the clanker to handle it as the "low cost" implementation?"                                                          | stubs, a backlog item (`stubs-backlog-item.md`); `decision` left out of the release |
| 2   | A commit had five field names                                                                                                                                            | "a commit is a point in logical time and kind of anchors these other, relative things, right? if that's the case, 1 seems appropriate"                                                                  | `commit` for a fact's one commit                                                    |
| 3   | An empty `check` meant two things                                                                                                                                        | "Add a reason field"                                                                                                                                                                                    | `noCheck`                                                                           |
| 4   | A finding could only be fixed                                                                                                                                            | "How it was settled (Recommended)"                                                                                                                                                                      | `findingSettled`                                                                    |
| 5   | Which slice `workDone` names: the slice, or the purpose subslice worked on                                                                                               | "and i agree with those 5 things; integrate them"                                                                                                                                                       | the slice itself                                                                    |
| 6   | No fact says which dalbo wrote it                                                                                                                                        | "and i agree with those 5 things; integrate them"                                                                                                                                                       | left out                                                                            |
| 7   | `planPart` and `planApproved` name a plan's text by its blob, and not where the doc is: that's worked out from the folders' layout; and `PlanPath` takes it to be a file | "we might want the concepts of "docs" or "blob stores" for things like PlanPath"; then "you're assuming file system all the time instead of considering maybe a service like S3 could be an option"     | `planPart.doc`, and `DocLocation`, a URI, in place of `PlanPath`                    |
| 8   | A fact's `repo` is the repo's name, which can change or be shared; its id, which can't, isn't in any fact                                                                | "we should not discount the idea of a "repo" at some point since there could be multiple repos down the road"; "repo location is going to be squirrelly because git repos can be at multiple locations" | `repo { repoId, name, at }`, with no location                                       |
| 9   | Nothing says how many findings a review has, so one nobody settled goes unseen                                                                                           | "shouldn't mergeReviewed have a link table to findings rather than a raw number?"                                                                                                                       | a fact a finding, then 11                                                           |
| 10  | A review's full words are in its file, and the fact doesn't say where, or which text                                                                                     | "yes to mergeReviewed gain doc and blob"                                                                                                                                                                | `mergeReviewed` gains `doc` and `blob`, both or neither                             |
| 11  | Findings aren't only a merge's: design and plan reviews, the sign-off, the reconciling and the daily raise them too, and `mergeFinding` can hold none of those           | "do we have the concept of findings? are they related to decisions?"; "findings would ideally be linked to a row in a table for a given type, because it's impacting a work in progress"                | `finding`, about a row of a named type, and `findingSettled`                        |
| 12  | A reason in words (`why`, `open`, `behindBecause`, a note) can't be counted or grouped                                                                                   | "from a migration perspective, a why blob of text should be able to be classified into a more discrete outcome type if that'd be useful from a query or analysis perspective"                           | nothing needed now: below                                                           |
| 13  | A finding can be fixed, ride or move, but not be dropped, nor be the same as another, which is what tending them needs                                                   | "part of good discipline/maintenance becomes to review/curate/clean up findings"; "use duplicatesFinding instead of sameAs"                                                                             | `how` gains `duplicate` and `dropped`, and `findingSettled` `duplicatesFinding`     |

**Words first, kinds later** (12). A reason is kept as it was said; once there are enough of them to see the kinds, they're
classified by a fact of its own, never by changing the one that has the words:

```ts
classified { aboutType, about: FactRef, field, as, at }   // not in this release: this row's `why` is of this kind
```

- **The words stay,** so a kind can be checked against them, and given again when the kinds change: the latest stands.
- **Its author is who classified it,** a person or a clanker, apart from who said the words.
- **It's a new table,** so it needs no fact rewritten, and every reason recorded until then can be classified too.
- **What it asks of this release:** each text field holds one thing, so a kind can name the field; and the closed lists aren't in
  the tables' CHECKs (the plan's 2), so one can grow with no table made again. Both hold.

**Views aren't part of this release** (devalbo, 2026-12-13: "we might want views of these at some point, especially for more
specialized commands"): they're worked out from the facts, so they can come at any time. What they need now is that the facts
can answer. Each question below was walked through the fields, as they're suggested above:

| Question                                                                                       | From                                                                |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Where does each slice stand, and whose is it?                                                  | `slice`, the latest `sliceUpdate`                                   |
| Which plan text was built from, and who approved it?                                           | `planPart`, `planApproved`, by part and blob                        |
| Is this commit accepted, and on what run?                                                      | `workAccepted`, `check` or `noCheck`                                |
| What's waiting on a reviewer?                                                                  | `mergeReviewAsked` with no `mergeReviewed` by that reviewer         |
| What's unsettled on this slice, or on this piece of work, and does any of it hold the landing? | `finding` by `slice` or `about`, with no `findingSettled`; `weight` |
| What has an agent not read, or not answered?                                                   | `slikTo` with no `slikSeen`; `slik.re`                              |
| What landed, and when?                                                                         | `candidateLanded`, through `candidateBranch` to the slice           |

## What to ask of each

1. Does its name say what happened, and to what?
2. Does each field mean one thing, and an empty one mean one thing?
3. Is one idea one name everywhere?
4. What will somebody want to know that it can't say?
5. Is it needed now? A new kind of fact later is a new table; a field changed later is a migration.
