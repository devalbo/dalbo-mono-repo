# slice-NNN's verification: what shows it holds as the design says

**Its kind first** ([concepts](../../../guide/concepts.md#slice), devalbo, 2026-12-21: "i guess the "type" of slice needs to be spelled out... for migration, verification is more about data integrity and portability than was a specific feature implemented correctly (because migrating the data IS the feature)"): for a migration, the checks are of the data's integrity and portability, every item from the old form to the new and back; for a feature, of what it does, case by case; for maintenance, that nothing changed that shouldn't.

Template: verification, version 12, 2026-12-29T03:48Z.

Author: <the verifier, named by the user, a caller id, a name as dalbo's --author takes it (cl-albo1, devalbo)>. Reviewer:
<the builder>.

<!--
The verification template (bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A plan in three"). Copy
it to docs/dalbo/system-of-record/slices/slice-NNN/verification.md; keep the Template line above, so the plan says which
version it started from; replace each <…>; drop this comment. Written by the slice's verifier,
named by the user, never the one who writes the implementation plan. Reviewed by the builder, with
docs/dalbo/system-of-record/templates/reviews/verification-plan.md as the guide. Once implementation and
verification are underway, changes to the plans come as decisions in decisions.md, settled in
dialog, never new rounds of review.

HOW TO WRITE IT (the user's rules, 2026-12-09, all in one place):

1. From the design alone, never the implementation plan: it judges whatever is built. Each check
   names the design section it holds to, and each acceptance criterion in notes.md is shown by at
   least one check, named, or the plan says why it can't be checked.

2. Assume 100% unit coverage. The implementation brings its unit tests to 100% coverage of what it
   adds and changes (the package's coverageMinimum). Good design puts the logic where unit tests
   reach it, so the logic-heavy checks are the unit tests' to show. Where the plan lists behaviours
   the design promises (a schema's refusals, an engine's cases, a service's scenarios), it lists
   them as what the unit tests must show, never as extra tests beside them.

3. Existing tests first, and what they cover. EXAMINE THE TESTS THAT ALREADY EXIST in the area: read
   them, by file, say what they already cover of the design and what they don't, and say of each
   whether it's leveraged as it is, extended, or replaced. An existing test that helps
   verify, used or extended, beats a new one; nothing is built twice, and nothing that pinned the
   old behaviour is missed.
   DO THIS BEFORE PLANNING ANY CHECK, then list what the design adds or changes that no test covers,
   and where each is best tested. The checks follow from that list, and each row of it has one.

4. Only tests that add value. Each new test says what it shows that no other test does; a test
   that adds nothing isn't planned. Read what the library does first: where nothing of ours could
   break the test, only the library, it isn't planned (test design, "What's the library's, and
   what's ours").

5. The kinds past unit, each with what it adds or why the slice needs none (TEST_PLAN.md places
   them). Three are always weighed (versions 6 and 7):
   - Integration: the system as it runs. A command, through the real binary, against its real stores
     and files, showing the store or the system does what the design says (what's written, what's
     refused, what's left on disk); and wiring, and a new implementation interchangeable with the one
     it replaces. Never the logic again.
   - e2e: several commands, in order, to a higher-level objective a person or an agent has (a store
     set up, used, migrated and used again; a slice started, moved and landed), as they'd run them;
     dalbo's `@e2e` tier, by hand until slice-002e builds it.
   - Property: laws that hold over many cases (a parse and its rendering, an id and its fact, a
     migration and the facts it keeps), where listing cases wouldn't do.
   - Misbehaviour, conformance, browser, repo: where the design calls for them.

6. Affordable: no check reaches past an interface it isn't testing, and no full check, real
   candidate or other heavy run inside a test; a command that starts one is checked at its runner.

7. Say what "done" means, ending in the sign-off.

8. Not the implementation's shape. A check says what's seen from outside: output, exit code, the
   facts, the files, as a person or an agent would see them; never a function, a type, a module or a
   code path, which are the implementation's to choose and the unit tests' to reach. Written as good
   Gherkin is (the guide's gherkin.md): behaviour, in the user's words, so it holds however it's built.

9. Built by the verifier, during the build. The integration, e2e and property tests this plans are
   the verifier's to write, in the implementation's effort: on the slice's verification branch, from
   the slice's branch as it's built, merged in once, when the build is done, before the sign-off (devalbo,
   2026-12-13, through cl-vk7's msg 45: "merged ... at reconciliation, not between steps"), each failing
   until the code it checks is there (devalbo, 2026-12-13: "rv1 should build the checks, shouldn't they?"), and
   unmarked: a mark for a test expected to fail is refused by `pnpm check` (slice-031a), the done message naming what fails till the reconciliation
   (devalbo, 2026-12-21: "we know they're going to fail until reconciliation is complete"). The unit tests are the
   builder's, with its code, at 100% coverage.

10. Each check names the fault it's to catch, and what's printed with that fault in. Where that's the
   same as without it, the check can't fail: change its set-up. The faults are planted on the real
   build when the halves are joined (devalbo, 2026-12-23, slice-033's retro, 4: "Take it (Recommended)").

Versions (newest first; a change bumps the number and the time, and says what changed):
- 12, 2026-12-29T03:48Z: no test of what only the library could break (rule 4) (devalbo, 2026-12-29, by cl-rv1/999 and 1000).
- 11, 2026-12-23T02:20Z: no test is marked as expected to fail (rule 9) (slice-031a).
- 10, 2026-12-23T01:20Z: each check's fault, and what's printed with it in (rule 10) (slice-033's retro, 4).
- 9, 2026-12-21T14:30Z: the checks unmarked while the build is in flight (rule 9) (devalbo, 2026-12-21: "i don't know that it makes sense to mark tests to fail until merged").
- 8, 2026-12-13T14:32Z: the analysis first, before any check is planned: the tests already in the area,
  moved to the top, then what's new and where it's tested, a table (rule 3) (devalbo, 2026-12-13: "before "Verification plan written verifier" should come an existing test coverage analysis/new features and where to test analysis").
  And holes in the existing tests, each the slice owner's decision (devalbo, 2026-12-13: "if a test hold/coverage gap is noticed, that should become its own decision for maintainer").
- 7, 2026-12-13T08:15Z: property weighed with integration and e2e; the integration, e2e and property
  tests built by the verifier, in the implementation's effort (rule 9, corrected the same day) (devalbo, 2026-12-13: "additionally, the integration tests and e2e tests, and property tests (i forgot to mention them earlier) will ideally all be written in the implementation branch/effort, though reconciliation will be where the real trial of how well the planning was done/contracts were specified").
- 6, 2026-12-13T08:00Z: existing tests read for what they cover; integration for the store and the
  system as they run, e2e for several commands to an objective, both always weighed; checks never
  of the implementation's shape (rule 8) (devalbo, 2026-12-13: "make sure that process for coming up with verification plan evaluates existing test coverage, but considers integration to confirm store/system level operation, and e2e for tests across commands to perform higher level objectives as well, and not be too specific about implementation of tool (like good gherkin shouldn't be, anyway)").
- 4, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 3, 2026-12-09T04:14Z: its author's field, and its reviewer's, as caller ids.
- 2, 2026-12-09T04:10Z: review files by-<reviewer>.md, first from-; the slice's sign-off in sign-off/, first verification/.
- 1, 2026-12-09T03:58Z: first.
-->

From design.md alone, as approved at <head>.

## The tests already in the area, read

- **Replaced:** <file: what it pins, and what takes its place>.
- **Extended:** <file: what it gains>.
- **Leveraged as they are:** <file: what it shows for this slice>.
- **To read:** <files matching the search, each kept or changed>.

## What's new, and where it's tested

| What the design adds or changes | Covered already, by | Where it's best tested, and why    |
| ------------------------------- | ------------------- | ---------------------------------- |
| <a behaviour, its section>      | <test, part, none>  | <unit, integration, e2e, property> |

## Holes in the existing tests

<Each a decision of its own, the slice owner's, or who it goes up to; or none found.>

| What isn't held, and where | What could go wrong unseen | Decided (here, another slice, the backlog, left and why), quoted |
| -------------------------- | -------------------------- | ---------------------------------------------------------------- |
| <a behaviour, file>        | <…>                        | <…>                                                              |

## Acceptance criteria

<Each from notes.md, and the checks below that show it, or why it can't be checked.>

## Unit coverage, and the kinds past it

The implementation brings <package>'s unit tests to 100% coverage of what it adds and changes; the
behaviours below marked as the unit tests' are theirs to show. Past them:

- **Integration:** <the system as it runs, a command against its real stores and files; wiring;
  each test with what only it shows; or none, and why>.
- **Property:** <laws held over many cases, or none and why>.
- **Conformance:** <…>.
- **Browser:** <…>.
- **Repo:** <…>.
- **e2e:** <several commands to an objective a person or agent has, as they'd run them; or none, and
  why>.
- **Misbehaviour:** <…>.
- **Things at once, and kills:** <each test of two processes at once, or of a run killed partway; or none>. Each
  prints what every side did, its output and exit, when it fails, and kills at a point it can reach, never after a
  time ([style guide](../../../guide/style-guide.md) 3; devalbo, 2026-12-14: "yes, add it to the style guide and template", taking slice-003a2c's retro proposal from cl-vk7's msg 103 and cl-rv1's msg 100).

## The schemas (the unit tests')

<Each with values it takes and refuses.>

## <The design's sections, one each> (the unit tests', or the kind that shows it)

<Behaviours through the interfaces, each naming its design section.>

## The commands

<Each --help matching the design word for word; each example run printing what the design shows;
each refusal.>

## By hand, once

<What a person or clanker runs by hand, and where it's recorded.>

## What it changes that it didn't say

<Found by reading the whole change against what the plan says it changes (devalbo, 2026-12-11: "part of verification/validation analysis should be to capture these "maintenance" type of "surprising" changes"; principles, "A change changes only what it says"): every other
difference a user, a clanker, a script or another repo could notice. A command's output worded
otherwise or a line added (as "Did you mean `--state`?" was, in slice-002a2's validation), a
refusal's code, an option's default, a file moved, a dependency bumped, a check made stricter.
For each: who it touches, and how they're told: a message relayed, a line in the hand-off and the
daily, or a deprecation warning the software gives. None found is said, with how it was looked
for.>

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once when what it
  checks is broken.
- Nothing regressed: the search of every test and fixture for what the slice changes, with what
  matched run; the head's --quick; at the candidate, the full check.
- The e2e's result named, never holding the merge.
- Every change it didn't say it makes, listed above, each told to whoever it touches.
- The sign-off, by anyone capable and qualified to judge it, naming each run, in
  docs/dalbo/system-of-record/slices/<slice-NNN>/reviews/sign-off/.
