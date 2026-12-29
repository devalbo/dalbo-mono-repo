@command:sliks-receipts
Feature: dalbo sliks receipts

  ```text
  dalbo sliks receipts <agent>|--self
  ```

  **Designed by slice-012d (Designs 4 and 6, the contract's "What each command prints" and answers 2 and 5).** Written by cl-rv1, its verifier, from the design alone. What's happened to the
  agent's own messages since its last look (its last succeeded `poll` or `sliks receipts`; at or after that run's
  start), a line each, oldest first: `  <reader> saw your <N> at <time>[; accepted |; declined: <reason> |;
  questioned[: <reason>]][; answered by msg <M>]`, and `  your <N> superseded by your <M>`; or `no news on what you
  sent`. Each is shown once. An answer shows here, and whole under the writer's `rx` too.

  Every case runs on every set; the messages are sent by `Given <agent> has run "<command>"`. The imported message is
  to cl-ops1, who never reads here, so it's no news.

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message    | to      | text      |
      | cl-vk7/181 | cl-ops1 | the daily |
    And cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"

  Rule: Each reader's seen, response and answer, on the writer's messages

    @slice:012d @test-id:REC-01
    Scenario Outline: seen<and>
      Given cl-rv1 has run sliks rx
      And <said>
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

          cl-rv1 saw your 182 at … UTC<shown>
        """
      And it exits 0

      Examples:
        | and               | said                                                               | shown                    |
        | , accepted        | cl-rv1 has said accepted to cl-vk7/182                             | ; accepted               |
        | , declined        | cl-rv1 has said declined because "not mine" to cl-vk7/182          | ; declined: not mine     |
        | , questioned      | cl-rv1 has said questioned because "which head?" to cl-vk7/182     | ; questioned: which head? |
        | , answered        | cl-rv1 answered cl-vk7/182 with "done, at 2a"                     | ; answered by msg 1      |

    @slice:012d @test-id:REC-04
    Scenario: a reader who answered without seeing: hasn't seen, answered (answer 28)
      Given cl-rv1 answered cl-vk7/182 with "done, at 2a"
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

          cl-rv1 hasn't seen your 182; answered by msg 1
        """
      And it exits 0

    @slice:012d @test-id:REC-01b @store-setup:each @test-phase:quick+
    Scenario: seen alone
      Given cl-rv1 has run sliks rx
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

          cl-rv1 saw your 182 at … UTC
        """

    @slice:012d @test-id:REC-01c
    Scenario: nothing yet
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

        no news on what you sent
        """
      And it exits 0

  Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it

    @slice:012d @test-id:REC-02
    Scenario: run twice, a look kept between: nothing repeats
      Given cl-rv1 has run sliks rx
      And cl-vk7 has run "pnpm dalbo sliks receipts --self"
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

        no news on what you sent
        """

    @slice:012d @test-id:REC-02b
    Scenario: news after the last look is shown
      Given cl-rv1 has run sliks rx
      And cl-vk7 has run "pnpm dalbo sliks receipts --self"
      And cl-rv1 has said accepted to cl-vk7/182
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it says "  cl-rv1 saw your 182 at … UTC; accepted"

    @slice:012d @test-id:REC-02c
    Scenario: a look refused counts for nothing: the news shown again
      Given cl-rv1 has run sliks rx
      And cl-vk7 has been refused "DALBO_STORE=postgres pnpm dalbo sliks receipts --self"
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

          cl-rv1 saw your 182 at … UTC
        """

    @slice:012d @test-id:REC-02d
    Scenario: another's receipts, read by devalbo, move nothing of cl-vk7's
      Given cl-rv1 has run sliks rx
      And devalbo has run "pnpm dalbo sliks receipts cl-vk7"
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

          cl-rv1 saw your 182 at … UTC
        """

  Rule: A superseded message shown once; an answer here and under rx

    @slice:012d @test-id:REC-03
    Scenario: superseded, shown once
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review, at 2a" --to cl-rv1 --supersedes cl-vk7/182"
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

          your 182 superseded by your 183
        """

    @slice:012d @test-id:REC-03b
    Scenario: superseded, not shown again
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review, at 2a" --to cl-rv1 --supersedes cl-vk7/182"
      And cl-vk7 has run "pnpm dalbo sliks receipts --self"
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER

        no news on what you sent
        """

    @slice:012d @test-id:REC-03c
    Scenario: an answer, whole under the writer's rx too
      Given cl-rv1 has run sliks rx
      And cl-rv1 answered cl-vk7/182 with "done, at 2a"
      When cl-vk7 runs "pnpm dalbo sliks rx --self"
      Then it says "pong: 1 new"
      And it says "… cl-rv1 → cl-vk7 @ … UTC [msg 1, re cl-vk7 msg 182]: done, at 2a"

  Rule: It waits for a write under way, so nothing it tells is lost between two looks (slice-033c)

    @slice:033c @test-id:REC-05 @store-setup:folder-lock
    Scenario: the lock another's for longer than it waits: it's refused, and tells nothing
      Given dalbo waits 200 ms for a lock
      And another dalbo holds the store's folder
      When cl-vk7 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER
        dalbo: STORE_LOCKED: another dalbo has been using the store at … for more than 0.2 s
          who had it: a dalbo that left no note
          run this again once it's done
        """
      And it exits 2

  Rule: Whose it is, is always said: by name, or --self

    @slice:049a @test-id:REC-06
    Scenario: neither a name nor --self: AGENT_REQUIRED
      When cl-vk7 runs "pnpm dalbo sliks receipts"
      Then it prints:
        """
        dalbo: AGENT_REQUIRED: sliks receipts needs an agent: name one, or --self
          did you mean: dalbo sliks receipts --self
        """
      And it exits 2
