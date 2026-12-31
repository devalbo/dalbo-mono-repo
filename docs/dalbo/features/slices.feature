@command:slices
Feature: dalbo slices

  ```text
  dalbo slices [--state <state>] [--owner <agent>] [--author <agent>]
  ```

  Built by slice-001; the cases here are slice-002a's.

  Every slice as its facts make it now, a line each, parts indented under their parent: id, state,
  owner, name, `part of <parent>`, `plan <path>`, `note: <note>` (`-` for no state or owner). For
  a started slice still open, it asks git what its branch holds and says so under its line when it
  isn't as it should be; then the maintainer's git commands again for each slice that needs them.
  It reads both stores and refuses when they differ (ALL-14); it writes nothing. [Every
  command](common.feature) holds too.

  Background:
    Given the store is the set's

  Rule: Listed

    Slices that were never started are listed from their facts alone, git never asked.

    @slice:002a @test-id:SLICES-01
    Scenario: no slices
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: no slices
        """
      And it exits 0

    @slice:002a @test-id:SLICES-02 @test-phase:quick+
    Scenario: slices, some parts
      Given these slices have been added:
        | slice      | name     | parent    |
        | slice-001  | slice 1  |           |
        | slice-002  | slice 2  |           |
        | slice-003  | slice 3  |           |
        | slice-004  | slice 4  |           |
        | slice-005  | slice 5  |           |
        | slice-006  | slice 6  |           |
        | slice-007  | slice 7  |           |
        | slice-008  | slice 8  |           |
        | slice-009  | slice 9  |           |
        | slice-010  | slice 10 |           |
        | slice-002a | a part   | slice-002 |
      When I run "pnpm dalbo slices --author devalbo"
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

    @slice:002a @test-id:SLICES-03a @store-setup:each
    Scenario: of a state
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-001 is dropped
      When I run "pnpm dalbo slices --state dropped --author devalbo"
      Then it prints:
        """
        slice-001  dropped  -  first
        """
      And it exits 0

    @slice:002a @test-id:SLICES-03b
    Scenario: of an owner
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-002 is assigned to cl-vk7
      When I run "pnpm dalbo slices --owner cl-vk7 --author devalbo"
      Then it prints:
        """
        slice-002  -  cl-vk7  second
        """
      And it exits 0

    # These were never started.
    @slice:002a @test-id:SLICES-13
    Scenario: a slice landed or dropped
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-001 is landed-on-main
      And slice-002 is dropped
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  landed-on-main  -  first
        slice-002  dropped  -  second
        """
      And it exits 0

    # slice-030, Design 2 (item 175): each store read alone lists what it holds, whoever reads; Evolu
    # alone reads every author's database, as parity does, not the reader's own alone.
    @slice:030 @test-id:SLICES-15
    Scenario: a slice added by one author, listed for another, no relay running
      Given no relay runs
      And these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo slices --author cl-rp1"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

  Rule: Started, its branch read from git

    The git here is a stand-in, first on the `PATH`: no real git is run.

    Background:
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """
      And the repo is in git, on main, with a commit
      And these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And slice-001 has been started with the title "Validate slice start"

    @slice:002a @test-id:SLICES-04
    Scenario: its branch made with the plan as written
      Given slice-001's branch has been made with its plan committed
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0

    @slice:002a @test-id:SLICES-05
    Scenario: its branch not made
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        {{slice-001-branch-not-made}}
        {{git-slice-001}}
        """
      And it exits 0

    @slice:002a @test-id:SLICES-06
    Scenario: its branch made, with no commit of its own
      Given slice-001's branch has been made with no commit of its own
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          started, but branch slice-001-validate-slice-start has no commit of its own …
            switch to it and commit its plan docs/dalbo/plans/slice-001-validate-slice-start.md, as the git commands below do
        For the maintainer, git (from Code's by-hand implementer):
          git switch slice-001-validate-slice-start
          git add docs/dalbo/plans/slice-001-validate-slice-start.md
          git commit -m 'plan: approved'
        """
      And it exits 0

    @slice:002a @test-id:SLICES-07
    Scenario: its plan changed since the start
      Given docs/dalbo/plans/slice-001-validate-slice-start.md holds:
        """
        # slice-001: Validate slice start

        Branch `slice-001-validate-slice-start`.
        {{plan-affects}}

        {{plan-state-given}}

        ## Why this slice

        ## Goal

        More.
        """
      And slice-001's branch has been made with its plan committed
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          plan changed since its start
        """
      And it exits 0

    @slice:002a @test-id:SLICES-08
    Scenario: its branch not made, the plan not in the working copy
      Given slice-001's branch has been made with its plan committed
      And I am on main
      And branch slice-001-validate-slice-start has been deleted
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        {{slice-001-branch-not-made}}
        dalbo: slice-001's plan isn't at docs/dalbo/plans/slice-001-validate-slice-start.md in the working copy
          git add needs it there
        {{git-slice-001}}
        """
      And it exits 0

    # Its words are the code's, as slice-002a's validation showed them (cl-rv1's run, step 14):
    # "not its plan" opens the second line. Before, they put it on the first.
    @slice:002a @test-id:SLICES-09
    Scenario: the branch's first commit doesn't add the plan
      Given slice-001's branch has been made with a first commit adding other.md
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          started, but the first commit on slice-001-validate-slice-start (…) adds other.md
            not its plan docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0

    @slice:002a @test-id:SLICES-10
    Scenario: a part merged into its parent's branch
      Given slice-001's branch has been made with its plan committed
      And these slices have been added:
        | slice      | name   | parent    |
        | slice-001a | a part | slice-001 |
      And slice-001a has been started with the title "A part"
      And slice-001a's branch has been made with its plan committed
      And branch slice-001a-a-part has been merged into slice-001-validate-slice-start
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          slice-001a  planned  -  a part  part of slice-001  plan docs/dalbo/plans/slice-001a-a-part.md
            merged into slice-001-validate-slice-start
              set its state to landed-on-parent: pnpm dalbo slice set slice-001a --state landed-on-parent --author devalbo
        """
      And it exits 0

    @slice:002a @test-id:SLICES-11
    Scenario: a slice at the top merged into main
      Given slice-001's branch has been made with its plan committed
      And branch slice-001-validate-slice-start has been merged into main
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
          merged into main
            set its state to landed-on-main: pnpm dalbo slice set slice-001 --state landed-on-main --author devalbo
        """
      And it exits 0

    @slice:002a @test-id:SLICES-12
    Scenario: the branch it started on is gone
      Given slice-001's branch has been made with its plan committed
      And these slices have been added:
        | slice      | name   | parent    |
        | slice-001a | a part | slice-001 |
      And slice-001a has been started with the title "A part"
      And slice-001a's branch has been made with its plan committed
      And branch slice-001-validate-slice-start has been deleted
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        {{slice-001-branch-not-made}}
          slice-001a  planned  -  a part  part of slice-001  plan docs/dalbo/plans/slice-001a-a-part.md
            started on slice-001-validate-slice-start, but there's no branch slice-001-validate-slice-start now, …
              …
        {{git-slice-001}}
        """
      And it exits 0

  Rule: Started on two machines

    Evolu's alone: it's the store where another machine's facts arrive by themselves. The other machine has the maintainer's secrets, a
    database of its own, and the relay; it starts the slice with the relay not reached, then syncs.

    # The first holds; ties at the same moment broken by fact id.
    @slice:002a @test-id:SLICES-14 @store-setup:evolu-only
    Scenario: two starts of one slice
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """
      And the repo is in git, on main, with a commit
      And these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And another machine has the same slices
      And slice-001 has been started with the title "Validate slice start"
      And slice-001 has been started on the other machine with the title "Another", before it heard of the first
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        {{slice-001-branch-not-made}}
        {{git-slice-001}}
        """
      And it exits 0
      And the stores hold 2 sliceStartedOnBranch facts
