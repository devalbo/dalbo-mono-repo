Feature: dalbo usage

  ```text
  dalbo usage [--command <name>] [--agent <agent>] [--since <when>] [--block <id>] [--author <agent>]
  ```

  **On `main`:** designed, not built: slice-013a builds it, `--block` with `dalbo cmd`.

  What's been run with dalbo, from the `commandRan` rows every command writes as it ends: a line a
  command, with its runs, how many were done, refused and failed, and its median and longest time; by
  agent where asked. A view: it keeps nothing but its own run (slice-013a, Design 5). The layout of its
  table is the design's to give; until it does, these scenarios hold the names it shows, not its lines.
  (cl-rv1's verification of slice-013a, R5.)

  Background:
    Given the store is the set's

  Rule: What's been run, by command

    @USAGE-01
    Scenario: each command run, named with its runs
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | one   |
        | slice-002 | two   |
      When I run "pnpm dalbo usage --author devalbo"
      Then what it prints names slice add, init and done
      And it exits 0

    @USAGE-02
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
    @USAGE-03 @parity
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
    @USAGE-04
    Scenario: nothing since a time to come
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      When I run "pnpm dalbo usage --since 2999-01-01T00:00:00.000Z --author devalbo"
      Then what it prints doesn't name slice add
      And it exits 0

  Rule: What's kept of a mistyped command (slice-012a)

    # cl-rv1's V5: Design 1, an unknown option's value in words not read, its kind when it has one.
    # usage, not slices: a slice command is given the tests' relay, whose own word would be counted.
    # The author by DALBO_AUTHOR: words not read can't name one, and a row needs one (R9).
    @USAGE-05
    Scenario: a mistyped --relay refused, its row kept with the kind in the secret's place
      When I run "DALBO_AUTHOR=devalbo pnpm dalbo usage --rely ws://someone:a-secret@localhost:9/"
      Then it exits 2
      And the row kept of usage names --rely and ***redacted: a relay address***
      And the row kept of usage doesn't name someone and a-secret

    @USAGE-06
    Scenario: a mistyped option's value with no shape, kept as ***redacted***
      When I run "DALBO_AUTHOR=devalbo pnpm dalbo usage --rely hunter2"
      Then it exits 2
      And the row kept of usage names --rely ***redacted***
      And the row kept of usage doesn't name hunter2
