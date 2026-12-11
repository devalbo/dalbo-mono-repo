Feature: dalbo slice assign

  ```text
  dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] --author <agent>
  ```

  Gives a slice an owner: a `sliceUpdate` fact with the owner (and the note, if given). The agent is
  given once, bare or as `--owner`. [Every command](common.feature) holds too.

  ASSIGN-05 says what to do on a line of its own since slice-002a1's Design 22 (devalbo, 2026-12-07:
  "get them into 2a1").

  @ASSIGN-01
  Scenario: the agent after the slice
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    When I run "pnpm dalbo slice assign slice-001 cl-vk7 --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 assigned … to sqlite and evolu
      """
    And it exits 0
    And slices lists:
      """
      slice-001  -  cl-vk7  first
      """

  @ASSIGN-02
  Scenario: the agent as --owner, with a note
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    When I run "pnpm dalbo slice assign slice-001 --owner cl-vk7 --note "builds it" --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 assigned … to sqlite and evolu
      """
    And it exits 0
    And slices lists:
      """
      slice-001  -  cl-vk7  first  note: builds it
      """

  @ASSIGN-03
  Scenario: no agent
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    When I run "pnpm dalbo slice assign slice-001 --author devalbo"
    Then it prints:
      """
      dalbo: AGENT_INVALID: no agent to assign
        give it after the slice, or as --owner
      """
    And it exits 2

  @ASSIGN-04
  Scenario: the agent both ways
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    When I run "pnpm dalbo slice assign slice-001 cl-vk7 --owner cl-albo1 --author devalbo"
    Then it prints:
      """
      dalbo: AGENT_INVALID: the agent is given twice, as cl-vk7 and as --owner cl-albo1
        give it once
      """
    And it exits 2

  # sliceAdd.test.ts holds it too.
  @ASSIGN-05
  Scenario: a slice not added
    When I run "pnpm dalbo slice assign slice-009 cl-vk7 --author devalbo"
    Then it prints:
      """
      dalbo: SLICE_NOT_FOUND: no slice slice-009
        add it before assigning it: pnpm dalbo slice add --name "<name>" --author devalbo
      """
    And it exits 2
