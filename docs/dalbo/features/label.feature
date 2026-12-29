@command:label
Feature: dalbo label, for a message

  ```text
  dalbo label <writer>/<number> <label> [--reason "<why>"] [--because "<the run's reason>"] --author <agent>
  ```

  **Designed and built by slice-012c (Design 1a, Design 7).** Written by cl-rv1, its
  verifier, from the design alone. A receiver's response to a message, `accepted`, `declined` or `questioned`, is a
  `rowLabelled` on the message's `slikWritten`, signed by the agent giving it; only an agent the message is to may give
  one, `declined` needs a reason (`--reason`), `accepted` takes none, and an agent gives one of the three once: a change
  of mind is a new message (R11, cl-albo1 msg 516). `status` is anyone's, each agent's latest standing, kept apart from
  the responses. `--because` is
  every command's, the run's reason, never the label's (devalbo's answer to ask 15, cl-albo1 msg 513). Its refusals are
  the contract's codes (cl-albo1 msgs 459, 461 and 513), each naming the message, nothing written, exit 2; the rules'
  read `<CODE>: <writer>/<number>: <label>: <why>`, and a write `dalbo: <message> labelled <label> <id> to <stores>`
  (msg 516). It runs in every set, Evolu's alone among them.

  The message is put in each store of the set's by `facts import` (contract 1; R9, cl-albo1 msg 477). What a
  message's page shows of each agent is `pages.feature`'s (C4).

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message    | to              | text          |
      | cl-vk7/181 | cl-rv1, cl-ops1 | the fix is in |

  Rule: A response by an agent the message is to

    @slice:012c @test-id:LABEL-01 @store-setup:each @test-phase:quick+
    Scenario: accepted
      When I run "pnpm dalbo label cl-vk7/181 accepted --author cl-rv1"
      Then it prints:
        """
        dalbo: cl-vk7/181 labelled accepted … to {{store}}
        """
      And it exits 0
      And the stores hold 1 rowLabelled facts

    @slice:012c @test-id:LABEL-01b
    Scenario: accepted, with the run's reason
      When I run:
        """
        pnpm dalbo label cl-vk7/181 accepted --because "re cl-vk7 msg 181" --author cl-rv1
        """
      Then it exits 0
      And the stores hold 1 rowLabelled facts

    @slice:012c @test-id:LABEL-02
    Scenario: declined, with why
      When I run:
        """
        pnpm dalbo label cl-vk7/181 declined --reason "not mine to build" --author cl-ops1
        """
      Then it exits 0
      And the stores hold 1 rowLabelled facts

    @slice:012c @test-id:LABEL-03
    Scenario Outline: questioned, <case>
      When I run:
        """
        <command>
        """
      Then it exits 0
      And the stores hold 1 rowLabelled facts

      Examples:
        | id        | case        | command                                                                       |
        | LABEL-03a | with why    | pnpm dalbo label cl-vk7/181 questioned --reason "which head?" --author cl-rv1 |
        | LABEL-03b | without why | pnpm dalbo label cl-vk7/181 questioned --author cl-rv1                        |

    @slice:012c @test-id:LABEL-05
    Scenario: a label of today's on a message, by anyone, as before
      When I run "pnpm dalbo label cl-vk7/181 observation --author cl-albo1"
      Then it exits 0
      And the stores hold 1 rowLabelled facts

  Rule: Refused, naming the message, nothing written

    @slice:012c @test-id:LABEL-06a
    Scenario Outline: refused: <case>
      When I run:
        """
        <command>
        """
      Then it refuses, <code>, naming <named>
      And it prints:
        """
        dalbo: <said>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id        | case                                 | command                                                                   | code             | named      | said                                                                                                    |
        | LABEL-06a | declined without why                 | pnpm dalbo label cl-vk7/181 declined --author cl-rv1                      | REASON_NEEDED    | cl-vk7/181 | REASON_NEEDED: cl-vk7/181: declined: it needs a reason: say why                                         |
        | LABEL-06b | accepted with why                    | pnpm dalbo label cl-vk7/181 accepted --reason "fine" --author cl-rv1      | REASON_NOT_TAKEN | cl-vk7/181 | REASON_NOT_TAKEN: cl-vk7/181: accepted: it takes no reason: give it without one                         |
        | LABEL-06c | by its writer                        | pnpm dalbo label cl-vk7/181 accepted --author cl-vk7                      | LABEL_NOT_YOURS  | cl-vk7/181 | LABEL_NOT_YOURS: cl-vk7/181: accepted: only an agent the message is to gives it, and cl-vk7 isn't one   |
        | LABEL-06d | by an agent it isn't to              | pnpm dalbo label cl-vk7/181 accepted --author cl-albo1                    | LABEL_NOT_YOURS  | cl-vk7/181 | LABEL_NOT_YOURS: cl-vk7/181: accepted: only an agent the message is to gives it, and cl-albo1 isn't one |
        | LABEL-06h | declined with the run's reason alone | pnpm dalbo label cl-vk7/181 declined --because "not mine" --author cl-rv1 | REASON_NEEDED    | cl-vk7/181 | REASON_NEEDED: cl-vk7/181: declined: it needs a reason: say why                                         |

    @slice:012c @test-id:LABEL-06b
    Scenario Outline: refused, in words of its own: <case>
      When I run:
        """
        <command>
        """
      Then it refuses, <code>, naming <named>
      And it prints:
        """
        dalbo: <code>: <why>
          <todo>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id        | case                        | command                                              | code              | named      | why                                                                         | todo                                                                                                                                                                                                                                                                                                                                         |
        | LABEL-06e | a message not there         | pnpm dalbo label cl-vk7/999 accepted --author cl-rv1 | SLIK_UNKNOWN      | cl-vk7/999 | no message cl-vk7/999 in the store                                          | name one by its writer and number, as its page does                                                                                                                                                                                                                                                                                          |
        | LABEL-06f | a label not on the list     | pnpm dalbo label cl-vk7/181 agreed --author cl-rv1   | LABEL_UNKNOWN     | cl-vk7/181 | cl-vk7/181: agreed: it isn't one of the repo's labels                       | give one of observation, comment, decision, status, belief, low-risk, medium-risk, high-risk, picked-up, landed, folded-into-another-slice, parked, waiting-on-a-dependency, request, finding, nit, smell, process-smell, code-smell, brittleness-smell, hole, gap, mismatch, wish, upstream-issue, migrated, accepted, declined, questioned |
        | LABEL-06g | a reference not a message's | pnpm dalbo label slice-001 accepted --author cl-rv1  | REFERENCE_NOT_YET | slice-001  | slice-001 isn't a message's reference, its writer and number, as cl-vk7/181 | a label on any other row waits on item 27: label a message                                                                                                                                                                                                                                                                                   |

    @slice:012c @test-id:LABEL-07
    Scenario: the same response twice
      Given cl-rv1 has said accepted to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 accepted --author cl-rv1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it prints:
        """
        dalbo: ALREADY_SAID: cl-vk7/181: accepted: cl-rv1 has responded already, accepted; a change of mind is a new message re it
        """
      And it exits 2
      And nothing was written

    @slice:012c @test-id:LABEL-04
    Scenario Outline: a second response, another of the three: refused, a change of mind a new message (R11)
      Given cl-rv1 has said <first> to cl-vk7/181
      When I run:
        """
        <command>
        """
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it prints:
        """
        dalbo: <said>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id        | first      | second     | command                                                                       | said                                                                                                                  |
        | LABEL-04a | questioned | accepted   | pnpm dalbo label cl-vk7/181 accepted --author cl-rv1                          | ALREADY_SAID: cl-vk7/181: accepted: cl-rv1 has responded already, questioned; a change of mind is a new message re it |
        | LABEL-04b | accepted   | declined   | pnpm dalbo label cl-vk7/181 declined --reason "too big" --author cl-rv1       | ALREADY_SAID: cl-vk7/181: declined: cl-rv1 has responded already, accepted; a change of mind is a new message re it   |
        | LABEL-04c | accepted   | questioned | pnpm dalbo label cl-vk7/181 questioned --reason "which head?" --author cl-rv1 | ALREADY_SAID: cl-vk7/181: questioned: cl-rv1 has responded already, accepted; a change of mind is a new message re it |

    @slice:012c @test-id:LABEL-07b
    Scenario: the same response with the same because: already said
      Given cl-ops1 has said declined because "not mine" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 declined --reason "not mine" --author cl-ops1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it prints:
        """
        dalbo: ALREADY_SAID: cl-vk7/181: declined: cl-ops1 has responded already, declined: not mine; a change of mind is a new message re it
        """
      And it exits 2
      And nothing was written

    @slice:012c @test-id:LABEL-07c
    Scenario: the same response with another reason: refused, once is once (R11)
      Given cl-ops1 has said declined because "not mine" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 declined --reason "too big" --author cl-ops1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it prints:
        """
        dalbo: ALREADY_SAID: cl-vk7/181: declined: cl-ops1 has responded already, declined: not mine; a change of mind is a new message re it
        """
      And it exits 2
      And nothing was written

    @slice:012c @test-id:LABEL-07d
    Scenario: a label that stands each, by the same agent twice: already said
      Given cl-albo1 has said observation to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 observation --author cl-albo1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it prints:
        """
        dalbo: ALREADY_SAID: cl-vk7/181: observation: cl-albo1 has said it already
        """
      And it exits 2
      And nothing was written

  Rule: A status, each agent's latest standing, apart from the responses (R11)

    @slice:012c @test-id:LABEL-08
    Scenario: a status changed: written, both kept
      Given cl-rv1 has said status because "reading the build" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 status --reason "waiting on the reconciliation" --author cl-rv1"
      Then it exits 0
      And the stores hold 2 rowLabelled facts

    @slice:012c @test-id:LABEL-08b
    Scenario: a status the same as the agent's standing: already said
      Given cl-rv1 has said status because "reading the build" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 status --reason "reading the build" --author cl-rv1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it prints:
        """
        dalbo: ALREADY_SAID: cl-vk7/181: status: cl-rv1 has said it already
        """
      And it exits 2
      And nothing was written

    @slice:012c @test-id:LABEL-08c
    Scenario Outline: a status and a response, never standing for each other: <case>
      Given cl-rv1 has said <first> to cl-vk7/181
      When I run:
        """
        <command>
        """
      Then it exits 0
      And the stores hold 2 rowLabelled facts

      Examples:
        | id         | case                       | first    | command                                                                      |
        | LABEL-08c1 | a status, a response after | status   | pnpm dalbo label cl-vk7/181 accepted --author cl-rv1                         |
        | LABEL-08c2 | a response, a status after | accepted | pnpm dalbo label cl-vk7/181 status --reason "building on it" --author cl-rv1 |
