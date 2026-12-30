@command:init
Feature: dalbo init

  ```text
  usage: dalbo init [--store STORE] [--root FOLDER] [--author AGENT]
  ```

  **On `main`:** built by slice-003a2c. Sets a store up (slice-003a2c, Design 1): looks, says what it found,
  asks which store in a terminal or takes `--store`, and writes `dalbo-store.json` under the lock,
  each store it keeps at the version it reads, changing none it finds. No other command writes a
  config. cl-rv1's checks, written before the code that keeps them: kept since slice-003a2c's
  step 3 built the command. Its words are the code's, the design giving none: the lines that don't
  depend on the set are whole, and those that do are checked for what they name.

  Background:
    Given the store is the set's

  # S14, and E2 in slice-003a2c's verification: a new repo's store, set up, used, then set up again.
  @test-id:INIT-01 @store-setup:each @test-phase:quick+
  Scenario: a new store, set up and used
    Given the store hasn't been set up
    When I run init for the set's store
    Then what it prints names holds no store yet, whole and wrote
    And it exits 0
    When I run:
      """
      pnpm dalbo slice add --name "first" --author devalbo
      """
    Then it prints:
      """
      dalbo: slice-001 added … to {{store}}
      """
    And the stores hold 1 sliceAdded facts
    When I run init for the set's store
    Then what it prints names is set up: and dalbo: nothing changed
    And it exits 0
    And nothing was written

  # S15: stores version 1 made, kept at the version read, unchanged; then older, as slice-003a2a's
  # migration rebuilds them, and current once rebuilt.
  @test-id:INIT-02 @store-setup:not-json-alone
  Scenario: a store version 1 made, set up
    Given the store is version 1's
    When I run init for the set's store
    Then what it prints names holds what an older dalbo made, with no config: and at 20261206171733_facts
    And it exits 0
    When I run "pnpm dalbo slices --author devalbo"
    Then what it prints names STORE_OLDER and make the review its rebuild is made from
    And it exits 2
    When the store is rebuilt by facts migrate's two runs
    # Each author's slice, through whichever store: Evolu alone gives its reader's own (V12).
    And I run "pnpm dalbo slices --author devalbo"
    Then what it prints names slice-001  -  -  first
    When I run "pnpm dalbo slices --author cl-x"
    Then what it prints names slice-002  -  -  second

  # S17: no terminal to ask in, and no --store.
  @test-id:INIT-03
  Scenario: not in a terminal, no store named
    Given the store hasn't been set up
    And dalbo isn't run in a terminal
    When I run "pnpm dalbo init --author devalbo"
    Then it prints:
      """
      dalbo: STORE_REQUIRED: which store to set up isn't given, and there's no terminal to ask in
        say it: --store jsonl-fs, sqlite, evolu, parity or trio
      """
    And it exits 2
    And nothing was written

  # W2 in slice-003a3's verification (its Design 6), written before the code. Tagged @store-setup:sqlite-and-evolu to run
  # once, as it names its own store, not the set's.
  @slice:003a3 @test-id:INIT-04 @store-setup:sqlite-and-evolu
  Scenario: a JSON store, made at the root given, and used
    Given the store hasn't been set up
    And DALBO_STORE is unset
    When I run init for a JSON store at its root
    Then it exits 0
    When I run:
      """
      pnpm dalbo slice add --name "first" --author devalbo
      """
    Then it prints:
      """
      dalbo: slice-001 added … to jsonl-fs
      """
    And the JSON store holds 1 sliceAdded facts

  @slice:003a3 @test-id:INIT-05 @store-setup:sqlite-and-evolu
  Scenario: a JSON store with no root given
    Given the store hasn't been set up
    And DALBO_STORE is unset
    When I run "pnpm dalbo init --store jsonl-fs --author devalbo"
    Then what it prints names ROOT_REQUIRED and --root
    And it exits 2
    And nothing was written

  # slice-022b, B3: the JSON store's old name, typed.
  @slice:022b @test-id:INIT-06
  Scenario: the JSON store's old name
    Given the store hasn't been set up
    When I run "pnpm dalbo init --store json --author devalbo"
    Then it prints:
      """
      dalbo: VALUE_INVALID: --store: json can't be read as STORE
        give jsonl-fs, sqlite, evolu, parity, or trio
      """
    And it exits 2
    And nothing was written
