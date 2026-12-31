Feature: What goes wrong leaves a report

  **slice-033d (its Designs 2 to 10).** Any command with something wrong leaves a report on this computer, in `trouble/`, beside the store and
  never in it, and says so on a last line on stderr:

  ```text
  dalbo: trouble: slice add: refused the folder lock: <folder>/trouble/2026-12-28T04-00-00.000Z-4712.json
  ```

  What it prints and how it exits are as they'd have been. **In a test it's off unless `TEST_DALBO_TROUBLE_MS` is set,** which is every limit in
  one, in ms. A minute is a limit nothing here goes past, so what's reported then is a refusal, a fault or a crash. No scenario looks at an exact
  time. Which sets a scenario runs on, by its tags, is `store-held.feature`'s.

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice     | name  |
      | slice-001 | first |

  Rule: A run that's well leaves nothing, and says nothing

    @slice:033d @test-id:TROUBLE-01 @store-setup:each
    Scenario: a write inside every limit
      Given dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it says on stderr:
        """
        """
      And no report is left
      And it exits 0

    @slice:033d @test-id:TROUBLE-02 @store-setup:folder-lock
    Scenario: a test that asks for no reports, refused a lock
      Given another dalbo holds the store's folder
      And dalbo waits 200 ms for a lock
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then no report is left
      And it exits 2

  Rule: What's wrong is said last, and changes nothing else

    @slice:033d @test-id:TROUBLE-03 @store-setup:each
    Scenario: a lock refused, by the one who had it
      Given cl-b is running "pnpm dalbo slice add --name second", stopped as it has the lock
      And dalbo reports what takes more than 60000 ms
      And dalbo waits 200 ms for a lock
      When I run "pnpm dalbo slice add --name third --author devalbo"
      Then it prints:
        """
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: cl-b's `slice add`, for all of it
          run this again once it's done
        """
      And it exits 2
      And its last line on stderr names a report of slice add, lock-refused
      And that report has cl-b's slice add seen with the lock

    @slice:033d @test-id:TROUBLE-04 @store-setup:folder-lock
    Scenario: a lock had, after a long wait
      Given another dalbo holds the store's folder
      And dalbo reports what takes more than 1000 ms
      When I run "pnpm dalbo slice add --name second --author devalbo" and the other dalbo lets go 2 s after it began to wait
      Then it exits 0
      And its last line on stderr names a report of slice add, waited-long

    @slice:033d @test-id:TROUBLE-05 @store-setup:each
    Scenario: a command over its time, which goes on
      Given dalbo reports what takes more than 1 ms
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0
      And its last line on stderr names a report of slices, too-slow

    @slice:033d @test-id:TROUBLE-06 @store-setup:sqlite-only
    Scenario: an error dalbo doesn't know, by its name and never its words
      Given SQLite has lost its sliceAdded table
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slices --author devalbo"
      Then it says the error and its stack on stderr
      And it exits 2
      And its last line on stderr names a report of slices, unknown-error
      And no report has "no such table" in it

    @slice:033d @test-id:TROUBLE-07 @store-setup:sqlite-and-evolu
    Scenario: the stores differ, by the row they differ on
      Given slice-002 "second" has been added to SQLite alone
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slices --author devalbo"
      Then it exits 2
      And its last line on stderr names a report of slices, store-fault
      And that report's fault is over a sliceAdded

    @slice:033d @test-id:TROUBLE-13 @store-setup:json-only
    Scenario: a JSON store's log with a line that's no row
      Given slice-001's log in the JSON store has "half a row" before its last line
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_UNREADABLE: store/slices/slice-001/slice.log.jsonl, line 1: …
          put the line back from git, in …: git log -p -- store/slices/slice-001/slice.log.jsonl
          or move …/store aside and fill it from the others: pnpm dalbo facts copy --author devalbo
        """
      And it exits 2
      And its last line on stderr names a report of slices, store-fault
      And that report's fault is STORE_UNREADABLE, over no row, said on that line too as "jsonl-fs: line 1 of store/slices/slice-001/slice.log.jsonl is no fact; nothing was written"
      And no report has "half a row" in it

    @slice:070a @test-id:TROUBLE-20 @store-setup:with-json
    Scenario: a day's log with a line that's no row, and a command that doesn't need it
      Given the last day's log in the JSON store has "half a row" before its last line
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

    @slice:070a @test-id:TROUBLE-21 @store-setup:with-json
    Scenario: a day's log with a line that's no row, and a command that needs it
      Given the last day's log in the JSON store has "half a row" before its last line
      When I run "pnpm dalbo sliks owed devalbo --author devalbo"
      Then it prints:
        """
        dalbo: STORE_UNREADABLE: store/days/….log.jsonl, line …: not JSON: …
          put the line back from git, in …: git log -p -- store/days/….log.jsonl
          or move …/store aside and fill it from the others: pnpm dalbo facts copy --author devalbo
        """
      And it exits 2

    @slice:070a @test-id:TROUBLE-22 @store-setup:with-json
    Scenario: a day's log with a line that's no row, and a write of another's
      Given the last day's log in the JSON store has "half a row" before its last line
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it prints:
        """
        dalbo: STORE_UNREADABLE: store/days/….log.jsonl, line …: not JSON: …
          put the line back from git, in …: git log -p -- store/days/….log.jsonl
          or move …/store aside and fill it from the others: pnpm dalbo facts copy --author devalbo
        """
      And it exits 2
      When "half a row" is taken out of the last day's log in the JSON store
      Then the stores hold 1 sliceAdded facts

    @slice:033d @test-id:TROUBLE-14 @store-setup:sqlite-and-evolu
    Scenario: SQLite's file, not a database
      Given SQLite's file isn't a database
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_UNREADABLE: …/dalbo-db.sqlite isn't a SQLite database: …
          move it aside and fill it from the other store: mv "…/dalbo-db.sqlite" "…/dalbo-db.sqlite-aside-…", then pnpm dalbo facts copy --author devalbo
        """
      And it exits 2
      And its last line on stderr names a report of slices, store-fault
      And that report's fault is STORE_UNREADABLE, over no row, said on that line too as "sqlite: SQLite error 26: it isn't a SQLite database; nothing was written"

    @slice:033d @test-id:TROUBLE-15 @store-setup:sqlite-only
    Scenario: a row SQLite won't take, left by an earlier run
      Given I run "pnpm dalbo slices --author devalbo"
      And SQLite refuses each new commandRan, saying "a secret in the error"
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 2
      And its last line on stderr names a report of slice add, store-fault
      And that report's fault is STORE_WRITE_FAILED, over a commandRan, said on that line too as "sqlite: SQLite error 1811: a trigger refused the row; nothing was kept"
      And no report has "a secret in the error" in it

    @slice:033d @test-id:TROUBLE-16 @store-setup:json-only
    Scenario: a JSON store whose logs can't be written
      Given the JSON store's logs of slices are read-only
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 2
      And its last line on stderr names a report of slice add, store-fault
      And that report's fault is STORE_WRITE_FAILED, over no row, said on that line too as "jsonl-fs: file error EACCES: it isn't allowed, in store/slices/slice-002; nothing was kept"

    @slice:033d @test-id:TROUBLE-17 @store-setup:with-evolu
    Scenario: Evolu's store, not to be written
      Given devalbo's file in Evolu's store is read-only
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 2
      And its last line on stderr names a report of slice add, store-fault
      And that report's fault is STORE_WRITE_FAILED, over no row, said on that line too as "evolu: SQLite error 8: it can't be written, in devalbo's database; nothing was kept"

    @slice:033d @test-id:TROUBLE-18 @store-setup:with-evolu
    Scenario: Evolu's file, not a database
      Given devalbo's file in Evolu's store isn't a database
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slices --author devalbo"
      Then it exits 2
      And its last line on stderr names a report of slices, store-fault
      And that report's fault is STORE_UNREADABLE, over no row, said on that line too as "evolu: SQLite error 26: it isn't a SQLite database, in devalbo's database; nothing was written"

    @slice:033d @test-id:TROUBLE-19 @store-setup:all-together
    Scenario: three stores, one of them without a fact the others have
      Given slice-001's logs in the JSON store have been moved away
      And dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slices --author devalbo"
      Then it exits 2
      And its last line on stderr names a report of slices, store-fault
      And that report's fault is STORE_PARITY, over a sliceAdded, said on that line too as "jsonl-fs: 1 fact differs; nothing was written"

    @slice:033d @test-id:TROUBLE-08 @store-setup:sqlite-only
    Scenario: a command that waits for what never comes
      Given dalbo reports what takes more than 60000 ms
      When I run "pnpm dalbo slice add --name second --author devalbo", and what it waits for never comes
      Then its last line on stderr names a report of slice add, nothing-left-to-wait-for
      And that report says it hadn't ended

  Rule: Whoever holds a lock for long says so itself

    @slice:033d @test-id:TROUBLE-09 @store-setup:each
    Scenario: the holder's report and the waiter's are of one hold
      Given dalbo reports what takes more than 100 ms
      And cl-b is running "pnpm dalbo slice add --name second", stopped as it has the lock
      And dalbo waits 200 ms for a lock
      When I run "pnpm dalbo slice add --name third --author devalbo"
      Then cl-b's slice add is reported as not ended
      When the other dalbo lets go
      Then cl-b's slice add is reported as ended, held-too-long
      And the hold it reports is the one that was seen by whoever waited

    @slice:033d3 @test-id:TROUBLE-23 @store-setup:with-json
    Scenario: where a hold of the pages' lock went, and whether the command was at work
      Given dalbo reports what takes more than 1 ms
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 0
      And its last line on stderr names a report of slice add, held-too-long
      And that line says whether it was at work or waiting
      And that report has the pages' lock go on pages read, pages looked up, pages made, pages written

  Rule: No report has a command's words in it

    @slice:033d @test-id:TROUBLE-10 @store-setup:folder-lock
    Scenario: a message refused a lock
      Given another dalbo holds the store's folder
      And dalbo reports what takes more than 1 ms
      And dalbo waits 200 ms for a lock
      When I run "pnpm dalbo sliks tx "tell nobody" --to cl-c --author devalbo"
      Then its last line on stderr names a report of sliks tx, lock-refused
      And no report has "tell nobody" in it
      And no report has "cl-c" in it

  Rule: The reports are added up, whatever the store is doing

    @slice:033d @test-id:TROUBLE-11 @store-setup:folder-lock
    Scenario: usage --trouble while the store is held
      Given another dalbo holds the store's folder
      And dalbo reports what takes more than 60000 ms
      And dalbo waits 200 ms for a lock
      When I run "pnpm dalbo slice add --name second --author devalbo"
      And I run "pnpm dalbo usage --trouble --author devalbo"
      Then what it prints names lock-refused, slice add
      And it exits 0

    @slice:033d @test-id:TROUBLE-12
    Scenario: usage --trouble where nothing's been wrong
      When I run "pnpm dalbo usage --trouble --author devalbo"
      Then it prints:
        """
        dalbo: no trouble reported
        """
      And it exits 0

  Rule: A command that was killed with a lock is logged, once, by the next to have that lock

    A killed command can say nothing itself. So whoever has the lock next, and finds its note there, logs it: which command, whose, and how far its
    write got. Nothing more is said on stderr. **`killed` means that it ended with a lock:** a crash or a power cut looks the same (slice-062g, Design 10).

    @slice:062g @test-id:TROUBLE-30 @store-setup:all-together
    Scenario: a slice add killed between two stores, found by a write
      Given dalbo reports what takes more than 60000 ms
      And cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When cl-c runs "pnpm dalbo slice add --name third"
      Then cl-b's slice add is reported as killed, once, found by cl-c's slice add
      And the report says:
        | locks        | folder                 |
        | was writing  | commandRan, sliceAdded |
        | had it       | evolu, jsonl-fs        |
        | found out by | cl-c                   |
      And it doesn't say "trouble" on stderr
      And the report hasn't "second" in it

    @slice:062g @test-id:TROUBLE-31 @store-setup:all-together
    Scenario: found by a read, and how far it got put in by the next write
      Given dalbo reports what takes more than 60000 ms
      And cl-b's "pnpm dalbo slice add --name second" was killed once every store but SQLite had it
      When cl-c runs "pnpm dalbo slices"
      Then cl-b's slice add is reported as killed, once, found by cl-c's slices
      And the report says:
        | had it       | not known yet |
        | found out by | nobody yet    |
      When cl-d runs "pnpm dalbo slice add --name third"
      Then cl-b's slice add is reported as killed, once, found by cl-c's slices
      And the report says:
        | had it       | evolu, jsonl-fs |
        | found out by | cl-d            |

    @slice:062g @test-id:TROUBLE-32 @store-setup:all-together
    Scenario: a message killed before any store had it
      Given dalbo reports what takes more than 60000 ms
      And cl-b's "pnpm dalbo sliks tx "tell nobody" --to cl-d" was killed before any store had it
      When cl-c runs "pnpm dalbo slice add --name second"
      Then cl-b's sliks tx is reported as killed, once, found by cl-c's slice add
      And the report says:
        | had it       | none |
        | found out by | cl-c |
      And the report hasn't "tell nobody" in it

    @slice:062g @test-id:TROUBLE-33 @store-setup:all-together
    Scenario: one that had two locks, as it wrote its pages, is one report
      Given dalbo reports what takes more than 60000 ms
      And cl-b's "pnpm dalbo slice add --name second" was killed as it wrote its pages
      When cl-c runs "pnpm dalbo slice add --name third"
      Then cl-b's slice add is reported as killed, once, found by cl-c's slice add
      And the report says:
        | locks | folder, pages |

    @slice:062g @test-id:TROUBLE-34 @store-setup:sqlite-only
    Scenario: one killed on SQLite alone, which had no write between stores
      Given dalbo reports what takes more than 60000 ms
      And cl-b's "pnpm dalbo slice add --name second" was killed before SQLite kept it
      When cl-c runs "pnpm dalbo slice add --name third"
      Then cl-b's slice add is reported as killed, once, found by cl-c's slice add
      And the report says:
        | locks       | sqlite |
        | was writing | none   |

    @slice:062g @test-id:TROUBLE-35 @store-setup:all-together
    Scenario: two that find it at once leave one report
      Given dalbo reports what takes more than 60000 ms
      And cl-b's "pnpm dalbo slice add --name second" was killed as it wrote its pages
      When these are run at once:
        | pnpm dalbo slice add --name third --author cl-c  |
        | pnpm dalbo slice add --name fourth --author cl-d |
      Then each of them exits 0
      And one killed command is reported

    @slice:062g @test-id:TROUBLE-36 @store-setup:all-together
    Scenario: usage --trouble has it, under the command that was killed
      Given dalbo reports what takes more than 60000 ms
      And cl-b's "pnpm dalbo sliks tx "on it" --to cl-c" was killed once every store but SQLite had it
      And cl-c has run "pnpm dalbo slice add --name second"
      When I run "pnpm dalbo usage --trouble --author devalbo"
      Then what it prints names killed and sliks tx
      And it exits 0

    @slice:062g @test-id:TROUBLE-38 @store-setup:all-together
    Scenario: a poll killed as it kept what it had shown
      Given dalbo reports what takes more than 60000 ms
      And cl-c has run "pnpm dalbo sliks tx "on it" --to cl-b"
      And cl-b's "pnpm dalbo poll --self" was killed once every store but SQLite had it
      When cl-c runs "pnpm dalbo slice add --name second"
      Then cl-b's poll is reported as killed, once, found by cl-c's slice add
      And the report hasn't "on it" in it

    @slice:062g @test-id:TROUBLE-37 @store-setup:all-together
    Scenario: one that ended as it should is no killed command
      Given dalbo reports what takes more than 60000 ms
      And cl-b has run "pnpm dalbo slice add --name second"
      When cl-c runs "pnpm dalbo slice add --name third"
      Then no killed command is reported
