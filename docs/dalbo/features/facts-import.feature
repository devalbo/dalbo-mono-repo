Feature: dalbo facts import

  ```text
  usage: DALBO_STORE=<store> dalbo facts import [--author AGENT] [--relay URL] ZIP

  Builds a new store from an export, in a folder with none, checked by exporting it again.
  ```

  **On `main`:** built by slice-003a2d. Builds the store `DALBO_STORE` names (the pair, unless it names
  one) from a zip `facts export` wrote, in the store folder, which must hold no store (Design 3).
  Each author's rows are written as theirs, Evolu's in each author's own database (Design 4's
  amendment). It's built apart, exported again and compared with the zip, then put in place with
  its config, as `init` writes one; refused, nothing is kept (Design 5). That a store built from any
  zip exports as it is held by a property test over generated stores
  (`tests/property/importRoundTrip.test.ts`), and on real stores, several authors' rows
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
        dalbo: imported 2 sliceAdded, 1 repoNamed into …/store, as …, for devalbo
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
          import takes a zip as facts export wrote it, by this dalbo: name another, or export the store again
        """
      And it exits 2

  Rule: Every store of the set built, the JSON store's too (slice-012c, R9)

    `facts import` builds a JSON store, and a trio's third; `facts copy` fills a trio's JSON store (devalbo: "Build item
    166 in 012c"; cl-albo1 msg 477); an export older than the migration has its old rows rewritten as `facts migrate`
    does, each labelled `migrated` (R8's 24, msg 480): the 3 `slikWritten` with new ids, the `slikSeen` and `slikAddressedTo`
    naming one, and the 2 `slikRelatesTo`, 7 labels (msg 484). Written by cl-rv1, slice-012c's verifier; `@fails` until its build is brought in.

    @IMPORT-R9a @fails @json-pages
    Scenario: a message's rows imported into every store of the set's
      Given the store holds these messages:
        | message    | to              | text          |
        | cl-vk7/181 | cl-rv1, cl-ops1 | the fix is in |
      Then the stores hold 1 slikWritten facts
      And the stores hold 2 slikAddressedTo facts

    @IMPORT-R9b @fails @parity
    Scenario: facts copy fills a trio's JSON store
      Given the store holds these messages:
        | message    | to     | text          |
        | cl-vk7/181 | cl-rv1 | the fix is in |
      And the JSON store's logs have been lost
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it exits 0
      And the JSON store's logs hold 1 slikWritten

    @IMPORT-R8 @fails
    Scenario: an export older than the migration: its old rows rewritten as migrate does
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And an export from before slice-012c is imported
      Then the stores hold 3 slikWritten facts
      And the stores hold 2 slikRelatesTo facts
      And the stores hold 7 rowLabelled facts
      And slices lists:
        """
        slice-001  -  -  first
        """
