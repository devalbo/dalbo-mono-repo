Feature: dalbo slice add

  ```text
  dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] --author <agent>
  ```

  Adds a slice: a `slice` fact with its name, its parent, and its plan's path if there's one. The id
  is never given: dalbo takes the next by the scheme (`slice-001`, `slice-002`; under `slice-001`,
  `slice-001a`, then `slice-001b`; under `slice-001a`, `slice-001a1`). It's written to both stores.
  [Every command](common.feature) holds too.

  ADD-04 and ADD-05 say what to do on a line of their own since slice-002a1's Design 22 (devalbo,
  2026-12-07: "get them into 2a1").

  @ADD-01
  Scenario: a name and an author, no slices yet
    When I run "pnpm dalbo slice add --name "first" --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 added … to sqlite and evolu
      """
    And it exits 0
    And the store holds 1 slice facts

  @ADD-02
  Scenario: another at the top
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    When I run "pnpm dalbo slice add --name "second" --author devalbo"
    Then it prints:
      """
      dalbo: slice-002 added … to sqlite and evolu
      """
    And it exits 0

  @ADD-03
  Scenario: under a parent
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    When I run "pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo"
    Then it prints:
      """
      dalbo: slice-001a added … to sqlite and evolu
      """
    And it exits 0
    When I run "pnpm dalbo slice add --name "another" --parent slice-001 --author devalbo"
    Then it prints:
      """
      dalbo: slice-001b added … to sqlite and evolu
      """
    And it exits 0

  # sliceAdd.test.ts holds it too.
  @ADD-04
  Scenario: under a slice not added
    When I run "pnpm dalbo slice add --name "a part" --parent slice-009 --author devalbo"
    Then it prints:
      """
      dalbo: SLICE_NOT_FOUND: no slice slice-009 to be the parent
        add it first, or leave out --parent for a slice at the top
      """
    And it exits 2

  # sliceAdd.test.ts holds it too.
  @ADD-05
  Scenario: under a slice with every child id taken
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice add --name "part a" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part b" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part c" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part d" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part e" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part f" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part g" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part h" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part i" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part j" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part k" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part l" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part m" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part n" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part o" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part p" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part q" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part r" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part s" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part t" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part u" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part v" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part w" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part x" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part y" --parent slice-001 --author devalbo"
    And I have run "pnpm dalbo slice add --name "part z" --parent slice-001 --author devalbo"
    When I run "pnpm dalbo slice add --name "one more" --parent slice-001 --author devalbo"
    Then it prints:
      """
      dalbo: SLICE_INVALID: … has all its children already
        add it at the top, or under another slice with --parent
      """
    And it exits 2

  @ADD-06
  Scenario: no author (ALL-01)
    When I run "pnpm dalbo slice add --name "first""
    Then it prints:
      """
      dalbo: AUTHOR_REQUIRED: every write says who
        name yourself with --author
      """
    And it exits 2
    And the store holds 0 slice facts

  # It holds until a start records the slice's own path; that half is START-01's, with git.
  @ADD-07
  Scenario: with a plan's path
    When I run "pnpm dalbo slice add --name "first" --plan docs/dalbo/plans/slice-001-first.md --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 added … to sqlite and evolu
      """
    And it exits 0
    And slices lists:
      """
      slice-001  -  -  first  plan docs/dalbo/plans/slice-001-first.md
      """
