@command:slice-link @slice:020
Feature: dalbo slice link

  ```text
  dalbo slice link <slice> --blockedby <slice or message> [--reason "<why>"] [--author <agent>]
  ```

  Records that a slice waits for another, or for a message that asks something: a `rowBlocked` row. A loop is refused,
  and so is a link nothing would ever meet. [Every command](common.feature) holds too.

  Background:
    Given the store is the set's

  Rule: A loop is refused, each step of it said, and nothing written

    A slice waits for its links, and for whatever a slice above it waits for; and a slice lands only once its parts
    have. A link that would close a loop of these would leave slices that never start.

    @test-id:LINK-03a
    Scenario Outline: a loop within one slice's family: <case>
      Given these slices have been added:
        | slice                    | name          | parent     |
        | slice-001                | the whole     |            |
        | slice-001a               | a part        | slice-001  |
        | slice-001a1              | a part's part | slice-001a |
        | slice-001.implementation | its build     | slice-001  |
      When I run "pnpm dalbo slice link <slice> --blockedby <on> --author devalbo"
      Then it prints:
        """
        dalbo: WAITS_IN_A_LOOP: <slice> can't wait for <why>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id       | case                    | slice       | on                       | why                                                                       |
        | LINK-03a | itself                  | slice-001   | slice-001                | itself                                                                    |
        | LINK-03b | its parent              | slice-001a  | slice-001                | slice-001: slice-001a is a part of slice-001                              |
        | LINK-03c | its own part            | slice-001   | slice-001a               | slice-001a: slice-001a is a part of slice-001                             |
        | LINK-03d | a part of its part      | slice-001   | slice-001a1              | slice-001a1: slice-001a1 is a part of slice-001                           |
        | LINK-03e | what it's a part's part | slice-001a1 | slice-001                | slice-001: slice-001a1 is a part of slice-001                             |
        | LINK-03f | a purpose's part        | slice-001   | slice-001.implementation | slice-001.implementation: slice-001.implementation is a part of slice-001 |

    @test-id:LINK-03g
    Scenario Outline: a loop closed on one link: <case>
      Given these slices have been added:
        | slice      | name      | parent    |
        | slice-001  | the whole |           |
        | slice-001a | a part    | slice-001 |
        | slice-002  | another   |           |
      And <first> waits for <for>
      When I run "pnpm dalbo slice link <slice> --blockedby <on> --author devalbo"
      Then it prints:
        """
        dalbo: WAITS_IN_A_LOOP: <slice> can't wait for <on>: <steps>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id       | case                                  | first     | for       | slice      | on         | steps                                                            |
        | LINK-03g | two slices                            | slice-002 | slice-001 | slice-001  | slice-002  | slice-002 waits for slice-001                                    |
        | LINK-03h | a part, of a slice waited for already | slice-002 | slice-001 | slice-001a | slice-002  | slice-002 waits for slice-001, slice-001a is a part of slice-001 |
        | LINK-03i | a part, whose parent waits            | slice-001 | slice-002 | slice-002  | slice-001a | slice-001a is a part of slice-001, slice-001 waits for slice-002 |

    @test-id:LINK-03j
    Scenario: three slices
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And slice-001 waits for slice-002
      And slice-002 waits for slice-003
      When I run "pnpm dalbo slice link slice-003 --blockedby slice-001 --author devalbo"
      Then it prints:
        """
        dalbo: WAITS_IN_A_LOOP: slice-003 can't wait for slice-001: slice-001 waits for slice-002, slice-002 waits for slice-003
        """
      And it exits 2
      And nothing was written

    @test-id:LINK-03k
    Scenario: two loops closed at once, and the shorter is named
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And slice-002 waits for slice-003
      And slice-003 waits for slice-001
      And slice-002 waits for slice-001
      When I run "pnpm dalbo slice link slice-001 --blockedby slice-002 --author devalbo"
      Then it prints:
        """
        dalbo: WAITS_IN_A_LOOP: slice-001 can't wait for slice-002: slice-002 waits for slice-001
        """
      And it exits 2
      And nothing was written

    @test-id:LINK-03l
    Scenario: two loops as long as each other, and the first by id is named
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
        | slice-004 | fourth |
      And slice-002 waits for slice-004
      And slice-004 waits for slice-001
      And slice-002 waits for slice-003
      And slice-003 waits for slice-001
      When I run "pnpm dalbo slice link slice-001 --blockedby slice-002 --author devalbo"
      Then it prints:
        """
        dalbo: WAITS_IN_A_LOOP: slice-001 can't wait for slice-002: slice-002 waits for slice-003, slice-003 waits for slice-001
        """
      And it exits 2
      And nothing was written

    @test-id:LINK-03m
    Scenario: through a dropped slice, which may come back
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And slice-001 waits for slice-002
      And slice-002 waits for slice-003
      And slice-002 is dropped
      When I run "pnpm dalbo slice link slice-003 --blockedby slice-001 --author devalbo"
      Then it prints:
        """
        dalbo: WAITS_IN_A_LOOP: slice-003 can't wait for slice-001: slice-001 waits for slice-002, slice-002 waits for slice-003
        """
      And it exits 2
      And nothing was written

  Rule: What only looks like a loop is let in

    @test-id:LINK-03n
    Scenario: a landed slice's old link counts no more
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-001 waits for slice-002
      And slice-001 is landed-on-main
      When I run "pnpm dalbo slice link slice-002 --blockedby slice-001 --author devalbo"
      Then it exits 0
      And the stores hold 2 rowBlocked facts

    @test-id:LINK-03o
    Scenario: one part of a slice waits for another
      Given these slices have been added:
        | slice      | name       | parent    |
        | slice-001  | the whole  |           |
        | slice-001a | one part   | slice-001 |
        | slice-001b | the second | slice-001 |
      When I run "pnpm dalbo slice link slice-001b --blockedby slice-001a --author devalbo"
      Then it exits 0
      And the stores hold 1 rowBlocked facts

  Rule: A link nothing would ever meet is refused, and nothing written

    @test-id:LINK-04a
    Scenario Outline: what isn't there: <case>
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo slice link <slice> --blockedby <on> --author devalbo"
      Then it refuses, SLICE_NOT_FOUND, naming slice-009
      And it says "  add it before linking it: pnpm dalbo slice add --name "…""
      And nothing was written

      Examples:
        | id       | case                    | slice     | on        |
        | LINK-04a | the slice that'd wait   | slice-009 | slice-001 |
        | LINK-04b | the slice it'd wait for | slice-001 | slice-009 |

    @test-id:LINK-04c
    Scenario: a message that isn't there
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo slice link slice-001 --blockedby cl-albo1/99 --author devalbo"
      Then it refuses, SLIK_NOT_FOUND, naming cl-albo1/99
      And nothing was written

    @test-id:LINK-04d
    Scenario: a message that asks nothing
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And cl-albo1 has run:
        """
        pnpm dalbo sliks tx "the design is in" --to cl-rv1 --for-the-record
        """
      When I run "pnpm dalbo slice link slice-001 --blockedby cl-albo1/1 --author devalbo"
      Then it prints:
        """
        dalbo: ASKS_NOTHING: cl-albo1/1 asks nobody anything, so nothing would ever answer it
        """
      And it exits 2
      And nothing was written

    @test-id:LINK-04e
    Scenario Outline: a slice that has ended: <case>
      Given these slices have been added:
        | slice      | name      | parent    |
        | slice-001  | the whole |           |
        | slice-001a | a part    | slice-001 |
        | slice-002  | another   |           |
      And <ended> is <state>
      When I run "pnpm dalbo slice link <slice> --blockedby <on> --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_ENDED: <says>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id       | case                                | ended      | state            | slice      | on        | says                                                    |
        | LINK-04e | it has landed on main               | slice-001  | landed-on-main   | slice-001  | slice-002 | slice-001 has landed, so it waits for nothing           |
        | LINK-04f | it has landed on its parent         | slice-001a | landed-on-parent | slice-001a | slice-002 | slice-001a has landed, so it waits for nothing          |
        | LINK-04g | it was dropped                      | slice-001  | dropped          | slice-001  | slice-002 | slice-001 was dropped, so it waits for nothing          |
        | LINK-04h | what it'd wait for has been dropped | slice-002  | dropped          | slice-001  | slice-002 | slice-002 was dropped, so slice-001 would wait for ever |

    @test-id:LINK-04i
    Scenario: the same link again, once the slice has landed, is there already
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-001 waits for slice-002
      And slice-001 is landed-on-main
      When I run "pnpm dalbo slice link slice-001 --blockedby slice-002 --author devalbo"
      Then it prints:
        """
        dalbo: slice-001 waits for slice-002 already
        """
      And it exits 0
      And nothing was written
