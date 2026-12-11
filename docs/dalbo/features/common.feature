Feature: Every dalbo command

  What holds for every dalbo command, before its own contract. [How contracts are kept](README.md).

  Output:

  - A refusal is `dalbo: <CODE>: <what's wrong>` on one line, then what to do on the next, indented
    two. Wrapped text carries on indented four, so it never reads as what to do.
  - A warning is `dalbo: <what's odd>`, then what to do, indented two; the command still succeeds.
  - A command dalbo suggests is whole, as it's pasted: `pnpm dalbo …`, with `--author` on a write
    (the suggesting command's author; for `slices`, its `--author`, else the slice's last writer).
  - Color and wrapping only on a terminal, each stream by its own (stdout sent to a file leaves
    stderr's refusal wrapped), and no color when `NO_COLOR` is set: ids, states, names and notes, and
    warnings set apart. Piped, the words are the same, plain.
  - `DALBO_TIMINGS=1` adds, after the output, on stderr: "dalbo: timings, in ms, … in all:", then
    each store's open, lists, writes and close (SQLite and Evolu apart) and each git command, with
    how long it took.
  - A write prints one line a fact: `dalbo: <slice> <what> <fact id> to sqlite and evolu`, with
    "(already in sqlite)", "(already in evolu)" or "(already in both)" when a store had it.

  ALL-08 is dalbo's own refusal since slice-002a1's Design 22 (devalbo, 2026-12-07: "get them into
  2a1"); before, it was Optique's and zod's words, then the usage. Optique's other refusals (an
  option unknown, missing, or given twice) are still its words, then the usage.

  @ALL-01
  Scenario: a write with no author
    When I run "pnpm dalbo slice add --name "x""
    Then it prints:
      """
      dalbo: AUTHOR_REQUIRED: every write says who
        name yourself with --author
      """
    And it exits 2

  @ALL-02
  Scenario: a read from Evolu with no author
    When I run "pnpm dalbo slices --store evolu"
    Then it prints:
      """
      dalbo: AUTHOR_REQUIRED: --store evolu reads as an author
        name this agent with --author
      """
    And it exits 2

  @ALL-03
  Scenario: run outside the repo
    Given I am outside the repo
    When I run "pnpm dalbo slices"
    Then it prints:
      """
      dalbo: ROOT_NOT_FOUND: no pnpm-workspace.yaml at or above …
        run dalbo in the repo
      """
    And it exits 2

  @ALL-04
  Scenario: a Node older than the repo's .nvmrc asks for
    Given the repo's .nvmrc asks for Node 99
    When I run "pnpm dalbo slices"
    Then it prints:
      """
      dalbo: NODE_TOO_OLD: this is Node …, and the repo's .nvmrc asks for 99
        run nvm use, then dalbo again
      """
    And it exits 2
    And the store holds 0 slice facts

  @ALL-05
  Scenario: help on an older Node
    Given the repo's .nvmrc asks for Node 99
    When I run "pnpm dalbo help"
    Then it prints:
      """
      usage:
        dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] <writes>
        dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] <writes>
        dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
        dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] <writes>
        dalbo slices [--state <state>] [--owner <agent>] <reads>
        dalbo relay [--port 4398]
        dalbo help

        writes: --author <agent> [--relay <ws url>]   to sqlite and evolu both
        reads:  [--store sqlite|evolu] [--author <agent>] [--relay <ws url>]   from one; sqlite by default
        states: planned backlog building landed-on-parent landed-on-main dropped
      """
    And it exits 0

  @ALL-06
  Scenario: help
    When I run "pnpm dalbo help"
    Then it prints:
      """
      usage:
        dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] <writes>
        dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] <writes>
        dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
        dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] <writes>
        dalbo slices [--state <state>] [--owner <agent>] <reads>
        dalbo relay [--port 4398]
        dalbo help

        writes: --author <agent> [--relay <ws url>]   to sqlite and evolu both
        reads:  [--store sqlite|evolu] [--author <agent>] [--relay <ws url>]   from one; sqlite by default
        states: planned backlog building landed-on-parent landed-on-main dropped
      """
    And it exits 0

  @ALL-07
  Scenario: a command dalbo doesn't have
    When I run "pnpm dalbo frobnicate"
    Then it prints:
      """
      usage:
        dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] <writes>
        dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] <writes>
        dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
        dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] <writes>
        dalbo slices [--state <state>] [--owner <agent>] <reads>
        dalbo relay [--port 4398]
        dalbo help

        writes: --author <agent> [--relay <ws url>]   to sqlite and evolu both
        reads:  [--store sqlite|evolu] [--author <agent>] [--relay <ws url>]   from one; sqlite by default
        states: planned backlog building landed-on-parent landed-on-main dropped
      """
    And it exits 2

  # values.test.ts holds it too. The second is a value that isn't one of a list: its own rule.
  @ALL-08
  Scenario: a value it can't read
    When I run "pnpm dalbo slices --state nonsense"
    Then it prints:
      """
      dalbo: VALUE_INVALID: --state: nonsense can't be read as STATE
        give planned, backlog, building, landed-on-parent, landed-on-main, or dropped
      """
    And it exits 2
    When I run "pnpm dalbo slices --author "Not An Agent""
    Then it prints:
      """
      dalbo: VALUE_INVALID: --author: Not An Agent can't be read as AGENT
        an agent is lowercase letters, digits and dashes
      """
    And it exits 2

  @ALL-09
  Scenario: a store refuses a write
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And the store's Evolu folder is read-only
    When I run "pnpm dalbo slice add --name "second" --author devalbo"
    Then it prints:
      """
      dalbo: STORE_WRITE_FAILED: …
        run it again
      """
    And it exits 2
    And slices lists:
      """
      slice-001  -  -  first
      slice-002  -  -  second
      """

  @ALL-10
  Scenario: a command that sets nothing new (SET-09)
    Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
    And I have run "pnpm dalbo slice set slice-001 --state dropped --author devalbo"
    When I run "pnpm dalbo slice set slice-001 --state dropped --author devalbo"
    Then it prints:
      """
      dalbo: slice-001 is dropped already: nothing written
      """
    And it exits 0
    And the store holds 1 sliceUpdate facts
