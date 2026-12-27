@command:slice-unlink @slice:020
Feature: dalbo slice unlink

  ```text
  dalbo slice unlink <slice> --blockedby <slice or message> --reason "<why>" [--author <agent>]
  ```

  Takes back that a slice waits: a `rowUnblocked` row, naming the link's. The link's own row stays, and so does why it
  was taken back. [Every command](common.feature) holds too.

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice      | name      | parent    |
      | slice-001  | the whole |           |
      | slice-001a | a part    | slice-001 |
      | slice-002  | another   |           |
    And slice-001 waits for slice-002

  Rule: Refused, and nothing written

    @test-id:UNLINK-02a
    Scenario Outline: what isn't there: <case>
      When I run:
        """
        pnpm dalbo slice unlink <slice> --blockedby <on> --reason "not after all" --author devalbo
        """
      Then it refuses, SLICE_NOT_FOUND, naming slice-009
      And it says "  see them all: pnpm dalbo slices"
      And nothing was written

      Examples:
        | id         | case                   | slice     | on        |
        | UNLINK-02a | the slice that waits   | slice-009 | slice-002 |
        | UNLINK-02b | the slice it waits for | slice-001 | slice-009 |

    @test-id:UNLINK-02c
    Scenario: a message that isn't there
      When I run:
        """
        pnpm dalbo slice unlink slice-001 --blockedby cl-albo1/99 --reason "not after all" --author devalbo
        """
      Then it refuses, SLIK_NOT_FOUND, naming cl-albo1/99
      And nothing was written

    @test-id:UNLINK-02d
    Scenario Outline: no reason: <case>
      When I run:
        """
        <command>
        """
      Then it prints:
        """
        dalbo: REASON_NEEDED: taking a link back needs a reason: say why
          give --reason "…"
        """
      And it exits 2
      And nothing was written

      Examples:
        | id         | case                       | command                                                                                              |
        | UNLINK-02d | none given                 | pnpm dalbo slice unlink slice-001 --blockedby slice-002 --author devalbo                             |
        | UNLINK-02e | the run's own reason alone | pnpm dalbo slice unlink slice-001 --blockedby slice-002 --because "re cl-albo1/944" --author devalbo |
        | UNLINK-02f | nor a link                 | pnpm dalbo slice unlink slice-002 --blockedby slice-001 --author devalbo                             |

    @test-id:UNLINK-02g
    Scenario Outline: no such link: <case>
      When I run:
        """
        pnpm dalbo slice unlink <slice> --blockedby <on> --reason "not after all" --author devalbo
        """
      Then it prints:
        """
        dalbo: LINK_NOT_FOUND: <says>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id         | case                | slice      | on         | says                                                                      |
        | UNLINK-02g | none between them   | slice-002  | slice-001a | slice-002 doesn't wait for slice-001a                                     |
        | UNLINK-02h | the other way round | slice-002  | slice-001  | slice-002 doesn't wait for slice-001                                      |
        | UNLINK-02i | its parent's        | slice-001a | slice-002  | slice-001a waits for slice-002 through slice-001: the link is slice-001's |

    @test-id:UNLINK-02j
    Scenario: a link taken back already
      Given devalbo has run:
        """
        pnpm dalbo slice unlink slice-001 --blockedby slice-002 --reason "not after all"
        """
      When I run:
        """
        pnpm dalbo slice unlink slice-001 --blockedby slice-002 --reason "not after all" --author devalbo
        """
      Then it prints:
        """
        dalbo: LINK_NOT_FOUND: slice-001 doesn't wait for slice-002
        """
      And it exits 2
      And nothing was written
