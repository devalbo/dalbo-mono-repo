Feature: A store that can't be written, whichever store it is

  A disk can fill, or a folder be copied from another machine with its permissions wrong. dalbo then says so, loses
  nothing, and works again once the store is writable. Each store meets it its own way, and a scenario on all of them
  together stops at the first, so each is tried alone (slice-031d). common.feature has the same for one file of SQLite's,
  and for a store of several.

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice     | name  |
      | slice-001 | first |

  Rule: With Evolu alone

    @slice:031d @test-id:ALL-33a @store-setup:evolu-only
    Scenario: finding out that a slice can't be added, before thinking it was

      I add a slice, not knowing that the store's folder and every file in it can only be read. I want to be told,
      and to be told what to do.

      Given the store is read-only
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: Evolu didn't store the facts: UnknownError: attempt to write a readonly database
          they weren't written: run it again
        """
      And it exits 2

    @slice:031d @test-id:ALL-33b @store-setup:evolu-only
    Scenario: looking at my slices when the store can only be read

      I only want to read, so I try it.

      Given the store is read-only
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

    @slice:031d @test-id:ALL-33c @store-setup:evolu-only
    Scenario: adding the slice once the store is writable again

      I was refused, and made the folder and its files writable again, as I was told. I run the same command again.

      Given the store is read-only
      And the store is made writable again
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

  Rule: With the JSON store alone

    @slice:031d @test-id:ALL-34a @store-setup:json-only
    Scenario: finding out that a slice can't be added, before thinking it was

      I add a slice, not knowing that the store's folder and every file in it can only be read. I want to be told,
      and to be told what to do.

      Given the store is read-only
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: EACCES: permission denied, open '…/records/store/pages-to-write/….json.writing'
          they weren't written: run it again
        """
      And it exits 2

    @slice:031d @test-id:ALL-34b @store-setup:json-only
    Scenario: looking at my slices when the store can only be read

      I only want to read, so I try it.

      Given the store is read-only
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

    @slice:031d @test-id:ALL-34c @store-setup:json-only
    Scenario: adding the slice once the store is writable again

      I was refused, and made the folder and its files writable again, as I was told. I run the same command again.

      Given the store is read-only
      And the store is made writable again
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

  Rule: With SQLite alone

    @slice:031d @test-id:ALL-35a @store-setup:sqlite-only
    Scenario: finding out that a slice can't be added, before thinking it was

      I add a slice, not knowing that the store's folder and every file in it can only be read. I want to be told,
      and to be told what to do.

      Given the store is read-only
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: …/dalbo-db.sqlite can't be written, and SQLite needs to write there, even to read the store
          make it writable, then run this again
        """
      And it exits 2

    @slice:031d @test-id:ALL-35b @store-setup:sqlite-only
    Scenario: looking at my slices when the store can only be read, and being told why I can't

      I only want to read, so I try it. SQLite has to write beside its file even to read it, so I'm told so.

      Given the store is read-only
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: …/dalbo-db.sqlite can't be written, and SQLite needs to write there, even to read the store
          make it writable, then run this again
        """
      And it exits 2

    @slice:031d @test-id:ALL-35c @store-setup:sqlite-only
    Scenario: adding the slice once the store is writable again

      I was refused, and made the folder and its files writable again, as I was told. I run the same command again.

      Given the store is read-only
      And the store is made writable again
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """
