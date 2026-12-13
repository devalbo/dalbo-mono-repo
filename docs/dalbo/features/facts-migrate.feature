Feature: dalbo facts migrate

  ```text
  usage: DALBO_STORE=<store> dalbo facts migrate [--author <agent>]

  Brings one of this repo's stores to this dalbo's format: backs it up, then adds what's missing.
  Writes no fact. Run it once a store, on each machine, with no other dalbo command running.
  ```

  **Being built: slice-003a2c.** Brings one store, the one `DALBO_STORE` names, up to this dalbo's
  format (slice-003a2c, Design 2): backs it up into `backups/`, then applies what's missing, and
  writes the store's version. The pair is migrated a store at a time, and refused as a pair.
  cl-rv1's checks, written before the code that keeps them: each `@fails` until slice-003a2c's step
  6 builds the command, and then the tag comes off.

  Background:
    Given the store is the set's

  Rule: Refused, nothing written

    # S12: a folder no dalbo has set up, refused as by any command.
    @MIGRATE-01 @fails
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
    @MIGRATE-02 @fails @parity
    Scenario: a store from a dalbo this one doesn't know
      Given the store is version 1's
      And the store has been set up
      And the store has a migration dalbo doesn't know
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: STORE_DIVERGED: the store at … is from a dalbo this one doesn't know: …
          a newer dalbo's, or a draft's: run dalbo from main's head, or move the store aside
        """
      And it exits 2
      And nothing was written

    # S13: the pair, migrated a store at a time; its words name the stores to run it for.
    @MIGRATE-03 @fails @parity
    Scenario: the pair, refused
      Given the store has been set up a migration behind
      When I run "pnpm dalbo facts migrate --author devalbo"
      Then what it prints names DALBO_STORE=sqlite and DALBO_STORE=evolu
      And it exits 2
      And nothing was written

    # S10: as every command, the author first.
    @MIGRATE-04 @fails
    Scenario: no author
      When I run "pnpm dalbo facts migrate"
      Then it prints:
        """
        dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one
          set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>
        """
      And it exits 2

  Rule: Brought up, a store at a time

    # S7: current, so nothing is copied or changed.
    @MIGRATE-05 @fails @parity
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

    # S6, and E1 in slice-003a2c's verification: a store a migration behind, brought up a store at a
    # time, then used as before. Each run's backup and its line; the pair refused between the two.
    @MIGRATE-06 @fails @parity
    Scenario: a store a migration behind, brought up and used
      Given the store has been set up a migration behind
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: backed up sqlite to …
          it holds the store, as the store does: yours to delete once you've checked it
        dalbo: sqlite: current, …
        """
      And it exits 0
      When I run "pnpm dalbo slices --author devalbo"
      Then what it prints names STORE_OLDER and DALBO_STORE=evolu
      And it exits 2
      When I run "DALBO_STORE=evolu pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: backed up evolu to …
          it holds the store's secrets, as the store does: yours to delete once you've checked it
        dalbo: evolu: current, for …
        """
      And it exits 0
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """
      When I run:
        """
        pnpm dalbo slice add --name "third" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-003 added … to sqlite and evolu
        """
      And the stores hold 3 slice facts

  Rule: Backups kept, and said when there are many

    # S9 in slice-003a2c's verification: a fourth backup of a repo's store, and each listed, oldest
    # first, with its size; dalbo deletes none.
    @MIGRATE-07 @fails @parity
    Scenario: a fourth backup
      Given SQLite has been backed up 3 times
      And the store has been set up a migration behind
      When I run "DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: backed up sqlite to …
          it holds the store, as the store does: yours to delete once you've checked it
        dalbo: sqlite: current, …
        dalbo: … has 4 backups, each with the store's secrets:
          …  …
          …  …
          …  …
          …  …
          yours to delete, in …: the oldest first, once you've checked the store
        """
      And it exits 0
      And there are 4 backups of sqlite

