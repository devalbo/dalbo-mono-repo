Feature: dalbo init

  ```text
  usage: dalbo init [--store sqlite|evolu|parity] [--author <agent>]
  ```

  **Being built: slice-003a2c.** Sets a store up (slice-003a2c, Design 1): looks, says what it found,
  asks which store in a terminal or takes `--store`, and writes `dalbo-store.json` under the lock,
  each store it keeps at the version it reads, changing none it finds. No other command writes a
  config. cl-rv1's checks, written before the code that keeps them: each `@fails` until slice-003a2c's
  step 3 builds the command. What it says isn't in the design's words yet, so these check what it
  does, its exit and the store after; its lines come when the design gives them.

  Background:
    Given the store is the set's

  # S14, and E2 in slice-003a2c's verification: a new repo's store, set up, used, then set up again.
  @INIT-01 @fails
  Scenario: a new store, set up and used
    Given the store hasn't been set up
    When I run init for the set's store
    Then it exits 0
    When I run:
      """
      pnpm dalbo slice add --name "first" --author devalbo
      """
    Then it prints:
      """
      dalbo: slice-001 added … to {{store}}
      """
    And the stores hold 1 slice facts
    When I run init for the set's store
    Then it exits 0
    And nothing was written

  # S15: stores version 1 made, kept at the version read, unchanged; then current, as nothing in
  # slice-003a2c adds a migration.
  @INIT-02 @fails
  Scenario: a store version 1 made, set up
    Given the store is version 1's
    When I run init for the set's store
    Then it exits 0
    And the stores hold 2 slice facts
    When I run "pnpm dalbo slices --author devalbo"
    Then it prints:
      """
      slice-001  -  -  first
      slice-002  -  -  second
      """

  # S17: no terminal to ask in, and no --store.
  @INIT-03 @fails
  Scenario: not in a terminal, no store named
    Given the store hasn't been set up
    And dalbo isn't run in a terminal
    When I run "pnpm dalbo init --author devalbo"
    Then what it prints names --store
    And it exits 2
    And nothing was written
