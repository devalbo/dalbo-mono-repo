@command:status
Feature: dalbo status

  ```text
  dalbo status [--agent <agent>]
  ```

  **Changed by slice-046c (Design 7),** and written by cl-vk7: it gives [`dalbo view clankers`](view-clankers.feature), so there's
  one answer and not two. `--agent <agent>` is that one's line, under the same headings, for any name: one the view leaves
  out too, a person or one that has done nothing. No clanker to show: `no agents yet`. What each owes, which it had, is
  `dalbo sliks owed`'s. A read: it marks nothing seen and moves no `since`.

  Background:
    Given the store is the set's

  Rule: It's the clankers' view

    @slice:046c @test-id:STATUS-01 @store-setup:each @test-phase:quick+
    Scenario Outline: Asking how everybody stands, by either name: <command>
      Given at 09:45 cl-vk7 ran "pnpm dalbo poll --self"
      And at 09:50 cl-vk7 ran "pnpm dalbo sliks tx "please review" --to cl-rv1"
      When at 10:00 devalbo runs "<command>"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-rv1   never        1       -                   -
        cl-vk7   15 min       0       10 min              -
        """
      And it exits 0

      Examples:
        | id         | command                  |
        | STATUS-01a | pnpm dalbo status        |
        | STATUS-01b | pnpm dalbo view clankers |

  Rule: One agent, and none

    @slice:046c @test-id:STATUS-02b
    Scenario: Asking about one clanker alone
      Given at 09:45 cl-vk7 ran "pnpm dalbo poll --self"
      And at 09:50 cl-vk7 ran "pnpm dalbo sliks tx "please review" --to cl-rv1"
      When at 10:00 devalbo runs "pnpm dalbo status --agent cl-vk7"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-vk7   15 min       0       10 min              -
        """
      And it exits 0

    @slice:046c @test-id:STATUS-02c
    Scenario Outline: Asking about one the view leaves out: <who>
      Given at 09:50 cl-vk7 ran "pnpm dalbo sliks tx "for you" --to ana"
      When at 10:00 devalbo runs "pnpm dalbo status --agent <agent>"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        <line>
        """
      And it exits 0

      Examples:
        | id          | who                      | agent   | line                                        |
        | STATUS-02ca | one that's done nothing  | cl-zz9  | cl-zz9   never        0       -                   - |
        | STATUS-02cb | a person, with a message | ana     | ana      never        1       -                   - |

    @slice:046c @test-id:STATUS-02d
    Scenario: Asking before any clanker has worked here
      When devalbo runs "pnpm dalbo status"
      Then it prints:
        """
        no agents yet
        """
      And it exits 0

    @slice:012e @test-id:STATUS-02e
    Scenario: nobody isn't an agent's name: --agent nobody refused, though a note to nobody is held (answer 19)
      Given cl-albo1 has run "pnpm dalbo sliks tx "a note" --to nobody --label smell"
      When devalbo runs "pnpm dalbo status --agent nobody"
      Then it refuses, VALUE_INVALID, naming --agent
      And it prints:
        """
        dalbo: VALUE_INVALID: --agent: nobody can't be read as AGENT
          nobody isn't an agent: name one
        """
      And it doesn't say "  nobody: …"

  Rule: devalbo's look round, as devalbo and a clanker run it

    @slice:012e @test-id:STATUS-03
    Scenario: a request and a message for the record, read round, answered
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-vk7 has run "pnpm dalbo sliks tx "for the record" --to devalbo --for-the-record"
      When devalbo runs "pnpm dalbo inbox --unread"
      Then it prints:
        """
          cl-rv1: 1 unseen, the oldest cl-vk7/1 @ … UTC
          devalbo: 1 unseen, the oldest cl-vk7/2 @ … UTC
        """
      When cl-rv1 runs "pnpm dalbo sliks --to devalbo --unseen"
      Then it says "  cl-vk7/2 → devalbo @ … UTC: for the record"
      When devalbo runs "pnpm dalbo sliks rx devalbo --author devalbo"
      Then it says "pong: 1 new"
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 1 new"
      When cl-rv1 runs "pnpm dalbo label cl-vk7/1 accepted"
      Then it exits 0
      When devalbo runs "pnpm dalbo sliks owed cl-rv1"
      Then it says "  cl-vk7/1 @ … UTC: please review; accepted"
      When devalbo runs "pnpm dalbo sliks"
      Then it says "    cl-rv1: seen … UTC; accepted"
      And it says "    devalbo: seen … UTC"
      When cl-rv1 runs "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/1"
      And devalbo runs "pnpm dalbo sliks owed cl-rv1"
      Then it says "nothing owed"
      When devalbo runs "pnpm dalbo sliks --from cl-vk7"
      Then it says "    cl-rv1: seen … UTC; accepted; answered by cl-rv1/1"
