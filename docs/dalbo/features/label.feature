Feature: dalbo label, for a message

  ```text
  dalbo label <writer>/<number> <label> [--reason "<why>"] [--because "<the run's reason>"] --author <agent>
  ```

  **Designed by slice-012c (Design 1a, Design 7); `@fails` until its build is brought in.** Written by cl-rv1, its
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

    @LABEL-01 @fails
    Scenario: accepted
      When I run "pnpm dalbo label cl-vk7/181 accepted --author cl-rv1"
      Then it prints:
        """
        dalbo: cl-vk7/181 labelled accepted … to {{store}}
        """
      And it exits 0
      And the stores hold 1 rowLabelled facts

    @LABEL-01b @fails
    Scenario: accepted, with the run's reason
      When I run:
        """
        pnpm dalbo label cl-vk7/181 accepted --because "re cl-vk7 msg 181" --author cl-rv1
        """
      Then it exits 0
      And the stores hold 1 rowLabelled facts

    @LABEL-02 @fails
    Scenario: declined, with why
      When I run:
        """
        pnpm dalbo label cl-vk7/181 declined --reason "not mine to build" --author cl-ops1
        """
      Then it exits 0
      And the stores hold 1 rowLabelled facts

    @LABEL-03 @fails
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

    @LABEL-05 @fails
    Scenario: a label of today's on a message, by anyone, as before
      When I run "pnpm dalbo label cl-vk7/181 observation --author cl-albo1"
      Then it exits 0
      And the stores hold 1 rowLabelled facts

  Rule: Refused, naming the message, nothing written

    @LABEL-06 @fails @refusals
    Scenario Outline: refused: <case>
      When I run:
        """
        <command>
        """
      Then it refuses, <code>, naming <named>
      And it says "<said>"
      And it exits 2
      And nothing was written

      Examples:
        | id        | case                                 | command                                                                   | code             | named      | said                                                                            |
        | LABEL-06a | declined without why                 | pnpm dalbo label cl-vk7/181 declined --author cl-rv1                      | REASON_NEEDED    | cl-vk7/181 | REASON_NEEDED: cl-vk7/181: declined: it needs a reason: say why                 |
        | LABEL-06b | accepted with why                    | pnpm dalbo label cl-vk7/181 accepted --reason "fine" --author cl-rv1      | REASON_NOT_TAKEN | cl-vk7/181 | REASON_NOT_TAKEN: cl-vk7/181: accepted: it takes no reason: give it without one |
        | LABEL-06c | by its writer                        | pnpm dalbo label cl-vk7/181 accepted --author cl-vk7                      | LABEL_NOT_YOURS  | cl-vk7/181 | LABEL_NOT_YOURS: cl-vk7/181: accepted: …                                        |
        | LABEL-06d | by an agent it isn't to              | pnpm dalbo label cl-vk7/181 accepted --author cl-albo1                    | LABEL_NOT_YOURS  | cl-vk7/181 | LABEL_NOT_YOURS: cl-vk7/181: accepted: …                                        |
        | LABEL-06h | declined with the run's reason alone | pnpm dalbo label cl-vk7/181 declined --because "not mine" --author cl-rv1 | REASON_NEEDED    | cl-vk7/181 | REASON_NEEDED: cl-vk7/181: declined: it needs a reason: say why                 |

    @LABEL-06 @fails @refusals
    Scenario Outline: refused, in words of its own: <case>
      When I run:
        """
        <command>
        """
      Then it refuses, <code>, naming <named>
      And it exits 2
      And nothing was written

      Examples:
        | id        | case                        | command                                              | code              | named      |
        | LABEL-06e | a message not there         | pnpm dalbo label cl-vk7/999 accepted --author cl-rv1 | SLIK_UNKNOWN      | cl-vk7/999 |
        | LABEL-06f | a label not on the list     | pnpm dalbo label cl-vk7/181 agreed --author cl-rv1   | LABEL_UNKNOWN     | cl-vk7/181 |
        | LABEL-06g | a reference not a message's | pnpm dalbo label slice-001 accepted --author cl-rv1  | REFERENCE_NOT_YET | slice-001  |

    @LABEL-07 @fails @refusals
    Scenario: the same response twice
      Given cl-rv1 has said accepted to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 accepted --author cl-rv1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it says "ALREADY_SAID: cl-vk7/181: accepted: …"
      And it exits 2
      And nothing was written

    @LABEL-04 @fails @refusals
    Scenario Outline: a second response, another of the three: refused, a change of mind a new message (R11)
      Given cl-rv1 has said <first> to cl-vk7/181
      When I run:
        """
        <command>
        """
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it says "ALREADY_SAID: cl-vk7/181: <second>: …"
      And it exits 2
      And nothing was written

      Examples:
        | id        | first      | second     | command                                                                       |
        | LABEL-04a | questioned | accepted   | pnpm dalbo label cl-vk7/181 accepted --author cl-rv1                          |
        | LABEL-04b | accepted   | declined   | pnpm dalbo label cl-vk7/181 declined --reason "too big" --author cl-rv1       |
        | LABEL-04c | accepted   | questioned | pnpm dalbo label cl-vk7/181 questioned --reason "which head?" --author cl-rv1 |

    @LABEL-07b @fails @refusals
    Scenario: the same response with the same because: already said
      Given cl-ops1 has said declined because "not mine" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 declined --reason "not mine" --author cl-ops1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it exits 2
      And nothing was written

    @LABEL-07c @fails @refusals
    Scenario: the same response with another reason: refused, once is once (R11)
      Given cl-ops1 has said declined because "not mine" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 declined --reason "too big" --author cl-ops1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it exits 2
      And nothing was written

    @LABEL-07d @fails @refusals
    Scenario: a label that stands each, by the same agent twice: already said
      Given cl-albo1 has said observation to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 observation --author cl-albo1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it exits 2
      And nothing was written

  Rule: A status, each agent's latest standing, apart from the responses (R11)

    @LABEL-08 @fails
    Scenario: a status changed: written, both kept
      Given cl-rv1 has said status because "reading the build" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 status --reason "waiting on the reconciliation" --author cl-rv1"
      Then it exits 0
      And the stores hold 2 rowLabelled facts

    @LABEL-08b @fails @refusals
    Scenario: a status the same as the agent's standing: already said
      Given cl-rv1 has said status because "reading the build" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 status --reason "reading the build" --author cl-rv1"
      Then it refuses, ALREADY_SAID, naming cl-vk7/181
      And it exits 2
      And nothing was written

    @LABEL-08c @fails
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
