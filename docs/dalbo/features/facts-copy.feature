@command:facts-copy
Feature: dalbo facts copy

  ```text
  dalbo facts copy [--author <agent>] [--relay <ws url>]
  ```

  **On `main`: designed, not built.** slice-002a2 builds it; until slice-002 lands, `main` has no
  `facts copy` ([where they stand](README.md#where-they-stand)).

  Refills a lost or short store from the other (slice-002a2, Design 5; devalbo, 2026-12-07: "i
  wouldn't be surprised if we occasionally delete our working DB files for this repo... we should
  make backups or think about how to recover from this"). It writes every fact one side holds and
  the other doesn't, each as it is, by its content id:

  - **SQLite takes what the Evolu databases hold**, every author's, each fact written as its own
    author, so it keeps who wrote it; never as the runner's: a fact with no author is left, said,
    as COPY-05 says (cl-rp1's finding 8 on slice-002a). No command writes an Evolu fact with no
    author, so `factsCopy.test.ts` holds that half; COPY-05's scenario holds SQLite's.
  - **The running author's own Evolu database takes their facts from SQLite**, and never another
    author's (devalbo: "facts copy should only write to its author's DB... shared groups are for
    multi-user writes"). Another author's fact missing from every Evolu database is listed, for
    that author to copy.

  Nothing else is written or changed: it copies, and never patches. It's what `STORE_PARITY` and
  `STORE_WRITE_FAILED` say to run (ALL-09, ALL-14). It ignores `DALBO_STORE`: it always works across
  both. [Every command](common.feature) holds too.

  Background:
    Given the store is the set's

  Rule: Copied, each fact as its own author

    What one side holds and the other doesn't is copied over (slice-002a2's validation, steps 8 and
    9).

    @slice:002a @test-id:COPY-02 @store-setup:sqlite-and-evolu
    Scenario: a fact in Evolu alone, copied to SQLite
      Given slice-001 "first" has been added to Evolu alone
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it prints:
        """
        dalbo: copied sliceAdded slice-001 … to sqlite
        """
      And it exits 0
      And the stores hold 1 sliceAdded facts

    # ALL-14's advice, followed (the Gherkin guide's rule 11), and STORE_WRITE_FAILED's when Evolu
    # holds what SQLite's failed COMMIT didn't keep (slice-003a1): the store as they leave it,
    # copied, and the commands run again.
    @slice:002a @test-id:COPY-03a @store-setup:sqlite-and-evolu
    Scenario: the running author's fact in SQLite alone, copied to their Evolu database
      Given slice-001 "half written" has been added to SQLite alone
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it prints:
        """
        dalbo: copied sliceAdded slice-001 … to evolu
        """
      And it exits 0
      And the stores hold 1 sliceAdded facts
      And slices lists:
        """
        slice-001  -  -  half written
        """

    # ALL-14e's and COPY-04's advice, followed (rule 11): cl-b runs what they were told to.
    @slice:002a @test-id:COPY-03b @store-setup:sqlite-and-evolu
    Scenario: another author's fact in SQLite alone, copied by them
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 has been taken by cl-b, with the note "cl-b, in sqlite alone", in SQLite alone
      When I run "pnpm dalbo facts copy --author cl-b"
      Then it prints:
        """
        dalbo: copied sliceOwnerSet slice-001 … to evolu
        """
      And it exits 0
      And the stores hold 1 sliceOwnerSet facts
      And slices lists:
        """
        slice-001  -  cl-b  first  note: cl-b, in sqlite alone
        """

    @slice:002a @test-id:COPY-06 @store-setup:sqlite-and-evolu
    Scenario Outline: after a copy, every store lists the same: <store>
      Given slice-001 "half written" has been added to SQLite alone
      And facts copy has been run
      When I run "DALBO_STORE=<store> pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  half written
        """
      And it exits 0

      Examples:
        | id       | store  |
        | COPY-06a | parity |
        | COPY-06b | sqlite |
        | COPY-06c | evolu  |

  Rule: A store lost, filled from the other

    Every other command is refused while a store the config names is lost (ALL-24); `facts copy`
    alone goes on, and fills it from the other, apart, renamed into place once whole (slice-003a2c,
    Design 1). cl-rv1's check, written before the code, and kept since slice-003a2c's step 5.

    # S4 in slice-003a2c's verification: ALL-24's advice followed.
    @test-id:COPY-08 @store-setup:sqlite-and-evolu
    Scenario: SQLite's file lost, filled
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And SQLite's file has been lost
      When I run "pnpm dalbo facts copy --author devalbo"
      Then what it prints names copied sliceAdded slice-001 and to sqlite
      And it exits 0
      And the stores hold 1 sliceAdded facts
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """

  Rule: Three stores, each filled from the others

    The trio (slice-003a3, Designs 5 and 6): SQLite, Evolu and the JSON store. cl-rv1's checks,
    written before the code. The all-together set is the trio's, but for a scenario about the pair,
    `@store-setup:sqlite-and-evolu`, set up as the pair: so COPY-09 sets up the trio itself, and COPY-10 adds to the pair.

    # W1 in slice-003a3's verification.
    @slice:003a3 @test-id:COPY-09 @store-setup:all-together @test-phase:quick+
    Scenario: a fact in SQLite alone, copied to the other two
      Given the store hasn't been set up
      And the trio has been set up
      And slice-001 "half written" has been added to SQLite alone
      And DALBO_STORE is unset
      When I run "pnpm dalbo slices --author devalbo"
      Then what it prints names STORE_PARITY, evolu, jsonl-fs and facts copy
      And it exits 2
      When I run "pnpm dalbo facts copy --author devalbo"
      Then what it prints names copied sliceAdded slice-001, evolu and jsonl-fs
      And it exits 0
      And the stores hold 1 sliceAdded facts
      And the JSON store holds 1 sliceAdded facts

    # W3 in slice-003a3's verification: no command adds a store yet, so a person edits the config.
    @slice:003a3 @test-id:COPY-10 @store-setup:sqlite-and-evolu
    Scenario: the JSON store added by hand, then filled
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store has been added to the config by hand
      And DALBO_STORE is unset
      When I run "pnpm dalbo slices --author devalbo"
      # Until slice-022b this said json, met only by dalbo-store.json: the refusal names the folder, not the store.
      Then what it prints names STORE_MISSING, records and facts copy
      And it exits 2
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it exits 0
      And the JSON store holds 1 sliceAdded facts
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

  Rule: Nothing to copy

    @slice:002a @test-id:COPY-01 @store-setup:sqlite-and-evolu
    Scenario: the stores agree
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it prints:
        """
        dalbo: nothing to copy
        """
      And it exits 0
      And nothing was written

  Rule: Left for whoever can copy it, nothing written

    A fact no Evolu database of the running author's may take is said, with who copies it or what
    to do, and the copy still succeeds.

    @slice:002a @test-id:COPY-04 @store-setup:sqlite-and-evolu
    Scenario: another author's fact in SQLite alone
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 has been taken by cl-b, with the note "cl-b, in sqlite alone", in SQLite alone
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it prints:
        """
        dalbo: sliceOwnerSet slice-001 … isn't in evolu, and it's cl-b's
          cl-b copies it: pnpm dalbo facts copy --author cl-b
        """
      And it exits 0
      And nothing was written

    @slice:002a @test-id:COPY-05 @store-setup:sqlite-and-evolu
    Scenario: a fact with no author in SQLite alone
      Given SQLite holds a slice with no author
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it prints:
        """
        dalbo: sliceAdded slice-009 … isn't in evolu, and has no author, so it won't take it as anyone's
          start the stores again, as a store gone wrong is
        """
      And it exits 0
      And nothing was written

  Rule: Refused, nothing written

    @slice:002a @test-id:COPY-07 @store-setup:sqlite-and-evolu
    Scenario: no author (ALL-01)
      When I run "pnpm dalbo facts copy"
      Then it prints:
        """
        dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one
          set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>
        """
      And it exits 2
      And nothing was written
