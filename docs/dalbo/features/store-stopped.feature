Feature: A write that was stopped between two stores

  **slice-062g (its Designs 1 to 9).** Written by cl-rv1, its verifier, from the plan and its two contracts alone.

  A write goes to the JSON store, then Evolu, and SQLite is the last to have it. A dalbo that's killed partway leaves them apart. **The next write
  finishes it,** and says so on stderr, so nobody has to type `facts copy`:

  ```text
  dalbo: cl-b's slice add, stopped at 16:21, is finished: sliceAdded slice-002
  ```

  A read writes nothing: it gives the row, and says that the next write finishes it. Where only the write's own author can finish it, in their own Evolu
  database, everybody else goes on meanwhile. **And whoever made it isn't led to make it twice:** the same `slice add` or `sliks tx` typed again
  is stopped once, `WRITE_FINISHED`, and typed once more it goes on.

  A write is killed at a place told by what a store does, never after a time: `packages/dalbo/tests/integration/steps/storeHeld/stopped/stoppedAt.ts` says each. After
  every scenario on all the stores together, each row is compared across the three, so every one here also ends with them alike.

  Which sets a scenario runs on, by its tags, is `store-held.feature`'s.

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice     | name  |
      | slice-001 | first |

  Rule: The next write finishes it, whoever's it is

    @slice:062g @test-id:STOPPED-01 @store-setup:all-together
    Scenario: another's write, where SQLite alone lacks it
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When cl-c runs "pnpm dalbo slice add --name third"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, is finished: sliceAdded slice-002"
      And it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        slice-003  -  -  third
        """
      # The note stays for its author, who's told at their next write.
      When cl-b runs "pnpm dalbo slice assign slice-001 cl-d"
      Then it says once on stderr "dalbo: your slice add of … is in every store: sliceAdded slice-002"
      And no note of a write is left

    @slice:062g @test-id:STOPPED-02 @store-setup:sqlite-and-evolu
    Scenario: the same, on SQLite and Evolu together
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When cl-c runs "pnpm dalbo slice add --name third"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, is finished: sliceAdded slice-002"
      And it exits 0
      And the stores hold 3 sliceAdded facts

    @slice:062g @test-id:STOPPED-03 @store-setup:all-together
    Scenario: its author's own next write, where the JSON store alone has it
      Given cl-b's "pnpm dalbo slice add --name second" was killed once the JSON store alone had it
      When cl-b runs "pnpm dalbo slice add --name third"
      Then it says once on stderr "dalbo: your slice add of … is in every store: sliceAdded slice-002"
      And it exits 0
      And the stores hold 3 sliceAdded facts
      And no note of a write is left

    @slice:062g @test-id:STOPPED-04 @store-setup:all-together
    Scenario: one that no store had any of leaves nothing to say
      Given cl-b's "pnpm dalbo slice add --name second" was killed before any store had it
      When cl-b runs "pnpm dalbo slice add --name second"
      Then it says nothing on stderr
      And it exits 0
      And the stores hold 2 sliceAdded facts
      And no note of a write is left

    @slice:062g @test-id:STOPPED-05 @store-setup:all-together
    Scenario: a command that's refused as it reads finishes nothing, and says that the next write does
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When cl-c runs "pnpm dalbo slice add --name third --parent slice-009"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, isn't in every store yet: the next write finishes it"
      And it exits 2
      When cl-c runs "pnpm dalbo slice add --name third"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, is finished: sliceAdded slice-002"
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        slice-003  -  -  third
        """
      And it says nothing on stderr
      And it exits 0

    # The finishing is a write of its own, and the first to commit: so cl-c's is killed as it finishes cl-b's.
    @slice:062g @test-id:STOPPED-06 @store-setup:all-together
    Scenario: stopped again as it was being finished
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      And cl-c's "pnpm dalbo slice add --name third" was killed once every store but SQLite had it
      When cl-d runs "pnpm dalbo slice add --name fourth"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, is finished: sliceAdded slice-002"
      And it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        slice-003  -  -  fourth
        """

    @slice:062g @test-id:STOPPED-07 @store-setup:all-together
    Scenario: two writes at once after a kill
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When these are run at once:
        | pnpm dalbo slice add --name third --author cl-c  |
        | pnpm dalbo slice add --name fourth --author cl-d |
      Then each of them exits 0
      And one of them says once on stderr "dalbo: cl-b's slice add, stopped at …, is finished: sliceAdded slice-002"
      And the stores hold 4 sliceAdded facts
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        slice-003  -  -  …
        slice-004  -  -  …
        """

  Rule: A read gives what was stopped, and writes nothing

    @slice:062g @test-id:STOPPED-10 @store-setup:all-together
    Scenario: a read, then the write that finishes it
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When cl-c runs "pnpm dalbo slices"
      Then it prints:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """
      And it says once on stderr "dalbo: cl-b's slice add, stopped at …, isn't in every store yet: the next write finishes it"
      And it exits 0
      And SQLite holds 1 sliceAdded facts
      When cl-c runs "pnpm dalbo slice add --name third"
      Then the stores hold 3 sliceAdded facts

    @slice:062g @test-id:STOPPED-11 @store-setup:all-together
    Scenario: a read beside a write that's under way, which ends well
      Given cl-b is running "pnpm dalbo slice add --name second", held once every store but SQLite had it
      When I run "pnpm dalbo slices --author devalbo" and the other dalbo lets go 2 s after it began to wait
      Then it prints:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """
      And it doesn't say "stopped" on stderr
      And it exits 0

    @slice:062g @test-id:STOPPED-12 @store-setup:all-together
    Scenario: a read beside a write that's under way, past its wait
      Given cl-b is running "pnpm dalbo slice add --name second", held once every store but SQLite had it
      And dalbo waits 200 ms for a lock
      When I run "pnpm dalbo slices --author devalbo"
      Then what it prints names STORE_LOCKED
      And it doesn't say "second"
      And it doesn't say "stopped" on stderr
      And it exits 2

  Rule: What only its author can finish holds nobody else up

    # The JSON store alone had it, so cl-b's own Evolu database lacks it, which no other author writes.
    @slice:062g @test-id:STOPPED-20 @store-setup:all-together
    Scenario: others go on, and poll and status say what waits
      Given cl-b's "pnpm dalbo slice add --name second" was killed once the JSON store alone had it
      When cl-c runs "pnpm dalbo slice add --name third"
      Then it exits 0
      When cl-c runs "pnpm dalbo slices"
      Then it says nothing on stderr
      And it exits 0
      When cl-c runs "pnpm dalbo status"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, isn't in evolu yet: cl-b's next write finishes it, or: pnpm dalbo facts copy --author cl-b"
      And it exits 0
      When cl-c runs "pnpm dalbo poll --self"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, isn't in evolu yet: cl-b's next write finishes it, or: pnpm dalbo facts copy --author cl-b"
      And it exits 0
      When cl-b runs "pnpm dalbo slice add --name fourth"
      Then it says once on stderr "dalbo: your slice add of … is in every store: sliceAdded slice-002"
      And the stores hold 4 sliceAdded facts
      And no note of a write is left

    @slice:062g @test-id:STOPPED-21 @store-setup:all-together
    Scenario: the command the line names ends it too
      Given cl-b's "pnpm dalbo slice add --name second" was killed once the JSON store alone had it
      And cl-c has run "pnpm dalbo slice add --name third"
      When cl-b runs "pnpm dalbo facts copy"
      Then it exits 0
      And the stores hold 3 sliceAdded facts
      When cl-c runs "pnpm dalbo status"
      Then it says nothing on stderr

  Rule: The same thing asked for again is stopped once

    @slice:062g @test-id:STOPPED-30 @store-setup:all-together
    Scenario Outline: slice add, typed again after it was killed <when>
      Given cl-b's "pnpm dalbo slice add --name second" was killed <when>
      When cl-b runs "pnpm dalbo slice add --name second"
      Then it says WRITE_FINISHED, naming "sliceAdded slice-002"
      And it exits 2
      And the stores hold 2 sliceAdded facts
      When cl-b runs "pnpm dalbo slice add --name second"
      Then it exits 0
      And the stores hold 3 sliceAdded facts

      Examples:
        | id          | when                               |
        | STOPPED-30a | once the JSON store alone had it   |
        | STOPPED-30b | once every store but SQLite had it |
        | STOPPED-30c | once every store had it            |

    @slice:062g @test-id:STOPPED-38 @store-setup:all-together
    Scenario: slice add with an owner, typed again
      Given cl-b's "pnpm dalbo slice add --name second --owner cl-d" was killed once every store but SQLite had it
      When cl-b runs "pnpm dalbo slice add --name second --owner cl-d"
      Then it says WRITE_FINISHED, naming "sliceAdded slice-002"
      And it exits 2
      And the stores hold 2 sliceAdded facts

    # The block's own command ends as itself; the line in it is what was killed, and what's stopped when the block is typed again.
    @slice:062g @test-id:STOPPED-39 @store-setup:all-together
    Scenario: slice add as a line of a block, and the block typed again
      Given cl-b's "pnpm dalbo cmd blk-1 -- "pnpm dalbo slice add --name second --author cl-b"" was killed once every store but SQLite had it
      When cl-b runs "pnpm dalbo cmd blk-1 -- "pnpm dalbo slice add --name second --author cl-b""
      Then what it prints names WRITE_FINISHED and slice-002
      And it exits 2
      And the stores hold 2 sliceAdded facts

    @slice:062g @test-id:STOPPED-31 @store-setup:all-together
    Scenario: somebody else's write finished it first
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      And cl-c has run "pnpm dalbo slice add --name third"
      When cl-b runs "pnpm dalbo slice add --name second"
      Then it says WRITE_FINISHED, naming "sliceAdded slice-002"
      And it exits 2
      And the stores hold 3 sliceAdded facts

    @slice:062g @test-id:STOPPED-32 @store-setup:all-together
    Scenario Outline: another slice goes on, with its line: <what>
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When cl-b runs "pnpm dalbo slice add <words>"
      Then it says once on stderr "dalbo: your slice add of … is in every store: sliceAdded slice-002"
      And it exits 0
      And the stores hold 3 sliceAdded facts

      Examples:
        | id          | what          | words                          |
        | STOPPED-32a | another name  | --name third                   |
        | STOPPED-32b | with an owner | --name second --owner cl-d     |
        | STOPPED-32c | under a slice | --name second --parent slice-001 |

    @slice:062g @test-id:STOPPED-33 @store-setup:all-together
    Scenario: another author asks for a slice of the same name
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When cl-c runs "pnpm dalbo slice add --name second"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, is finished: sliceAdded slice-002"
      And it exits 0
      And the stores hold 3 sliceAdded facts

    @slice:062g @test-id:STOPPED-34 @store-setup:all-together
    Scenario Outline: sliks tx, typed again: <what>
      Given cl-b's "pnpm dalbo sliks tx <words>" was killed once every store but SQLite had it
      When cl-b runs "pnpm dalbo sliks tx <words>"
      Then it says WRITE_FINISHED, naming "slikWritten"
      And it exits 2
      And the stores hold <sent> slikWritten facts
      When cl-b runs "pnpm dalbo sliks tx <words>"
      Then it exits 0

      Examples:
        | id          | what                         | words                                        | sent |
        | STOPPED-34a | to one agent                 | "on it" --to cl-c                            | 1    |
        | STOPPED-34b | asked of two, a message each | "on it" --to cl-c,cl-d --asks                | 2    |
        | STOPPED-34c | about a slice, with a label  | "on it" --to cl-c --about slice-001 --label nit | 1    |

    @slice:062g @test-id:STOPPED-35 @store-setup:all-together
    Scenario Outline: another message goes on: <what>
      Given cl-b's "pnpm dalbo sliks tx "on it" --to cl-c" was killed once every store but SQLite had it
      When cl-b runs "pnpm dalbo sliks tx <words>"
      Then it says once on stderr "dalbo: your sliks tx of … is in every store: slikWritten"
      And it exits 0
      And the stores hold 2 slikWritten facts

      Examples:
        | id          | what              | words                               |
        | STOPPED-35a | to somebody else  | "on it" --to cl-d                   |
        | STOPPED-35b | about a slice too | "on it" --to cl-c --about slice-001 |
        | STOPPED-35c | in other words    | "done" --to cl-c                    |

    @slice:062g @test-id:STOPPED-36 @store-setup:all-together
    Scenario: one its own rule refuses is refused by that, and has the line
      Given cl-b's "pnpm dalbo slice add --parent slice-001 --purpose verification" was killed once every store but SQLite had it
      When cl-b runs "pnpm dalbo slice add --parent slice-001 --purpose verification"
      Then it doesn't say "WRITE_FINISHED"
      And it says once on stderr "dalbo: cl-b's slice add, stopped at …, isn't in every store yet: the next write finishes it"
      And it exits 2
      When cl-b runs "pnpm dalbo slice assign slice-001 cl-d"
      Then it says once on stderr "dalbo: your slice add of … is in every store: sliceAdded slice-001.verification"
      And the stores hold 2 sliceAdded facts

    @slice:062g @test-id:STOPPED-37 @store-setup:all-together
    Scenario: a command that makes no new thing each time is never stopped
      Given cl-b's "pnpm dalbo slice assign slice-001 cl-d" was killed once every store but SQLite had it
      When cl-b runs "pnpm dalbo slice assign slice-001 cl-d"
      Then it says once on stderr "dalbo: your slice assign of … is in every store: sliceOwnerSet slice-001"
      And it exits 0

    # A `sliks tx` writes rowLabelled and slikAddressedTo too, and asks for neither before its turn at the store: cl-rp1/1035, 1.
    @slice:062g @test-id:STOPPED-43 @store-setup:all-together
    Scenario Outline: sliks tx, typed again, where <kind> facts have gone from one store and no note says so
      Given cl-b has run "pnpm dalbo sliks tx "one" --to cl-c"
      And cl-c has run "pnpm dalbo label cl-b/1 accepted"
      And cl-b's "pnpm dalbo sliks tx "on it" --to cl-c --label nit" was killed once every store but SQLite had it
      And SQLite alone has lost its <kind> facts
      And a command still going after 30 s is ended
      When cl-b runs "pnpm dalbo sliks tx "on it" --to cl-c --label nit"
      Then it says WRITE_FINISHED, naming "slikWritten"
      And it exits 2
      And no note of a write is left
      When cl-b runs "pnpm dalbo facts copy"
      Then it exits 0
      And the stores hold 2 slikWritten facts
      When cl-b runs "pnpm dalbo sliks tx "on it" --to cl-c --label nit"
      Then it exits 0
      And the stores hold 3 slikWritten facts

      Examples:
        | id          | kind            |
        | STOPPED-43a | rowLabelled     |
        | STOPPED-43b | slikAddressedTo |

  Rule: What a note doesn't explain is a person's to look at, as before

    @slice:062g @test-id:STOPPED-40 @store-setup:all-together
    Scenario: a note that can't be read is named, and finishes nothing
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      And the note it left can't be read
      When cl-c runs "pnpm dalbo slices"
      Then what it prints names STORE_PARITY and unfinished/
      And it exits 2
      When cl-c runs "pnpm dalbo facts copy"
      Then it exits 0
      And the stores hold 2 sliceAdded facts

    @slice:062g @test-id:STOPPED-41 @store-setup:all-together
    Scenario: a note that's lost, as by a power cut
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      And the note it left is lost
      When cl-c runs "pnpm dalbo slices"
      Then what it prints names STORE_PARITY and facts copy
      And it exits 2
      When cl-c runs "pnpm dalbo facts copy"
      Then it exits 0
      And the stores hold 2 sliceAdded facts

    @slice:062g @test-id:STOPPED-42 @store-setup:all-together
    Scenario: a store opened alone finishes nothing
      Given cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When I run "DALBO_STORE=sqlite pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it says nothing on stderr
      When cl-c runs "pnpm dalbo slice add --name third"
      Then it says once on stderr "dalbo: cl-b's slice add, stopped at …, is finished: sliceAdded slice-002"
      And the stores hold 3 sliceAdded facts
