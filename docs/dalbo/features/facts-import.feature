@command:facts-import
Feature: dalbo facts import

  ```text
  usage: DALBO_STORE=<store> dalbo facts import [--root FOLDER] [--author AGENT] [--relay URL] ZIP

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

  **On slice-012c's branch** (item 166; R9): `DALBO_STORE` takes `init`'s five, and a JSON store,
  `jsonl-fs` or the trio's, takes `--root` by `init`'s rules. It's built apart with the others,
  checked by export with them, then its `store/` put in `<root>/store/`, which must hold none
  (`IMPORT_NOT_EMPTY`), and its pages rendered there by `pages render`'s function (cl-albo1 msgs
  499 and 504). Scenarios tagged `@store-setup:with-json` run in the sets with a JSON store alone.

  Background:
    Given the store is the set's

  Rule: A new store, from a zip, checked

    @slice:003a2d @test-id:IMPORT-01 @store-setup:each @test-phase:quick+
    Scenario: the store exported, then built again from its zip
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
        | slice-002 | two  |
      And I run "pnpm dalbo facts export facts.zip --author devalbo"
      And the store hasn't been set up
      When facts.zip is imported into the set's store
      Then it prints, the JSON store's own line aside:
        """
        dalbo: imported 2 sliceAdded, 1 repoNamed into …/store, as …, for devalbo
        dalbo: checked: the store exports as the zip
        """
      And it exits 0
      When I run "pnpm dalbo facts export again.zip --author devalbo"
      Then again.zip is facts.zip, byte for byte

  Rule: An export from the version before slice-012c's, its old rows rewritten

    The rows a dalbo before slice-012c wrote (a `slikAnswers`, a `slikWritten` with `replacesSlikId`)
    are rewritten as `facts migrate` rewrites a store's, one code path, every row naming one too, each
    written row labelled `migrated` by whoever imports (slice-012c, R8; round 7, 24: "Rewrite on
    import"). The store built is checked against its rows rewritten, not the zip.

    @slice:012c @test-id:IMPORT-04
    Scenario: an older dalbo's messages, rewritten on import
      Given the store hasn't been set up
      And old.zip is an export from the version before slice-012c's, holding old messages: one replaced, addressed, seen, answered and accepted
      When old.zip is imported into the set's store
      Then it prints, the JSON store's own line aside:
        """
        dalbo: imported 9 rowLabelled, 3 slikWritten, 2 slikRelatesTo, 1 slikAddressedTo, 1 slikSeen into …/store, as …, for cl-vk7, devalbo, cl-albo1
        dalbo: rewrote 7 rows an older dalbo wrote, each written anew and labelled migrated:
          AAAAAAAAAAAAAAAAAAAAAA is now gAznF_QeUknQ5Kv_3CGOuQ
          BBBBBBBBBBBBBBBBBBBBBB is now f9vcPoewgww39aSpyaQtZg
          EEEEEEEEEEEEEEEEEEEEEE is now VxeTBiQgubVA9Rx-Dm_wQg
          FFFFFFFFFFFFFFFFFFFFFF is now E74Mx7b-TRGL9tGeplihFg
          CCCCCCCCCCCCCCCCCCCCCC is now Ckfj9FIQAY1kxJU1NeItBA
          DDDDDDDDDDDDDDDDDDDDDD is now ty40MqKb8kXNDHQmVyhidw
          GGGGGGGGGGGGGGGGGGGGGG is now 1OGxBR8Hbi59etGVgrA9Xg
        dalbo: checked: the store exports as the zip's rows rewritten
        """
      And it exits 0
      When I run "pnpm dalbo facts export again.zip --author devalbo"
      Then in again.zip, the old slikAnswers F is now a slikRelatesTo of relation re, labelled migrated by devalbo
      And in again.zip, the old slikWritten B is now a slikRelatesTo of relation supersedes, labelled migrated by devalbo
      And every id a row in again.zip names is a row there

  Rule: A JSON store, at its root

    @slice:012c @test-id:IMPORT-05 @store-setup:with-json
    Scenario: the JSON store built from a zip at the root, its pages written
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And the store has been exported to facts.zip
      And the store hasn't been set up
      When facts.zip is imported into the set's store
      Then it prints:
        """
        dalbo: imported 1 sliceAdded, 1 repoNamed into …/store, as …, for devalbo
        dalbo: checked: the store exports as the zip
        dalbo: the JSON store in …/records/store, its pages written: 2
        """
      And it exits 0
      And the JSON store holds 1 sliceAdded facts
      When I run "pnpm dalbo facts export again.zip --author devalbo"
      Then again.zip is facts.zip, byte for byte

    @slice:012c @test-id:IMPORT-06
    Scenario: a JSON store with no root, and no terminal to ask in
      Given the store hasn't been set up
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts import facts.zip --author devalbo"
      Then it prints:
        """
        dalbo: ROOT_REQUIRED: the JSON store's root isn't given, and there's no terminal to ask in
          say it, the system of record's folder: --root <folder>
        """
      And it exits 2
      And nothing was written

  Rule: Refused, nothing kept

    @slice:003a2d @test-id:IMPORT-02
    Scenario: a folder that holds a store
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And I run "pnpm dalbo facts export facts.zip --author devalbo"
      When facts.zip is imported into the set's store
      Then it prints:
        """
        dalbo: IMPORT_NOT_EMPTY: …/store holds a store already: a …
          import builds a new store only: name a folder with none in it, with DALBO_STORE_DIR
        """
      And what it prints names a config
      And it exits 2
      And nothing was written

    @slice:003a2d @test-id:IMPORT-03
    Scenario: a file that isn't an export
      Given the store hasn't been set up
      And facts.zip holds:
        """
        not a zip
        """
      When facts.zip is imported into the set's store
      Then it prints:
        """
        dalbo: IMPORT_INVALID: …/facts.zip can't be imported: it isn't a zip, or it has a comment
          import takes a zip as facts export wrote it, by this dalbo: name another, or export the store again
        """
      And it exits 2

  Rule: Every store of the set built, the JSON store's too (slice-012c, R9)

    `facts import` builds a JSON store, and a trio's third; `facts copy` fills a trio's JSON store (devalbo: "Build item
    166 in 012c"; cl-albo1 msg 477), given the root as `init` is, `DALBO_STORE` and `--root` (msg 499); its JSON store built apart, put in place
    only once checked, then its pages rendered (msg 504); an export older than the migration has its old rows rewritten as `facts migrate`
    does, each labelled `migrated` (R8's 24, msg 480): the 3 `slikWritten` with new ids, the `slikSeen` and `slikAddressedTo`
    naming one, and the 2 `slikRelatesTo`, 7 labels (msg 484). Written by cl-rv1, slice-012c's verifier.

    @slice:012c @test-id:IMPORT-R9a @store-setup:with-json
    Scenario: a message's rows imported into every store of the set's
      Given the store holds these messages:
        | message    | to              | text          |
        | cl-vk7/181 | cl-rv1, cl-ops1 | the fix is in |
      Then the stores hold 1 slikWritten facts
      And the stores hold 2 slikAddressedTo facts
      And sliks/messages/by-cl-vk7/msg-181.md is dalbo's page

    @slice:012c @test-id:IMPORT-R9b @store-setup:all-together
    Scenario: facts copy fills a trio's JSON store
      Given the store holds these messages:
        | message    | to     | text          |
        | cl-vk7/181 | cl-rv1 | the fix is in |
      And the JSON store's logs have been lost
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it exits 0
      And the JSON store's logs hold 1 slikWritten

    @slice:033c @test-id:IMPORT-R9e @store-setup:all-together
    Scenario: facts copy ends with the pages of what it filled there
      Given the store holds these messages:
        | message    | to     | text          |
        | cl-vk7/181 | cl-rv1 | the fix is in |
      And the JSON store's logs have been lost
      And the page sliks/messages/by-cl-vk7/msg-181.md is gone
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it exits 0
      And sliks/messages/by-cl-vk7/msg-181.md is dalbo's page

    @slice:012c @test-id:IMPORT-R9c
    Scenario: a root given for a store with no JSON part: refused, as init refuses it
      Given the store has been exported to base.zip
      And the scenario's stores are gone
      When I run "DALBO_STORE=sqlite pnpm dalbo facts import base.zip --root elsewhere --author devalbo"
      Then it exits 2
      And what it prints names VALUE_INVALID and --root

    @slice:012c @test-id:IMPORT-R9d @store-setup:with-json
    Scenario: a root whose store/ holds a JSON store already: refused, naming it, nothing kept
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the store has been exported to base.zip
      And the store's config is gone, its JSON store's logs kept
      And the JSON store's logs are noted
      When base.zip is imported into the set's store
      Then it exits 2
      And what it prints names IMPORT_NOT_EMPTY and store
      And the JSON store's logs are as they were

    @slice:012c @test-id:IMPORT-R8
    Scenario: an export older than the migration: its old rows rewritten as migrate does
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And an export from before slice-012c is imported
      Then what it prints names dalbo: checked: the store exports as the zip's rows rewritten
      And the stores hold 3 slikWritten facts
      And the stores hold 2 slikRelatesTo facts
      And the stores hold 7 rowLabelled facts
      And every slikWritten in the store's export has a new id, labelled migrated
      And every id a row of the store's export names is a row there
      And slices lists:
        """
        slice-001  -  -  first
        """

    @slice:012c @test-id:IMPORT-R8b
    Scenario: an old export imported, then facts migrate: already current, nothing rewritten twice
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And an export from before slice-012c is imported
      When facts migrate is run on each of the set's stores
      Then it exits 0
      And the stores hold 3 slikWritten facts
      And the stores hold 7 rowLabelled facts

    @slice:012c @test-id:IMPORT-R8c @store-setup:all-together
    Scenario: an old export imported into a trio: every store the same ids
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And an export from before slice-012c is imported
      Then the JSON store's logs hold the export's slik ids

  Rule: A label's on and because checked at import, its addressee not (slice-012c, B)

    `on` and `because` are checked at every store's every write, imports included; `by: addressee` and `ALREADY_SAID` only
    by `label`, never at import (cl-albo1 msg 466, B). The label's row comes from the store's own export, one cell
    changed, and the store built again from it (cl-albo1 msg 490).

    @slice:012c @test-id:IMPORT-B1
    Scenario: a declined with no because: refused, nothing kept
      Given the store holds these messages:
        | message    | to      | text          |
        | cl-vk7/181 | cl-ops1 | the fix is in |
      And cl-ops1 has said declined because "not mine" to cl-vk7/181
      When the store's export is imported again, its rowLabelled's labelledBecause made ""
      Then it exits 2
      And what it prints names rowLabelled
      And the root holds no JSON store

    @slice:012c @test-id:IMPORT-B2
    Scenario: an accepted by the message's own writer: taken, as written
      Given the store holds these messages:
        | message    | to      | text          |
        | cl-vk7/181 | cl-ops1 | the fix is in |
      And cl-ops1 has said accepted to cl-vk7/181
      When the store's export is imported again, its rowLabelled's author made "cl-vk7"
      Then it exits 0
      And the stores hold 1 rowLabelled facts
