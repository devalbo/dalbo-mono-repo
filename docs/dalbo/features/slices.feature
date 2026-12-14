Feature: dalbo slices

  ```text
  dalbo slices [--state <state>] [--owner <agent>] [--author <agent>]
  ```

  **On `main`:** built by slice-001; the cases here are slice-002a's, which reach `main` when
  slice-002 lands ([where they stand](README.md#where-they-stand)).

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

    @SLICES-01
    Scenario: no slices
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: no slices
        """
      And it exits 0

    @SLICES-02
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

    @SLICES-03a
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

    @SLICES-03b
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

    # These were never started; a started one's branch not looked at is slice-002e's to show, with git.
    @SLICES-13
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

  Rule: Started, its branch read from git

    A repo in git, on `main`, with a commit: slice-002e's e2e tier runs these, and defines the steps
    that make their branches.

    Background:
      Given docs/dalbo/plans/TEMPLATE.md holds:
        """
        {{short-template}}
        """
      And these slices have been added:
        | slice     | name     |
        | slice-001 | validate |
      And slice-001 has been started with the title "Validate slice start"

    @SLICES-04 @e2e
    Scenario: its branch made with the plan as written
      Given slice-001's branch has been made with its plan committed
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
        """
      And it exits 0

    @SLICES-05 @e2e
    Scenario: its branch not made
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        {{slice-001-branch-not-made}}
        {{git-slice-001}}
        """
      And it exits 0

    @SLICES-06 @e2e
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
          git commit -m 'slice-001 its plan'
        """
      And it exits 0

    @SLICES-07 @e2e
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

    @SLICES-08 @e2e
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
    @SLICES-09 @e2e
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

    @SLICES-10 @e2e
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

    @SLICES-11 @e2e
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

    @SLICES-12 @e2e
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

    # The first holds; ties at the same moment broken by fact id. Two stores, two machines: how the
    # second store's facts reach this one is slice-002e's to set up.
    @SLICES-14 @e2e
    Scenario: two starts of one slice
      Given slice-001 has been started on another machine with the title "Another"
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        {{slice-001-branch-not-made}}
        {{git-slice-001}}
        """
      And it exits 0

  Rule: The states are the workflows file's (slice-003a2b)

    `--state` takes the file's states; `planned`, version 1's, is refused, giving
    `ordered-not-started`, which finds it. Each `@fails` until its code is there (cl-rv1's
    verification, W1 and W2); each refusal's code first, `…` matched on the names the design gives (G2).

    @SLICES-15 @fails
    Scenario: a workflows file that doesn't parse
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And dalbo/workflows.json holds:
        """
        { "format": 1, "states": [
        """
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: WORKFLOWS_INVALID: …
          …
        """
      And it exits 2
      And nothing was written

    @SLICES-16 @fails
    Scenario: of a state the file has
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-001 is ordered-not-started
      When I run "pnpm dalbo slices --state ordered-not-started --author devalbo"
      Then it prints:
        """
        slice-001  ordered-not-started  -  first
        """
      And it exits 0

    @SLICES-17 @fails
    Scenario: of planned, a state no longer given
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo slices --state planned --author devalbo"
      Then it prints:
        """
        dalbo: STATE_RENAMED: …planned…
          …ordered-not-started…
        """
      And it exits 2
      And nothing was written
