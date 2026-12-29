@command:sliks-rx
Feature: dalbo sliks rx

  ```text
  dalbo sliks rx <agent>|--self
  ```

  **Designed by slice-012d (Design 2, the contract's "What each command prints" and answers 5, 6 and 9).** Written by cl-rv1, its verifier, from the design alone. `rx` prints `pong: <n> new`,
  then each message new to the agent whole, oldest first, as slice-012c renders its page, a blank line between one
  message and the next; under each request still owed, its `respond:` line; then the closing line. Once all are
  printed, a `slikSeen` for each message printed, and no other. With nothing new, `pong: nothing new` alone. Another
  agent's name is refused, `AGENT_NOT_YOU`: the seen marks are the clanker's own act.

  Every case runs on every set: where no page is kept, the page's text is rendered from the rows (A9). The page text
  below is slice-012c's renderer's for these rows, read from its page in the JSON set, up to and including its `## To`
  list, the same on every set (answer 10); a blank line before the closing line (answer 11).

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message    | to     | text          |
      | cl-vk7/181 | cl-rv1 | the fix is in |
      | cl-vk7/182 | cl-rv1 | and the docs  |
      | cl-rv1/90  | cl-vk7 | which head?   |

  Rule: New messages whole, oldest first, then marked seen

    @slice:012d @test-id:RX-01 @store-setup:each @test-phase:quick+
    Scenario: two new messages, printed whole, then each marked seen
      When cl-rv1 runs "pnpm dalbo sliks rx --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        pong: 2 new
        🐠 cl-vk7 → cl-rv1 @ Dec 20 14:00:00 UTC [msg 181]: the fix is in

        ## To

        - 🦋 cl-rv1: not seen

        🐠 cl-vk7 → cl-rv1 @ Dec 20 14:00:01 UTC [msg 182]: and the docs

        ## To

        - 🦋 cl-rv1: not seen

        respond to each request, do what they ask, send on what follows
        """
      And it exits 0
      And cl-rv1 has seen cl-vk7/181
      And cl-rv1 has seen cl-vk7/182
      And cl-vk7 hasn't seen cl-rv1/90

    @slice:012d @test-id:RX-01b
    Scenario: by its own name, the same
      When cl-rv1 runs "pnpm dalbo sliks rx cl-rv1"
      Then it says "pong: 2 new"
      And it exits 0
      And cl-rv1 has seen cl-vk7/182

    @slice:012d @test-id:RX-01c
    Scenario: only what's new: a message seen before isn't printed again
      Given cl-rv1 has run sliks rx
      And cl-vk7 has run "pnpm dalbo sliks tx "one more" --to cl-rv1 --for-the-record"
      When cl-rv1 runs "pnpm dalbo sliks rx --self"
      Then it says "pong: 1 new"
      And it says "🐠 cl-vk7 → cl-rv1 @ … UTC [msg 183]: one more"
      And it doesn't say "[msg 181]"

  Rule: Under each request still owed, how to respond

    @slice:012d @test-id:RX-02
    Scenario: a request's respond line, and none under a message that isn't one
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      When cl-rv1 runs "pnpm dalbo sliks rx --self"
      Then it says "pong: 3 new"
      And it says "  respond: dalbo label cl-vk7/183 accepted | declined --reason "<why>" | questioned [--reason "<why>"]"
      And 1 line it prints starts "  respond: "
      And it exits 0

    @slice:012d @test-id:RX-02b
    Scenario: a request the reader answered before seeing it: shown new, with no respond line
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 answered cl-vk7/183 with "done, at 2a"
      When cl-rv1 runs "pnpm dalbo sliks rx --self"
      Then it says "🐠 cl-vk7 → cl-rv1 @ … UTC [msg 183]: please review"
      And 0 lines it prints start "  respond: "

  Rule: Nothing new, one line, nothing marked

    @slice:012d @test-id:RX-04
    Scenario: nothing new
      Given cl-rv1 has run sliks rx
      When cl-rv1 runs "pnpm dalbo sliks rx --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        pong: nothing new
        """
      And it exits 0
      And nothing is marked seen

  Rule: Another's messages aren't the runner's to mark

    @slice:012d @test-id:RX-05
    Scenario: another agent's name, refused
      When cl-rv1 runs "pnpm dalbo sliks rx cl-vk7"
      Then it prints:
        """
        dalbo: AGENT_NOT_YOU: cl-vk7 isn't who's running this: you're cl-rv1
          did you mean: dalbo sliks rx cl-rv1
        """
      And it exits 2
      And nothing is marked seen
      And cl-vk7 hasn't seen cl-rv1/90

    @slice:012d @test-id:RX-05b
    Scenario: neither a name nor --self: AGENT_REQUIRED, before the store opens
      When cl-rv1 runs "pnpm dalbo sliks rx"
      Then it prints:
        """
        dalbo: AGENT_REQUIRED: sliks rx needs an agent: name one, or --self
          did you mean: dalbo sliks rx --self
        """
      And it exits 2
      And nothing is marked seen

    @slice:012d @test-id:RX-05c
    Scenario: a name and --self both: a usage error
      When cl-rv1 runs "pnpm dalbo sliks rx cl-rv1 --self"
      Then it exits 2
      And its first line is "dalbo: "cl-rv1" and "--self" cannot be used together."
      And it doesn't say "pong:"
      And nothing is marked seen

    @slice:012d @test-id:RX-05d
    Scenario: --self's line first, the refusal right under it, no blank line (answer 25)
      When I run "DALBO_CLANKER=cl-rv1 pnpm dalbo sliks rx --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER
        dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one
          set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>
        """
      And it exits 2
      And nothing is marked seen

  Rule: The runner is the author, never DALBO_CLANKER (answer 23)

    @slice:012d @test-id:RX-07
    Scenario: devalbo in their own terminal, DALBO_CLANKER empty: their messages printed and marked seen, their act
      Given cl-vk7 has run "pnpm dalbo sliks tx "for devalbo" --to devalbo --for-the-record"
      When I run "pnpm dalbo sliks rx devalbo --author devalbo"
      Then it says "pong: 1 new"
      And it says "🐠 cl-vk7 → devalbo @ … UTC [msg 183]: for devalbo"
      And it exits 0
      And devalbo has seen cl-vk7/183

    @slice:012d @test-id:RX-07b
    Scenario: the name is the clanker's but not the author's: AGENT_NOT_YOU
      When I run "DALBO_CLANKER=cl-rv1 pnpm dalbo sliks rx cl-rv1 --author devalbo"
      Then it prints:
        """
        dalbo: AGENT_NOT_YOU: cl-rv1 isn't who's running this: you're devalbo
          did you mean: dalbo sliks rx devalbo
        """
      And it exits 2
      And nothing is marked seen
