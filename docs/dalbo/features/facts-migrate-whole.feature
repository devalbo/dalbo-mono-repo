@command:facts-migrate
Feature: dalbo facts migrate, every store in one run

  **slice-062h (its Designs 2 to 9).** Written by cl-rp1, from the plan and its contracts, before the code. `facts-migrate.feature` has one store by itself.

  ```text
  usage: dalbo facts migrate [--author AGENT]
  ```

  One line brings up every store that's kept. What they're all to hold is worked out once, from the rows of every one, and kept in
  `dalbo-store-migrating.json` before any is changed; each is then given what it lacks of that. So a run that was stopped is only run again.

  **The old rows** are five, by two authors: message A, B in its place, B seen (C), A answering B (D), and B accepted (E). Brought up, they're 2 messages,
  2 relations, 1 seen and 1 label, and each of the 6 has one more label, `migrated`.

  A run is killed at a place told by what it does to a file, never after a time: `packages/dalbo/tests/integration/steps/storeVersions/whole/migrateStoppedAt.ts` says each.
  After every scenario, each row is compared across the stores, so every one here that isn't refused also ends with them alike.

  Background:
    Given the store is the set's

  Rule: One line brings up every store

    @slice:062h @test-id:MIGRATE-30 @store-setup:all-together
    Scenario: all three, in one run
      Given every store is an older dalbo's, with its five old rows
      When cl-b runs "pnpm dalbo facts migrate"
      Then what it prints names backed up sqlite to, sqlite: current, evolu: current, for cl-albo1, cl-vk7, jsonl-fs: current and rewrote 5 rows an older dalbo wrote
      And it says once "rewrote 5 rows an older dalbo wrote"
      And it exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And every migrated label is cl-b's
      And no run's file is left

    @slice:062h @test-id:MIGRATE-31 @store-setup:sqlite-and-evolu
    Scenario: SQLite and Evolu, in one run
      Given every store is an older dalbo's, with its five old rows
      When cl-b runs "pnpm dalbo facts migrate"
      Then it exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And no run's file is left

    # What a backup of Evolu's has in it was said before, and still is.
    @slice:062h @test-id:MIGRATE-32 @store-setup:all-together
    Scenario: whoever keeps Evolu's backup is told of the secrets in it
      Given every store is an older dalbo's, with its five old rows
      When cl-b runs "pnpm dalbo facts migrate"
      Then it prints these lines together:
        """
        dalbo: backed up sqlite to …
          it holds the store, as the store does: yours to delete once you've checked it
        """
      And it prints these lines together:
        """
        dalbo: backed up evolu to …
          it holds the store's secrets, as the store does: yours to delete once you've checked it
        """
      And it exits 0

    @slice:062h @test-id:MIGRATE-33 @store-setup:all-together
    Scenario: run again once all is current, it does nothing
      Given every store is an older dalbo's, with its five old rows
      And cl-b has run "pnpm dalbo facts migrate"
      When cl-c runs "pnpm dalbo facts migrate"
      Then what it prints names already current
      And it doesn't say "rewrote"
      And it exits 0
      And every migrated label is cl-b's

    @slice:062h @test-id:MIGRATE-34 @store-setup:all-together
    Scenario Outline: any other command on an older store names the one line, which works: <command>
      Given every store is an older dalbo's, with its five old rows
      When cl-b runs "pnpm dalbo <command>"
      Then what it prints names STORE_OLDER and pnpm dalbo facts migrate
      And it doesn't say "DALBO_STORE="
      And it exits 2
      And no store was changed
      When cl-b runs "pnpm dalbo facts migrate"
      Then it exits 0
      When cl-b runs "pnpm dalbo <command>"
      Then it exits 0

      Examples:
        | id          | command                 |
        | MIGRATE-34a | slices                  |
        | MIGRATE-34b | slice add --name second |
        | MIGRATE-34c | facts copy              |

  Rule: A run that was stopped is only run again

    @slice:062h @test-id:MIGRATE-40 @store-setup:all-together
    Scenario Outline: killed <when>, then run again by somebody else
      Given every store is an older dalbo's, with its five old rows
      And cl-b's facts migrate was killed <when>
      When cl-c runs "pnpm dalbo facts migrate"
      Then it prints these lines together:
        """
        dalbo: what was begun at … is finished
        """
      And it exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And every migrated label is cl-b's
      And no run's file is left

      Examples:
        | id          | when                                       |
        | MIGRATE-40a | once it had kept what they're all to hold  |
        | MIGRATE-40b | once SQLite had its first rows             |
        | MIGRATE-40c | once the JSON store had its rows           |
        | MIGRATE-40d | once the first version was written         |
        | MIGRATE-40e | before the last version was written        |
        | MIGRATE-40f | once SQLite was only brought up            |

    @slice:062h @test-id:MIGRATE-41 @store-setup:sqlite-and-evolu
    Scenario Outline: SQLite and Evolu, killed <when>, then run again
      Given every store is an older dalbo's, with its five old rows
      And cl-b's facts migrate was killed <when>
      When cl-c runs "pnpm dalbo facts migrate"
      Then it exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And every migrated label is cl-b's
      And no run's file is left

      Examples:
        | id          | when                                      |
        | MIGRATE-41a | once it had kept what they're all to hold |
        | MIGRATE-41b | once SQLite had its first rows            |
        | MIGRATE-41c | before the last version was written       |
        | MIGRATE-41d | once SQLite was only brought up           |

    # Nothing's left to do then but to take the file away, so it isn't said to have stopped.
    @slice:062h @test-id:MIGRATE-42 @store-setup:all-together
    Scenario: killed once the last version was written
      Given every store is an older dalbo's, with its five old rows
      And cl-b's facts migrate was killed once the last version was written
      When cl-c runs "pnpm dalbo slices"
      Then it exits 0
      When cl-c runs "pnpm dalbo facts migrate"
      Then it doesn't say "stopped"
      And it exits 0
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And no run's file is left

    @slice:062h @test-id:MIGRATE-43 @store-setup:all-together
    Scenario Outline: until it's run again every other command says so: killed <when>
      Given every store is an older dalbo's, with its five old rows
      And cl-b's facts migrate was killed <when>
      When cl-c runs "pnpm dalbo slice add --name second"
      Then what it prints names STORE_OLDER and pnpm dalbo facts migrate
      And it exits 2
      And no store was changed
      When cl-c runs "pnpm dalbo facts migrate"
      Then it exits 0

      Examples:
        | id          | when                                |
        | MIGRATE-43a | once the first version was written  |
        | MIGRATE-43b | before the last version was written |

    @slice:062h @test-id:MIGRATE-44 @store-setup:all-together
    Scenario: killed twice, at two places
      Given every store is an older dalbo's, with its five old rows
      And cl-b's facts migrate was killed once SQLite had its first rows
      And cl-c's facts migrate was killed before the last version was written
      When cl-d runs "pnpm dalbo facts migrate"
      Then it exits 0
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And every migrated label is cl-b's
      And no run's file is left

    # By DALBO_STORE, into the store that's brought up already: it's in no part of what the stopped run kept.
    @slice:062h @test-id:MIGRATE-45 @store-setup:all-together
    Scenario: a row written to one store alone between the two runs
      Given every store is an older dalbo's, with its five old rows
      And cl-b's facts migrate was killed once the first version was written
      And a slice has been added to the store that's brought up, alone
      When cl-c runs "pnpm dalbo facts migrate"
      Then it exits 0
      And the stores hold 1 sliceAdded facts
      And the old rows are brought up, each once
      And no row has an old id, or refers to one

    @slice:062h @test-id:MIGRATE-46 @store-setup:all-together
    Scenario: an answer that SQLite alone had, killed once its table was gone
      Given every store is an older dalbo's, with its five old rows, but the answer D is in SQLite alone
      And cl-b's facts migrate was killed once SQLite was only brought up
      When cl-c runs "pnpm dalbo facts migrate"
      Then it exits 0
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And no run's file is left

  Rule: A gap there was before is filled, and said

    @slice:062h @test-id:MIGRATE-50 @store-setup:all-together
    Scenario Outline: <store> lacked <what>
      Given every store is an older dalbo's, with its five old rows, but <store> lacks <rows>
      When cl-b runs "pnpm dalbo facts migrate"
      Then it prints these lines together:
        """
        dalbo: <named> lacked 2 rows the others had, and has them now: <said>
        """
      And it exits 0
      And the old rows are brought up, each once
      And no row has an old id, or refers to one

      Examples:
        | id          | store          | what                                 | rows    | named    | said                                       |
        | MIGRATE-50a | SQLite         | a message that others name           | B and C | sqlite   | 1 slikWritten, 1 slikSeen |
        | MIGRATE-50b | Evolu          | a message that others name           | B and C | evolu    | 1 slikWritten, 1 slikSeen |
        | MIGRATE-50c | the JSON store | a message that others name           | B and C | jsonl-fs | 1 slikWritten, 1 slikSeen |
        | MIGRATE-50d | SQLite         | the label and the answer that name one | D and E | sqlite | … |

    @slice:062h @test-id:MIGRATE-51 @store-setup:all-together
    Scenario Outline: what's said was filled is the same after a stop: killed <when>
      Given every store is an older dalbo's, with its five old rows, but Evolu lacks B and C
      And cl-b's facts migrate was killed <when>
      When cl-c runs "pnpm dalbo facts migrate"
      Then it prints these lines together:
        """
        dalbo: evolu lacked 2 rows the others had, and has them now: 1 slikWritten, 1 slikSeen
        """
      And it exits 0

      Examples:
        | id          | when                                      |
        | MIGRATE-51a | once it had kept what they're all to hold |
        | MIGRATE-51b | before the last version was written       |

    # A current store may hold a label by an old id: it was copied there from one that was older.
    # Each author of an old row has written before, so that Evolu has a database it can go in.
    @slice:062h @test-id:MIGRATE-52 @store-setup:all-together
    Scenario: SQLite alone is older, and the others are current
      Given cl-vk7 has run "pnpm dalbo slice add --name first"
      And cl-albo1 has run "pnpm dalbo slice add --name second"
      And SQLite alone is an older dalbo's, with its five old rows
      When cl-b runs "pnpm dalbo facts migrate"
      Then it exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

  Rule: A store that was lost is made again

    @slice:062h @test-id:MIGRATE-55 @store-setup:all-together
    Scenario Outline: <store> was lost before it was run
      Given every store is an older dalbo's, with its five old rows
      And <store> has gone
      When cl-b runs "pnpm dalbo facts migrate"
      Then it prints these lines together:
        """
        dalbo: <named>'s <kept> was gone: it's made again, and filled from <others>
        """
      And it exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one

      Examples:
        | id          | store          | named    | kept   | others             |
        | MIGRATE-55a | SQLite         | sqlite   | file   | evolu and jsonl-fs |
        | MIGRATE-55b | the JSON store | jsonl-fs | folder | sqlite and evolu   |

    # Whose databases there were went with it: the runner is given one, and each of the others copies their own.
    @slice:062h @test-id:MIGRATE-56 @store-setup:all-together
    Scenario: Evolu was lost, with its authors' secrets
      Given every store is an older dalbo's, with its five old rows
      And Evolu has gone
      When cl-b runs "pnpm dalbo facts migrate"
      Then it prints these lines together:
        """
        dalbo: evolu's folder was gone: it's made again, and filled from sqlite and jsonl-fs
        """
      And it says once "pnpm dalbo facts copy --author cl-vk7"
      And it says once "pnpm dalbo facts copy --author cl-albo1"
      And it exits 0
      When cl-vk7 runs "pnpm dalbo facts copy"
      Then it exits 0
      When cl-albo1 runs "pnpm dalbo facts copy"
      Then it exits 0
      And the old rows are brought up, each once
      And no row has an old id, or refers to one

    @slice:062h @test-id:MIGRATE-57 @store-setup:all-together
    Scenario: Evolu lost after cl-b's run was killed, and cl-c finishes it
      Given every store is an older dalbo's, with its five old rows
      And cl-b's facts migrate was killed once it had kept what they're all to hold
      And Evolu has gone
      When cl-c runs "pnpm dalbo facts migrate"
      Then it exits 0
      And it says once "pnpm dalbo facts copy --author cl-vk7"
      And it says once "pnpm dalbo facts copy --author cl-b"
      When cl-vk7 runs "pnpm dalbo facts copy"
      Then it exits 0
      When cl-albo1 runs "pnpm dalbo facts copy"
      Then it exits 0
      When cl-b runs "pnpm dalbo facts copy"
      Then it exits 0
      When cl-c runs "pnpm dalbo sliks"
      Then it exits 0

  Rule: What Evolu can't take is found before anything is changed

    @slice:062h @test-id:MIGRATE-60 @store-setup:all-together
    Scenario: rows Evolu lacks, whose author isn't on this computer, are left and said
      Given every store is an older dalbo's, with its five old rows, but Evolu has cl-albo1's database alone
      When cl-b runs "pnpm dalbo facts migrate"
      Then it prints these lines together:
        """
          cl-vk7 copies it: pnpm dalbo facts copy --author cl-vk7
          till then a command that reads rows of its kind is refused
        """
      And what it prints names isn't in evolu, and it's cl-vk7's
      And it exits 0
      And every store's version is this dalbo's
      When cl-b runs "pnpm dalbo sliks"
      Then what it prints names STORE_PARITY and facts copy
      And it exits 2
      When cl-vk7 runs "pnpm dalbo facts copy"
      Then it exits 0
      When cl-b runs "pnpm dalbo sliks"
      Then it exits 0
      And the old rows are brought up, each once
      And no row has an old id, or refers to one

    @slice:062h @test-id:MIGRATE-61 @store-setup:all-together
    Scenario: rows Evolu has in their old form, whose author isn't on this computer, are refused
      Given every store is an older dalbo's, with its five old rows, but Evolu has cl-albo1's database alone, with cl-vk7's rows in it
      When cl-b runs "pnpm dalbo facts migrate"
      Then it prints these lines together:
        """
        dalbo: MIGRATE_FAILED: evolu holds … as an older dalbo wrote it, and it's cl-vk7's, who has no database on this computer
          evolu holds … as an older dalbo wrote it, and it's cl-vk7's, who has no database on this computer
          nothing was changed, and dalbo has no way on for this yet
        """
      And it exits 2
      And no store was changed
      And no run's file is left

  Rule: Refused, nothing changed

    @slice:062h @test-id:MIGRATE-65 @store-setup:all-together
    Scenario: a row that two stores have as two authors'
      Given every store is an older dalbo's, with its five old rows, but in SQLite A is cl-albo1's
      When cl-b runs "pnpm dalbo facts migrate"
      Then it prints:
        """
        dalbo: STORE_PARITY: … is cl-albo1's in sqlite and cl-vk7's in …, so one of them has gone wrong
          nothing was changed: find which is right, move the other's file out of …, and run this again: it's made anew from the rest
          how to find which: docs/guide/stores.md, "When a store goes wrong"
        """
      And it exits 2
      And no store was changed
      And no run's file is left
      When SQLite's file is moved away
      And cl-b runs "pnpm dalbo facts migrate"
      Then it exits 0
      And the old rows are brought up, each once
      And no row has an old id, or refers to one

    @slice:062h @test-id:MIGRATE-66 @store-setup:sqlite-and-evolu
    Scenario Outline: a store from before 2026-12-14: <command>
      Given the store is version 1's
      And the store has been set up
      When cl-b runs "pnpm dalbo <command>"
      Then it prints:
        """
        dalbo: STORE_TOO_OLD: the store at … was last written by a dalbo from before 2026-12-14, and this one can't bring it up
          nothing was changed: dalbo at commit … can, and then this one goes on from there
          how, step by step: docs/guide/stores.md, "A store from before 2026-12-14"
        """
      And it exits 2
      And nothing was written

      Examples:
        | id          | command       |
        | MIGRATE-66a | facts migrate |
        | MIGRATE-66b | slices        |

    @slice:062h @test-id:MIGRATE-67 @store-setup:all-together
    Scenario: --reviewed is gone
      When cl-b runs "pnpm dalbo facts migrate --reviewed 0123abcd"
      Then what it prints names usage:, dalbo facts migrate [--author AGENT]
      And it exits 2
      And nothing was written

  Rule: Two at once, one does it

    @slice:062h @test-id:MIGRATE-70 @store-setup:all-together
    Scenario Outline: three at once, <on>
      Given every store is an older dalbo's, with its five old rows
      And <before>
      When these are run at once:
        | pnpm dalbo facts migrate --author cl-b |
        | pnpm dalbo facts migrate --author cl-c |
        | pnpm dalbo facts migrate --author cl-d |
      Then each of them exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And every migrated label is one author's
      And no run's file is left

      Examples:
        | id          | on                       | before                                                            |
        | MIGRATE-70a | on an older store        | no run's file is there                                            |
        | MIGRATE-70b | on one that was stopped  | cl-b's facts migrate was killed once SQLite had its first rows     |

    # Migrating is what a waiting write has to notice: the store it opened isn't the one it writes to (cl-rp1/1009).
    @slice:062h @test-id:MIGRATE-71 @store-setup:all-together
    Scenario: a write that began to wait before it, on the older store
      Given every store is an older dalbo's, with its five old rows
      When these are run at once:
        | pnpm dalbo facts migrate --author cl-b           |
        | pnpm dalbo slice add --name second --author cl-c |
      Then the first of these exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one

  Rule: DALBO_STORE still names one

    @slice:062h @test-id:MIGRATE-75 @store-setup:all-together
    Scenario: each named in turn ends as one run does
      Given every store is an older dalbo's, with its five old rows
      When cl-b runs "DALBO_STORE=sqlite pnpm dalbo facts migrate"
      Then it exits 0
      And a run's file is left
      When cl-b runs "DALBO_STORE=evolu pnpm dalbo facts migrate"
      Then it exits 0
      And a run's file is left
      When cl-b runs "DALBO_STORE=jsonl-fs pnpm dalbo facts migrate"
      Then it exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
      And no run's file is left

    # The one named would write the last version, so all of them are brought to the whole, and it says so.
    @slice:062h @test-id:MIGRATE-76 @store-setup:all-together
    Scenario: the last older one is named, and another has a label by an old id
      Given every store is an older dalbo's, with its five old rows, but the JSON store is current
      When cl-b runs "DALBO_STORE=sqlite pnpm dalbo facts migrate"
      Then it exits 0
      When cl-b runs "DALBO_STORE=evolu pnpm dalbo facts migrate"
      Then it exits 0
      And every store's version is this dalbo's
      And the old rows are brought up, each once
      And no row has an old id, or refers to one
