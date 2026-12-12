# Planning a slice

From a slice taken off the backlog to a plan approved whole, ready to build: its design first,
then its implementation steps and its validation, written apart and at once, then brought together
(devalbo, 2026-12-12: "i guess with independent implementation and verification, each of those
sets of changes could be done on their own branches"; then "we should define process first, then
refer clankers to it, then integrate it into dev process rather than ad hoc"). By kind of work,
never by clanker ([processes](README.md)). **By hand,** with `slice start`, built, for the
branches.

A plan has three parts ([concepts: plan, and its parts](../concepts.md#plan-and-its-parts)): its
**design** (Goal, Done when, Design and contracts), its **implementation steps**, and its
**validation**. Each part has one writer, and the maintainer approves the design before the other
two are written.

## 1. The design

1. **Started.** The maintainer starts the slice (`slice start`), its branch made onto its parent's;
   the plan written there from the template.
2. **Interviewed and designed** by the planner, on the slice's branch: every answer that decides it
   a row in its Interview, quoted and dated; the concept sweep run
   ([reviews](reviews.md#before-its-asked)).
3. **Reviewed:** the design alone, by the plan reviewer, then as the maintainer wishes, a fresh
   reader walking the maintainer through it ([reviews](reviews.md)).
4. **Approved** by the maintainer: the design, quoted in the plan's State line. From here it changes
   only by amendments agreed with the maintainer.

## 2. The steps and the validation, apart and at once

**Why apart:** a validation written from the steps checks what the builder chose to build; one
written from the design alone checks what was asked for, so a step that misses a done-when line is
found, not designed away ([principles: susfactor](../principles.md#susfactor); the one relation,
not the author validates the author). **Why at once:** neither waits on the other.

1. **Two purpose subslices, onto the slice's branch** ([concepts: subslice](../concepts.md#subslice)),
   each its own branch with one writer:
   - **`<slice>.steps`,** owned by the builder: the plan's Implementation steps, Timings, and
     anything the design left to the builder to design (said what was chosen, and why).
   - **`<slice>.validation`,** owned by the verifier: the plan's Validation, a step per done-when
     line, what each shows, the scenarios' tags.

   **By hand until 003a2:** the maintainer makes the two branches from the slice's branch head,
   named as their ids, with no slice facts, and logs them in `by-hand.md`. Each writes only its
   section of the slice's plan; the slice's plan holds the rest. Either may be split, its owner
   proposing and the maintainer approving, each piece the same purpose.

2. **The verifier doesn't read the steps** until both are merged: its validation is written from
   the approved design and the code as it is. The builder may read the validation as it's written.
3. **Each part handed off** when written: committed, the format check passed, the maintainer told,
   naming the commit ([messages](messages.md)).

## 3. Brought together

1. **Merged** by the maintainer, each subslice into the slice's branch ([merging](merging.md)); the
   plan's two sections are each one writer's, so they meet without conflict.
2. **Checked against each other** by the verifier, now reading the steps: each done-when line has a
   step that builds it and a validation step that proves it. A gap goes back as an amendment to
   the part that's short: a step added by the builder, a validation step by the verifier, or a
   done-when line changed by the maintainer.
3. **Approved** by the maintainer: the steps and the validation, in the plan's State line. Then the
   build starts, on the slice's branch, by the builder.

## Exceptions

A slice too small for two subslices: the maintainer's call, recorded in the plan's story, with the
verifier still writing its validation before reading the steps. **Open:** what counts as too
small.

## Smells

A verifier whose validation was written after reading the steps: **anchored validation**, a
[process smell](../concepts.md#smell-and-its-types), named in the review and taken back to step 2.2.
