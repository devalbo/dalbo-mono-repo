@command:slice-assign
Feature: dalbo slice assign

  ```text
  dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] [--author <agent>]
  ```

  **On `main`:** built by slice-001; the cases here are slice-002a's, which reach `main` when
  slice-002 lands ([where they stand](README.md#where-they-stand)).

  Gives a slice an owner: a `sliceOwnerSet` row with the owner (and the note, if given). The agent is
  given once, bare or as `--owner`. [Every command](common.feature) holds too.

  ASSIGN-05 says what to do on a line of its own since slice-002a1's Design 22 (devalbo, 2026-12-07:
  "get them into 2a1").

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice     | name  |
      | slice-001 | first |

  Rule: Assigned

    The owner is written as a `sliceOwnerSet`, and `slices` shows it.

    @slice:002a @test-id:ASSIGN-01
    Scenario: the agent after the slice
      When I run "pnpm dalbo slice assign slice-001 cl-vk7 --author devalbo"
      Then it prints:
        """
        dalbo: slice-001 assigned … to {{store}}
        """
      And it exits 0
      And slices lists:
        """
        slice-001  -  cl-vk7  first
        """

    @slice:002a @test-id:ASSIGN-02 @store-setup:each @test-phase:quick+
    Scenario: the agent as --owner, with a note
      When I run:
        """
        pnpm dalbo slice assign slice-001 --owner cl-vk7 --note "builds it" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001 assigned … to {{store}}
        """
      And it exits 0
      And slices lists:
        """
        slice-001  -  cl-vk7  first  note: builds it
        """

  Rule: Refused, nothing written

    An agent missing or given twice, or a slice not added, assigns no one.

    # sliceAdd.test.ts holds ASSIGN-05 too.
    Scenario Outline: refused: <case>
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
        | id        | case                | command                                                                    | says                                                                       | todo                                                                              |
        | ASSIGN-03 | no agent            | pnpm dalbo slice assign slice-001 --author devalbo                         | AGENT_INVALID: no agent to assign                                          | give it after the slice, or as --owner                                            |
        | ASSIGN-04 | the agent both ways | pnpm dalbo slice assign slice-001 cl-vk7 --owner cl-albo1 --author devalbo | AGENT_INVALID: the agent is given twice, as cl-vk7 and as --owner cl-albo1 | give it once                                                                      |
        | ASSIGN-05 | a slice not added   | pnpm dalbo slice assign slice-009 cl-vk7 --author devalbo                  | SLICE_NOT_FOUND: no slice slice-009                                        | add it before assigning it: pnpm dalbo slice add --name "<name>" --author devalbo |

