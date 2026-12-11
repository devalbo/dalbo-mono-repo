Feature: dalbo slice start

  ```text
  dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] --author <agent>
  ```

  Run once, by the maintainer, for a slice that's added and has no state yet or is `planned`. It
  checks everything before it writes; records `sliceStarted` (and `planned`, for a slice with no
  state); writes the plan, filled in, to `docs/dalbo/plans/<branch>.md` in the working copy; and
  prints the maintainer's three git commands. dalbo makes no git writes. [Every command](common.feature)
  holds too.

  - **The branch** is `<slice>-<short>`. The short name is `--short`, else the plan's own, else the
    title's first three words, lowercased and joined by hyphens.
  - **It starts on** `main` for a slice at the top; for a part, its parent's recorded branch, or
    `--onto` when the parent has no start recorded.
  - **The plan** is `--plan-from`'s file, read against `docs/dalbo/plans/TEMPLATE.md`, or, with
    `--title`, drafted from the template: the how-to paragraph left out, the date filled in. Its
    title line and branch line are filled in with the slice's id and branch, nothing else.

  Background:
    Given docs/dalbo/plans/TEMPLATE.md holds:
      """
      # slice-NNN: <title>

      Branch `slice-NNN-<short>`.

      How to use this template: copy it.

      **State: drafted <date>, not approved yet.**

      ## Why this slice

      ## Goal
      """

  Rule: Started

    A repo in git, on `main`, with a commit: slice-002e's e2e tier runs these.

    @START-01 @e2e
    Scenario: drafted from the template
      Given I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      When I run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001-validate-slice-start …
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'slice-001 its plan'
        dalbo: slice-001 sliceStarted … to sqlite and evolu
        dalbo: slice-001 sliceUpdate … to sqlite and evolu
        dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0

    @START-02 @e2e
    Scenario: the plan it wrote
      Given I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      When I run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"
      Then docs/dalbo/plans/slice-001-validate-slice-start.md holds:
        """
        # slice-001: Validate slice start

        Branch `slice-001-validate-slice-start`.

        **State: drafted …, not approved yet.**

        ## Why this slice

        ## Goal
        """

    @START-03 @e2e
    Scenario: from a plan's file
      Given I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      And plan.md holds:
        """
        # slice-NNN: Validate slice start

        Branch `slice-NNN-<short>`.

        **State: drafted 2026-12-11, not approved yet.**

        ## Why this slice

        ## Goal
        """
      When I run "pnpm dalbo slice start slice-001 --plan-from plan.md --author devalbo"
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001-validate-slice-start …
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'slice-001 its plan'
        dalbo: slice-001 sliceStarted … to sqlite and evolu
        dalbo: slice-001 sliceUpdate … to sqlite and evolu
        dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0
      And docs/dalbo/plans/slice-001-validate-slice-start.md holds:
        """
        # slice-001: Validate slice start

        Branch `slice-001-validate-slice-start`.

        **State: drafted …, not approved yet.**

        ## Why this slice

        ## Goal
        """

    @START-04 @e2e
    Scenario: a slice planned already
      Given I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      And I have run "pnpm dalbo slice set slice-001 --state planned --author devalbo"
      When I run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001-validate-slice-start …
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'slice-001 its plan'
        dalbo: slice-001 sliceStarted … to sqlite and evolu
        dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0

    @START-05 @e2e
    Scenario: a part, its parent started
      Given I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      And I have run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"
      And I have run "git switch -c slice-001-validate-slice-start main"
      And I have run "git add docs/dalbo/plans/slice-001-validate-slice-start.md"
      And I have run "git commit -m 'slice-001 its plan'"
      And I have run "pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo"
      When I run "pnpm dalbo slice start slice-001a --title "A part" --author devalbo"
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001a-a-part …
          git add docs/dalbo/plans/slice-001a-a-part.md
          git commit -m 'slice-001a its plan'
        dalbo: slice-001a sliceStarted … to sqlite and evolu
        dalbo: slice-001a sliceUpdate … to sqlite and evolu
        dalbo: slice-001a starts on slice-001a-a-part, from slice-001-validate-slice-start, with docs/dalbo/plans/slice-001a-a-part.md
        """
      And it exits 0

    @START-06 @e2e
    Scenario: a part whose parent has no start, with --onto
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And I have run "pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo"
      And I have run "git branch by-hand main"
      When I run "pnpm dalbo slice start slice-001a --title "A part" --onto by-hand --author devalbo"
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001a-a-part …
          git add docs/dalbo/plans/slice-001a-a-part.md
          git commit -m 'slice-001a its plan'
        dalbo: slice-001a sliceStarted … to sqlite and evolu
        dalbo: slice-001a sliceUpdate … to sqlite and evolu
        dalbo: slice-001a starts on slice-001a-a-part, from by-hand, with docs/dalbo/plans/slice-001a-a-part.md
        """
      And it exits 0

    @START-07 @e2e
    Scenario: a part whose parent is dropped, or landed
      Given I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      And I have run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"
      And I have run "git switch -c slice-001-validate-slice-start main"
      And I have run "git add docs/dalbo/plans/slice-001-validate-slice-start.md"
      And I have run "git commit -m 'slice-001 its plan'"
      And I have run "pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo"
      And I have run "pnpm dalbo slice add --name "another" --parent slice-001 --author devalbo"
      And I have run "pnpm dalbo slice set slice-001 --state dropped --author devalbo"
      When I run "pnpm dalbo slice start slice-001b --title "Another part" --author devalbo"
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001b-another-part …
          git add docs/dalbo/plans/slice-001b-another-part.md
          git commit -m 'slice-001b its plan'
        dalbo: slice-001b sliceStarted … to sqlite and evolu
        dalbo: slice-001b sliceUpdate … to sqlite and evolu
        dalbo: slice-001b starts on slice-001b-another-part, from slice-001-validate-slice-start, with docs/dalbo/plans/slice-001b-another-part.md
        dalbo: slice-001, which slice-001b is part of, is dropped
          started all the same; if its work isn't over: pnpm dalbo slice set slice-001 --state planned --author devalbo
        """
      And it exits 0

  Rule: Refused, nothing written

    @START-10
    Scenario: a slice not added
      When I run "pnpm dalbo slice start slice-009 --title "Validate" --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_NOT_FOUND: no slice slice-009
          add it before starting it: pnpm dalbo slice add --name "<name>" --author devalbo
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-11 @e2e
    Scenario: a slice started already
      Given I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      And I have run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"
      When I run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_STARTED: slice-001 started already, at …, with docs/dalbo/plans/slice-001-validate-slice-start.md on slice-001-validate-slice-start
          a slice starts once: pnpm dalbo slices says how its branch stands
        """
      And it exits 2
      And the store holds 1 sliceStarted facts

    @START-12
    Scenario: a slice past planned
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And I have run "pnpm dalbo slice add --name "second" --author devalbo"
      And I have run "pnpm dalbo slice add --name "third" --author devalbo"
      And I have run "pnpm dalbo slice set slice-003 --state building --author devalbo"
      When I run "pnpm dalbo slice start slice-003 --title "Third" --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_MOVE_INVALID: slice-003 is building
          slice start takes a slice with no state yet, or planned
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-13
    Scenario: a part whose parent has no start, no --onto
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And I have run "pnpm dalbo slice add --name "second" --author devalbo"
      And I have run "pnpm dalbo slice add --name "third" --author devalbo"
      And I have run "pnpm dalbo slice add --name "fourth" --author devalbo"
      And I have run "pnpm dalbo slice add --name "a part" --parent slice-004 --author devalbo"
      When I run "pnpm dalbo slice start slice-004a --title "A part" --author devalbo"
      Then it prints:
        """
        dalbo: ONTO_INVALID: slice-004 has no start recorded
          give --onto with the branch it's on
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-14 @e2e
    Scenario: --onto other than the parent's recorded branch
      Given I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      And I have run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"
      And I have run "pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo"
      When I run "pnpm dalbo slice start slice-001a --title "A part" --onto main --author devalbo"
      Then it prints:
        """
        dalbo: ONTO_INVALID: slice-001a starts on slice-001-validate-slice-start, not main
          leave out --onto
        """
      And it exits 2
      And the store holds 1 sliceStarted facts

    @START-15 @e2e
    Scenario: --onto a branch that isn't there
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And I have run "pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo"
      When I run "pnpm dalbo slice start slice-001a --title "A part" --onto nowhere --author devalbo"
      Then it prints:
        """
        dalbo: BRANCH_NOT_FOUND: no branch nowhere to start on
          make or fetch it, then start again
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-16 @e2e
    Scenario: the branch there already
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And I have run "pnpm dalbo slice add --name "second" --author devalbo"
      And I have run "git branch slice-002-taken main"
      When I run "pnpm dalbo slice start slice-002 --title "Taken" --author devalbo"
      Then it prints:
        """
        dalbo: BRANCH_EXISTS: branch slice-002-taken is there already
          give --short for another branch
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-17 @e2e
    Scenario: a file at the plan's path already
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And docs/dalbo/plans/slice-001-mine.md holds:
        """
        Mine.
        """
      When I run "pnpm dalbo slice start slice-001 --title "Mine" --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_EXISTS: docs/dalbo/plans/slice-001-mine.md is in the working copy already, where slice start writes the plan
          move it aside, or give --short for another branch and plan
        """
      And it exits 2
      And docs/dalbo/plans/slice-001-mine.md holds:
        """
        Mine.
        """
      And the store holds 0 sliceStarted facts

    @START-18
    Scenario: --plan-from a file that isn't there
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      When I run "pnpm dalbo slice start slice-001 --plan-from /nope.md --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_INVALID: no plan at /nope.md
          give --plan-from a plan's file, or --title for dalbo to draft one
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-19
    Scenario: the template itself, its title unfilled
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      When I run "pnpm dalbo slice start slice-001 --plan-from docs/dalbo/plans/TEMPLATE.md --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_INVALID: the plan isn't the template: its title isn't filled in
          put the plan's title in place of <title>, or give --title
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-20
    Scenario: a heading renamed
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And plan.md holds:
        """
        # slice-NNN: Validate slice start

        Branch `slice-NNN-<short>`.

        **State: drafted 2026-12-11, not approved yet.**

        ## Why this slice

        ## Aim
        """
      When I run "pnpm dalbo slice start slice-001 --plan-from plan.md --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_INVALID: the plan isn't the template: its headings aren't the template's: "## Goal" is expected where it has "## Aim"
          every ## heading of docs/dalbo/plans/TEMPLATE.md, in order, each bare or ending in one note in brackets
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-21
    Scenario: a plan naming another slice
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And I have run "pnpm dalbo slice add --name "second" --author devalbo"
      And plan.md holds:
        """
        # slice-007: Another

        Branch `slice-007-another`.

        **State: drafted 2026-12-11, not approved yet.**

        ## Why this slice

        ## Goal
        """
      When I run "pnpm dalbo slice start slice-002 --plan-from plan.md --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_INVALID: the plan names slice-007, not slice-002
          start slice-007 with it, or leave its id slice-NNN
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-22
    Scenario: a branch line half filled in
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And I have run "pnpm dalbo slice add --name "second" --author devalbo"
      And I have run "pnpm dalbo slice add --name "third" --author devalbo"
      And I have run "pnpm dalbo slice add --name "fourth" --author devalbo"
      And I have run "pnpm dalbo slice add --name "fifth" --author devalbo"
      And I have run "pnpm dalbo slice add --name "sixth" --author devalbo"
      And plan.md holds:
        """
        # slice-006: Sixth

        Branch `slice-006-<short>`.

        **State: drafted 2026-12-11, not approved yet.**

        ## Why this slice

        ## Goal
        """
      When I run "pnpm dalbo slice start slice-006 --plan-from plan.md --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_INVALID: the plan isn't the template: its branch line names slice-006 but still says <short>: it's half filled in
          leave it slice-NNN-<short>, for slice start to fill in, or fill in both
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-23
    Scenario: --short against the plan's own
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And plan.md holds:
        """
        # slice-001: Mine

        Branch `slice-001-mine`.

        **State: drafted 2026-12-11, not approved yet.**

        ## Why this slice

        ## Goal
        """
      When I run "pnpm dalbo slice start slice-001 --plan-from plan.md --short theirs --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_INVALID: the plan's short name is mine, not --short theirs
          leave out --short, or leave the plan's short name <short>
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    @START-24
    Scenario: a title with no letters or digits, no --short
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      When I run "pnpm dalbo slice start slice-001 --title "!!!" --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_INVALID: the plan's title gives no short name
          give --short
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

    # Fails, and so tagged: dalbo refuses both with PLAN_INVALID and no usage, not with the usage as this
    # entry says (it was never run before slice-002a3). Which is right is devalbo's to say.
    @START-25 @fails
    Scenario: both --plan-from and --title, or neither
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And plan.md holds:
        """
        # slice-NNN: Validate slice start

        Branch `slice-NNN-<short>`.

        **State: drafted 2026-12-11, not approved yet.**

        ## Why this slice

        ## Goal
        """
      When I run "pnpm dalbo slice start slice-001 --plan-from plan.md --title "Validate" --author devalbo"
      Then it prints:
        """
        usage:
          dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] <writes>
          dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] <writes>
          dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
          dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] <writes>
          dalbo slices [--state <state>] [--owner <agent>] <reads>
          dalbo relay [--port 4398]
          dalbo help

          writes: --author <agent> [--relay <ws url>]   to sqlite and evolu both
          reads:  [--store sqlite|evolu] [--author <agent>] [--relay <ws url>]   from one; sqlite by default
          states: planned backlog building landed-on-parent landed-on-main dropped
        """
      And it exits 2
      When I run "pnpm dalbo slice start slice-001 --author devalbo"
      Then it prints:
        """
        usage:
          dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] <writes>
          dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] <writes>
          dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
          dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] <writes>
          dalbo slices [--state <state>] [--owner <agent>] <reads>
          dalbo relay [--port 4398]
          dalbo help

          writes: --author <agent> [--relay <ws url>]   to sqlite and evolu both
          reads:  [--store sqlite|evolu] [--author <agent>] [--relay <ws url>]   from one; sqlite by default
          states: planned backlog building landed-on-parent landed-on-main dropped
        """
      And it exits 2
      And the store holds 0 sliceStarted facts

  Rule: Recorded, the plan not written

    START-30's facts are written before the plan, on purpose (devalbo, 2026-12-06: "shouldn't the
    file/plan being written depend on the facts being written?"); `slices` then says the plan is
    missing (SLICES-08).

    @START-30 @e2e
    Scenario: the plans folder not writable
      Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
      And I have run "pnpm dalbo slice add --name "second" --author devalbo"
      And I have run "pnpm dalbo slice add --name "third" --author devalbo"
      And the plans folder is read-only
      When I run "pnpm dalbo slice start slice-003 --title "Third" --author devalbo"
      Then it prints:
        """
        # slice-003: Third

        Branch `slice-003-third`.

        **State: drafted …, not approved yet.**

        ## Why this slice

        ## Goal

        """
      And it says on stderr:
        """
        dalbo: PLAN_WRITE_FAILED: slice-003 is started, but its plan couldn't be written to docs/dalbo/plans/slice-003-third.md: Error: EACCES: …
          its text is on stdout (this on stderr): make docs/dalbo/plans writable and save it there; pnpm dalbo slices then gives the git commands
        """
      And it exits 2
      And the store holds 1 sliceStarted facts
