@command:slices
Feature: dalbo slices --changed

  ```text
  dalbo slices --changed <agent>|--self
  ```

  **Designed by slice-012d (Designs 5 and 6, the contract's "What each command prints" and answer 2).** Written by cl-rv1, its verifier, from the design alone. Each slice the agent owns, or has a
  purpose subslice of, with each of its facts since the agent's last look (its last succeeded `poll` or `slices
  --changed`; at or after that run's start), a line each: `  <slice>: <what changed> by <author> at <time>`, in answer
  2's words (`state set to <state>`, `owner set to <agent>`, `note: <text>`, `started on <branch>`, any other by its
  kind's name), the time in the header's form; or `no change to your slices`. `slices` without `--changed` is as it
  was (`slices.feature`). Oldest first (cl-rv1's question, msg 247).

  Every case runs on every set.

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice     | name   |
      | slice-001 | first  |
      | slice-002 | second |
    And slice-001 is assigned to cl-rv1
    And slice-002 is assigned to cl-vk7

  Rule: Each of its slices' facts since its last look, by whoever made it

    @slice:012d @test-id:CHG-01 @store-setup:each
    Scenario: a first look: every fact of its slice, the others' slices not
      Given slice-001 is planned
      When cl-rv1 runs "pnpm dalbo slices --changed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

          slice-001: sliceAdded by devalbo at … UTC
          slice-001: owner set to cl-rv1 by devalbo at … UTC
          slice-001: state set to planned by devalbo at … UTC
        """
      And it exits 0

    @slice:012d @test-id:CHG-01b
    Scenario: a state set by another since its last look
      Given cl-rv1 has run "pnpm dalbo slices --changed --self"
      And slice-001 is planned
      When cl-rv1 runs "pnpm dalbo slices --changed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

          slice-001: state set to planned by devalbo at … UTC
        """

    @slice:012d @test-id:CHG-01c
    Scenario: its own change too
      Given cl-rv1 has run "pnpm dalbo slices --changed --self"
      And cl-rv1 has run "pnpm dalbo slice set slice-001 --state planned --note "half done""
      When cl-rv1 runs "pnpm dalbo slices --changed --self"
      Then it says "  slice-001: state set to planned by cl-rv1 at … UTC"
      And it says "  slice-001: note: half done by cl-rv1 at … UTC"

    @slice:012d @test-id:CHG-01d
    Scenario: a slice it has a purpose subslice of, and the subslice
      Given cl-rv1 has run "pnpm dalbo slices --changed --self"
      And these slices have been added:
        | slice                  | name   | parent    |
        | slice-002.verification | checks | slice-002 |
      And devalbo has run "pnpm dalbo slice assign slice-002.verification cl-rv1"
      And slice-002 is planned
      When cl-rv1 runs "pnpm dalbo slices --changed --self"
      Then it says "  slice-002.verification: sliceAdded by devalbo at … UTC"
      And it says "  slice-002.verification: owner set to cl-rv1 by devalbo at … UTC"
      And it says "  slice-002: state set to planned by devalbo at … UTC"

    @slice:012d @test-id:CHG-01e
    Scenario: nothing since its last look
      Given cl-rv1 has run "pnpm dalbo slices --changed --self"
      When cl-rv1 runs "pnpm dalbo slices --changed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        no change to your slices
        """
      And it exits 0

  Rule: --changed's look is its own: receipts' leaves it where it was

    @slice:012d @test-id:CHG-02
    Scenario: a sliks receipts run alone moves nothing of --changed's
      Given cl-rv1 has run "pnpm dalbo slices --changed --self"
      And slice-001 is planned
      And cl-rv1 has run "pnpm dalbo sliks receipts --self"
      When cl-rv1 runs "pnpm dalbo slices --changed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

          slice-001: state set to planned by devalbo at … UTC
        """

  Rule: --changed's usage: the agent beside it, as rx takes it (answer 26)

    @slice:012d @test-id:CHG-03
    Scenario: --changed with neither an agent nor --self: AGENT_REQUIRED
      When cl-rv1 runs "pnpm dalbo slices --changed"
      Then it prints:
        """
        dalbo: AGENT_REQUIRED: slices --changed needs an agent: name one, or --self
          did you mean: dalbo slices --changed --self
        """
      And it exits 2

    @slice:012d @test-id:CHG-03b
    Scenario Outline: a usage error: <case>
      When cl-rv1 runs "<command>"
      Then it says "<said>"
      And it says "  dalbo slices [--state STATE] [--owner AGENT] [--author AGENT] [--relay URL] [--changed [(AGENT | --self)]]"
      And it exits 2
      And it doesn't say "slice-001"

      Examples:
        | case                       | command                                            | said                                                   |
        | an agent without --changed | pnpm dalbo slices cl-rv1                           | dalbo: Required flag `--changed` is missing.           |
        | --self without --changed   | pnpm dalbo slices --self                           | dalbo: Required flag `--changed` is missing.           |
        | --changed with --state     | pnpm dalbo slices --changed --self --state planned | dalbo: `--changed` lists changes, never with a filter |
        | --changed with --owner     | pnpm dalbo slices --changed --self --owner cl-rv1  | dalbo: `--changed` lists changes, never with a filter |

  Rule: It waits for a write under way, so nothing it tells is lost between two looks (slice-033c)

    @slice:033c @test-id:CHG-04 @store-setup:folder-lock
    Scenario: the lock another's for longer than it waits: it's refused, and tells nothing
      Given dalbo waits 200 ms for a lock
      And another dalbo holds the store's folder
      When cl-vk7 runs "pnpm dalbo slices --changed --self"
      Then it says "dalbo: STORE_LOCKED: another dalbo has been using the store at …"
      And it exits 2
