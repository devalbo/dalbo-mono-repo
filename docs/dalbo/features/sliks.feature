@command:sliks
Feature: dalbo sliks, the list

  ```text
  dalbo sliks [--from <agent>] [--to <agent>] [--unseen] [--owed]
  ```

  **Designed by slice-012e (Designs 2 and 4, the contract's "What each command prints" and answers 1, 3 to 6 and
  17).** Written by cl-rv1, its verifier, from the design alone. Every message,
  oldest first, its header `  <writer>/<N> → <agents> @ <time>: <its first line>`, then `  (request)`, `  (supersedes
  <writer>/<N>)` and `  (superseded by <writer>/<M>)` where each is so, in that order; under it a line for each agent
  it's to, in the header's order: `    <agent>: seen <time>`, then `; <response>` and `; answered by <writer>/<M>, …`
  where each is so, or `    <agent>: not seen`. A message to nobody has no lines under it. The filters narrow
  together; `--unseen` and `--owed` need `--to`, and are `rx`'s new and `owed`'s requests for it. None found: `no
  messages`. Names only: `--self` isn't an agent's name. A read: it marks nothing seen and moves no `since`.

  Every case runs on every set. The table's message is written at Dec 20 14:00:00 UTC; the steps' sends at the time
  they run, matched as `… UTC`.

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message    | to     | text          |
      | cl-vk7/181 | cl-rv1 | the fix is in |

  Rule: Every message, oldest first, a line each agent it's to

    @slice:012e @test-id:SLIKS-01 @store-setup:each @test-phase:quick+
    Scenario: three messages: imported, a request, and one to nobody
      Given cl-rv1 has run "pnpm dalbo sliks tx "please review" --to cl-vk7"
      And cl-albo1 has run "pnpm dalbo sliks tx "a note" --to nobody --label smell"
      When devalbo runs "pnpm dalbo sliks"
      Then it prints:
        """
          cl-vk7/181 → cl-rv1 @ Dec 20 14:00:00 UTC: the fix is in
            cl-rv1: not seen
          cl-rv1/1 → cl-vk7 @ … UTC: please review  (request)
            cl-vk7: not seen
          cl-albo1/1 → nobody @ … UTC: a note
        """
      And it exits 0

    @slice:012e @test-id:SLIKS-01b
    Scenario: to two, a line each, in the header's order
      Given cl-albo1 has run "pnpm dalbo sliks tx "heads up" --to cl-rv1,devalbo"
      And cl-rv1 has run sliks rx
      When devalbo runs "pnpm dalbo sliks --from cl-albo1"
      Then it prints:
        """
          cl-albo1/1 → cl-rv1, devalbo @ … UTC: heads up
            cl-rv1: seen … UTC
            devalbo: not seen
        """

  Rule: An addressee's line: seen, its response, and what answered it

    @slice:012e @test-id:SLIKS-02
    Scenario: seen
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      When devalbo runs "pnpm dalbo sliks --from cl-vk7"
      Then it says "    cl-rv1: seen … UTC"
      And it doesn't say "    cl-rv1: not seen"

    @slice:012e @test-id:SLIKS-02b
    Scenario Outline: seen, then <response>
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-rv1 has run "pnpm dalbo label cl-vk7/182 <label>"
      When devalbo runs "pnpm dalbo sliks --from cl-vk7"
      Then it says "    cl-rv1: seen … UTC; <shown>"

      Examples:
        | response             | label                            | shown                 |
        | accepted             | accepted                         | accepted              |
        | declined, with why   | declined --reason "too big"      | declined: too big     |
        | questioned           | questioned                       | questioned            |
        | questioned, with why | questioned --reason "which head" | questioned: which head |

    @slice:012e @test-id:SLIKS-02c
    Scenario: seen, accepted and answered
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-rv1 has run "pnpm dalbo label cl-vk7/182 accepted"
      And cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/182"
      When devalbo runs "pnpm dalbo sliks --from cl-vk7"
      Then it says "    cl-rv1: seen … UTC; accepted; answered by cl-rv1/1"

    @slice:012e @test-id:SLIKS-02d
    Scenario: answered twice: each answer named, oldest first (answer 4)
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-rv1 has run "pnpm dalbo sliks tx "half done" --to cl-vk7 --re cl-vk7/182"
      And cl-rv1 has run "pnpm dalbo sliks tx "all done" --to cl-vk7 --re cl-vk7/182"
      When devalbo runs "pnpm dalbo sliks --from cl-vk7"
      Then it says "    cl-rv1: seen … UTC; answered by cl-rv1/1, cl-rv1/2"

    @slice:012e @test-id:SLIKS-02e
    Scenario: answered without being seen (answer 17)
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/182"
      When devalbo runs "pnpm dalbo sliks --from cl-vk7"
      Then it says "    cl-rv1: not seen; answered by cl-rv1/1"

  Rule: --from and --to narrow, together too

    @slice:012e @test-id:SLIKS-03
    Scenario: --from: what that agent sent
      Given cl-rv1 has run "pnpm dalbo sliks tx "please review" --to cl-vk7"
      When devalbo runs "pnpm dalbo sliks --from cl-rv1"
      Then it prints:
        """
          cl-rv1/1 → cl-vk7 @ … UTC: please review  (request)
            cl-vk7: not seen
        """

    @slice:012e @test-id:SLIKS-03b
    Scenario: --to: what was sent to that agent, from anyone
      Given cl-rv1 has run "pnpm dalbo sliks tx "please review" --to cl-vk7"
      And cl-albo1 has run "pnpm dalbo sliks tx "merge it" --to cl-rv1"
      When devalbo runs "pnpm dalbo sliks --to cl-rv1"
      Then it prints:
        """
          cl-vk7/181 → cl-rv1 @ Dec 20 14:00:00 UTC: the fix is in
            cl-rv1: not seen
          cl-albo1/1 → cl-rv1 @ … UTC: merge it  (request)
            cl-rv1: not seen
        """

    @slice:012e @test-id:SLIKS-03c
    Scenario: --from and --to: both must hold
      Given cl-albo1 has run "pnpm dalbo sliks tx "merge it" --to cl-rv1"
      When devalbo runs "pnpm dalbo sliks --from cl-albo1 --to cl-rv1"
      Then it prints:
        """
          cl-albo1/1 → cl-rv1 @ … UTC: merge it  (request)
            cl-rv1: not seen
        """

    @slice:012e @test-id:SLIKS-03d
    Scenario: one agent both ways is taken, a filter (answer 6)
      When devalbo runs "pnpm dalbo sliks --from cl-rv1 --to cl-rv1"
      Then it prints:
        """
        no messages
        """
      And it exits 0

  Rule: --unseen and --owed, for the agent --to names

    Background:
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-albo1 has run "pnpm dalbo sliks tx "and this" --to cl-rv1"

    @slice:012e @test-id:SLIKS-04
    Scenario: --unseen: the messages rx would show it
      When devalbo runs "pnpm dalbo sliks --to cl-rv1 --unseen"
      Then it prints:
        """
          cl-albo1/1 → cl-rv1 @ … UTC: and this  (request)
            cl-rv1: not seen
        """
      And nothing is marked seen

    @slice:012e @test-id:SLIKS-04b
    Scenario: --owed: the requests it has seen and owes
      When devalbo runs "pnpm dalbo sliks --to cl-rv1 --owed"
      Then it prints:
        """
          cl-vk7/182 → cl-rv1 @ … UTC: please review  (request)
            cl-rv1: seen … UTC
        """

    @slice:012e @test-id:SLIKS-04c
    Scenario: both: owed is seen, so never unseen (answer 5)
      When devalbo runs "pnpm dalbo sliks --to cl-rv1 --unseen --owed"
      Then it prints:
        """
        no messages
        """
      And it exits 0

    @slice:012e @test-id:SLIKS-04d
    Scenario Outline: <option> without --to: refused
      When devalbo runs "pnpm dalbo sliks <option>"
      Then it refuses, AGENT_REQUIRED, naming --to
      And it prints:
        """
        dalbo: AGENT_REQUIRED: <why>
        """
      And nothing is marked seen

      Examples:
        | option               | why                                                    |
        | --unseen             | --unseen needs --to: the agent whose messages it means |
        | --owed               | --owed needs --to: the agent whose messages it means   |
        | --from cl-vk7 --owed | --owed needs --to: the agent whose messages it means   |

  Rule: None found, and names only

    @slice:012e @test-id:SLIKS-05
    Scenario: none found: no messages
      When devalbo runs "pnpm dalbo sliks --from cl-ops1"
      Then it prints:
        """
        no messages
        """
      And it exits 0

    @slice:012e @test-id:SLIKS-05b
    Scenario: --self isn't an agent's name: a usage error (answer 1)
      When cl-rv1 runs "pnpm dalbo sliks --to --self"
      Then it exits 2
      And its first line is "…--self…"
      And it doesn't say "--self is cl-rv1, from DALBO_CLANKER"

    @slice:012e @test-id:SLIKS-05c
    Scenario Outline: nobody isn't an agent's name: <option> nobody refused, though a note to nobody is held (answer 19)
      Given cl-albo1 has run "pnpm dalbo sliks tx "a note" --to nobody --label smell"
      When devalbo runs "pnpm dalbo sliks <option> nobody"
      Then it refuses, VALUE_INVALID, naming <option>
      And it prints:
        """
        dalbo: VALUE_INVALID: <option>: nobody can't be read as AGENT
          nobody isn't an agent: name one
        """
      And it doesn't say "no messages"

      Examples:
        | option |
        | --to   |
        | --from |

  Rule: A superseded message and its successor each name the other

    @slice:012e @test-id:SLIKS-06
    Scenario: both listed, each naming the other, after (request)
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-vk7 has run "pnpm dalbo sliks tx "please review again" --to cl-rv1 --supersedes cl-vk7/182"
      When devalbo runs "pnpm dalbo sliks --from cl-vk7"
      Then it prints:
        """
          cl-vk7/181 → cl-rv1 @ Dec 20 14:00:00 UTC: the fix is in
            cl-rv1: not seen
          cl-vk7/182 → cl-rv1 @ … UTC: please review  (request)  (superseded by cl-vk7/183)
            cl-rv1: not seen
          cl-vk7/183 → cl-rv1 @ … UTC: please review again  (request)  (supersedes cl-vk7/182)
            cl-rv1: not seen
        """

  Rule: The three reads write nothing and move no since

    @slice:012e @test-id:READ-01
    Scenario Outline: <command> writes nothing; receipts' news is still there after it
      Given cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/181"
      And cl-vk7 has run sliks rx
      When cl-rv1 runs "<command>"
      Then it exits 0
      And nothing is marked seen
      And nothing was written
      When cl-rv1 runs "pnpm dalbo sliks receipts --self"
      Then it says "  cl-vk7 saw your 1 at … UTC"

      Examples:
        | command                         |
        | pnpm dalbo inbox --unread       |
        | pnpm dalbo sliks                |
        | pnpm dalbo sliks --to cl-rv1    |
        | pnpm dalbo status               |
        | pnpm dalbo status --agent cl-rv1 |
