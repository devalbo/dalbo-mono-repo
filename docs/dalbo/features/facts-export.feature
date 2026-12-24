@command:facts-export
Feature: dalbo facts export

  ```text
  usage: dalbo facts export [--author AGENT] [--relay URL] ZIP

  Writes every row of the store to one zip, a CSV a kind. Writes nothing to the store.
  ```

  **On `main`:** built by slice-003a2d. Writes every row of the store the command opens (the pair, unless
  `DALBO_STORE` names one) to one zip: a CSV for each kind of row, its columns `id` and `author`
  first, then its fields, its rows in time order, then by id (Design 1). It reads the store as
  `slices` does, but for Evolu alone, read with every author's database as the pair reads it, so
  its zip holds every author's rows, synced or not (cl-rv1's finding 1); and it writes nothing to
  the store, taking no lock (Design 2). The zip is written new, never
  over a file. The same facts give the same zip, byte for byte, from SQLite, Evolu or the pair:
  `tests/integration/export.test.ts` holds that, on stores synced through a relay and on stores
  never synced, as a scenario's facts are written at the time it runs. But for one case: a fact two authors wrote before syncing, the same fields at the same time. Evolu's zip keeps it under the author first by their characters' codes, the pair's under SQLite's, the first to write, so for that fact alone the two may differ (slice-003a2d, What went differently). Written by cl-vk7, the builder, for cl-rv1's review (the `contracts` region's).

  Background:
    Given the store is the set's

  Rule: Every row, out to one zip

    @slice:003a2d @test-id:EXPORT-01 @store-setup:each @test-phase:quick+
    Scenario: the store's slices, exported
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
        | slice-002 | two  |
      When I run "pnpm dalbo facts export facts.zip --author devalbo"
      Then it prints:
        """
        dalbo: exported 2 sliceAdded, 1 repoNamed to …/facts.zip
        """
      And it exits 0

  Rule: Refused, nothing written

    @slice:003a2d @test-id:EXPORT-02
    Scenario: a file already there
      Given facts.zip holds:
        """
        mine
        """
      When I run "pnpm dalbo facts export facts.zip --author devalbo"
      Then it prints:
        """
        dalbo: EXPORT_EXISTS: …/facts.zip is there already
          an export is written new, never over a file: name another
        """
      And it exits 2
      And facts.zip holds:
        """
        mine
        """
