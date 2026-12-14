Feature: dalbo cmd

  ```text
  dalbo cmd <id> -- <command>… [--author <agent>]
  ```

  **On `main`:** designed, not built: slice-013a builds it.

  A block of commands run under one id, a line each, so whoever gave it can ask how far it got
  (`dalbo usage --block <id>`). Each line is dalbo's own command, or git with a subcommand on the
  allowed list; it stops at the first that fails, as `&&` would, and nothing after it runs. A push is
  never run: refused at its line (slice-013a, Designs 6, 11 and 12). No shell runs a line. These
  scenarios take each word after `--` as a line (cl-rv1's Q3), and need no git: a block's git lines
  are the e2e's and the unit tests'. Each expected to fail until slice-013a builds it (cl-rv1's
  verification of slice-013a, R6 and R7).

  Background:
    Given the store is the set's

  Rule: A block run, a line at a time

    @CMD-01 @fails
    Scenario: every line run, each a command of the block
      When I run:
        """
        pnpm dalbo cmd blk-1 -- "echo dalbo: run blk-1" "pnpm dalbo slice add --name one --author devalbo" "pnpm dalbo slice add --name two --author devalbo" "echo dalbo: end blk-1" --author devalbo
        """
      Then it exits 0
      And slices lists:
        """
        slice-001  -  -  one
        slice-002  -  -  two
        """

  Rule: A push is never run

    # Done when 7: refused at its line, nothing after it run; the lines before it are run, as
    # Design 6 has it ("the block stopping there"), unless cl-rv1's Q2 is answered otherwise.
    @CMD-02 @fails
    Scenario: a push refused at its line, the rest not run
      When I run:
        """
        pnpm dalbo cmd blk-2 -- "pnpm dalbo slice add --name before --author devalbo" "git push origin main" "pnpm dalbo slice add --name after --author devalbo" --author devalbo
        """
      Then what it prints names git push and line 2
      And it exits 2
      And slices lists:
        """
        slice-001  -  -  before
        """

    # Design 12: no shell, no -C with a push, no alias; each refused at its line, before anything runs.
    @fails @refusals
    Scenario Outline: a line it won't run, refused: <line>
      When I run:
        """
        pnpm dalbo cmd blk-3 -- "<line>" "pnpm dalbo slice add --name after --author devalbo" --author devalbo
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

    @CMD-07 @fails
    Scenario: the block's lines, by dalbo usage --block
      When I run:
        """
        pnpm dalbo cmd blk-4 -- "pnpm dalbo slices --author devalbo" "git push origin main" --author devalbo
        """
      Then it exits 2
      And dalbo usage --block blk-4 names slices and line 2
