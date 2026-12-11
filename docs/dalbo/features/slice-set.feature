Feature: dalbo slice set

  ```text
  dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] --author <agent>
  ```

  Sets a slice's state, owner or note: a `sliceUpdate` fact; what isn't given stays as it was. A
  state is a move the lifecycle allows from the state it's in (`SLICE_MOVES`, drawn in
  [the lifecycle](../slice-lifecycle.md)); a slice's first state may be any. Some moves are allowed
  and warned about (`SMELLY_MOVES`): landing without ever being `building`. [Every
  command](common.feature) holds too.

  The moves: from `planned` or `backlog` to any other open state, `landed-on-parent`,
  `landed-on-main` or `dropped`; from `building` back to `planned` or `backlog`, or on to a landing
  or `dropped`; from `dropped` back to `planned` or `backlog`. The landings are final. Only a part
  can be `landed-on-parent`.

  @SET-01
  Scenario: a move the lifecycle allows
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice set slice-001 --state planned --author devalbo"
    When I run "pnpm dalbo slice set slice-001 --state building --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 set … to sqlite and evolu
      """
    And it exits 0
    And slices lists:
      """
      slice-001  building  -  first
      """

  @SET-02
  Scenario: the owner, or a note, alone
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice set slice-001 --state planned --author devalbo"
    When I run "pnpm dalbo slice set slice-001 --owner cl-vk7 --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 set … to sqlite and evolu
      """
    And it exits 0
    And slices lists:
      """
      slice-001  planned  cl-vk7  first
      """
    When I run "pnpm dalbo slice set slice-001 --note "a note" --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 set … to sqlite and evolu
      """
    And it exits 0
    And slices lists:
      """
      slice-001  planned  cl-vk7  first  note: a note
      """

  @SET-03
  Scenario: a landing from planned or backlog
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice add --name "second" --author devalbo"
    And I have run "pnpm dalbo slice set slice-001 --state planned --author devalbo"
    And I have run "pnpm dalbo slice set slice-002 --state backlog --author devalbo"
    When I run "pnpm dalbo slice set slice-002 --state landed-on-main --author devalbo"
    Then it prints:
      """
      dalbo: slice-002 set … to sqlite and evolu
      dalbo: slice-002 moved from backlog to landed-on-main without being building: allowed, and a smell
        next time, when its work starts: pnpm dalbo slice set slice-002 --state building --author devalbo
      """
    And it exits 0
    When I run "pnpm dalbo slice set slice-001 --state landed-on-main --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 set … to sqlite and evolu
      dalbo: slice-001 moved from planned to landed-on-main without being building: allowed, and a smell
        next time, when its work starts: pnpm dalbo slice set slice-001 --state building --author devalbo
      """
    And it exits 0

  @SET-04
  Scenario: back to planned, or to backlog
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice add --name "second" --author devalbo"
    And I have run "pnpm dalbo slice set slice-001 --state building --author devalbo"
    And I have run "pnpm dalbo slice set slice-002 --state dropped --author devalbo"
    When I run "pnpm dalbo slice set slice-001 --state planned --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 set … to sqlite and evolu
      """
    And it exits 0
    When I run "pnpm dalbo slice set slice-002 --state backlog --author devalbo"
    Then it prints:
      """
      dalbo: slice-002 set … to sqlite and evolu
      """
    And it exits 0

  @SET-05
  Scenario: nothing given
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    When I run "pnpm dalbo slice set slice-001 --author devalbo"
    Then it prints:
      """
      dalbo: NOTHING_TO_SET: nothing to set
        give --state, --owner or --note
      """
    And it exits 2

  @SET-06
  Scenario: a slice not added
    When I run "pnpm dalbo slice set slice-009 --state building --author devalbo"
    Then it prints:
      """
      dalbo: SLICE_NOT_FOUND: no slice slice-009
        add it before setting it
      """
    And it exits 2

  @SET-07
  Scenario: landed-on-parent at the top
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice add --name "second" --author devalbo"
    When I run "pnpm dalbo slice set slice-002 --state landed-on-parent --author devalbo"
    Then it prints:
      """
      dalbo: SLICE_MOVE_INVALID: slice-002 has no parent to land on
        a slice at the top lands on main
      """
    And it exits 2

  @SET-08
  Scenario: a move the lifecycle doesn't allow
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice add --name "second" --author devalbo"
    And I have run "pnpm dalbo slice add --name "third" --author devalbo"
    And I have run "pnpm dalbo slice set slice-003 --state dropped --author devalbo"
    And I have run "pnpm dalbo slice set slice-001 --state landed-on-main --author devalbo"
    When I run "pnpm dalbo slice set slice-003 --state landed-on-main --author devalbo"
    Then it prints:
      """
      dalbo: SLICE_MOVE_INVALID: slice-003 can't move from dropped to landed-on-main
        the moves are drawn in docs/dalbo/slice-lifecycle.md
      """
    And it exits 2
    When I run "pnpm dalbo slice set slice-001 --state building --author devalbo"
    Then it prints:
      """
      dalbo: SLICE_MOVE_INVALID: slice-001 can't move from landed-on-main to building
        the moves are drawn in docs/dalbo/slice-lifecycle.md
      """
    And it exits 2

  @SET-09
  Scenario: the state it's in already
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice add --name "second" --author devalbo"
    And I have run "pnpm dalbo slice add --name "third" --author devalbo"
    And I have run "pnpm dalbo slice set slice-003 --state dropped --author devalbo"
    When I run "pnpm dalbo slice set slice-003 --state dropped --author devalbo"
    Then it prints:
      """
      dalbo: slice-003 is dropped already: nothing written
      """
    And it exits 0
    And the store holds 1 sliceUpdate facts
