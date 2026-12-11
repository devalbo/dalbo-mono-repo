Feature: Every dalbo command

  What holds for every dalbo command, before its own contract. [How contracts are kept](README.md).

  Its usage is `dalbo help`'s, every command's: it's kept once, as the named text
  [texts/usage.txt](texts/usage.txt), and the scenarios that print it say so ("it prints the
  usage"), so it isn't written out here a second time (the exception to the Gherkin style guide's
  rule 8, since this feature is no one command's).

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

  Rule: Help

    `dalbo help` prints the usage, whatever else is wrong, so it can always be read.

    @ALL-05
    Scenario: help on an older Node
      Given the repo's .nvmrc asks for Node 99
      When I run "pnpm dalbo help"
      Then it prints the usage
      And it exits 0

    @ALL-06
    Scenario: help
      When I run "pnpm dalbo help"
      Then it prints the usage
      And it exits 0

  Rule: Refused, nothing written

    A refusal says what's wrong, then what to do, and writes nothing.

    # values.test.ts holds ALL-08a and ALL-08b too; ALL-08b's value isn't from a list, but has a
    # rule of its own.
    @refusals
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
        | id      | case                             | command                                   | says                                                         | todo                                                                          |
        | ALL-01  | a write with no author           | pnpm dalbo slice add --name "first"       | AUTHOR_REQUIRED: every write says who                        | name yourself with --author                                                   |
        | ALL-02  | a read from Evolu with no author | pnpm dalbo slices --store evolu           | AUTHOR_REQUIRED: --store evolu reads as an author            | name this agent with --author                                                 |
        | ALL-08a | a value that isn't one of a list | pnpm dalbo slices --state nonsense        | VALUE_INVALID: --state: nonsense can't be read as STATE      | give planned, backlog, building, landed-on-parent, landed-on-main, or dropped |
        | ALL-08b | a value that breaks its rule     | pnpm dalbo slices --author "Not An Agent" | VALUE_INVALID: --author: Not An Agent can't be read as AGENT | an agent is lowercase letters, digits and dashes                              |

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
      And nothing was written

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
      And nothing was written

    @ALL-07
    Scenario: a command dalbo doesn't have
      When I run "pnpm dalbo frobnicate"
      Then it prints the usage
      And it exits 2
      And nothing was written

  Rule: Refused, what one store took kept

    A write is to SQLite, then Evolu; when one refuses, what the other took stays, and the command
    says to run it again.

    @ALL-09
    Scenario: a store refuses a write
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And the store's Evolu folder is read-only
      When I run:
        """
        pnpm dalbo slice add --name "second" --author devalbo
        """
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

  Rule: Nothing new, nothing written

    A command that would set what's set already says so, and writes nothing.

    @ALL-10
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
      And the store holds 1 sliceUpdate facts
