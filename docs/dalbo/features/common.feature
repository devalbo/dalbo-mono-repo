Feature: Every dalbo command

  What holds for every dalbo command, before its own contract. [How contracts are kept](README.md).

  **On `main`:** built by slice-001; the cases here are slice-002a's, which reach `main` when
  slice-002 lands ([where they stand](README.md#where-they-stand)).

  Its usage is `dalbo help`'s, every command's: it's kept once, as the named text
  [texts/usage.txt](texts/usage.txt), and the scenarios that print it say so ("it prints the
  usage"), so it isn't written out here a second time (the exception to the Gherkin style guide's
  rule 8, since this feature is no one command's).

  Output:

  - A refusal is `dalbo: <CODE>: <what's wrong>` on one line, then what to do on the next, indented
    two. Wrapped text carries on indented four, so it never reads as what to do.
  - A warning is `dalbo: <what's odd>`, then what to do, indented two; the command still succeeds.
  - A command dalbo suggests is whole, as it's pasted: `pnpm dalbo …`, with `--author` when the
    suggesting command was given it, and without when `DALBO_AUTHOR` named the author, as it will
    again (slice-002a2, Design 2).
  - Color and wrapping only on a terminal, each stream by its own (stdout sent to a file leaves
    stderr's refusal wrapped), and no color when `NO_COLOR` is set: ids, states, names and notes, and
    warnings set apart. Piped, the words are the same, plain.
  - `DALBO_TIMINGS=1` adds, after the output, on stderr: "dalbo: timings, in ms, … in all:", then
    each store's open, lists, writes and close (SQLite, the author's Evolu and each other author's
    apart) and each git command, with how long it took; and last, "compile cache: on", or off.
  - A write prints one line a fact: `dalbo: <slice> <what> <fact id> to sqlite and evolu`, or to the
    one store `DALBO_STORE` picks, with "(already there)" when the store had it (SQLite's say, under
    parity; slice-002a2).

  The author: every command that touches the stores (all but `help` and `relay`), a read as much as
  a write, runs as an author: `--author`, or else `DALBO_AUTHOR`, set once per shell (`export
  DALBO_AUTHOR=<you>`); `--author` overrides it (slice-002a2, Design 2; devalbo: "i don't want to
  always have to set --author flag").

  The stores: every command that touches them opens one, `DevParityStore`, which writes to each store
  the config names, SQLite, the JSON store where there is one, and the author's own Evolu database, and
  reads them and every author's Evolu database, refusing when they differ (slice-002a2, Design 1; devalbo: "i thought we were keeping parity in all aspects
  for both from the outset"). `DALBO_STORE` names one of the store config's entries by its id,
  `sqlite` or `evolu` alone for tests and diagnosis (slice-003a3, part 4); unset, the `parity` entry. Once the stores differ, every command refuses until `pnpm dalbo
  facts copy` copies over what each is missing ([facts copy](facts-copy.feature)).

  ALL-08 is dalbo's own refusal since slice-002a1's Design 22 (devalbo, 2026-12-07: "get them into
  2a1"); before, it was Optique's and zod's words, then the usage. Optique's other refusals (an
  option unknown, missing, or given twice, or slice start's plan options both or neither) are still
  its words, then the usage.

  Background:
    Given the store is the set's

  Rule: Help

    `dalbo help` prints the usage, whatever else is wrong, so it can always be read.

    @slice:002a @test-id:ALL-05
    Scenario: help on an older Node
      Given the repo's .nvmrc asks for Node 99
      When I run "pnpm dalbo help"
      Then it prints the usage
      And it exits 0

    @command:help @slice:002a @test-id:ALL-06 @test-phase:quick+
    Scenario: help
      When I run "pnpm dalbo help"
      Then it prints the usage
      And it exits 0

    # slice-016a, Design 7: a command's page, Optique's, from the catalog; no author, no store.
    @slice:016a @test-id:ALL-30
    Scenario: a command's help
      When I run "pnpm dalbo slices --help"
      Then it prints:
        """
        Usage: dalbo slices [--state STATE] [--owner AGENT] [--author AGENT] [--relay URL] [--changed [(AGENT | --self)]]

        every slice, a line each

          --state STATE               its state: a move the repo's workflow allows (choices: planned, backlog, building, landed-on-parent, landed-on-main, dropped)
          --owner AGENT               its owner
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --changed                   each fact of the agent's slices since its last look, instead of the list
          AGENT                       with --changed, the agent whose slices: its own, or another's view
          --self                      the agent running it, from DALBO_CLANKER, said back first; unset or empty, refused
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        --changed and an agent, or --self: each fact of the agent's slices since its last look, a line each
        an agent or --self without --changed, or --changed with --state or --owner, is a usage error
        """
      And it exits 0
      And nothing was written

  Rule: Which dalbo

    `dalbo --version`, alone, says which dalbo this is, on any Node, with no author and no store: a build's time, its commit, whether
    that had landed, and its content's hash; or that it's run from its source. A build's own words are held by the test that builds one,
    `tests/integration/bins/built.test.ts`; these scenarios run the source.

    @slice:045b @test-id:ALL-40
    Scenario: the version of a dalbo run from its source
      Given the repo's .nvmrc asks for Node 99
      When I run "pnpm dalbo --version"
      Then it prints:
        """
        dalbo, run from its source, in no checkout it can read: not a build
        """
      And it exits 0
      And nothing was written

  Rule: The author, from --author or DALBO_AUTHOR

    A command runs as `--author`'s agent, else `DALBO_AUTHOR`'s; a command it suggests carries
    `--author` only when it was given (slice-002a2's validation, steps 3 and 4).

    @slice:002a @test-id:ALL-02a
    Scenario: DALBO_AUTHOR names who writes
      When I run "DALBO_AUTHOR=devalbo pnpm dalbo slice add --name first"
      Then it prints:
        """
        dalbo: slice-001 added … to {{store}}
        """
      And it exits 0
      And the stores hold 1 sliceAdded facts

    @slice:002a @test-id:ALL-02b
    Scenario: DALBO_AUTHOR names who reads
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "DALBO_AUTHOR=devalbo pnpm dalbo slices"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

    @slice:002a @test-id:ALL-11
    Scenario: --author over DALBO_AUTHOR, kept in what it suggests
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is planned
      When I run "DALBO_AUTHOR=devalbo pnpm dalbo slice set slice-001 --state landed-on-main --author cl-vk7"
      Then it prints:
        """
        dalbo: slice-001 set … to {{store}}
        dalbo: slice-001 moved from planned to landed-on-main without being building: allowed, and a smell
          next time, when its work starts: pnpm dalbo slice set slice-001 --state building --author cl-vk7
        """
      And it exits 0

    @slice:002a @test-id:ALL-13
    Scenario: a suggestion after DALBO_AUTHOR named the author, without --author
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is planned
      When I run "DALBO_AUTHOR=devalbo pnpm dalbo slice set slice-001 --state landed-on-main"
      Then it prints:
        """
        dalbo: slice-001 set … to {{store}}
        dalbo: slice-001 moved from planned to landed-on-main without being building: allowed, and a smell
          next time, when its work starts: pnpm dalbo slice set slice-001 --state building
        """
      And it exits 0

  Rule: The stores, both unless DALBO_STORE picks one

    Parity reads SQLite and every author's Evolu database; `DALBO_STORE` reads one alone
    (slice-002a2's validation, step 5).

    # dalbo's own default, not the set's (slice-003a1, Design 2; the done-when's sixth line): the
    # pair, a write said to both and held by both.
    @test-id:ALL-19 @store-setup:sqlite-and-evolu
    Scenario: the pair, unless DALBO_STORE picks one
      Given DALBO_STORE is unset
      When I run:
        """
        pnpm dalbo slice add --name "first" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001 added … to sqlite and evolu
        """
      And it exits 0
      And the stores hold 1 sliceAdded facts

    # The timings' figures vary; their lines are SQLite's and Evolu's apart, Evolu one store with
    # every author's database read in its open (slice-030: no reader line of its own). No git line: the store's folder is given
    # (TEST_DALBO_STORE_DIR), so dalbo asks git nothing; run in a clone, `git rev-list` comes first
    # (cl-rv1's X2).
    @slice:002a @test-id:ALL-18 @store-setup:sqlite-and-evolu
    Scenario: the timings, each store's apart
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is landed-on-main, set by cl-vk7
      When I run "DALBO_TIMINGS=1 pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  landed-on-main  -  first
        """
      And it says on stderr:
        """
        dalbo: timings, in ms, … in all:
          sqlite open  …
          evolu open  …
          sqlite list sliceAdded  …
          evolu list sliceAdded  …
          sqlite list sliceStateSet  …
          evolu list sliceStateSet  …
          sqlite list sliceOwnerSet  …
          evolu list sliceOwnerSet  …
          sqlite list sliceStartedOnBranch  …
          evolu list sliceStartedOnBranch  …
          evolu close  …
          sqlite close  …
          compile cache: on
        """
      And it exits 0

    # Each store alone, told apart by a fact SQLite holds and Evolu doesn't, which parity refuses
    # (ALL-14): it holds whether or not a relay syncs the authors' databases (cl-rv1's X1).
    @slice:002a @test-id:ALL-15a @store-setup:sqlite-and-evolu
    Scenario: SQLite alone
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-002 "second" has been added to SQLite alone
      When I run "DALBO_STORE=sqlite pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """
      And it exits 0

    @slice:002a @test-id:ALL-15b @store-setup:sqlite-and-evolu
    Scenario: Evolu alone
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-002 "second" has been added to SQLite alone
      When I run "DALBO_STORE=evolu pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

  Rule: Refused, nothing written

    A refusal says what's wrong, then what to do, and writes nothing.

    # values.test.ts holds ALL-08a and ALL-08b too; ALL-08b's value isn't from a list, but has a
    # rule of its own. ALL-01a and ALL-01b are slice-002a2's validation, step 2; ALL-12 its step 3,
    # ALL-16 its step 5.
    Scenario Outline: refused: <case>
      When I run:
        """
        <command>
        """
      Then it prints:
        """
        dalbo: <says>
          <todo>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id      | case                                                    | command                                                 | says                                                                    | todo                                                                          |
        | ALL-01a | a write with no author                                  | pnpm dalbo slice add --name "first"                     | AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one | set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>                    |
        | ALL-01b | a read with no author                                   | pnpm dalbo slices                                       | AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one | set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>                    |
        | ALL-08a | a value that isn't one of a list                        | pnpm dalbo slices --state nonsense --author devalbo     | VALUE_INVALID: --state: nonsense can't be read as STATE                 | give planned, backlog, building, landed-on-parent, landed-on-main, or dropped |
        | ALL-08b | a value that breaks its rule                            | pnpm dalbo slices --author "Not An Agent"               | VALUE_INVALID: --author: Not An Agent can't be read as AGENT            | an agent is lowercase letters, digits and dashes                              |
        | ALL-12  | a DALBO_AUTHOR that isn't an agent                      | DALBO_AUTHOR="Not An Agent" pnpm dalbo slices           | VALUE_INVALID: DALBO_AUTHOR: Not An Agent can't be read as AGENT        | an agent is lowercase letters, digits and dashes                              |
        | ALL-16  | a DALBO_STORE that's no id in the config                | DALBO_STORE=postgres pnpm dalbo slices --author devalbo | VALUE_INVALID: DALBO_STORE: postgres isn't a store … names              | give …, or leave it unset                                                     |
        | ALL-16b | DALBO_STORE as the JSON store's old id (slice-022b, B3) | DALBO_STORE=json pnpm dalbo slices --author devalbo     | VALUE_INVALID: DALBO_STORE: json isn't a store … names                  | give …, or leave it unset                                                     |

    @slice:002a @test-id:ALL-03
    Scenario: run outside the repo
      Given I am outside the repo
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: ROOT_NOT_FOUND: no pnpm-workspace.yaml at or above …
          run dalbo in the repo
        """
      And it exits 2
      And nothing was written

    @slice:002a @test-id:ALL-04
    Scenario: a Node older than the repo's .nvmrc asks for
      Given the repo's .nvmrc asks for Node 99
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: NODE_TOO_OLD: this is Node …, and the repo's .nvmrc asks for 99
          run nvm use, then dalbo again
        """
      And it exits 2
      And nothing was written

    @slice:002a @test-id:ALL-07
    Scenario: a command dalbo doesn't have
      When I run "pnpm dalbo frobnicate"
      Then it prints the usage
      And it exits 2
      And nothing was written

    # --store went in slice-002a2: Optique's words, then its suggestion, then the usage.
    @slice:002a @test-id:ALL-17 @store-setup:sqlite-and-evolu
    Scenario: --store given
      When I run "pnpm dalbo slices --store evolu --author devalbo"
      Then it prints:
        """
        dalbo: Unexpected option or argument: "--store".

        Did you mean `--state`?
        {{usage}}
        """
      And it exits 2
      And nothing was written

  Rule: Refused, none of it kept

    A command's facts are one write, all or none (slice-003a1, Design 3): to SQLite, held open while
    the author's Evolu database writes, and kept once Evolu has stored. Refused by either, nothing
    was written, and it's run again (slice-002a2's validation, step 6, and cl-rv1's finding on it);
    a command that writes several, refused partway, keeps none of them (cl-rv1's X3, carried from
    slice-002a2's closeout, closed). The one write kept in part: SQLite's COMMIT failing after Evolu
    stored, which copying completes, as the refusal says (a unit test's, no scenario's: nothing a
    scenario can do makes a COMMIT fail).

    @slice:002a @test-id:ALL-09a @store-setup:sqlite-and-evolu
    Scenario: Evolu refuses a write, and SQLite's is undone
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the store's Evolu folder is read-only
      When I run:
        """
        pnpm dalbo slice add --name "half written" --author devalbo
        """
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: evolu didn't take them (Evolu didn't store the facts: UnknownError: attempt to write a readonly database)
          they weren't written: run it again
        """
      And it exits 2
      And SQLite holds 1 sliceAdded facts
      And Evolu holds 1 sliceAdded facts

    # ALL-09a's advice, followed (the Gherkin guide's rule 11).
    @test-id:ALL-09d @store-setup:sqlite-and-evolu
    Scenario: run again, as Evolu's refusal says
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And a slice add of "second" has been refused, the store's Evolu folder read-only, then made writable again
      When I run:
        """
        pnpm dalbo slice add --name "second" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-002 added … to sqlite and evolu
        """
      And it exits 0
      And SQLite holds 2 sliceAdded facts
      And Evolu holds 2 sliceAdded facts

    @slice:002a @test-id:ALL-09b @store-setup:sqlite-and-evolu
    Scenario: SQLite refuses a write
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the store's SQLite file is read-only
      When I run:
        """
        pnpm dalbo slice add --name "second" --author devalbo
        """
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: …/dalbo-db.sqlite can't be written, and SQLite needs to write there, even to read the store
          make it writable, then run this again
        """
      And it exits 2
      When the store's dalbo-db.sqlite is made writable again
      Then SQLite holds 1 sliceAdded facts
      And Evolu holds 1 sliceAdded facts

    # ALL-09b's advice, followed (the Gherkin guide's rule 11).
    @slice:002a @test-id:ALL-09c @store-setup:sqlite-and-evolu
    Scenario: run again, as SQLite's refusal says
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And a slice add of "second" has been refused, SQLite's file read-only, then made writable again
      When I run:
        """
        pnpm dalbo slice add --name "second" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-002 added … to sqlite and evolu
        """
      And it exits 0

    # Never "isn't a SQLite database", which would have a good store moved aside.
    @slice:031a @test-id:ALL-09e @store-setup:with-sqlite
    Scenario: a read is refused too, before SQLite opens its file
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the store's SQLite file is read-only
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: …/dalbo-db.sqlite can't be written, and SQLite needs to write there, even to read the store
          make it writable, then run this again
        """
      And it exits 2
      And SQLite has left nothing beside its file

    # What a dalbo from before ALL-09b left behind: the file writable again, what's beside it not.
    @slice:031a @test-id:ALL-09f @store-setup:with-sqlite
    Scenario: SQLite's -shm file left read-only: refused, naming it, then made writable
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And a dalbo was killed with SQLite open
      And the store's dalbo-db.sqlite-shm is read-only
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: …/dalbo-db.sqlite-shm can't be written, and SQLite needs to write there, even to read the store
          make it writable, then run this again
        """
      And it exits 2
      When the store's dalbo-db.sqlite-shm is made writable again
      And I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

    # SQLite has to make its -shm file in it.
    @slice:031a @test-id:ALL-09g @store-setup:with-sqlite
    Scenario: the store's folder read-only: refused, naming it, then made writable
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the store's folder is read-only, its files not
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_WRITE_FAILED: …/store can't be written, and SQLite needs to write there, even to read the store
          make it writable, then run this again
        """
      And it exits 2
      When the store's folder is made writable again
      And I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        slice-001  -  -  first
        """
      And it exits 0

    # Only ever held, never written: read-only, it still works.
    @slice:031a @test-id:ALL-09h
    Scenario: the lock's file read-only: a read and a write both work
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And another dalbo has held the store's folder, and let it go
      And the store's dalbo-store.lock is read-only
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  first
        slice-002  -  -  second
        """

  Rule: Refused while the stores differ

    A fact in one store and not the other refuses every command, naming each, and who copies it
    over: a fact missing from Evolu by its own author (slice-002a2's validation, steps 7 and 9, and
    cl-rv1's finding on step 9).

    @slice:002a @test-id:ALL-14 @store-setup:sqlite-and-evolu
    Scenario Outline: refused while the stores differ: <case>
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      And slice-003 "half written" has been added to SQLite alone
      When I run:
        """
        <command>
        """
      Then it prints:
        """
        dalbo: STORE_PARITY: the stores differ: sliceAdded slice-003 … isn't in evolu
          copy what each is missing: pnpm dalbo facts copy --author devalbo
        """
      And it exits 2
      And nothing was written

      Examples:
        | id      | case        | command                                                        |
        | ALL-14a | slices      | pnpm dalbo slices --author devalbo                             |
        | ALL-14b | slice add   | pnpm dalbo slice add --name "blocked" --author devalbo         |
        | ALL-14c | slice set   | pnpm dalbo slice set slice-001 --state building --note "blocked" --author devalbo |
        | ALL-14d | slice assign | pnpm dalbo slice assign slice-002 cl-vk7 --author devalbo     |

    @slice:002a @test-id:ALL-14e @store-setup:sqlite-and-evolu
    Scenario: another author's gap, theirs to copy
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 has been taken by cl-b, with the note "cl-b, in sqlite alone", in SQLite alone
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_PARITY: the stores differ: sliceOwnerSet slice-001 … isn't in evolu
          copy what each is missing: pnpm dalbo facts copy --author cl-b
        """
      And it exits 2
      And nothing was written

    # cl-rp1's finding 8 on slice-002a (devalbo: "let's compare for now, but be aware that
    # verification with ID would be nice to have"): parity compares a fact's author too. No command
    # writes one fact under two authors, so the step writes each store directly.
    @slice:002a @test-id:ALL-14f @store-setup:sqlite-and-evolu
    Scenario: one fact under two authors
      Given slice-001 has been written as devalbo's to SQLite and as cl-b's to Evolu
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_PARITY: the stores differ: sliceAdded slice-001 … is devalbo's in sqlite and cl-b's in evolu
          a fact under two authors is a store gone wrong: start the stores again
        """
      And it exits 2
      And nothing was written

    # ALL-14f's advice, and COPY-05's, followed (the Gherkin guide's rule 11): the store's folder
    # moved aside, the first command makes it again, empty.
    @slice:002a @test-id:ALL-14g @store-setup:sqlite-and-evolu
    Scenario: the stores started again
      Given slice-001 has been written as devalbo's to SQLite and as cl-b's to Evolu
      And the stores have been started again
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: no slices
        """
      And it exits 0

  Rule: Nothing new, nothing written

    A command that would set what's set already says so, and writes nothing.

    @slice:002a @test-id:ALL-10
    Scenario: a command that sets nothing new (SET-09)
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is dropped
      When I run "pnpm dalbo slice set slice-001 --state dropped --author devalbo"
      Then it prints:
        """
        dalbo: slice-001 is dropped already: nothing written
        """
      And it exits 0
      And nothing was written
      And the stores hold 1 sliceStateSet facts

  Rule: Refused while the store isn't this dalbo's

    A store is set up by `dalbo init`, and judged before any command opens it: one not set up,
    made by an older dalbo, from a dalbo this one doesn't know, missing a store its config names,
    or with a config dalbo can't read, is refused, saying what to do, and nothing is written
    (slice-003a2c, Design 1). cl-rv1's checks, written before the code that keeps them, and
    kept since slice-003a2c's steps 4 and 5 but for ALL-28, which says why above it.

    # S11 in slice-003a2c's verification: a new folder.
    @test-id:ALL-20
    Scenario: a store not set up
      Given the store hasn't been set up
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_NOT_SET_UP: … has no dalbo-store.json, and no store
          set it up: pnpm dalbo init --author devalbo
        """
      And it exits 2
      And nothing was written

    # S12's first half: stores version 1 made, which no config names yet.
    @test-id:ALL-21 @store-setup:not-json-alone
    Scenario: a store version 1 made, not set up
      Given the store is version 1's
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_NOT_SET_UP: … has no dalbo-store.json, and it holds …, made by an older dalbo
          set it up: pnpm dalbo init --author devalbo
        """
      And it exits 2
      And nothing was written

    # S2: a migration a newer dalbo, or a draft, applied.
    @test-id:ALL-23 @store-setup:not-json-alone
    Scenario: a store from a dalbo this one doesn't know
      Given the store is version 1's
      And the store has been set up
      And the store has a migration dalbo doesn't know
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_DIVERGED: the store at … is from a dalbo this one doesn't know: …
          a newer dalbo's, or a draft's: run dalbo from main's head
        """
      And it exits 2
      And nothing was written

    # S3: SQLite's file deleted from a pair; facts copy fills it (S4, facts-copy.feature).
    @test-id:ALL-24 @store-setup:sqlite-and-evolu
    Scenario: a store its config names, lost
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And SQLite's file has been lost
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_MISSING: dalbo-db.sqlite isn't in …, and dalbo-store.json says it was made
          fill it from the others: pnpm dalbo facts copy --author devalbo
        """
      And it exits 2

    # S5: a config edited by hand, its first store's file (or Evolu's folder) renamed.
    @test-id:ALL-25
    Scenario: a config dalbo can't read
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the config's first store is named "other"
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_CONFIG_INVALID: …/dalbo-store.json isn't a store's config
          stores[0].config.…: …
          put it right: dalbo won't change it
        """
      And it exits 2
      And nothing was written

    # slice-022b, B3: a config written before the JSON store's type was renamed jsonl-fs.
    @slice:022b @test-id:ALL-25b
    Scenario: a config with the JSON store's old type
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the config's first store's type is "json"
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_CONFIG_INVALID: …/dalbo-store.json isn't a store's config
          stores[0].type: should be "jsonl-fs": "json" is the JSON store's old name
          put it right: dalbo won't change it
        """
      And it exits 2
      And nothing was written

    # S18 in slice-003a2c's verification: one store, lost, none left to fill it from, and no backup.
    @test-id:ALL-26 @store-setup:single
    Scenario: the one store, lost
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the set's store has been lost
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_MISSING: … isn't in …, and dalbo-store.json says it was made
          there's no backup
          or start with an empty store: move dalbo-store.json aside
        """
      And it exits 2

    # S19: Evolu's folder lost from the pair, its secrets with it, and no backup has them.
    @test-id:ALL-27 @store-setup:sqlite-and-evolu
    Scenario: Evolu's folder lost, with its secrets
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And Evolu's folder has been lost
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_MISSING: dalbo-db-evolu isn't in …, and dalbo-store.json says it was made
          its secrets went with it, and no backup has them
          or fill it from the others under new secrets, what a relay holds under the old ones lost: pnpm dalbo facts copy --author devalbo
        """
      And it exits 2

    # S20: a file in SQLite's place that isn't a database, in the pair, the other store to fill from.
    # dalbo's words, SQLite's reason after the design's (cl-albo1, at the reconciliation).
    @test-id:ALL-28 @store-setup:sqlite-and-evolu
    Scenario: SQLite's file, not a database
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And SQLite's file isn't a database
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_UNREADABLE: …/dalbo-db.sqlite isn't a SQLite database: …
          move it aside and fill it from the other store: mv "…/dalbo-db.sqlite" "…/dalbo-db.sqlite-aside-…", then pnpm dalbo facts copy --author devalbo
        """
      And it exits 2

    # slice-062, Design 4: SQLite's own list is asked as its file is opened, whatever the config says, and before any pragma that writes.
    @slice:062 @test-id:ALL-28b @store-setup:sqlite-and-evolu
    Scenario Outline: SQLite's file, <which>, under a config that says it's a store
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And SQLite's file is <which>
      When I run "pnpm dalbo slices --author devalbo"
      Then it prints:
        """
        dalbo: STORE_MISSING: …/dalbo-db.sqlite has nothing of dalbo's in it, and dalbo-store.json says it was made: it's empty, or somebody else's
          move it aside and fill it from the other store: mv "…/dalbo-db.sqlite" "…/dalbo-db.sqlite-aside-…", then pnpm dalbo facts copy --author devalbo
        """
      And it exits 2
      And SQLite's file is byte for byte as it was

      Examples:
        | which           |
        | empty           |
        | somebody else's |

    # An old copy put back by hand: refused by its own list, though its config says it's current.
    @slice:062 @test-id:ALL-28c @store-setup:sqlite-and-evolu
    Scenario: an old SQLite file put back under a config ahead of it
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And SQLite's file is an older dalbo's, put back
      When I run "pnpm dalbo slice add --name second --author devalbo"
      Then what it prints names STORE_OLDER and facts migrate
      And it exits 2
      And SQLite's file holds 0 sliceAdded


  Rule: Why it was run, said on any command (slice-013a, Design 4)

    `--because "<words>"` and `--prompted-by <slik>` are taken by every command, kept on its
    `commandRan`, and change nothing it prints (cl-rv1's verification of slice-013a, R3).

    @slice:013a @test-id:ALL-29
    Scenario: a read with its reason, printed as without
      When I run:
        """
        pnpm dalbo slices --because "to see what's open" --author devalbo
        """
      Then it prints:
        """
        dalbo: no slices
        """
      And it exits 0

  Rule: slice-012d's commands' pages, from the catalog (Design 11)

    # Written by cl-rv1 from the catalog's entries; made exact at the sign-off, ALL-30's form, from the build's pages
    # (`slices --help`'s is ALL-30's own).
    @slice:012d @test-id:ALL-31
    Scenario: sliks tx's page
      When I run "pnpm dalbo sliks tx --help"
      Then it prints:
        """
        Usage: dalbo sliks tx [(TEXT | --file FILE)] --to AGENTS [--re SLIK...] [--supersedes SLIK] [--about REFERENCE] [--label LABEL] [(--asks | --for-the-record)] [--author AGENT] [--relay URL]

        a message sent: numbered, its rows all or none, its page

          TEXT                        the message, its first line its summary; or --file
          --file FILE                 the message's text from this file, in place of TEXT
          --to AGENTS                 whom it's to, agents comma-separated, or nobody: one, direct; several, a group
          --re SLIK                   a message it answers, as cl-vk7/181; given again for each
          --supersedes SLIK           a message of the writer's own that this one stands in place of
          --about REFERENCE           what it's about, a slice or a message as cl-vk7/181: its whole text highlighted about it
          --label LABEL               what it is, as it's written: nit, smell, wish or finding
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --asks                      to several, a direct request to each, one message apiece
          --for-the-record            a direct message asking nothing: never a request
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        to one agent, direct, and a request unless it answers one (--re) or is --for-the-record
        to several, a group, never a request; --asks makes it a direct request to each, one message apiece
        to nobody, a note; with --about and --label, a nit, smell, wish or finding said in full
        --asks with --for-the-record is a usage error
        """
      And it exits 0
      And nothing was written

    @slice:012d @test-id:ALL-31b
    Scenario: sliks rx's page
      When I run "pnpm dalbo sliks rx --help"
      Then it prints:
        """
        Usage: dalbo sliks rx [(AGENT | --self)] [--author AGENT] [--relay URL]

        new messages whole, oldest first, then the ones printed marked seen, by id

          AGENT                       the agent taking its messages in: the runner
          --self                      the agent running it, from DALBO_CLANKER, said back first; unset or empty, refused
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        a respond: line under each request still owed; pong: nothing new when there's none
        the agent named, or --self; neither refused, and another's name
        """
      And it exits 0
      And nothing was written

    @slice:012d @test-id:ALL-31c
    Scenario: sliks owed's page
      When I run "pnpm dalbo sliks owed --help"
      Then it prints:
        """
        Usage: dalbo sliks owed [(AGENT | --self)] [--author AGENT] [--relay URL]

        the direct requests it has seen and not answered, declined or superseded

          AGENT                       the agent it's for: its own, or another's view of it
          --self                      the agent running it, from DALBO_CLANKER, said back first; unset or empty, refused
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        a line each, oldest first, with its response; nothing owed when there's none
        another's name for its view; --self must be the author
        """
      And it exits 0
      And nothing was written

    @slice:012d @test-id:ALL-31d
    Scenario: sliks receipts's page
      When I run "pnpm dalbo sliks receipts --help"
      Then it prints:
        """
        Usage: dalbo sliks receipts [(AGENT | --self)] [--author AGENT] [--relay URL]

        what's happened to its messages since its last look: seen, responses, answers, superseded

          AGENT                       the agent it's for: its own, or another's view of it
          --self                      the agent running it, from DALBO_CLANKER, said back first; unset or empty, refused
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        since its last sliks receipts or poll, done; a look for another agent moves none
        another's name for its view; --self must be the author
        """
      And it exits 0
      And nothing was written

    @slice:012d @test-id:ALL-31e
    Scenario: poll's page
      When I run "pnpm dalbo poll --help"
      Then it prints:
        """
        Usage: dalbo poll [(AGENT | --self)] [--exit-code] [--check] [--author AGENT] [--relay URL]

        the runner's new messages, what it owes, what came of what it sent, its slices changed

          AGENT                       the agent polling: the runner
          --self                      the agent running it, from DALBO_CLANKER, said back first; unset or empty, refused
          --exit-code                 exit 0 with nothing to do, 1 with something, 2 unable
          --check                     nothing written: only what it finds, said
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        each part under its heading, as its own command prints it; the new messages marked seen once all are printed
        nothing to do: one line, nothing new for <agent> since <writer>/<N>
        --check writes nothing and is no look; --exit-code: 0 nothing to do, 1 something, 2 unable
        """
      And it exits 0
      And nothing was written

  Rule: slice-012e's commands' pages, from the catalog (Design 7)

    # Written by cl-rv1 from the guide's catalog entries; made exact at the sign-off, ALL-31's form, from the build's
    # pages at the reconciled head, aa3e9e2f.
    @slice:012e @test-id:ALL-32
    Scenario: inbox's page
      When I run "pnpm dalbo inbox --help"
      Then it prints:
        """
        Usage: dalbo inbox --unread [--author AGENT] [--relay URL]

        every agent with a message unseen: its count and its oldest, by agent

          --unread                    every agent with a message unseen, by agent
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        no agent, so the user's own shell can run it; nothing unseen when there's none
        one agent's unseen is poll <agent> --check, or sliks --to <agent> --unseen
        """
      And it exits 0

    @slice:012e @test-id:ALL-32b
    Scenario: sliks' page: the group's, with its own command, the list
      When I run "pnpm dalbo sliks --help"
      Then it prints:
        """
        Usage: dalbo sliks tx [(TEXT | --file FILE)] --to AGENTS [--re SLIK...] [--supersedes SLIK] [--about REFERENCE] [--label LABEL] [(--asks | --for-the-record)] [--author AGENT] [--relay URL]
               dalbo sliks rx [(AGENT | --self)] [--author AGENT] [--relay URL]
               dalbo sliks owed [(AGENT | --self)] [--author AGENT] [--relay URL]
               dalbo sliks receipts [(AGENT | --self)] [--author AGENT] [--relay URL]
               dalbo sliks [--from AGENT] [--to AGENT] [--unseen] [--owed] [--author AGENT] [--relay URL]

        messages: sent, taken in, owed, and what became of them

          tx                          a message sent: numbered, its rows all or none, its page
          rx                          new messages whole, oldest first, then the ones printed marked seen, by id
          owed                        the direct requests it has seen and not answered, declined or superseded
          receipts                    what's happened to its messages since its last look: seen, responses, answers, superseded
          --from AGENT                only the messages this agent wrote
          --to AGENT                  only the messages to this agent, by name
          --unseen                    only the messages --to's agent hasn't seen
          --owed                      only the requests --to's agent owes
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        every message, oldest first, who's seen it and what came of it
        a line under each for each agent it's to: seen, its response, what answered it; or not seen
        the filters together narrowing; --unseen and --owed need --to; names only, no --self or nobody
        """
      And it exits 0

    @slice:012e @test-id:ALL-32c
    Scenario: status' page
      When I run "pnpm dalbo status --help"
      Then it prints:
        """
        Usage: dalbo status [--agent AGENT] [--author AGENT] [--relay URL]

        every clanker and whom to poll, as view clankers gives it

          --agent AGENT               only this agent's: its runs, or its line; every agent's when left out
          --author AGENT              who it's by: whose act it records; DALBO_AUTHOR when left out
          --relay URL                 the Evolu relay to sync with; the repo's own when left out
          --because TEXT              why it's run, kept with the run
          --prompted-by SLIK          the slik that prompted it
          --asked-by AGENT            who asked for it to be run
          --keep-output               its output kept with the run, whole

        --agent gives that agent's line alone, whoever it is; no agents yet when there's none to show
        the messages each one owes: sliks owed
        """
      And it exits 0
