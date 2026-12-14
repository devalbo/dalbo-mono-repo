Feature: dalbo slice start

  ```text
  dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] [--author <agent>]
  ```

  **On `main`: designed, not built.** slice-002a builds it; until slice-002 lands, `main` has no
  `slice start` ([where they stand](README.md#where-they-stand)).

  Run once, by the maintainer, for a slice that's added and has no state yet or is `planned`; run
  again, the same start by the same author, it finishes what's missing (Finished, run again). It
  checks everything before it writes; records `sliceStartedOnBranch` (and a `sliceStateSet` of `planned`, for a slice with no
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
    Given the store is the set's

  Rule: Started

    A repo in git, on `main`, with a commit: slice-002e's e2e tier runs these, and defines the steps
    that make their branches. The plan is drafted from a short template, or read against it.

    Background:
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """

    @START-01 @e2e
    Scenario: drafted from the template
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo
        """
      Then it prints:
        """
        {{started-slice-001}}
        """
      And it exits 0

    @START-02 @e2e
    Scenario: the plan it wrote
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo
        """
      Then docs/dalbo/plans/slice-001-validate-slice-start.md holds:
        """
        {{plan-written-slice-001}}
        """

    @START-03 @e2e
    Scenario: from a plan's file
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And plan.md holds:
        """
        # slice-NNN: Validate slice start

        Branch `slice-NNN-<short>`.
        {{plan-affects}}

        {{plan-state-given}}

        ## Why this slice

        ## Goal
        """
      When I run "pnpm dalbo slice start slice-001 --plan-from plan.md --author devalbo"
      Then it prints:
        """
        {{started-slice-001}}
        """
      And it exits 0
      And docs/dalbo/plans/slice-001-validate-slice-start.md holds:
        """
        {{plan-written-slice-001}}
        """

    @START-04 @e2e
    Scenario: a slice planned already
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And slice-001 is planned
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo
        """
      Then it prints:
        """
        {{git-slice-001}}
        dalbo: slice-001 sliceStartedOnBranch … to {{store}}
        dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0

    @START-05 @e2e
    Scenario: a part, its parent started
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And slice-001 has been started with the title "Validate slice start"
      And slice-001's branch has been made with its plan committed
      And these slices have been added:
        | slice      | name   | parent    |
        | slice-001a | a part | slice-001 |
      When I run:
        """
        pnpm dalbo slice start slice-001a --title "A part" --author devalbo
        """
      Then it prints:
        """
        {{git-slice-001a}}
        dalbo: slice-001a sliceStartedOnBranch … to {{store}}
        dalbo: slice-001a sliceStateSet … to {{store}}
        dalbo: slice-001a starts on slice-001a-a-part, from slice-001-validate-slice-start, with docs/dalbo/plans/slice-001a-a-part.md
        """
      And it exits 0

    @START-06 @e2e
    Scenario: a part whose parent has no start, with --onto
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-001a | a part | slice-001 |
      And branch by-hand has been made from main
      When I run:
        """
        pnpm dalbo slice start slice-001a --title "A part" --onto by-hand --author devalbo
        """
      Then it prints:
        """
        {{git-slice-001a}}
        dalbo: slice-001a sliceStartedOnBranch … to {{store}}
        dalbo: slice-001a sliceStateSet … to {{store}}
        dalbo: slice-001a starts on slice-001a-a-part, from by-hand, with docs/dalbo/plans/slice-001a-a-part.md
        """
      And it exits 0

    @START-07 @e2e
    Scenario: a part whose parent is dropped, or landed
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And slice-001 has been started with the title "Validate slice start"
      And slice-001's branch has been made with its plan committed
      And these slices have been added:
        | slice      | name    | parent    |
        | slice-001a | a part  | slice-001 |
        | slice-001b | another | slice-001 |
      And slice-001 is dropped
      When I run:
        """
        pnpm dalbo slice start slice-001b --title "Another part" --author devalbo
        """
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001b-another-part …
          git add docs/dalbo/plans/slice-001b-another-part.md
          git commit -m 'slice-001b its plan'
        dalbo: slice-001b sliceStartedOnBranch … to {{store}}
        dalbo: slice-001b sliceStateSet … to {{store}}
        dalbo: slice-001b starts on slice-001b-another-part, from slice-001-validate-slice-start, with docs/dalbo/plans/slice-001b-another-part.md
        dalbo: slice-001, which slice-001b is part of, is dropped
          started all the same; if its work isn't over: pnpm dalbo slice set slice-001 --state planned --author devalbo
        """
      And it exits 0

  Rule: Refused, nothing written

    Everything is checked before anything is written, so a refusal leaves the stores and the working
    copy as they were. A plan read against the template is read against the short one.

    @refusals
    Scenario Outline: refused: <case>
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        <command>
        """
      Then it prints:
        """
        dalbo: <says>
          <todo>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id       | case                                          | command                                                                | says                                               | todo                                                              |
        | START-18 | --plan-from a file that isn't there           | pnpm dalbo slice start slice-001 --plan-from /nope.md --author devalbo | PLAN_INVALID: no plan at /nope.md                  | give --plan-from a plan's file, or --title for dalbo to draft one |
        | START-24 | a title with no letters or digits, no --short | pnpm dalbo slice start slice-001 --title "!!!" --author devalbo        | PLAN_INVALID: the plan's title gives no short name | give --short                                                      |

    @START-10
    Scenario: a slice not added
      When I run:
        """
        pnpm dalbo slice start slice-009 --title "Validate" --author devalbo
        """
      Then it prints:
        """
        dalbo: SLICE_NOT_FOUND: no slice slice-009
          add it before starting it: pnpm dalbo slice add --name "<name>" --author devalbo
        """
      And it exits 2
      And nothing was written

    @START-11 @e2e
    Scenario: a slice started already
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And slice-001 has been started with the title "Validate slice start"
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo
        """
      Then it prints:
        """
        dalbo: SLICE_STARTED: slice-001 started already, at …, with docs/dalbo/plans/slice-001-validate-slice-start.md on slice-001-validate-slice-start
          its facts and its plan file are all there: nothing to finish
          a slice starts once: pnpm dalbo slices says how its branch stands
        """
      And it exits 2
      And nothing was written
      And the stores hold 1 sliceStartedOnBranch facts

    @START-12
    Scenario: a slice past planned
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And slice-003 is building
      When I run:
        """
        pnpm dalbo slice start slice-003 --title "Third" --author devalbo
        """
      Then it prints:
        """
        dalbo: SLICE_MOVE_INVALID: slice-003 is building
          slice start takes a slice with no state yet, or planned
        """
      And it exits 2
      And nothing was written

    @START-13
    Scenario: a part whose parent has no start, no --onto
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-003  | third  |           |
        | slice-004  | fourth |           |
        | slice-004a | a part | slice-004 |
      When I run:
        """
        pnpm dalbo slice start slice-004a --title "A part" --author devalbo
        """
      Then it prints:
        """
        dalbo: ONTO_INVALID: slice-004 has no start recorded
          give --onto with the branch it's on
        """
      And it exits 2
      And nothing was written

    @START-14 @e2e
    Scenario: --onto other than the parent's recorded branch
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And slice-001 has been started with the title "Validate slice start"
      And these slices have been added:
        | slice      | name   | parent    |
        | slice-001a | a part | slice-001 |
      When I run:
        """
        pnpm dalbo slice start slice-001a --title "A part" --onto main --author devalbo
        """
      Then it prints:
        """
        dalbo: ONTO_INVALID: slice-001a starts on slice-001-validate-slice-start, not main
          leave out --onto
        """
      And it exits 2
      And nothing was written
      And the stores hold 1 sliceStartedOnBranch facts

    @START-15 @e2e
    Scenario: --onto a branch that isn't there
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-001a | a part | slice-001 |
      When I run:
        """
        pnpm dalbo slice start slice-001a --title "A part" --onto nowhere --author devalbo
        """
      Then it prints:
        """
        dalbo: BRANCH_NOT_FOUND: no branch nowhere to start on
          make or fetch it, then start again
        """
      And it exits 2
      And nothing was written

    @START-16 @e2e
    Scenario: the branch there already
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And branch slice-002-taken has been made from main
      When I run:
        """
        pnpm dalbo slice start slice-002 --title "Taken" --author devalbo
        """
      Then it prints:
        """
        dalbo: BRANCH_EXISTS: branch slice-002-taken is there already
          give --short for another branch
        """
      And it exits 2
      And nothing was written

    @START-17 @e2e
    Scenario: a file at the plan's path already
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And docs/dalbo/plans/slice-001-mine.md holds:
        """
        Mine.
        """
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "Mine" --author devalbo
        """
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
      And nothing was written

    @START-19
    Scenario: the template itself, its title unfilled
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """
      And these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo slice start slice-001 --plan-from docs/dalbo/plans/TEMPLATE.md --author devalbo"
      Then it prints:
        """
        dalbo: PLAN_INVALID: the plan isn't the template: its title isn't filled in
          put the plan's title in place of <title>, or give --title
        """
      And it exits 2
      And nothing was written

    @START-20
    Scenario: a heading renamed
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """
      And these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And plan.md holds:
        """
        # slice-NNN: Validate slice start

        Branch `slice-NNN-<short>`.
        {{plan-affects}}

        {{plan-state-given}}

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
      And nothing was written

    @START-21
    Scenario: a plan naming another slice
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """
      And these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And plan.md holds:
        """
        # slice-007: Another

        Branch `slice-007-another`.
        {{plan-affects}}

        {{plan-state-given}}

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
      And nothing was written

    @START-22
    Scenario: a branch line half filled in
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """
      And these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
        | slice-004 | fourth |
        | slice-005 | fifth  |
        | slice-006 | sixth  |
      And plan.md holds:
        """
        # slice-006: Sixth

        Branch `slice-006-<short>`.
        {{plan-affects}}

        {{plan-state-given}}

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
      And nothing was written

    @START-23
    Scenario: --short against the plan's own
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """
      And these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And plan.md holds:
        """
        # slice-001: Mine

        Branch `slice-001-mine`.
        {{plan-affects}}

        {{plan-state-given}}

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
      And nothing was written

    # slice-002a2, step 5: the template's Affects line, `## Retro` and `## Done when`, read by
    # readPlan; planFile.test.ts holds them too.
    @START-26
    Scenario Outline: refused: a plan without <without>
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And plan.md holds a plan without <without>
      When I run "pnpm dalbo slice start slice-001 --plan-from plan.md --author devalbo"
      Then it prints:
        """
        dalbo: <says>
          <todo>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id       | without            | says                                                                                                               | todo                                                                                                         |
        | START-26 | its Affects line   | PLAN_INVALID: the plan isn't the template: the line after its branch line doesn't begin "Affects:"                 | add it: Affects: <the packages and layers it changes, lowest first>                                          |
        | START-27 | "## Retro"         | PLAN_INVALID: the plan isn't the template: its headings aren't the template's: "## Retro" is expected where it has "## Review" | every ## heading of docs/dalbo/plans/TEMPLATE.md, in order, each bare or ending in one note in brackets |
        | START-28 | "## Done when"     | PLAN_INVALID: the plan isn't the template: its headings aren't the template's: "## Done when" is expected where it has "## Design and contracts" | every ## heading of docs/dalbo/plans/TEMPLATE.md, in order, each bare or ending in one note in brackets |

    # Both or neither is refused by the parser, as every other argument mistake is: its words, then
    # the usage (devalbo, 2026-12-11: "go with A, the parser's default"). A row each, its id in the
    # table, since quickpickle 1.11.2 reads no tags on Examples.
    @START-25
    Scenario Outline: refused when given <given>
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo slice start slice-001 <options> --author devalbo"
      Then it prints:
        """
        dalbo: <says>
        {{usage}}
        """
      And it exits 2
      And nothing was written

      Examples:
        | id        | given                              | options                              | says                                                                   |
        | START-25a | both a plan's file and a title     | --plan-from plan.md --title Validate | "--plan-from" "plan.md" and "--title" "Validate" cannot be used together. |
        | START-25b | neither a plan's file nor a title  |                                      | No matching option found.                                              |

  Rule: Recorded, the plan not written

    START-30's facts are written before the plan, on purpose (devalbo, 2026-12-06: "shouldn't the
    file/plan being written depend on the facts being written?"); `slices` then says the plan is
    missing (SLICES-08).

    Background:
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """

    @START-30 @e2e
    Scenario: the plans folder not writable
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And the plans folder is read-only
      When I run:
        """
        pnpm dalbo slice start slice-003 --title "Third" --author devalbo
        """
      Then it prints:
        """
        # slice-003: Third

        Branch `slice-003-third`.
        {{plan-affects}}

        {{plan-state-read}}

        ## Why this slice

        ## Goal

        """
      And it says on stderr:
        """
        dalbo: PLAN_WRITE_FAILED: slice-003 is started, but its plan couldn't be written to docs/dalbo/plans/slice-003-third.md: Error: EACCES: …
          its text is on stdout (this on stderr): make docs/dalbo/plans writable, then run this slice start again, which writes it and gives the git commands
        """
      And it exits 2
      And the stores hold 1 sliceStartedOnBranch facts

  Rule: Finished, run again

    A start refused or cut short is finished by running it again (slice-003a1, Design 5; backlog
    item 56). The run is the held start's own when the same author gives the same branch, branch to
    start on, plan's path, plan's hash and plan's source; its facts are remade at the held start's
    time, so they're the same facts, and what's missing is written: a fact, the plan file, or both.
    Anything else, or a start with nothing missing, is `SLICE_STARTED`, saying why (START-11). In
    each set: the set's store is SQLite's file in the SQLite set, the Evolu folder otherwise. In the
    SQLite set, START-31b fails, as ALL-09c does (backlog item 54): `@fails-sqlite`, for slice-002e's
    tier, which runs these and defines their steps.

    Background:
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """

    @START-31a @e2e
    Scenario: refused, the store read-only, nothing written
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And the store is read-only
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo
        """
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: …
          they weren't written: run it again
        """
      And it exits 2
      And nothing was written

    # START-31a's advice, followed (the Gherkin guide's rule 11).
    @START-31b @e2e @fails-sqlite
    Scenario: run again, the store made writable, and it finishes
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And a slice start of slice-001 titled "Validate slice start" has been refused, the store read-only, then made writable again
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo
        """
      Then it prints:
        """
        {{started-slice-001}}
        """
      And it exits 0
      And the stores hold 1 sliceStartedOnBranch facts
      And docs/dalbo/plans/slice-001-validate-slice-start.md holds:
        """
        {{plan-written-slice-001}}
        """

    # START-30's advice, followed (the Gherkin guide's rule 11): the facts there already, the plan
    # written, git's commands given.
    @START-32 @e2e
    Scenario: run again, the plans folder made writable, and the plan's written
      Given these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And a slice start of slice-001 titled "Validate slice start" has been refused, the plans folder read-only, then made writable again
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo
        """
      Then it prints:
        """
        {{git-slice-001}}
        dalbo: slice-001 sliceStartedOnBranch … to {{store}} (already there)
        dalbo: slice-001 sliceStateSet … to {{store}} (already there)
        dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0
      And the stores hold 1 sliceStartedOnBranch facts
      And docs/dalbo/plans/slice-001-validate-slice-start.md holds:
        """
        {{plan-written-slice-001}}
        """

  Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6)

    It writes one part of its parent's plan, so its start writes none: `sliceStartedOnBranch` with its own
    branch, from its parent's, and no plan; the branch's command printed, with no commit (cl-rv1's
    verification of slice-003a2a, V21; built at its part 6).

    @START-33 @e2e
    Scenario: started, its branch from its parent's
      Given these slices have been added:
        | slice       | name       |
        | slice-003a1 | own stores |
      And slice-003a1 has been started with the title "Own stores"
      And slice-003a1's branch has been made with its plan committed
      And these slices have been added:
        | slice                    | name                     | parent      |
        | slice-003a1.verification | verification: own stores | slice-003a1 |
      When I run:
        """
        pnpm dalbo slice start slice-003a1.verification --author devalbo
        """
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-003a1.verification …
        dalbo: slice-003a1.verification sliceStartedOnBranch … to {{store}}
        dalbo: slice-003a1.verification sliceStateSet … to {{store}}
        dalbo: slice-003a1.verification starts on slice-003a1.verification, from slice-003a1-own-stores, with no plan: it writes verification.md there
        """
      And it exits 0

    # Made by hand already, as clankers make their purpose branches (AGENTS.md, 2026-12-14): its
    # branch is its id, with no --short to name another, so it's switched to, not refused
    # (cl-vk7's choice, agreed by cl-albo1, msg 217).
    @START-38 @e2e
    Scenario: started, its branch there already, switched to
      Given these slices have been added:
        | slice       | name       |
        | slice-003a1 | own stores |
      And slice-003a1 has been started with the title "Own stores"
      And slice-003a1's branch has been made with its plan committed
      And these slices have been added:
        | slice                    | name                     | parent      |
        | slice-003a1.verification | verification: own stores | slice-003a1 |
      And branch slice-003a1.verification has been made from slice-003a1-own-stores
      When I run:
        """
        pnpm dalbo slice start slice-003a1.verification --author devalbo
        """
      Then it prints:
        """
        For the maintainer, git (from Code's by-hand implementer):
          git switch slice-003a1.verification
        dalbo: slice-003a1.verification sliceStartedOnBranch … to {{store}}
        dalbo: slice-003a1.verification sliceStateSet … to {{store}}
        dalbo: slice-003a1.verification starts on slice-003a1.verification, from slice-003a1-own-stores, with no plan: it writes verification.md there
        """
      And it exits 0

    # Its parent not started, there's no branch to start from (cl-vk7's review of the verification, 2).
    @START-37
    Scenario: refused, its parent not started
      Given these slices have been added:
        | slice                  | name                | parent    |
        | slice-001              | first               |           |
        | slice-001.verification | verification: first | slice-001 |
      When I run:
        """
        pnpm dalbo slice start slice-001.verification --author devalbo
        """
      Then what it prints names slice-001 and pnpm dalbo slice start slice-001
      And it exits 2
      And nothing was written

    @refusals
    Scenario Outline: a plan's option refused with it: <option>
      Given these slices have been added:
        | slice                  | name                | parent    |
        | slice-001              | first               |           |
        | slice-001.verification | verification: first | slice-001 |
      When I run:
        """
        pnpm dalbo slice start slice-001.verification <option> --author devalbo
        """
      Then it prints:
        """
        dalbo: …
          …
        """
      And it exits 2
      And nothing was written

      Examples:
        | id       | option              |
        | START-34 | --title "a title"   |
        | START-35 | --plan-from plan.md |
        | START-36 | --short checks      |

  Rule: Started on a workflow (slice-003a2b)

    `--workflow` is required, one of the file's; a purpose subslice takes `purpose` alone, and no
    other slice takes it. Refused before git is asked. Each `@fails` until its code is there
    (cl-rv1's verification, W4); each refusal's code first, `…` matched on the names the design gives (G2).
    A purpose workflow refused is `is-purpose`'s or `purpose`'s alone, a move refused: `SLICE_MOVE_INVALID`.

    @START-39 @fails
    Scenario: no workflow given
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "First" --author devalbo
        """
      Then it prints:
        """
        dalbo: WORKFLOW_REQUIRED: slice-001 has no workflow to start on
          give --workflow three-part or --workflow small
        """
      And it exits 2
      And nothing was written

    @START-40 @fails
    Scenario: a workflow the file hasn't
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "First" --workflow none-such --author devalbo
        """
      Then it prints:
        """
        dalbo: WORKFLOW_UNKNOWN: …none-such…
          …three-part…small…
        """
      And it exits 2
      And nothing was written

    @START-41 @fails
    Scenario: from the backlog
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is backlog
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "First" --workflow small --author devalbo
        """
      Then it prints:
        """
        dalbo: SLICE_MOVE_INVALID: …backlog…
          …slice set slice-001 --state ordered-not-started…
        """
      And it exits 2
      And nothing was written

    @START-42 @fails
    Scenario: a purpose subslice on another workflow
      Given these slices have been added:
        | slice                  | name   | parent    |
        | slice-001              | first  |           |
        | slice-001.verification | checks | slice-001 |
      When I run:
        """
        pnpm dalbo slice start slice-001.verification --onto slice-001-first --workflow small --author devalbo
        """
      Then it prints:
        """
        dalbo: SLICE_MOVE_INVALID: …purpose…
          …
        """
      And it exits 2
      And nothing was written

    @START-43 @fails
    Scenario: the purpose workflow on a slice that isn't one
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice start slice-001 --title "First" --workflow purpose --author devalbo
        """
      Then it prints:
        """
        dalbo: SLICE_MOVE_INVALID: …purpose…
          …
        """
      And it exits 2
      And nothing was written
