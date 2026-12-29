# slice-NNN's plan: <what it changes, in one line>

Template: plan, version 10, 2026-12-29T03:50Z.

Author: <a name as dalbo's --author takes it (cl-albo1, devalbo)>. Asked by: <who asked>.
Reviewer: <any peer but the author>.

<!--
The plan of a small slice (bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A small
slice"): one owner's area, changing no contract (no exported type, schema, saved format, command
words another package or person relies on, or document that ships, as a skill, which agents rely
on), unless its two hand-off reviews read the change as a contract. Copy it to
docs/dalbo/system-of-record/slices/slice-NNN/plan.md and replace each <…>; drop this comment. One
reviewer, any peer but the author, with templates/reviews/review.md as the form; approved, the slice
is ready to pick up, by the reviewer or any peer (formats.md 13, 14).

Versions (newest first; a change bumps the number and the time, and says what changed):
- 10, 2026-12-29T03:50Z: what's already offered for the job, in "What it rests on" (devalbo, 2026-12-29: "yes").
- 9, 2026-12-28T18:45Z: "What it rests on", required, its sources quoted (devalbo, 2026-12-28: "how do we get "check the docs, look at the source code" to be a more native behavior?"; then "yes").
- 8, 2026-12-26T20:35Z: says what's added, reworked and taken out, tests too (devalbo, 2026-12-26: "decisions about adding code vs deleting/reworking should be handled in design").
- 7, 2026-12-24T00:20Z: says it's one phase to sign, or is planned by the design template (devalbo, 2026-12-23: "maybe post planning of a slice, it should be to take phases and tie them out to subslices for verificatoin/sign off").
- 6, 2026-12-23T13:45Z: what a checkout runs after the merge, and a count taken again at the start (devalbo, slice-031b's retro, 3 and 4).
- 5, 2026-12-12T16:45Z: why kept apart from how (practice P11, from bfg-mono-repo): the plan opens
  with what the slice is for, and each line of its definition of done carries its why.
- 4, 2026-12-11T19:55Z: a document that ships is a contract (devalbo, 2026-12-11, of cl-rp1's
  question 9 on slice-008's plan: "Yes, a contract (Recommended)"); a small slice may change one if
  its two hand-off reviews read it as one.
- 3, 2026-12-11T16:45Z: "How it's checked" asks what the change does that it didn't say.
- 2, 2026-12-11T00:10Z: a "Definition of done", required; the reviewer any peer but the author, no requester
  (slice-002's reviews: devalbo, 2026-12-10, peers, not roles).
- 1, 2026-12-09T23:48Z: first, from STARTING_A_SLICE.md's "A small slice".
-->

## What it's for

<Why the slice exists: what will be better, and for whom, once it's done. No how.>

## Definition of done

<Required; approval is refused while it's empty. One line may do (devalbo, 2026-12-10: "definition
of done can point to simply be that agent X approves what's been done"). Each line with its why:
what real history should show once it holds.>

## What it changes, and why

<The change, by path, and the words that asked for it, quoted and dated. A package or a dependency added: who other than the builder approves it, and what each checkout runs after the merge. A count this leans on: the commit it was taken at, and taken again the day the slice starts.>

- **Adds:** <the bulk of it, or "nothing">
- **Reworks:** <what's there now and is changed or moved, its tests too, or "nothing">
- **Takes out:** <code, commands and tests that go, and what has their job now, or "nothing">

## The answers

1. **<The choice>:** "<the answer, quoted>" (<date>). Rejected: <what, and why>.

## What it rests on

<Each thing it takes for so of a library, a tool or the computer, looked up **before any trial of it**: in its own docs at the version we have, then in its
code where they're silent. The words themselves, quoted by whoever decides by them, and not a link alone. What nobody promises says "only tried", and has a
test. A trial shows what one version did once. **What's already offered for this job, and isn't used, has a row too,** beginning "not used:", with why not,
by what was tried; or, under the table: Nothing more is offered for this job, by <what was read, and its version>. With nothing relied on, this one line and no table: Nothing outside our own code.>

| It relies on                       | The source says                                       | Where                                 | So                                                    |
| ---------------------------------- | ----------------------------------------------------- | ------------------------------------- | ----------------------------------------------------- |
| <what has to be so for it to work> | "<its own words>", or: only tried, <by whom, on what> | <a link, or a file and line; version> | <what the design does by it; the test, if only tried> |

## How it's checked

<**Can it stop partway, or leave work for later?** Then a test with two commands arriving at once, and what each finds (devalbo, 2026-12-28). Else say that it can't. One phase, verified and signed whole. With two that would be signed apart, it's planned by templates/design.md, which ties each to a subslice.>

<The unit tests at 100% coverage of what it changes; any test past them, and what only it shows;
what's run by hand.>

<And what it changes that it didn't say: every other difference someone could notice (an output's
words, a default, a file moved, a dependency), found by reading the whole change, each with who it
touches and how they're told; none found is said.>
