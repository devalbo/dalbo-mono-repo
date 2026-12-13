Feature: dalbo facts import

  ```text
  usage: DALBO_STORE=<store> dalbo facts import <zip> [--author <agent>] [--relay <ws url>]

  Builds a new store from an export, in a folder with none, checked by exporting it again.
  ```

  **Being built: slice-003a2d.** Builds the store `DALBO_STORE` names (the pair, unless it names
  one) from a zip `facts export` wrote, in the store folder, which must hold no store (Design 3).
  Each author's rows are written as theirs, Evolu's in each author's own database (Design 4's
  amendment). It's built apart, exported again and compared with the zip, then put in place with
  its config, as `init` writes one; refused, nothing is kept (Design 5). That a store built from any
  zip exports as it is held by a property test over generated stores
  (`tests/unit/commands/store/importRoundTrip.test.ts`), and on real stores, several authors' rows
  each theirs, by `tests/integration/import.test.ts`. Written by cl-vk7, the builder, for cl-rv1's
  review (the `contracts` region's).

  Background:
    Given the store is the set's

  Rule: A new store, from a zip, checked

    @IMPORT-01
    Scenario: the store exported, then built again from its zip
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
        | slice-002 | two  |
      And I run "pnpm dalbo facts export facts.zip --author devalbo"
      And the store hasn't been set up
      When I run "pnpm dalbo facts import facts.zip --author devalbo"
      Then it prints:
        """
        dalbo: imported 2 slice, 0 sliceUpdate, 0 sliceStarted into …/store, as …, for devalbo
        dalbo: checked: the store exports as the zip
        """
      And it exits 0
      When I run "pnpm dalbo facts export again.zip --author devalbo"
      Then again.zip is facts.zip, byte for byte

  Rule: Refused, nothing kept

    @IMPORT-02
    Scenario: a folder that holds a store
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And I run "pnpm dalbo facts export facts.zip --author devalbo"
      When I run "pnpm dalbo facts import facts.zip --author devalbo"
      Then it prints:
        """
        dalbo: IMPORT_NOT_EMPTY: …/store holds a store already: a config, …
          import builds a new store only: name a folder with none in it, with DALBO_STORE_DIR
        """
      And it exits 2
      And nothing was written

    @IMPORT-03
    Scenario: a file that isn't an export
      Given the store hasn't been set up
      And facts.zip holds:
        """
        not a zip
        """
      When I run "pnpm dalbo facts import facts.zip --author devalbo"
      Then it prints:
        """
        dalbo: IMPORT_INVALID: …/facts.zip can't be imported: it isn't a zip, or it has a comment
          import takes a zip as facts export wrote it, by this dalbo or an older one: name another, or export the store again
        """
      And it exits 2
