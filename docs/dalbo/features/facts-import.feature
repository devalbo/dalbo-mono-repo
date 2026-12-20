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
  499 and 504). Scenarios tagged `@json-import` run in the sets with a JSON store alone.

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

  Rule: An export from the version before slice-012c's, its old rows rewritten

    The rows a dalbo before slice-012c wrote (a `slikAnswers`, a `slikWritten` with `replacesSlikId`)
    are rewritten as `facts migrate` rewrites a store's, one code path, every row naming one too, each
    written row labelled `migrated` by whoever imports (slice-012c, R8; round 7, 24: "Rewrite on
    import"). The store built is checked against its rows rewritten, not the zip.

    @IMPORT-04
    Scenario: an older dalbo's messages, rewritten on import
      Given the store hasn't been set up
      And old.zip is an export from the version before slice-012c's, holding old messages: one replaced, addressed, seen, answered and accepted
      When I run "pnpm dalbo facts import old.zip --author devalbo"
      Then it prints:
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
      And in again.zip, the old slikWritten B is now a slikRelatesTo of relation replaces, labelled migrated by devalbo
      And every id a row in again.zip names is a row there

  Rule: A JSON store, at its root

    @IMPORT-05 @json-import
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

    @IMPORT-06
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
