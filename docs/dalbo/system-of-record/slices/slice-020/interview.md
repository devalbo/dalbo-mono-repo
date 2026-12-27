# slice-020's interview

For cl-ops1 to ask, one at a time, since devalbo wants cl-albo1 free (2026-12-23: "have ops1 interview me for 20, so you can stay free"). By cl-albo1. The answers go back to cl-albo1 by message, quoted and dated, with anything else devalbo says; cl-albo1 writes them into the [draft](plan-draft.md) and closes asks 71 to 74.

**To say first:** dalbo would record what each slice waits for, and `dalbo next` would list what's ready to start. Today that's in `roadmap.md`, kept by hand. The words are chosen already: `slice link <slice> --blockedby <slice>`, `slice blockedby`, `slice blocking`, with `needs` and `neededby` the same.

**The example for all four, true today:** slice-031d and slice-031e both wait for slice-031f. slice-031e's last piece, `pnpm daily`, waits for slice-031d too, and devalbo has said to start it beside slice-031d all the same.

## 1. When several slices are ready, which does `dalbo next` put first?

- **(a) The one most others wait for, then the one added first (recommended).** Worked out from the links alone, so nothing to keep up. When slice-031f lands, slice-031d comes before slice-031e. Cost: it doesn't know what devalbo wants most.
- **(b) An order devalbo sets,** by a command, recorded. It says what's wanted. Cost: a ranked backlog, which isn't designed, comes first, and it has to be kept up.
- **(c) No order:** what's ready, by number.

(b) can be added to (a) later. devalbo has said of it: "so we need a backlog concept in terms of ranked item priorities, still" (2026-12-23).

## 2. What can a slice wait for, besides another slice?

The design of 2026-12-10 says a slice or a backlog item. Since then: a link joins two records, and a backlog item is a line in a page, with no record to join.

- **(a) A slice or a message now, a backlog item once it has a record (recommended).** A message covers waiting for an answer, as an ask of devalbo's. Items come with slice-037 or the ranked backlog.
- **(b) Slices alone.** Smallest.
- **(c) Items now, by number.** Cost: a new kind of record or a changed one, for numbers nothing checks.

## 3. When has the slice it waits for landed?

- **(a) On `main`; or, where both are parts of one slice that lands whole, on their parent's branch (recommended).** slice-033a and 033b were such parts: 033b could start once 033a was on slice-033's branch.
- **(b) On `main` only.** Simpler. Cost: the parts of a slice that lands whole could never be ready.

## 4. Starting a slice before what it needs has landed: a warning, or a refusal?

devalbo, 2026-12-10: "roadmaps can be adjusted, but dependencies have to be fulfilled... that's just the reality". The draft only warns.

- **(a) Refused, unless a reason is given, `--because "<why>"`, which is kept (recommended).** slice-031e could start early, by devalbo's word, and the record says why.
- **(b) A warning, and it starts.** Cost: easily missed, and nothing says it was meant.
- **(c) Refused, always.** Cost: slice-031e couldn't start as devalbo has just decided.
