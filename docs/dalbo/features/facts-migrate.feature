@command:facts-migrate
Feature: dalbo facts migrate

  ```text
  usage: dalbo facts migrate [--author AGENT] [--reviewed HASH]
         DALBO_STORE=<store> dalbo facts migrate --reviewed HASH [--author AGENT]

  Brings this repo's stores to this dalbo's format, with no other dalbo command running. A store
  that's to be rebuilt: the first run reads every store and writes a review beside them, changing
  none; the second, once a store, builds it new from what was reviewed and moves the old one aside.
  A migration that only adds is run in place, a store a run: backed up, then what's missing added.
  Writes no fact.
  ```

  **On `main`:** built by slice-003a2c, the in-place way: brings one store, the one `DALBO_STORE`
  names, up to this dalbo's format (Design 2): backs it up into `backups/`, then applies what's
  missing, and writes the store's version. The pair is migrated a store at a time, and refused as a
  pair. **On slice-003a2a's branch:** a version-1 store is rebuilt in two runs (implementation 5);
  cl-rv1's V12 to V15, V28 and V29 hold them through the real binary, and the unit tests each
  refusal and each stop. cl-rv1's checks, written before the code that keeps them.

  Background:
    Given the store is the set's

  Rule: Refused, nothing written

    # S12: a folder no dalbo has set up, refused as by any command.
    @test-id:MIGRATE-01 @store-setup:each @test-phase:quick+
    Scenario: a store not set up
      Given the store hasn't been set up
      When I run "pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: STORE_NOT_SET_UP: … has no dalbo-store.json, and no store
          set it up: pnpm dalbo init --author devalbo
        """
      And it exits 2
      And nothing was written

    # S8: a store from a dalbo this one doesn't know, refused before anything's copied.
    @test-id:MIGRATE-02 @store-setup:sqlite-and-evolu
    Scenario: a store from a dalbo this one doesn't know
      Given the store is version 1's
      And the store has been set up
      And the store has a migration dalbo doesn't know
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: STORE_DIVERGED: the store at … is from a dalbo this one doesn't know: …
          a newer dalbo's, or a draft's: run dalbo from main's head
        """
      And it exits 2
      And nothing was written

    # slice-030, Design 1 (item 174): the trio refused as the pair is, its advice a run for every
    # store the config holds, the JSON store's included, in the config's order.
    @slice:030 @test-id:MIGRATE-13 @store-setup:all-together
    Scenario: the trio, refused, naming a run for each of its three stores
      Given the store hasn't been set up
      And the trio has been set up
      And the JSON store claims the version before slice-012c's
      When I run "pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: STORE_REQUIRED: facts migrate brings one store up a run, and this folder's config has more than one store
          run it for each: DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo, then DALBO_STORE=evolu pnpm dalbo facts migrate --author devalbo, then DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo
        """
      And it exits 2
      And the JSON store claims the version before slice-012c's

    # S10: as every command, the author first.
    @test-id:MIGRATE-04
    Scenario: no author
      When I run "pnpm dalbo facts migrate"
      Then it prints:
        """
        dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one
          set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>
        """
      And it exits 2

  Rule: Brought up, a store at a time

    # slice-030, Design 1 (devalbo: "we're making sure all 3 migrations work, right?"): each run the
    # advice names, run in its order, works, and the trio reads as before.
    @slice:030 @test-id:MIGRATE-14 @store-setup:all-together
    Scenario: the trio's three runs, as the advice names them, each run in turn
      Given the store hasn't been set up
      And the trio has been set up
      And these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then it exits 0
      When I run "DALBO_STORE=evolu pnpm dalbo facts migrate --author devalbo"
      Then it exits 0
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: jsonl-fs: current, added 20261220162356_facts, 20261222200353_facts: every row read, no backup, its history being git's
        """
      And it exits 0
      And the JSON store claims a version newer than the one before slice-012c's
      And slices lists:
        """
        slice-001  -  -  first
        """

    # S7: current, so nothing is copied or changed.
    @test-id:MIGRATE-05 @store-setup:sqlite-and-evolu
    Scenario: a store that's current
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: sqlite: already current
        """
      And it exits 0
      And nothing was written

  Rule: SQLite's store, a run that stopped finished from its backup (slice-062, Designs 5 and 6)

    SQLite's migrations are kept before its old rows are rewritten, and one of them drops a table. So a file that's past its
    config was left by a run that stopped between the two, and its old rows are taken from the backup that run made.

    @slice:062 @test-id:MIGRATE-15 @store-setup:with-sqlite
    Scenario: a run that stopped partway, finished
      Given a facts migrate of an older dalbo's SQLite file stopped partway
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then what it prints names its migrations all there already and the older rows were taken from its backup of
      And it exits 0
      And SQLite's file holds 2 slikWritten
      And SQLite's file holds 2 slikRelatesTo
      And SQLite's file holds 7 rowLabelled
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: sqlite: already current
        """
      And it exits 0
      And SQLite's file holds 2 slikRelatesTo

    @slice:062 @test-id:MIGRATE-16 @store-setup:with-sqlite
    Scenario: a run that stopped partway, its backup gone
      Given a facts migrate of an older dalbo's SQLite file stopped partway
      And its backup is gone
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then what it prints names MIGRATE_FAILED and no backup of that run's is there and nothing was changed
      And it exits 2
      And SQLite's file holds 0 slikRelatesTo

    @slice:062 @test-id:MIGRATE-17 @store-setup:with-sqlite
    Scenario: an old file put back under a config ahead of it
      Given SQLite's file is an older dalbo's, put back
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then what it prints names backed up sqlite to and sqlite: current
      And it exits 0
      And SQLite's file holds 2 slikRelatesTo

    @slice:062 @test-id:MIGRATE-20 @store-setup:with-sqlite
    Scenario: a run that stopped partway, finished by three at once
      Given a facts migrate of an older dalbo's SQLite file stopped partway
      When these are run at once:
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo |
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author cl-rv1  |
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author cl-vk7  |
      Then each of them exits 0
      And SQLite's file holds 2 slikWritten
      And SQLite's file holds 2 slikRelatesTo
      And SQLite's file holds 7 rowLabelled

    @slice:062 @test-id:MIGRATE-21 @store-setup:with-sqlite
    Scenario: an old file put back, brought up by three at once
      Given SQLite's file is an older dalbo's, put back
      When these are run at once:
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo |
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author cl-rv1  |
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author cl-vk7  |
      Then each of them exits 0
      And SQLite's file holds 2 slikWritten
      And SQLite's file holds 2 slikRelatesTo
      And SQLite's file holds 7 rowLabelled

    @slice:062b @test-id:MIGRATE-22 @store-setup:with-sqlite
    Scenario: a run that stopped partway, finished from what it kept by three at once
      Given a facts migrate by cl-b of an older dalbo's SQLite file stopped partway, what it kept there
      When these are run at once:
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo |
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author cl-rv1  |
        | DALBO_STORE=sqlite pnpm dalbo facts migrate --author cl-vk7  |
      Then each of them exits 0
      And SQLite's file holds 2 slikWritten
      And SQLite's file holds 2 slikRelatesTo
      And SQLite's file holds 7 rowLabelled
      And each migrated label in SQLite's file is cl-b's
      And nothing a stopped run kept is there

    @slice:062b @test-id:MIGRATE-23 @store-setup:with-sqlite
    Scenario: what a stopped run kept, cut short
      Given a facts migrate by cl-b of an older dalbo's SQLite file stopped partway, what it kept there
      And what it kept is cut short
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then what it prints names MIGRATE_FAILED, what a stopped migrate left, dalbo-store-rewriting-sqlite.json and nothing was changed
      And it exits 2
      And SQLite's file holds 0 slikRelatesTo
      And what a stopped run kept is still there

    @slice:062 @test-id:MIGRATE-19 @store-setup:all-together
    Scenario: an old file put back beside two others, to the end
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And SQLite's file is an older dalbo's with no row in it, put back
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then what it prints names sqlite: current
      And it exits 0
      When I run "pnpm dalbo slices --author devalbo"
      Then what it prints names STORE_PARITY and facts copy
      And it exits 2
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        """

    @slice:062 @test-id:MIGRATE-18 @store-setup:with-sqlite
    Scenario: an empty file, never made an empty store
      Given SQLite's file is empty
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then what it prints names STORE_MISSING and nothing of dalbo's in it
      And it exits 2
      And SQLite's file is byte for byte as it was

  Rule: The JSON store brought up, every row read, the old ones rewritten

    slice-012c, Design 7, A and R8: on a JSON store a migration behind, `facts migrate` reads every
    row in its logs, rewrites the rows an older dalbo wrote into this dalbo's kinds through its
    journal, each written row labelled `migrated` by the runner, and every row naming a changed id
    with it; then moves its config's claim to the newest; no backup, its history being git's. A row
    of no kind any dalbo had is refused, naming its log and line, and nothing is changed. Set up as
    the trio, in the all-together set alone.

    @test-id:MIGRATE-06 @store-setup:all-together
    Scenario: a JSON store a migration behind, brought up
      Given the store hasn't been set up
      And the trio has been set up
      And these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: jsonl-fs: current, added 20261220162356_facts, 20261222200353_facts: every row read, no backup, its history being git's
        """
      And it exits 0
      And the JSON store claims a version newer than the one before slice-012c's

    @test-id:MIGRATE-07 @store-setup:all-together
    Scenario Outline: an old row rewritten: <case>
      Given the store hasn't been set up
      And the trio has been set up
      And the JSON store holds old messages: one replaced, addressed, seen, answered and accepted
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then what it prints names jsonl-fs: current, added 20261220162356_facts and rewrote 7 rows an older dalbo wrote, each written anew and labelled migrated
      And it exits 0
      And the old <old> <row> is now a <now>, labelled migrated by devalbo
      And no row in its logs carries replacesSlikId or is a slikAnswers
      And every id a row in its logs names is a row there
      And the JSON store claims a version newer than the one before slice-012c's

      Examples:
        | id         | case                                    | old             | row | now                                 |
        | MIGRATE-07 | a message, without what it replaced     | slikWritten     | A   | slikWritten                         |
        | MIGRATE-08 | a message replacing one, its relation   | slikWritten     | B   | slikRelatesTo of relation supersedes |
        | MIGRATE-09 | an answer, a relation                   | slikAnswers     | F   | slikRelatesTo of relation re        |
        | MIGRATE-10 | a row naming a message, its id the new  | slikSeen        | D   | slikSeen                            |
        | MIGRATE-11 | a label on one, its id the new          | rowLabelled     | G   | rowLabelled                         |

    @slice:012c @test-id:MIGRATE-12 @store-setup:all-together
    Scenario: a JSON store holding a row of no kind any dalbo had, refused
      Given the store hasn't been set up
      And the trio has been set up
      And the JSON store holds old messages: one replaced, addressed, seen, answered and accepted
      And the JSON store holds a row of a kind no dalbo had
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then what it prints names MIGRATE_ROW_INVALID, line 8, slikAsked isn't a kind this dalbo knows and nothing was changed
      And it exits 2
      And the JSON store still claims the version before slice-012c's

  Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it)

    `facts migrate` rewrites each old row as the new schema has it, keeping its author and time, each new row
    labelled `migrated`, its because naming the old row and the migration; then moves the JSON store's claim to the
    latest. A `slikAnswers` becomes a `slikRelatesTo` of relation `re`; a `slikWritten` with `replacesSlikId` becomes
    one without it and a `slikRelatesTo` of relation `supersedes` (R12, cl-albo1 msg 516: the old message stands, superseded). A row of no kind any schema had is refused, naming it,
    nothing changed (cl-albo1 msgs 463, 473, 477, 478). Every row naming a changed id is rewritten too; a label's time
    is its row's, its author the runner; a rerun is the same (R8's 21 to 23, msg 480). Every `slikWritten` gets a new
    id, `replacesSlikId` among its hashed fields, and every row naming one follows (msg 484). The old rows are fixtures written by `main`'s JSON store, which
    the new code can't write; the unknown kind's by hand, its fault. Written by cl-rv1, slice-012c's verifier. In the JSON store's own set (`@store-setup:with-json`).

    @slice:012c @test-id:MIGRATE-J1 @store-setup:with-json
    Scenario: no old row: the claim brought up
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: jsonl-fs: current, added …: every row read, no backup, its history being git's
        """
      And it exits 0
      And the JSON store claims a version newer than the one before slice-012c's
      And slices lists:
        """
        slice-001  -  -  first
        """

    @slice:012c @test-id:MIGRATE-J2 @store-setup:with-json
    Scenario: a slikAnswers rewritten as a slikRelatesTo of relation re
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store's log holds a slikAnswers, written before slice-012c
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then it exits 0
      And it says it rewrote 1 rows: answ0AAAAAAAAAAAAAAAAA
      And the JSON store claims a version newer than the one before slice-012c's
      And no row in its logs carries replacesSlikId or is a slikAnswers
      And its logs hold a slikRelatesTo of relation re, labelled migrated because "slikAnswers answ0AAAAAAAAAAAAAAAAA, rewritten by …"
      And the JSON store's logs hold 1 slikRelatesTo

    @slice:012c @test-id:MIGRATE-J3 @store-setup:with-json
    Scenario: a slikWritten replacing another rewritten, its relation a slikRelatesTo of relation supersedes
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store's log holds a slikWritten replacing another, written before slice-012c
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then it exits 0
      And it says it rewrote 2 rows: slik0AAAAAAAAAAAAAAAAA, slik2AAAAAAAAAAAAAAAAA
      And the JSON store claims a version newer than the one before slice-012c's
      And no row in its logs carries replacesSlikId or is a slikAnswers
      And its logs hold a slikRelatesTo of relation supersedes, labelled migrated because "slikWritten slik2AAAAAAAAAAAAAAAAA, rewritten by …"
      And the JSON store's logs hold 2 slikWritten
      And the JSON store's logs hold 1 slikRelatesTo
      And every slikWritten in its logs has a new id, labelled migrated

    @slice:012c @test-id:MIGRATE-J4 @store-setup:with-json
    Scenario: a row of no kind any schema had: refused, naming it, nothing changed
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store's log holds a row of a kind no dalbo had, written before slice-012c
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: MIGRATE_ROW_INVALID: store/days/2026-12-20.log.jsonl, line …, can't be migrated: …
          nothing was changed: the JSON store can't be brought up while it holds the row
        """
      And it exits 2
      And the JSON store still claims the version before slice-012c's

    @slice:012c @test-id:MIGRATE-J5 @store-setup:json-only
    Scenario: a message replaced, seen and answered: every row naming a changed id rewritten, every reference read back
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store's log holds a message replaced, seen and answered, written before slice-012c
      And the JSON store claims the version before slice-012c's
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then it exits 0
      And it says it rewrote 6 rows: slik0AAAAAAAAAAAAAAAAA, slik1AAAAAAAAAAAAAAAAA, slik2AAAAAAAAAAAAAAAAA, answ0AAAAAAAAAAAAAAAAA, seen0AAAAAAAAAAAAAAAAA, to0AAAAAAAAAAAAAAAAAAA
      And no row in its logs carries replacesSlikId or is a slikAnswers
      And every id a row in its logs names is a row there
      And every slikWritten in its logs has a new id, labelled migrated
      And the JSON store's logs hold 3 slikWritten
      And the JSON store's logs hold 2 slikRelatesTo
      And the JSON store's logs hold 1 slikSeen
      And the JSON store's logs hold 1 slikAddressedTo
      And its logs hold a slikRelatesTo of relation supersedes, labelled migrated because "slikWritten slik2AAAAAAAAAAAAAAAAA, rewritten by …"
      And its logs hold a slikRelatesTo of relation re, labelled migrated because "slikAnswers answ0AAAAAAAAAAAAAAAAA, rewritten by …"

    @slice:012c @test-id:MIGRATE-J6 @store-setup:with-json
    Scenario: run again, the same: already current, nothing rewritten twice
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the JSON store's log holds a slikAnswers, written before slice-012c
      And the JSON store claims the version before slice-012c's
      And facts migrate has been run
      When I run "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: jsonl-fs: already current
        """
      And it exits 0
      And the JSON store's logs hold 1 slikRelatesTo
