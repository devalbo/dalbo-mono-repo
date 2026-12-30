Feature: Any number of dalbos, one store

  **slice-033 (its Designs 1 to 7, the contract's cases 1 to 5, 13, 14, 17 and 18).** Written by cl-rv1, its verifier, from the design alone.
  Any number of dalbo commands run at once: each does its work, waiting its turn for a lock another holds, ten seconds and
  no more. Past that it's refused, whichever lock it was, by whichever command:

  ```text
  dalbo: STORE_LOCKED: another dalbo has been using the store at <folder> for more than 10 s
    who had it: cl-rp1's `sliks tx`, for all of it
    run this again once it's done
  ```

  `TEST_DALBO_LOCK_WAIT_MS` makes the wait shorter, in the tests alone, and the seconds said are its own. What nothing expects is a crash: the
  error and its stack on stderr, exit 2, never 1, which `poll --exit-code` says of something to do.

  Which sets a scenario runs on, by its `@store-setup:`: `with-sqlite`, those with SQLite; `with-evolu`, those with Evolu;
  `folder-lock`, those whose writes take the folder's lock, every one but SQLite alone; `all-together`, the three stores;
  `sqlite-and-evolu`, the pair; `sqlite-only` and `evolu-only`, that store alone; `single`, never the all-together set.

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice     | name  |
      | slice-001 | first |

  Rule: A command waits its turn

    @slice:033 @test-id:HELD-01 @store-setup:with-sqlite
    Scenario: SQLite's file held as a command opens it, and let go
      Given another dalbo holds SQLite's file
      When I run "pnpm dalbo slices --author devalbo" and the other dalbo lets go 2 s after it opened SQLite's file
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

    @slice:033 @test-id:HELD-02 @store-setup:with-sqlite
    Scenario: SQLite being written as a command writes, and let go
      Given another dalbo is writing to SQLite
      When I run "pnpm dalbo slice add --name second --author devalbo" and the other dalbo lets go 2 s after it began to wait
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

    @slice:033 @test-id:HELD-07b @store-setup:folder-lock
    Scenario: the folder's lock held as a command writes, and let go
      Given another dalbo holds the store's folder
      When I run "pnpm dalbo slice add --name second --author devalbo" and the other dalbo lets go 2 s after it began to wait
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

    # A look left open, read only, once made the write after it read only too (the contract's C26).
    @slice:033 @test-id:HELD-10 @store-setup:with-sqlite
    Scenario: SQLite's file open in another dalbo, holding no lock: a write goes on
      Given another dalbo has SQLite's file open, holding no lock
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it says on stderr:
        """
        """
      And it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

  Rule: Held past the wait, refused, and nothing written

    @slice:033 @test-id:HELD-03a @store-setup:with-sqlite
    Scenario: SQLite's file held, a read
      Given dalbo waits 200 ms for a lock
      And another dalbo holds SQLite's file
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: a dalbo that left no note
          run this again once it's done
        """
      And it says on stderr:
        """
        """
      And it exits 2

    @slice:033 @test-id:HELD-03b @store-setup:with-sqlite
    Scenario: SQLite's file held, a write
      Given dalbo waits 200 ms for a lock
      And another dalbo holds SQLite's file
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: a dalbo that left no note
          run this again once it's done
        """
      And it says on stderr:
        """
        """
      And it exits 2
      When the other dalbo lets go
      Then slices lists:
        """
        slice-001  -  -  first
        """

    @slice:033 @test-id:HELD-04 @store-setup:with-sqlite
    Scenario: SQLite being written: a write is refused
      Given dalbo waits 200 ms for a lock
      And another dalbo is writing to SQLite
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: a dalbo that left no note
          run this again once it's done
        """
      And it exits 2
      And nothing was written
      And slices lists:
        """
        slice-001  -  -  first
        """

    # The one state that holds off the look at the store's version, before it's opened (the contract's C5).
    @slice:033 @test-id:HELD-05 @store-setup:with-sqlite
    Scenario: SQLite's file held after a dalbo was killed: locked, not unreadable
      Given dalbo waits 200 ms for a lock
      And a dalbo was killed with SQLite open
      And another dalbo holds SQLite's file
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: a dalbo that left no note
          run this again once it's done
        """
      And it exits 2

    @slice:033 @test-id:HELD-06 @store-setup:with-sqlite
    Scenario: the refused run is kept, by its code
      Given dalbo waits 200 ms for a lock
      And another dalbo is writing to SQLite
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 2
      When the other dalbo lets go
      Then the row kept of slice add names refused, STORE_LOCKED

    @slice:033 @test-id:HELD-07a @store-setup:folder-lock
    Scenario: the folder's lock held: a write is refused, and a read isn't
      Given dalbo waits 200 ms for a lock
      And another dalbo holds the store's folder
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: a dalbo that left no note
          run this again once it's done
        """
      And it exits 2
      And nothing was written
      And slices lists:
        """
        slice-001  -  -  first
        """

    # It went on until slice-062f, past a dalbo with Evolu alone open: every set of stores takes the folder's lock first now.
    @slice:033 @test-id:HELD-07c @store-setup:sqlite-and-evolu
    Scenario: the folder's lock held, on SQLite and Evolu together: a write is refused, and a read isn't
      Given dalbo waits 200 ms for a lock
      And another dalbo holds the store's folder
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: a dalbo that left no note
          run this again once it's done
        """
      And it exits 2
      And nothing was written
      And slices lists:
        """
        slice-001  -  -  first
        """

    @slice:033 @test-id:HELD-08 @store-setup:sqlite-only
    Scenario: facts migrate, stopped by SQLite's file held, then run again
      Given SQLite's store is a migration behind, holding slice-001
      And dalbo waits 200 ms for a lock
      And another dalbo holds SQLite's file
      When I run "pnpm dalbo facts migrate --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: a dalbo that left no note
          run this again once it's done
        """
      And it exits 2
      When the other dalbo lets go
      And I run "pnpm dalbo facts migrate --author devalbo"
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  from before
        """

    @slice:033 @test-id:HELD-09a @store-setup:with-sqlite
    Scenario: SQLite's file held, poll
      Given dalbo waits 200 ms for a lock
      And another dalbo holds SQLite's file
      When I run "DALBO_AUTHOR=cl-b DALBO_CLANKER=cl-b pnpm dalbo poll --self --exit-code"
      Then what it prints names STORE_LOCKED, for more than 0.2 s
      And it exits 2

    @slice:033 @test-id:HELD-09b @store-setup:all-together
    Scenario: SQLite's file held, facts copy
      Given dalbo waits 200 ms for a lock
      And another dalbo holds SQLite's file
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it refuses, STORE_LOCKED

    @slice:033 @test-id:HELD-09c @store-setup:sqlite-and-evolu
    Scenario: SQLite's file held, facts copy between SQLite and Evolu
      Given dalbo waits 200 ms for a lock
      And another dalbo holds SQLite's file
      When I run "pnpm dalbo facts copy --author devalbo"
      Then it refuses, STORE_LOCKED

    # Two real dalbos: every other scenario here has a holder that leaves no note.
    @slice:033d1 @test-id:HELD-11 @store-setup:each
    Scenario: the refusal names who has the store, and what they're running
      Given cl-b is running "pnpm dalbo slice add --name second", stopped as it has the lock
      And dalbo waits 200 ms for a lock
      When I run "pnpm dalbo slice add --name third --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: cl-b's `slice add`, for all of it
          run this again once it's done
        """
      And it exits 2
      When the other dalbo lets go
      Then no note of who has a lock is left
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

  Rule: A list reads what's there now

    @slice:033 @test-id:FRESH-01 @store-setup:with-evolu
    Scenario: another author's second write, to a store that has listed their first
      Given I run "pnpm dalbo slice add --name second --author cl-b"
      And devalbo has the store open, and has listed its slices
      When I run "pnpm dalbo slice add --name third --author cl-b"
      Then devalbo's open store lists slice-003

    @slice:033 @test-id:FRESH-02a @store-setup:with-evolu
    Scenario: the same author's write, from another command
      Given devalbo has the store open, and has listed its slices
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then devalbo's open store lists slice-002

    @slice:033 @test-id:FRESH-02b @store-setup:with-evolu
    Scenario: the same, as a command reads before it writes
      Given devalbo has the store open, and has listed its slices
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then devalbo's open store lists slice-002, every other writer held off

    @slice:033 @test-id:FRESH-03 @store-setup:with-evolu
    Scenario: the first write of an author who had no database
      Given devalbo has the store open, and has listed its slices
      When I run "pnpm dalbo slice add --name second --author cl-new"
      Then devalbo's open store lists slice-002

    # By chance: nothing makes a message land between two lists. The seams hold that every time (P14).
    @slice:033 @test-id:FRESH-05 @store-setup:all-together
    Scenario: several kinds listed at once, while messages are sent
      When these are run at once:
        | pnpm dalbo sliks tx "one" --to cl-c --author cl-b   |
        | pnpm dalbo sliks --author devalbo                   |
        | pnpm dalbo sliks tx "two" --to cl-c --author cl-d   |
        | pnpm dalbo sliks --author devalbo                   |
        | pnpm dalbo sliks tx "three" --to cl-c --author cl-e |
        | pnpm dalbo sliks --author devalbo                   |
      Then each of them exits 0

  Rule: An author's database and secret are there whole, or not at all

    @slice:033 @test-id:FRESH-04 @store-setup:with-evolu
    Scenario: a database being made is left out, and left alone
      Given cl-new's database is being made by a dalbo still running
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0
      And the making folder is as it was
      And cl-new has no database

    @slice:033 @test-id:FRESH-06a @store-setup:with-evolu
    Scenario: a making folder whose maker is gone, its author with no database yet
      Given cl-new's database is being made by a dalbo that's gone
      When I run "pnpm dalbo slice add --name second --author cl-new"
      Then it exits 0
      And the making folder is gone
      And cl-new has one database, and no making folder is left

    @slice:033 @test-id:FRESH-06b @store-setup:with-evolu
    Scenario: a making folder whose maker is gone, its author's database there already
      Given devalbo's database is being made by a dalbo that's gone
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 0
      And the making folder is gone
      And devalbo has one database, and no making folder is left

    @slice:033 @test-id:FRESH-07 @store-setup:with-evolu
    Scenario: a making folder whose maker is still running, beside its author's own command
      Given cl-new's database is being made by a dalbo still running
      When I run "pnpm dalbo slice add --name second --author cl-new"
      Then it exits 0
      And the making folder is as it was
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

    @slice:033 @test-id:FRESH-08 @store-setup:evolu-only
    Scenario: a database an older dalbo left empty is completed by its author
      Given no relay runs
      And an older dalbo left cl-new's database empty
      When I run "pnpm dalbo slice add --name second --author cl-new"
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

    @slice:033 @test-id:SECRET-01 @store-setup:with-evolu
    Scenario: two first commands by one author, the second while the first makes the secret
      When cl-new sends "one", and "two" while the first is making its secret
      And I run "pnpm dalbo sliks --author devalbo"
      Then what it prints names one, two

    @slice:033 @test-id:SECRET-02 @store-setup:with-evolu
    Scenario: a secret an older dalbo left empty is said, and never written over
      Given cl-new's secret was left empty by an older dalbo
      When I run "pnpm dalbo slice add --name second --author cl-new"
      Then what it prints names cl-new.secret
      And it exits 2
      And cl-new's secret is still empty

    @slice:033 @test-id:BACKUP-01 @store-setup:evolu-only
    Scenario: facts migrate's backup leaves out a database being made
      Given Evolu's store is a migration behind
      And cl-new's database is being made by a dalbo still running
      When I run "pnpm dalbo facts migrate --author devalbo"
      Then it exits 0
      And the backup holds devalbo's database, and no making folder
      And the making folder is as it was

  Rule: Two commands at once by one author

    # By chance too: that each waits is HELD-01, 02 and 07's to hold, and FRESH-07's.
    @slice:033 @test-id:AT-ONCE-01a @store-setup:with-evolu
    Scenario: an author with a database
      Given slice-001 is assigned to cl-b
      When these are run at once:
        | pnpm dalbo sliks tx "one" --to cl-c --author devalbo |
        | pnpm dalbo sliks tx "two" --to cl-c --author devalbo |
      And these are run at once:
        | pnpm dalbo sliks tx "three" --to cl-c --author devalbo |
        | pnpm dalbo sliks tx "four" --to cl-c --author devalbo  |
      And I run "pnpm dalbo sliks --author devalbo"
      Then each of them exits 0
      And what it prints names one, two, three, four
      And devalbo has one database, and no making folder is left

    @slice:033 @test-id:AT-ONCE-01b @store-setup:with-evolu
    Scenario Outline: an author with none yet
      When these are run at once:
        | pnpm dalbo sliks tx "one" --to cl-c --author <author> |
        | pnpm dalbo sliks tx "two" --to cl-c --author <author> |
      And I run "pnpm dalbo sliks --author devalbo"
      Then each of them exits 0
      And what it prints names one, two
      And <author> has one database, and no making folder is left

      Examples:
        | author |
        | cl-n1  |
        | cl-n2  |
        | cl-n3  |

  Rule: What nothing expects is a crash, exit 2

    @slice:033 @test-id:CRASH-01 @store-setup:sqlite-only
    Scenario: a table lost
      Given SQLite has lost its sliceAdded table
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints nothing
      And it says the error and its stack on stderr
      And it exits 2

    @slice:033 @test-id:CRASH-02 @store-setup:sqlite-only
    Scenario: a table lost, and poll asked for its exit code
      Given SQLite has lost its slikWritten table
      When I run "DALBO_AUTHOR=cl-b DALBO_CLANKER=cl-b pnpm dalbo poll --self --exit-code"
      Then it says the error and its stack on stderr
      And it exits 2
