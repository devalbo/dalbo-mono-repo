Feature: dalbo slices

  ```text
  dalbo slices [--state <state>] [--owner <agent>] [--store sqlite|evolu] [--author <agent>]
  ```

  Every slice as its facts make it now, a line each, parts indented under their parent: id, state,
  owner, name, `part of <parent>`, `plan <path>`, `note: <note>` (`-` for no state or owner). For
  a started slice still open, it asks git what its branch holds and says so under its line when it
  isn't as it should be; then the maintainer's git commands again for each slice that needs them.
  It reads; it writes nothing. [Every command](common.feature) holds too.

  @SLICES-01
  Scenario: no slices
    When I run "pnpm dalbo slices"
    Then it prints:
      """
      dalbo: no slices
      """
    And it exits 0

  @SLICES-02
  Scenario: slices, some parts
    Given I have run "pnpm dalbo slice add --name "slice 1" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 2" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 3" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 4" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 5" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 6" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 7" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 8" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 9" --author devalbo"
    And I have run "pnpm dalbo slice add --name "slice 10" --author devalbo"
    And I have run "pnpm dalbo slice add --name "a part" --parent slice-002 --author devalbo"
    When I run "pnpm dalbo slices"
    Then it prints:
      """
      slice-001  -  -  slice 1
      slice-002  -  -  slice 2
        slice-002a  -  -  a part  part of slice-002
      slice-003  -  -  slice 3
      slice-004  -  -  slice 4
      slice-005  -  -  slice 5
      slice-006  -  -  slice 6
      slice-007  -  -  slice 7
      slice-008  -  -  slice 8
      slice-009  -  -  slice 9
      slice-010  -  -  slice 10
      """
    And it exits 0

  @SLICES-03
  Scenario: of a state, or an owner
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice add --name "second" --author devalbo"
    And I have run "pnpm dalbo slice set slice-001 --state dropped --author devalbo"
    And I have run "pnpm dalbo slice assign slice-002 cl-vk7 --author devalbo"
    When I run "pnpm dalbo slices --state dropped"
    Then it prints:
      """
      slice-001  dropped  -  first
      """
    And it exits 0
    When I run "pnpm dalbo slices --owner cl-vk7"
    Then it prints:
      """
      slice-002  -  cl-vk7  second
      """
    And it exits 0

  # These were never started; a started one's branch not looked at is slice-002e's to show, with git.
  @SLICES-13
  Scenario: a slice landed or dropped
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice add --name "second" --author devalbo"
    And I have run "pnpm dalbo slice set slice-001 --state landed-on-main --author devalbo"
    And I have run "pnpm dalbo slice set slice-002 --state dropped --author devalbo"
    When I run "pnpm dalbo slices"
    Then it prints:
      """
      slice-001  landed-on-main  -  first
      slice-002  dropped  -  second
      """
    And it exits 0

  Rule: Started, its branch read from git

    A repo in git, on `main`, with a commit: slice-002e's e2e tier runs these.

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
      And I have run "pnpm dalbo slice add --name "validate" --author devalbo"
      And I have run "pnpm dalbo slice start slice-001 --title "Validate slice start" --author devalbo"

    @SLICES-04 @e2e
    Scenario: its branch made with the plan as written
      Given I have run "git switch -c slice-001-validate-slice-start main"
      And I have run "git add docs/dalbo/plans/slice-001-validate-slice-start.md"
      And I have run "git commit -m 'slice-001 its plan'"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0

    @SLICES-05 @e2e
    Scenario: its branch not made
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          started, but branch slice-001-validate-slice-start isn't made
            run the git commands below
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001-validate-slice-start …
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'slice-001 its plan'
        """
      And it exits 0

    @SLICES-06 @e2e
    Scenario: its branch made, with no commit of its own
      Given I have run "git switch -c slice-001-validate-slice-start main"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          started, but branch slice-001-validate-slice-start has no commit of its own …
            …
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001-validate-slice-start …
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'slice-001 its plan'
        """
      And it exits 0

    @SLICES-07 @e2e
    Scenario: its plan changed since the start
      Given docs/dalbo/plans/slice-001-validate-slice-start.md holds:
        """
        # slice-001: Validate slice start

        Branch `slice-001-validate-slice-start`.

        **State: drafted 2026-12-11, not approved yet.**

        ## Why this slice

        ## Goal

        More.
        """
      And I have run "git switch -c slice-001-validate-slice-start main"
      And I have run "git add docs/dalbo/plans/slice-001-validate-slice-start.md"
      And I have run "git commit -m 'slice-001 its plan'"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          plan changed since its start
        """
      And it exits 0

    @SLICES-08 @e2e
    Scenario: its branch not made, the plan not in the working copy
      Given I have run "git switch -c slice-001-validate-slice-start main"
      And I have run "git add docs/dalbo/plans/slice-001-validate-slice-start.md"
      And I have run "git commit -m 'slice-001 its plan'"
      And I have run "git switch main"
      And I have run "git branch -D slice-001-validate-slice-start"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          started, but branch slice-001-validate-slice-start isn't made
            run the git commands below
        dalbo: slice-001's plan isn't at docs/dalbo/plans/slice-001-validate-slice-start.md in the working copy
          git add needs it there
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001-validate-slice-start …
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'slice-001 its plan'
        """
      And it exits 0

    @SLICES-09 @e2e
    Scenario: the branch's first commit doesn't add the plan
      Given I have run "git switch -c slice-001-validate-slice-start main"
      And other.md holds:
        """
        Other.
        """
      And I have run "git add other.md"
      And I have run "git commit -m 'other'"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          started, but the first commit on slice-001-validate-slice-start (…) adds other.md, not its plan
            docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0

    @SLICES-10 @e2e
    Scenario: a part merged into its parent's branch
      Given I have run "git switch -c slice-001-validate-slice-start main"
      And I have run "git add docs/dalbo/plans/slice-001-validate-slice-start.md"
      And I have run "git commit -m 'slice-001 its plan'"
      And I have run "pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo"
      And I have run "pnpm dalbo slice start slice-001a --title "A part" --author devalbo"
      And I have run "git switch -c slice-001a-a-part slice-001-validate-slice-start"
      And I have run "git add docs/dalbo/plans/slice-001a-a-part.md"
      And I have run "git commit -m 'slice-001a its plan'"
      And I have run "git switch slice-001-validate-slice-start"
      And I have run "git merge --no-ff -m 'merged' slice-001a-a-part"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          slice-001a  planned  -  a part  part of slice-001  plan docs/dalbo/plans/slice-001a-a-part.md
            merged into slice-001-validate-slice-start
              set its state to landed-on-parent: pnpm dalbo slice set slice-001a --state landed-on-parent --author devalbo
        """
      And it exits 0

    @SLICES-11 @e2e
    Scenario: a slice at the top merged into main
      Given I have run "git switch -c slice-001-validate-slice-start main"
      And I have run "git add docs/dalbo/plans/slice-001-validate-slice-start.md"
      And I have run "git commit -m 'slice-001 its plan'"
      And I have run "git switch main"
      And I have run "git merge --no-ff -m 'merged' slice-001-validate-slice-start"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          merged into main
            set its state to landed-on-main: pnpm dalbo slice set slice-001 --state landed-on-main --author devalbo
        """
      And it exits 0

    @SLICES-12 @e2e
    Scenario: the branch it started on is gone
      Given I have run "git switch -c slice-001-validate-slice-start main"
      And I have run "git add docs/dalbo/plans/slice-001-validate-slice-start.md"
      And I have run "git commit -m 'slice-001 its plan'"
      And I have run "pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo"
      And I have run "pnpm dalbo slice start slice-001a --title "A part" --author devalbo"
      And I have run "git switch -c slice-001a-a-part slice-001-validate-slice-start"
      And I have run "git add docs/dalbo/plans/slice-001a-a-part.md"
      And I have run "git commit -m 'slice-001a its plan'"
      And I have run "git branch -D slice-001-validate-slice-start"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          started, but branch slice-001-validate-slice-start isn't made
            run the git commands below
          slice-001a  planned  -  a part  part of slice-001  plan docs/dalbo/plans/slice-001a-a-part.md
            started on slice-001-validate-slice-start, but there's no branch slice-001-validate-slice-start now, …
              …
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001-validate-slice-start …
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'slice-001 its plan'
        """
      And it exits 0

    # The first holds; ties at the same moment broken by fact id. Two stores, two machines: how the
    # second store's facts reach this one is slice-002e's to set up.
    @SLICES-14 @e2e
    Scenario: two starts of one slice
      Given I have run "DALBO_STORE_DIR=../other-machine pnpm dalbo slice add --name "validate" --author devalbo"
      And I have run "DALBO_STORE_DIR=../other-machine pnpm dalbo slice start slice-001 --title "Another" --author devalbo"
      When I run "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          started, but branch slice-001-validate-slice-start isn't made
            run the git commands below
        For the maintainer, git (from Code's by-hand implementer):
          git switch -c slice-001-validate-slice-start …
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'slice-001 its plan'
        """
      And it exits 0
