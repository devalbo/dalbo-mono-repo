@command:slice-set
Feature: dalbo slice set

  ```text
  dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] [--author <agent>]
  ```

  **On `main`:** built by slice-001; the cases here are slice-002a's, which reach `main` when
  slice-002 lands ([where they stand](README.md#where-they-stand)).

  Sets a slice's state or owner, each with the note if one is given: a `sliceStateSet` row for a
  state and a `sliceOwnerSet` row for an owner, both at one time in one write when both are given
  (slice-003a2a); what isn't given stays as it was. A note goes on a set, never alone (SET-02b). A
  state is a move the lifecycle allows from the state it's in (`SLICE_MOVES`, drawn in
  [the lifecycle](../slice-lifecycle.md)); a slice's first state may be any. Some moves are allowed
  and warned about (`SMELLY_MOVES`): landing without ever being `building`. [Every
  command](common.feature) holds too.

  The moves: from `planned` or `backlog` to any other open state, `landed-on-parent`,
  `landed-on-main` or `dropped`; from `building` back to `planned` or `backlog`, or on to a landing
  or `dropped`; from `dropped` back to `planned` or `backlog`. The landings are final. Only a part
  can be `landed-on-parent`.

  Background:
    Given the store is the set's

  Rule: Set

    What's given is written as a `sliceStateSet` or a `sliceOwnerSet`, or both; what isn't stays as
    it was.

    @slice:002a @test-id:SET-01 @store-setup:each @test-phase:quick+
    Scenario: a move the lifecycle allows
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is planned
      When I run "pnpm dalbo slice set slice-001 --state building --author devalbo"
      Then it prints:
        """
        dalbo: slice-001 set … to {{store}}
        """
      And it exits 0
      And slices lists:
        """
        slice-001  building  -  first
        """

    @slice:002a @test-id:SET-02a
    Scenario: the owner alone
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is planned
      When I run "pnpm dalbo slice set slice-001 --owner cl-vk7 --author devalbo"
      Then it prints:
        """
        dalbo: slice-001 set … to {{store}}
        """
      And it exits 0
      And slices lists:
        """
        slice-001  planned  cl-vk7  first
        """

    # Two rows since slice-003a2a, one a kind, at the same time and with the same note.
    @slice:003a2 @test-id:SET-02c
    Scenario: a state and an owner together
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice set slice-001 --state building --owner cl-vk7 --note "go" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001 set … to {{store}}
        dalbo: slice-001 set … to {{store}}
        """
      And it exits 0
      And the stores hold 1 sliceStateSet facts
      And the stores hold 1 sliceOwnerSet facts
      And slices lists:
        """
        slice-001  building  cl-vk7  first  note: go
        """

    @slice:002a @test-id:SET-04a
    Scenario: back to planned from building
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is building
      When I run "pnpm dalbo slice set slice-001 --state planned --author devalbo"
      Then it prints:
        """
        dalbo: slice-001 set … to {{store}}
        """
      And it exits 0

    @slice:002a @test-id:SET-04b
    Scenario: back to backlog from dropped
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-002 is dropped
      When I run "pnpm dalbo slice set slice-002 --state backlog --author devalbo"
      Then it prints:
        """
        dalbo: slice-002 set … to {{store}}
        """
      And it exits 0

  Rule: Set, and warned about

    A landing that was never `building` is allowed and called a smell, with what would have kept
    the record.

    @slice:002a @test-id:SET-03a
    Scenario: a landing from backlog
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-002 is backlog
      When I run "pnpm dalbo slice set slice-002 --state landed-on-main --author devalbo"
      Then it prints:
        """
        dalbo: slice-002 set … to {{store}}
        dalbo: slice-002 moved from backlog to landed-on-main without being building: allowed, and a smell
          next time, when its work starts: pnpm dalbo slice set slice-002 --state building --author devalbo
        """
      And it exits 0

    @slice:002a @test-id:SET-03b
    Scenario: a landing from planned
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is planned
      When I run "pnpm dalbo slice set slice-001 --state landed-on-main --author devalbo"
      Then it prints:
        """
        dalbo: slice-001 set … to {{store}}
        dalbo: slice-001 moved from planned to landed-on-main without being building: allowed, and a smell
          next time, when its work starts: pnpm dalbo slice set slice-001 --state building --author devalbo
        """
      And it exits 0

  Rule: Nothing new, nothing written

    A state the slice is in already is said, and no fact is written for it (ALL-10).

    @slice:002a @test-id:SET-09
    Scenario: the state it's in already
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And slice-003 is dropped
      When I run "pnpm dalbo slice set slice-003 --state dropped --author devalbo"
      Then it prints:
        """
        dalbo: slice-003 is dropped already: nothing written
        """
      And it exits 0
      And nothing was written
      And the stores hold 1 sliceStateSet facts

  Rule: Refused, nothing written

    Nothing to set, a slice not added, or a move the lifecycle doesn't allow, sets nothing.

    @slice:002a @test-id:SET-05
    Scenario: nothing given
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo slice set slice-001 --author devalbo"
      Then it prints:
        """
        dalbo: NOTHING_TO_SET: nothing to set
          give --state or --owner, with --note if there's more to say
        """
      And it exits 2
      And nothing was written

    # A note went on a slice by itself in version 1; since slice-003a2a it goes on a set (cl-vk7's
    # choice, to be agreed with cl-albo1: the plan's "What went differently").
    @slice:002a @test-id:SET-02b
    Scenario: a note alone
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice set slice-001 --note "a note" --author devalbo
        """
      Then it prints:
        """
        dalbo: NOTHING_TO_SET: a note goes on a state or an owner set, not alone
          give it with --state or --owner
        """
      And it exits 2
      And nothing was written

    @slice:002a @test-id:SET-06
    Scenario: a slice not added
      When I run "pnpm dalbo slice set slice-009 --state building --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_NOT_FOUND: no slice slice-009
          add it before setting it
        """
      And it exits 2
      And nothing was written

    @slice:002a @test-id:SET-07
    Scenario: landed-on-parent at the top
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      When I run "pnpm dalbo slice set slice-002 --state landed-on-parent --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_MOVE_INVALID: slice-002 has no parent to land on
          a slice at the top lands on main
        """
      And it exits 2
      And nothing was written

    @slice:002a @test-id:SET-08a
    Scenario: out of dropped to a landing
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And slice-003 is dropped
      When I run "pnpm dalbo slice set slice-003 --state landed-on-main --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_MOVE_INVALID: slice-003 can't move from dropped to landed-on-main
          the moves are drawn in docs/dalbo/slice-lifecycle.md
        """
      And it exits 2
      And nothing was written

    @slice:002a @test-id:SET-08b
    Scenario: out of a landing
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is landed-on-main
      When I run "pnpm dalbo slice set slice-001 --state building --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_MOVE_INVALID: slice-001 can't move from landed-on-main to building
          the moves are drawn in docs/dalbo/slice-lifecycle.md
        """
      And it exits 2
      And nothing was written
