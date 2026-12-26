# slice-NNN's plan: <what it changes, in one line>

Template: plan, version 8, 2026-12-26T20:35Z.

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

## How it's checked

<One phase, verified and signed whole. With two that would be signed apart, it's planned by templates/design.md, which ties each to a subslice.>

<The unit tests at 100% coverage of what it changes; any test past them, and what only it shows;
what's run by hand.>

<And what it changes that it didn't say: every other difference someone could notice (an output's
words, a default, a file moved, a dependency), found by reading the whole change, each with who it
touches and how they're told; none found is said.>
