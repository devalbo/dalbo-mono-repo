# slice-NNN's plan: <what it changes, in one line>

Template: plan, version 3, 2026-12-11T16:45Z.

Author: <a name as dalbo's --author takes it (cl-albo1, devalbo)>. Asked by: <who asked>.
Reviewer: <any peer but the author>.

<!--
The plan of a small slice (bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A small
slice"): one owner's area, changing no contract (no exported type, schema, saved format, or command
words another package or person relies on). Copy it to
docs/dalbo/system-of-record/slices/slice-NNN/plan.md and replace each <…>; drop this comment. One
reviewer, any peer but the author, with templates/reviews/review.md as the form; approved, the slice
is ready to pick up, by the reviewer or any peer (formats.md 13, 14).

Versions (newest first; a change bumps the number and the time, and says what changed):
- 2, 2026-12-11T00:10Z: a "Definition of done", required; the reviewer any peer but the author, no requester
  (slice-002's reviews: devalbo, 2026-12-10, peers, not roles).
- 1, 2026-12-09T23:48Z: first, from STARTING_A_SLICE.md's "A small slice".
-->

## Definition of done

<Required; approval is refused while it's empty. One line may do (devalbo, 2026-12-10: "definition
of done can point to simply be that agent X approves what's been done").>

## What it changes, and why

<The change, by path, and the words that asked for it, quoted and dated.>

## The answers

1. **<The choice>:** "<the answer, quoted>" (<date>). Rejected: <what, and why>.

## How it's checked

<The unit tests at 100% coverage of what it changes; any test past them, and what only it shows;
what's run by hand.>

<And what it changes that it didn't say: every other difference someone could notice (an output's
words, a default, a file moved, a dependency), found by reading the whole change, each with who it
touches and how they're told; none found is said.>
