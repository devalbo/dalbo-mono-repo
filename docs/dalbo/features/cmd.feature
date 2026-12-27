@command:cmd
Feature: dalbo cmd

  ```text
  dalbo cmd <id> [--author <agent>] -- <command>…
  ```

  **On `main`:** designed, not built: slice-013a builds it, on its branch.

  A block of commands run under one id, a line each, so whoever gave it can ask how far it got
  (`dalbo usage --block <id>`). Each line is dalbo's own command, or git with a subcommand on the
  allowed list; it stops at the first that fails, as `&&` would, and nothing after it runs. The whole
  block is checked before a line runs: a line not allowed, a push among them, refuses it, naming the
  line, and nothing runs (slice-013a, Designs 6, 11, 12 and 19). No shell runs a line. Each argument
  after `--` is a line, `dalbo …` or `pnpm dalbo …` (Design 20). These need no git: a block's git
  lines are the e2e's and the unit tests'. (cl-rv1's verification of slice-013a, R6 and R7.)

  Background:
    Given the store is the set's

  Rule: A block run, a line at a time

    @slice:013a @test-id:CMD-01 @store-setup:each @test-phase:quick+
    Scenario: every line run, each a command of the block
      When I run:
        """
        pnpm dalbo cmd blk-1 --author devalbo -- "echo dalbo: run blk-1" "pnpm dalbo slice add --name one --author devalbo" "dalbo slice add --name two --author devalbo" "echo dalbo: end blk-1"
        """
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  one
        slice-002  -  -  two
        """

  Rule: A push is never run

    # Done when 7, as Design 19 settles it: the whole block checked first, nothing run.
    @slice:013a @test-id:CMD-02
    Scenario: a push refused at its line, no line run
      When I run:
        """
        pnpm dalbo cmd blk-2 --author devalbo -- "pnpm dalbo slice add --name before --author devalbo" "git push origin main" "pnpm dalbo slice add --name after --author devalbo"
        """
      Then what it prints names git push and line 2
      And it exits 2
      And nothing was written

    # Design 12: no shell, no -C with a push, no alias; each refused at its line, before anything runs.
    Scenario Outline: a line it won't run, refused: <line>
      When I run:
        """
        pnpm dalbo cmd blk-3 --author devalbo -- "<line>" "pnpm dalbo slice add --name after --author devalbo"
        """
      Then what it prints names line 1
      And it exits 2
      And nothing was written

      Examples:
        | id     | line                          |
        | CMD-03 | sh -c git push                |
        | CMD-04 | git -C . push                 |
        | CMD-05 | git p                         |
        | CMD-06 | git rebase main               |

  Rule: How far it got

    # A line that fails as it runs stops the block there, as && would (Design 6).
    @slice:013a @test-id:CMD-07
    Scenario: the block's lines, by dalbo usage --block
      When I run:
        """
        pnpm dalbo cmd blk-4 --author devalbo -- "pnpm dalbo slices --author devalbo" "pnpm dalbo slice set slice-404 --state building --author devalbo" "pnpm dalbo slice add --name after --author devalbo"
        """
      Then it exits 2
      And dalbo usage --block blk-4 names slices and line 2
      And slices lists:
        """
        dalbo: no slices
        """

    # cl-rv1's V6: slice-012a, Design 1, a block's dalbo line judged as a command of its own.
    @slice:012a @test-id:CMD-08
    Scenario: a mistyped --relay in a block's line, read back with <withheld> in its place
      When I run:
        """
        DALBO_AUTHOR=devalbo pnpm dalbo cmd blk-5 -- "pnpm dalbo usage --rely {{a relay address with a login}}"
        """
      Then it exits 2
      And dalbo usage --block blk-5 names usage --rely <withheld>
      And dalbo usage --block blk-5 doesn't name someone and a-secret
