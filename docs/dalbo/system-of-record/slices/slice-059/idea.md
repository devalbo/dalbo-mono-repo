# slice-059: whether a slice has landed: worked out once, and asked by every command

**The idea phase, devalbo's,** 2026-12-27 (UTC), kept by cl-albo1. Added the same day, `mRwhDRff`, with four subslices, and slice-059e after them, `HPcL-oax`, none owned. From backlog item 336, which has how `slice start` would decide.

## What devalbo asked for

- "should the command be changed based on slice type or something?"; "or does the command need to be aware of slice/subslice/parents?"
- "knowing if a slice has landed in general sounds like a potentially useful bit of functionality"; "so we should probably add that into our code somewhere, then commands can leverage it"; "then have the command implementation make decisions or report errors based on what the result was"
- "there should be a slice to create the functionality, then update all the areas of code that can use it to use it as subslices, then a subslice to review other code areas, and a final subslice to update existing designs that might benefit from this"

## The slice and its subslices, with what done would mean

| Which      | What it is                                                                                              | Done when                                                                                                                                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| slice-059  | the function                                                                                            | Asked of any slice, it says one of: not started, being built, landed on its parent, landed on `main`, dropped, or merged and still open. Each answer has its test, with no real git. Nothing uses it yet, and no command does otherwise than before                                           |
| slice-059a | `slice start` asks it                                                                                   | A slice under a parent that has landed starts from `main` with no `--onto`; under one being built, from its branch with `main` merged in. It takes the contract with the plan. A dropped parent, or one whose branch can't be told, is refused, with what to do. Items 284 and 321 are closed |
| slice-059b | what works it out for itself today asks it: `slices`, `view roadmap`, its holes, and the start's checks | None of them reads a state or a merged branch to decide that by itself. What they print is as it was, or each change is named and agreed. `slices` keeps its own look at whether a branch's plan has changed or isn't its first commit, which this doesn't answer                             |
| slice-059c | the rest of the code is reviewed for it                                                                 | A list of every place that decides by a slice's state or by a branch being merged, each with a verdict: asks it now, needn't, and why. Small ones are put right there; anything bigger is a backlog item                                                                                      |
| slice-059d | the designs not built yet are read for it                                                               | Each design that asks whether something has landed says it asks this, and is agreed again by whoever had. No code                                                                                                                                                                             |
| slice-059e | a command shows it, as a diagram                                                                        | Given a slice, it prints where that has got to and the way it was decided, marked on the drawing; given none, the rule alone. The drawing is slice-059's, and the command decides nothing. Its name, and how it's shown in a terminal, which draws no Mermaid, are its design's to settle     |

## Where it's worked out today, at `6e0ce49c`

- `commands/sliceView.ts`: `ENDED`, the three ended states, which `slicesListed.ts`, `sliceStartChecks.ts` and `pages/views/roadmapRows.ts` each test a state by.
- `commands/slicesListed.ts` and `cli/renderSlices.ts`: a branch found merged, and the state it should have been set to.
- `pages/views/roadmapHoles.ts`: `landed-on-main` compared by itself, so a slice landed on its parent reads as still to come.
- `commands/sliceStart.ts`: `ontoFor`, which doesn't ask.

## The designs to read, in slice-059d

slices 002e1, 003b, 020, 035, 039, 046g and `queues.md`, and 058, by a search for the words; slice-059d finds the rest.

## The order

The function, then slice-059a, which ends the refused starts. Slices 059b and 059c after, in either order. slice-059e needs slice-059 alone. **slice-059d can go beside slice-059a:** it needs only the function's contract.
