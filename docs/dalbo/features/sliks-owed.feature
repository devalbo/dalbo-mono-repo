@command:sliks-owed
Feature: dalbo sliks owed

  ```text
  dalbo sliks owed <agent>|--self
  ```

  **Designed by slice-012d (Design 3, the contract's "What each command prints" and answers 2, 3 and 5).** Written by cl-rv1, its verifier, from the design alone. Each direct request to the
  agent that it has seen, and not answered (a reply of relation `re` written by the agent itself), declined, or
  superseded, a line each, oldest first: `  <writer>/<N> @ <time>: <first line>[; <response>]`, the time when the
  request was written, in the header's form; or `nothing owed`. `accepted` and `questioned` keep a request owed, shown
  with the response. An unseen request is `rx`'s, not yet owed; a group message and an imported one owe nothing. A
  read: it may name another agent.

  Every case runs on every set. The requests are sent by `Given <agent> has run "<command>"`, as a user sends one; the
  imported message owes nothing.

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message    | to     | text          |
      | cl-vk7/181 | cl-rv1 | the fix is in |

  Rule: A request seen, and not answered, declined or superseded, is owed

    @slice:012d @test-id:OWED-01 @store-setup:each @test-phase:quick+
    Scenario: a request seen and not answered is owed
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

          cl-vk7/182 @ … UTC: please review
        """
      And it exits 0

    @slice:012d @test-id:OWED-01b
    Scenario: answered by the reader, owed no more
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-rv1 answered cl-vk7/182 with "done, at 2a"
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        nothing owed
        """

    @slice:012d @test-id:OWED-01c
    Scenario: declined, owed no more
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-rv1 has said declined because "not mine to review" to cl-vk7/182
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        nothing owed
        """

    @slice:012d @test-id:OWED-01d
    Scenario: two owed, oldest first, the first line alone
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-albo1 has run:
        """
        pnpm dalbo sliks tx "please approve
        the plan, at 3fd97482" --to cl-rv1
        """
      And cl-rv1 has run sliks rx
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

          cl-vk7/182 @ … UTC: please review
          cl-albo1/1 @ … UTC: please approve
        """

    @slice:012d @test-id:OWED-01e
    Scenario: another's, read by devalbo
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      When devalbo runs "pnpm dalbo sliks owed cl-rv1"
      Then it prints:
        """
          cl-vk7/182 @ … UTC: please review
        """
      And it exits 0

  Rule: accepted and questioned keep a request owed, shown with the response

    @slice:012d @test-id:OWED-02
    Scenario Outline: <label>, still owed
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And <said>
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

          cl-vk7/182 @ … UTC: please review; <shown>
        """

      Examples:
        | label      | said                                                         | shown      |
        | accepted   | cl-rv1 has said accepted to cl-vk7/182                       | accepted   |
        | questioned | cl-rv1 has said questioned because "which head?" to cl-vk7/182 | questioned: which head? |

  Rule: Only a reply of relation re, by the agent itself, answers

    @slice:012d @test-id:OWED-03
    Scenario: an answer by another agent answers nothing for the reader
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-albo1 answered cl-vk7/182 with "I'll take it"
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it says "  cl-vk7/182 @ … UTC: please review"

    @slice:012d @test-id:OWED-03b
    Scenario: answered before it was seen: never owed
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 answered cl-vk7/182 with "done, at 2a"
      And cl-rv1 has run sliks rx
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        nothing owed
        """

  Rule: A superseded request is owed no more; the one superseding it is owed from unseen

    @slice:012d @test-id:OWED-04
    Scenario: superseded, and its successor not yet seen
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-rv1 has said accepted to cl-vk7/182
      And cl-vk7 has run "pnpm dalbo sliks tx "please review, at 2a" --to cl-rv1 --supersedes cl-vk7/182"
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        nothing owed
        """

    @slice:012d @test-id:OWED-04b
    Scenario: the successor seen, owed, with no response carried over
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-rv1 has said accepted to cl-vk7/182
      And cl-vk7 has run "pnpm dalbo sliks tx "please review, at 2a" --to cl-rv1 --supersedes cl-vk7/182"
      And cl-rv1 has run sliks rx
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

          cl-vk7/183 @ … UTC: please review, at 2a
        """

  Rule: One response; a change of mind is a message

    @slice:012d @test-id:OWED-05
    Scenario: accepted, then a change of mind by re, which answers it
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-rv1 has said accepted to cl-vk7/182
      And cl-rv1 answered cl-vk7/182 with "on a second look, not mine: cl-albo1's"
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        nothing owed
        """

  Rule: What isn't owed: an unseen request, a group message, an imported one

    @slice:012d @test-id:OWED-06
    Scenario: an unseen request is rx's, not owed yet
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        nothing owed
        """

    @slice:012d @test-id:OWED-06b
    Scenario: a group message, and an imported one, seen: nothing owed
      Given cl-vk7 has run "pnpm dalbo sliks tx "the build is merged" --to cl-rv1,cl-albo1"
      And cl-rv1 has run sliks rx
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        nothing owed
        """

  Rule: Whose it is, is always said: by name, or --self

    @slice:049a @test-id:OWED-07
    Scenario: neither a name nor --self: AGENT_REQUIRED
      When cl-rv1 runs "pnpm dalbo sliks owed"
      Then it prints:
        """
        dalbo: AGENT_REQUIRED: sliks owed needs an agent: name one, or --self
          did you mean: dalbo sliks owed --self
        """
      And it exits 2
