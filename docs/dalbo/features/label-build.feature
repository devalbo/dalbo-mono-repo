@command:label
Feature: dalbo label

  ```text
  usage: dalbo label [--reason TEXT] [--author AGENT] [--relay URL] SLIK LABEL

  One more thing a message is, from the repo's list.
  ```

  **On slice-012c's branch** (part 9; Design 1 and 7; R10). One `rowLabelled` on a message, named by its
  writer and number (`cl-vk7/181`), after every rule its label's definition has: on the repo's list, the
  message there, who may give it (a response, only an agent the message is to), and its reason, by
  `--reason` (`declined` needs one, `questioned` may have one, `accepted` takes none; devalbo: "(a)
  --reason, rules as designed"). `--because` is the run's, as every command's. An agent responds once, any
  second response said already (R11: a change of mind is a new message re it); any other label, the same
  label and reason again. Its message's page is rendered again by the write. No command writes a message
  yet, so each scenario's is brought in by `facts import`. Written by cl-vk7, the builder, for cl-rv1's
  review.

  Background:
    Given the store is the set's
    And the store hasn't been set up
    And msgs.zip is an export holding cl-vk7's msg 181, to cl-rv1
    And msgs.zip has been imported into the set's store

  Rule: A message labelled

    @slice:012c @test-id:LABEL-BUILD-01
    Scenario: a response by an agent the message is to, with its reason
      When I run:
        """
        pnpm dalbo label cl-vk7/181 declined --reason "not mine" --author cl-rv1
        """
      Then it prints:
        """
        dalbo: cl-vk7/181 labelled declined … to {{store}}
        """
      And it exits 0
      And the stores hold 1 rowLabelled facts

    @slice:012c @test-id:LABEL-BUILD-02
    Scenario: the run's reason, --because, kept apart from the label's
      When I run:
        """
        pnpm dalbo label cl-vk7/181 accepted --because "re cl-vk7 msg 181" --author cl-rv1
        """
      Then it prints:
        """
        dalbo: cl-vk7/181 labelled accepted … to {{store}}
        """
      And it exits 0

    @slice:012c @test-id:LABEL-BUILD-03
    Scenario: one response an agent, a second refused, the same or another (R11)
      Given I run "pnpm dalbo label cl-vk7/181 questioned --author cl-rv1"
      When I run "pnpm dalbo label cl-vk7/181 accepted --author cl-rv1"
      Then it prints:
        """
        dalbo: ALREADY_SAID: cl-vk7/181: accepted: cl-rv1 has responded already, questioned; a change of mind is a new message re it
        """
      And it exits 2
      When I run "pnpm dalbo label cl-vk7/181 questioned --author cl-rv1"
      Then it refuses, ALREADY_SAID
      And it says "ALREADY_SAID: cl-vk7/181: questioned: cl-rv1 has responded already, questioned; a change of mind is a new message re it"
      And the stores hold 1 rowLabelled facts

    @slice:012c @test-id:LABEL-BUILD-04 @store-setup:with-json
    Scenario: the message's page, rendered again, says the response
      When I run "pnpm dalbo label cl-vk7/181 declined --reason "not mine" --author cl-rv1"
      Then it exits 0
      And the page sliks/messages/by-cl-vk7/msg-181.md has a line ending "cl-rv1: not seen; declined: not mine"

  Rule: Refused, nothing written

    Scenario Outline: refused: <case>
      When I run:
        """
        <command>
        """
      Then it prints:
        """
        dalbo: <says>
          <todo>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id       | case                       | command                                                          | says                                                                                   | todo                                                     |
        | LABEL-05 | a reference not a message  | pnpm dalbo label slice-001 accepted --author cl-rv1              | REFERENCE_NOT_YET: slice-001 isn't a message's reference, its writer and number, as cl-vk7/181 | a label on any other row waits on item 27: label a message |
        | LABEL-06 | no such message            | pnpm dalbo label cl-vk7/182 accepted --author cl-rv1             | SLIK_UNKNOWN: no message cl-vk7/182 in the store                                       | name one by its writer and number, as its page does      |

    Scenario Outline: refused by its label's rules: <case>
      When I run:
        """
        <command>
        """
      Then it prints:
        """
        dalbo: <says>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id       | case                         | command                                                           | says                                                                                 |
        | LABEL-07 | a response by another agent  | pnpm dalbo label cl-vk7/181 accepted --author cl-albo1            | LABEL_NOT_YOURS: cl-vk7/181: accepted: only an agent the message is to gives it, and cl-albo1 isn't one |
        | LABEL-08 | a decline with no reason     | pnpm dalbo label cl-vk7/181 declined --author cl-rv1              | REASON_NEEDED: cl-vk7/181: declined: it needs a reason: say why                       |
        | LABEL-09 | an accept with a reason      | pnpm dalbo label cl-vk7/181 accepted --reason "fine" --author cl-rv1 | REASON_NOT_TAKEN: cl-vk7/181: accepted: it takes no reason: give it without one     |

    @slice:012c @test-id:LABEL-10
    Scenario: a label off the repo's list
      When I run "pnpm dalbo label cl-vk7/181 bogus --author cl-rv1"
      Then it refuses, LABEL_UNKNOWN, naming bogus
      And nothing was written
