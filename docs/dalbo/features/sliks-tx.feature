@command:sliks-tx
Feature: dalbo sliks tx

  ```text
  dalbo sliks tx (<text> | --file <path>) --to <agent>[,<agent>]|nobody [--re <slik>]… [--supersedes <slik>]
    [--about <reference>] [--label <label>] [--for-the-record | --asks]
  ```

  **Designed by slice-012d (Design 1, the contract's "What each command prints" and answers 4, 5 and 9).** Written by cl-rv1, its verifier, from the design alone. A message is written all or none:
  its `slikWritten`, a `slikAddressedTo` for each agent, a `slikRelatesTo` for each `--re` and `--supersedes`, and its
  labels at entry. Then it prints its header line, its page's path where the store has a JSON store, and `poll <agent>`
  for each agent it's to. Its number is its writer's highest plus one. To one agent it's direct, and a request unless it
  answers something (`--re` without `--asks`) or is `--for-the-record`; to two or more it's a group message, never a
  request; to nobody, a note. Each refusal is `dalbo: <CODE>: <why>` on stdout, exit 2, nothing written, the first in
  Design 1's order alone.

  Every case runs on every set, but for what a page on disk shows (`@store-setup:with-json`) and the header and lines where no
  page is kept (`@store-setup:without-json`). Each is set up by slice-012c's `Given the store holds these messages:` or by `tx`
  runs of its own, never by the two-agent fixture (A7).

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message    | to     | text            |
      | cl-vk7/181 | cl-rv1 | the fix is in   |
      | cl-rv1/90  | cl-vk7 | which head?     |

  Rule: A message is written, numbered next, and says where it went

    @slice:012d @test-id:TX-01 @store-setup:without-json
    Scenario: a message to one agent, where no page is kept
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it prints:
        """
        cl-vk7 → cl-rv1 @ … UTC [msg 182]: is the head right?
          poll cl-rv1
        """
      And it exits 0
      And the stores hold 3 slikWritten facts
      And the stores hold 3 slikAddressedTo facts

    @slice:012d @test-id:TX-01b @store-setup:with-json @test-phase:quick+
    Scenario: a message to one agent, its page written and named
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it prints:
        """
        cl-vk7 → cl-rv1 @ … UTC [msg 182]: is the head right?
          sliks/messages/by-cl-vk7/msg-182.md on records
          poll cl-rv1
        """
      And it exits 0
      And sliks/messages/by-cl-vk7/msg-182.md is dalbo's page
      And sliks/messages/by-cl-vk7/msg-182.md has a line with "cl-vk7 → " and "msg 182" and "is the head right?"

    @slice:012d @test-id:TX-01c
    Scenario: a writer's first message is numbered 1
      When cl-ops1 runs "pnpm dalbo sliks tx "the daily is out" --to cl-rv1"
      Then it says "cl-ops1 → cl-rv1 @ … UTC [msg 1]: the daily is out"
      And it exits 0

    @slice:012d @test-id:TX-02 @store-setup:each
    Scenario: to two agents, a poll line each
      When cl-vk7 runs "pnpm dalbo sliks tx "the build is merged" --to cl-rv1,cl-albo1"
      Then it says "cl-vk7 → cl-rv1, cl-albo1 @ … UTC [msg 182]: the build is merged"
      And it says "  poll cl-rv1"
      And it says "  poll cl-albo1"
      And it exits 0
      And the stores hold 4 slikAddressedTo facts

    @slice:012d @test-id:TX-02b
    Scenario: to nobody, no poll line
      When cl-vk7 runs "pnpm dalbo sliks tx "a note to self" --to nobody"
      Then it says "cl-vk7 → nobody @ … UTC [msg 182]: a note to self"
      And it exits 0
      And no line it prints starts "  poll "
      And the stores hold 2 slikAddressedTo facts

  Rule: A direct message is a request unless it answers or is for the record

    @slice:012d @test-id:TX-03
    Scenario Outline: <case>
      When cl-vk7 runs "<command>"
      Then it exits 0
      And cl-vk7/182 <is> labelled request

      Examples:
        | case                                       | command                                                                     | is    |
        | a direct message is a request              | pnpm dalbo sliks tx "please review" --to cl-rv1                             | is    |
        | --for-the-record isn't                     | pnpm dalbo sliks tx "fyi" --to cl-rv1 --for-the-record                      | isn't |
        | an answer isn't                            | pnpm dalbo sliks tx "yes, that head" --to cl-rv1 --re cl-rv1/90             | isn't |
        | an answer with --asks is                   | pnpm dalbo sliks tx "yes; and you?" --to cl-rv1 --re cl-rv1/90 --asks       | is    |
        | a group message isn't                      | pnpm dalbo sliks tx "merged" --to cl-rv1,cl-albo1                           | isn't |
        | a note to nobody isn't                     | pnpm dalbo sliks tx "a note" --to nobody                                    | isn't |

  Rule: --re and --supersedes, by id or by writer and number, each a relation; the old message stays

    @slice:012d @test-id:TX-06
    Scenario: --re by writer and number
      When cl-vk7 runs "pnpm dalbo sliks tx "yes, that head" --to cl-rv1 --re cl-rv1/90"
      Then it says "cl-vk7 → cl-rv1 @ … UTC [msg 182, re cl-rv1 msg 90]: yes, that head"
      And it exits 0
      And cl-vk7/182 relates to cl-rv1/90 as re

    @slice:012d @test-id:TX-06b
    Scenario: --re by the message's id, as the import above gives it (cl-rv1/90, its second row)
      When cl-vk7 runs "pnpm dalbo sliks tx "yes, that head" --to cl-rv1 --re slik1AAAAAAAAAAAAAAAAA"
      Then it exits 0
      And cl-vk7/182 relates to cl-rv1/90 as re

    @slice:012d @test-id:TX-06c
    Scenario: --supersedes keeps the old message
      When cl-vk7 runs "pnpm dalbo sliks tx "the fix is in, at 2a" --to cl-rv1 --supersedes cl-vk7/181"
      Then it says "cl-vk7 → cl-rv1 @ … UTC [msg 182, supersedes cl-vk7 msg 181]: the fix is in, at 2a"
      And it exits 0
      And cl-vk7/182 relates to cl-vk7/181 as supersedes
      And the stores hold 3 slikWritten facts

  Rule: A writer's box must be all in the store

    @slice:012d @test-id:TX-07
    Scenario: no box under the root, or none at all: taken
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it exits 0

    @slice:012d @test-id:TX-07b @store-setup:with-json
    Scenario: a message file in the writer's box with no row: refused
      Given the page sliks/messages/by-cl-vk7/msg-7.md holds:
        """
        cl-vk7 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 7]: written by hand
        """
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it refuses, BOX_NOT_IMPORTED, naming cl-vk7
      And it prints:
        """
        dalbo: BOX_NOT_IMPORTED: cl-vk7's box holds msg-7.md, and the store has no row for it
          its messages are imported first (slice-012f)
        """
      And the stores hold 2 slikWritten facts

    @slice:012d @test-id:TX-07c @store-setup:with-json
    Scenario: every message file in the box has its row: taken
      When cl-vk7 runs "pnpm dalbo pages render"
      And cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it exits 0

    @slice:012e @test-id:TX-07d @store-setup:with-json
    Scenario: a message file in another agent's box with no row: refused too (slice-012e, answer 9)
      Given the page sliks/messages/by-cl-albo1/msg-3.md holds:
        """
        cl-albo1 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 3]: written by hand
        """
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it refuses, BOX_NOT_IMPORTED, naming cl-albo1
      And it prints:
        """
        dalbo: BOX_NOT_IMPORTED: cl-albo1's box holds msg-3.md, and the store has no row for it
          its messages are imported first (slice-012f)
        """
      And the stores hold 2 slikWritten facts

  Rule: --label, one of the four, adds to the request rule

    @slice:012d @test-id:TX-08
    Scenario Outline: --label <label> <case>
      When cl-vk7 runs "<command>"
      Then it exits 0
      And cl-vk7/182 is labelled <label>
      And cl-vk7/182 <is> labelled request

      Examples:
        | label   | case                       | command                                                                          | is    |
        | nit     | to one agent, a request    | pnpm dalbo sliks tx "a typo" --to cl-rv1 --label nit                             | is    |
        | smell   | to nobody, owing nothing   | pnpm dalbo sliks tx "long file" --to nobody --label smell                       | isn't |
        | wish    | to two, a group message    | pnpm dalbo sliks tx "a poll hook" --to cl-rv1,cl-albo1 --label wish             | isn't |
        | finding | for the record             | pnpm dalbo sliks tx "seen once" --to cl-rv1 --label finding --for-the-record    | isn't |

  Rule: To several with --asks, a direct request to each

    @slice:012d @test-id:TX-09
    Scenario: --asks to two sends two messages, each naming the other
      When cl-vk7 runs "pnpm dalbo sliks tx "please approve" --to cl-rv1,cl-albo1 --asks"
      Then its first line is "cl-vk7 → cl-rv1 @ … UTC [msg 182, also asked of cl-albo1]: please approve"
      And it says "cl-vk7 → cl-albo1 @ … UTC [msg 183, also asked of cl-rv1]: please approve"
      And it says "  poll cl-rv1"
      And it says "  poll cl-albo1"
      And it exits 0
      And cl-vk7/182 is labelled request
      And cl-vk7/183 is labelled request

  Rule: Each refusal writes nothing, the first of Design 1's order named alone

    @slice:012d @test-id:TX-04
    Scenario Outline: refused, <code>: <case>
      When cl-vk7 runs:
        """
        <command>
        """
      Then it refuses, <code>
      And it prints:
        """
        dalbo: <code>: <why>
        """
      And the stores hold 2 slikWritten facts

      Examples:
        | case                     | command                                                           | code           | why                                                                |
        | no text                  | pnpm dalbo sliks tx "" --to cl-rv1                                | TEXT_REQUIRED  | no text: give it, or --file                                        |
        | to its own writer        | pnpm dalbo sliks tx "hello me" --to cl-vk7                        | TX_TO_SELF     | cl-vk7 sends to others, never to itself                            |
        | --asks to nobody         | pnpm dalbo sliks tx "anyone?" --to nobody --asks                  | ASKS_NOBODY    | --asks asks somebody: give --to the agents asked                   |
        | --re naming no message   | pnpm dalbo sliks tx "yes" --to cl-rv1 --re cl-rv1/999             | SLIK_NOT_FOUND | no message cl-rv1/999 in the store                                 |
        | --supersedes naming none | pnpm dalbo sliks tx "again" --to cl-rv1 --supersedes cl-vk7/999   | SLIK_NOT_FOUND | no message cl-vk7/999 in the store                                 |
        | --supersedes another's   | pnpm dalbo sliks tx "mine now" --to cl-rv1 --supersedes cl-rv1/90 | SLIK_NOT_YOURS | cl-rv1/90 is cl-rv1's: a message supersedes its writer's own alone |

    @slice:012d @test-id:TX-04i
    Scenario Outline: refused, <code>: <case>
      When cl-vk7 runs:
        """
        <command>
        """
      Then it refuses, <code>
      And it prints:
        """
        dalbo: <code>: <why>
          <todo>
        """
      And the stores hold 2 slikWritten facts

      Examples:
        | case                        | command                                                | code               | why                                                                         | todo                                                                                                                                                                                                                                                                                                                                         |
        | a label not in the list     | pnpm dalbo sliks tx "hm" --to cl-rv1 --label pondering | LABEL_UNKNOWN      | pondering: it isn't one of the repo's labels                                | give one of observation, comment, decision, status, belief, low-risk, medium-risk, high-risk, picked-up, landed, folded-into-another-slice, parked, waiting-on-a-dependency, request, finding, nit, smell, process-smell, code-smell, brittleness-smell, hole, gap, mismatch, wish, upstream-issue, migrated, accepted, declined, questioned |
        | a label not one of the four | pnpm dalbo sliks tx "ok" --to cl-rv1 --label accepted  | LABEL_NOT_AT_ENTRY | accepted isn't said as a message is written: give nit, smell, wish, finding | another wanted is a wish                                                                                                                                                                                                                                                                                                                     |

    @slice:012f @test-id:TX-04h
    Scenario Outline: nobody with another, a usage error: --to <to> refused, VALUE_INVALID (slice-012f, item 189)
      When cl-vk7 runs "pnpm dalbo sliks tx "to all" --to <to>"
      Then it refuses, VALUE_INVALID, naming --to
      And it prints:
        """
        dalbo: VALUE_INVALID: --to: <to> can't be read as AGENTS
          nobody isn't an agent: name one
        """
      And the stores hold 2 slikWritten facts
      And the stores hold 2 slikAddressedTo facts

      Examples:
        | to                     |
        | nobody,cl-rv1          |
        | cl-rv1,nobody          |
        | cl-rv1,nobody,devalbo  |

    @slice:012d @test-id:TX-04b
    Scenario: refused, TEXT_TOO_LONG, from --file: its length in code points, with commas
      Given a file long.md holds 64,001 characters
      When cl-vk7 runs "pnpm dalbo sliks tx --file long.md --to cl-rv1"
      Then it refuses, TEXT_TOO_LONG
      And it says "TEXT_TOO_LONG: the text is 64,001 characters, over 64,000"
      And the stores hold 2 slikWritten facts

    @slice:012d @test-id:TX-04e
    Scenario: a --file at 64,000 characters, taken
      Given a file long.md holds 64,000 characters
      When cl-vk7 runs "pnpm dalbo sliks tx --file long.md --to cl-rv1"
      Then it exits 0
      And the stores hold 3 slikWritten facts

    @slice:012d @test-id:TX-04f
    Scenario: a typed text over 8,000: COMMAND_TOO_LONG, as every command line is
      When cl-vk7 sends a text of 8,001 characters to cl-rv1
      Then it refuses, COMMAND_TOO_LONG
      And it prints:
        """
        dalbo: COMMAND_TOO_LONG: the command is 8,028 characters, and the most is 8,000
          nothing was run: give a shorter one, or put what's long in a file, and say where
        """
      And the stores hold 2 slikWritten facts

    @slice:012d @test-id:TX-04g
    Scenario: a --file that isn't there: TEXT_REQUIRED
      When cl-vk7 runs "pnpm dalbo sliks tx --file missing.md --to cl-rv1"
      Then it refuses, TEXT_REQUIRED
      And it says "TEXT_REQUIRED: no text: no file at …missing.md"
      And the stores hold 2 slikWritten facts

    @slice:012d @test-id:TX-04d
    Scenario: --asks with --for-the-record, a usage error, as dalbo's parser says it for any two options
      When cl-vk7 runs "pnpm dalbo sliks tx "both?" --to cl-rv1 --asks --for-the-record"
      Then it says "…--asks… and …--for-the-record… cannot be used together."
      And it exits 2
      And the stores hold 2 slikWritten facts

    @slice:012d @test-id:TX-10
    Scenario Outline: wrong two ways, the first of the order named alone: <case>
      When cl-vk7 runs:
        """
        <command>
        """
      Then it refuses, <first>
      And it doesn't say "<second>"

      Examples:
        | case                                   | command                                                                 | first          | second             |
        | no text, and to itself                 | pnpm dalbo sliks tx "" --to cl-vk7                                       | TEXT_REQUIRED  | TX_TO_SELF         |
        | to itself, and a label not in the list | pnpm dalbo sliks tx "hi" --to cl-vk7 --label pondering                   | TX_TO_SELF     | LABEL_UNKNOWN      |
        | --re naming none, and a bad label      | pnpm dalbo sliks tx "yes" --to cl-rv1 --re cl-rv1/999 --label accepted   | SLIK_NOT_FOUND | LABEL_NOT_AT_ENTRY |

  Rule: --about a slice or a message: the whole message highlighted about it (answer 19)

    @slice:012d @test-id:TX-11
    Scenario: --about a slice, with a label
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When cl-vk7 runs "pnpm dalbo sliks tx "the plan's Done when is vague" --to nobody --about slice-001 --label smell"
      Then it exits 0
      And cl-vk7/182 is highlighted whole about slice-001
      And cl-vk7/182 is labelled smell

    @slice:012d @test-id:TX-11b
    Scenario: --about a message
      When cl-vk7 runs "pnpm dalbo sliks tx "see this one" --to cl-rv1 --about cl-rv1/90"
      Then it exits 0
      And cl-vk7/182 is highlighted whole about cl-rv1/90

    @slice:012d @test-id:TX-11c
    Scenario Outline: --about, refused, <code>: <case>
      When cl-vk7 runs "pnpm dalbo sliks tx "about it" --to cl-rv1 --about <reference>"
      Then it refuses, <code>, naming <reference>
      And it prints:
        """
        dalbo: <code>: <why>
        """
      And the stores hold 2 slikWritten facts
      And the stores hold 0 slikHighlighted facts

      Examples:
        | case                | reference  | code            | why                                |
        | a slice it hasn't   | slice-999  | SLICE_NOT_FOUND | no slice slice-999 in the store    |
        | a message it hasn't | cl-rv1/999 | SLIK_NOT_FOUND  | no message cl-rv1/999 in the store |

    @slice:012d @test-id:TX-11d
    Scenario Outline: --about, refused, <code>: <case>
      When cl-vk7 runs "pnpm dalbo sliks tx "about it" --to cl-rv1 --about <reference>"
      Then it refuses, <code>, naming <reference>
      And it prints:
        """
        dalbo: <code>: <why>
          <todo>
        """
      And the stores hold 2 slikWritten facts
      And the stores hold 0 slikHighlighted facts

      Examples:
        | case                | reference  | code              | why                                                                      | todo                             |
        | any other reference | src/cli.ts | REFERENCE_NOT_YET | src/cli.ts isn't a slice or a message's writer and number, as cl-vk7/181 | other references wait on item 27 |
