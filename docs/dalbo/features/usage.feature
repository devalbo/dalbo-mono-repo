@command:usage
Feature: dalbo usage

  ```text
  dalbo usage [--command <name>] [--agent <agent>] [--since <when>] [--block <id>] [--author <agent>]
  dalbo usage --locks [--command <name>] [--agent <agent>] [--since <when>] [--author <agent>]
  dalbo usage --trouble [--json] [--command <name>] [--agent <agent>] [--since <when>] [--author <agent>]
  ```

  **On `main`:** built by slice-013a, `--block` with `dalbo cmd`; `--locks` by slice-033a; `--trouble` by slice-033d, whose scenarios are in [trouble.feature](trouble.feature).

  What's been run with dalbo, from the `commandRan` rows every command writes as it ends: a line a
  command, with its runs, how many were done, refused and failed, and its median and longest time; by
  agent where asked. A view: it keeps nothing but its own run (slice-013a, Design 5). The layout of its
  table is the design's to give; until it does, these scenarios hold the names it shows, not its lines.
  (cl-rv1's verification of slice-013a, R5.)

  Background:
    Given the store is the set's

  Rule: What's been run, by command

    @slice:013a @test-id:USAGE-01 @store-setup:each @test-phase:quick+
    Scenario: each command run, named with its runs
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | one   |
        | slice-002 | two   |
      When I run "pnpm dalbo usage --author devalbo"
      Then what it prints names slice add, init and done
      And it exits 0

    @slice:013a @test-id:USAGE-02
    Scenario: one command, by --command
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      When I run "pnpm dalbo usage --command init --author devalbo"
      Then what it prints names init
      And what it prints doesn't name slice add
      And it exits 0

  Rule: By whom, and since when

    # Another author's runs are in their own Evolu, reached by the relay, which no scenario runs: on
    # the pair, through SQLite (cl-vk7's msg 97).
    @slice:013a @test-id:USAGE-03 @store-setup:sqlite-and-evolu
    Scenario: one agent's, by --agent
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And slice-001 is building, set by cl-vk7
      When I run "pnpm dalbo usage --agent cl-vk7 --author devalbo"
      Then what it prints names slice set
      And what it prints doesn't name slice add
      And it exits 0

    # --since takes an ISO date or time, UTC (Design 21).
    @slice:013a @test-id:USAGE-04
    Scenario: nothing since a time to come
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      When I run "pnpm dalbo usage --since 2999-01-01T00:00:00.000Z --author devalbo"
      Then what it prints doesn't name slice add
      And it exits 0

  Rule: What's kept of a mistyped command (slice-012a)

    # cl-rv1's V5: Design 1 as amended (A2): a command not read keeps its names and options, each value withheld.
    # usage, not slices: a slice command is given the tests' relay, whose own word would be counted.
    # The author by DALBO_AUTHOR: words not read can't name one, and a row needs one (R9).
    @slice:012a @test-id:USAGE-05
    Scenario: a mistyped --relay refused, its row kept with <withheld> in the secret's place
      When I run "DALBO_AUTHOR=devalbo pnpm dalbo usage --rely {{a relay address with a login}}"
      Then it exits 2
      And the row kept of usage names --rely <withheld>
      And the row kept of usage doesn't name someone and a-secret

    @slice:012a @test-id:USAGE-06
    Scenario: a mistyped option's value with no shape, kept as <withheld>
      When I run "DALBO_AUTHOR=devalbo pnpm dalbo usage --rely hunter2"
      Then it exits 2
      And the row kept of usage names --rely <withheld>
      And the row kept of usage doesn't name hunter2

  Rule: Each lock's waits and holds, kept with the run that had them (slice-033a)

    `--locks` gives a line a command and lock, in place of the counts: its runs, how many the lock refused, and its median
    and longest wait and hold:

    ```text
    command     lock    runs  refused  median wait  longest wait  median hold  longest hold
    poll        folder    12        1         0 ms      10003 ms        45 ms         61 ms
    poll        sqlite    12        0         0 ms          3 ms        31 ms         40 ms
    ```

    Written by cl-rv1, its verifier, from the contract's cases 1 to 10. No scenario looks at an exact time: a wait made on
    purpose is looked at for its least. Which sets a scenario runs on, by its tags, is `store-held.feature`'s.

    @slice:033 @test-id:LOCKS-01 @store-setup:all-together
    Scenario: the timings of a write name each lock's wait and hold
      When I run "DALBO_TIMINGS=1 pnpm dalbo slice add --name one --author devalbo"
      Then it exits 0
      And the timings have folder lock wait
      And the timings have folder lock held
      And the timings have pages lock wait
      And the timings have pages lock held
      And the timings have sqlite lock wait
      And the timings have sqlite lock held

    @slice:033 @test-id:LOCKS-02 @store-setup:sqlite-only
    Scenario: a write on SQLite takes SQLite's lock alone
      When I run "pnpm dalbo slice add --name one --author devalbo"
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then it lists slice add on the sqlite lock alone
      And it exits 0

    @slice:033 @test-id:LOCKS-03 @store-setup:json-only
    Scenario: a write on the JSON store takes the folder's lock, and the pages' for its pages
      When I run "pnpm dalbo slice add --name one --author devalbo"
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then it lists slice add on the folder lock
      And it lists slice add on the pages lock
      And it exits 0

    @slice:033 @test-id:LOCKS-04 @store-setup:sqlite-and-evolu
    Scenario: a write on SQLite and Evolu together takes the folder's lock, and SQLite's
      When I run "pnpm dalbo slice add --name one --author devalbo"
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then it lists slice add on the folder lock
      And it lists slice add on the sqlite lock
      And it exits 0

    @slice:033 @test-id:LOCKS-05 @store-setup:all-together
    Scenario: a write on the three stores takes both
      When I run "pnpm dalbo slice add --name one --author devalbo"
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then it lists slice add on the folder lock
      And it lists slice add on the sqlite lock
      And it exits 0

    @slice:033 @test-id:LOCKS-06 @store-setup:evolu-only
    Scenario: a write on Evolu takes the folder's lock alone
      When I run "pnpm dalbo slice add --name one --author devalbo"
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then it lists slice add on the folder lock alone
      And it exits 0

    @slice:033 @test-id:LOCKS-07a
    Scenario: a read takes no lock, and has no line
      When I run "pnpm dalbo slices --author devalbo"
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then it lists no lock for slices
      And it exits 0

    @slice:033 @test-id:LOCKS-07b
    Scenario: none of what's asked for took a lock
      When I run "pnpm dalbo slices --author devalbo"
      And I run "pnpm dalbo usage --locks --command slices --author devalbo"
      Then it prints:
        """
        dalbo: no command has taken a lock
        """
      And it exits 0

    @slice:033 @test-id:LOCKS-07c
    Scenario: with a block's lines, refused by the words alone
      When I run "pnpm dalbo usage --locks --block checkpoint-13 --author devalbo"
      Then what it prints names --locks
      And it exits 2

    @slice:033 @test-id:LOCKS-08a @store-setup:folder-lock
    Scenario: refused by the folder's lock, its wait kept
      Given dalbo waits 200 ms for a lock
      And another dalbo holds the store's folder
      When I run "pnpm dalbo slice add --name one --author devalbo"
      Then it refuses, STORE_LOCKED
      When the other dalbo lets go
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then slice add's folder line has 1 refused, and a wait of at least 200 ms
      And slice add's folder line has no hold
      And it lists slice add on the folder lock alone

    @slice:033 @test-id:LOCKS-08b @store-setup:with-sqlite
    Scenario: refused as another writes to SQLite, its wait kept
      Given dalbo waits 200 ms for a lock
      And another dalbo is writing to SQLite
      When I run "pnpm dalbo slice add --name one --author devalbo"
      Then it refuses, STORE_LOCKED
      When the other dalbo lets go
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then slice add's sqlite line has 1 refused, and a wait of at least 200 ms
      And slice add's sqlite line has no hold

    @slice:033 @test-id:LOCKS-08c @store-setup:with-sqlite
    Scenario: refused as it opens SQLite's file, its wait kept
      Given dalbo waits 200 ms for a lock
      And another dalbo holds SQLite's file
      When I run "pnpm dalbo slice add --name one --author devalbo"
      Then it refuses, STORE_LOCKED
      When the other dalbo lets go
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then slice add's sqlite line has 1 refused, and a wait of at least 200 ms
      And slice add's sqlite line has no hold
      And it lists slice add on the sqlite lock alone

    @slice:033 @test-id:LOCKS-09a @store-setup:with-sqlite
    Scenario: what waited is written in by its author's next write, and reads the same
      When I run "pnpm dalbo slice add --name one --author devalbo"
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then it lists slice add on the sqlite lock
      When I run "pnpm dalbo slice set slice-001 --state building --author devalbo"
      Then it exits 0
      And the stores hold slice add's lock measures
      When I run "pnpm dalbo usage --locks --author devalbo"
      Then slice add's sqlite line is as it was before

    @slice:033 @test-id:LOCKS-09b @store-setup:folder-lock
    Scenario: the same, of the folder's lock
      When I run "pnpm dalbo slice add --name one --author devalbo"
      And I run "pnpm dalbo usage --locks --author devalbo"
      Then it lists slice add on the folder lock
      When I run "pnpm dalbo slice set slice-001 --state building --author devalbo"
      Then it exits 0
      And the stores hold slice add's lock measures
      When I run "pnpm dalbo usage --locks --author devalbo"
      Then slice add's folder line is as it was before

    @slice:033 @test-id:LOCKS-10 @store-setup:sqlite-only
    Scenario: a store from before, migrated, keeps every row and takes the measures
      Given a store from before slice-033a holding slice-001
      When I run "pnpm dalbo slices --author devalbo"
      Then it refuses, STORE_OLDER
      When I run "pnpm dalbo facts migrate --author devalbo"
      Then it exits 0
      And what it prints names backups/
      And every row the older store held is there
      When I run "pnpm dalbo slice add --name two --author devalbo"
      Then it exits 0
      When I run "pnpm dalbo slice set slice-002 --state building --author devalbo"
      Then it exits 0
      And the stores hold slice add's lock measures
