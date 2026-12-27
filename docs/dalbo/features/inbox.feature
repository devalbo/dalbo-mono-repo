@command:inbox
Feature: dalbo inbox --unread

  ```text
  dalbo inbox --unread
  ```

  **Designed by slice-012e (Design 1, the contract's "What each command prints" and answers 8 and 13).** Written by
  cl-rv1, its verifier, from the design alone. Every agent with a message to it
  not yet seen, a line each, by agent name in byte order: `  <agent>: <n> unseen, the oldest <writer>/<N> @ <time>`,
  the oldest by the time it was written, then writer, then number; or `nothing unseen`. Its unseen is `rx`'s and
  `poll`'s, the same messages. It takes no agent, so it can be run in devalbo's own shell, and a bare `inbox` is a usage
  error naming `--unread`. A read: it marks nothing seen and moves no `since`.

  Every case runs on every set. The table's messages are written a second apart, from Dec 20 14:00:00 UTC.

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message     | to              | text          |
      | cl-vk7/181  | cl-rv1          | the fix is in |
      | cl-albo1/90 | cl-vk7          | merge it      |
      | cl-vk7/182  | cl-rv1, devalbo | heads up      |

  Rule: A line each agent with unseen messages, by name

    @slice:012e @test-id:INBOX-01 @store-setup:each @test-phase:quick+
    Scenario: three agents, each its count and its oldest, in byte order
      When devalbo runs "pnpm dalbo inbox --unread"
      Then it prints:
        """
          cl-rv1: 2 unseen, the oldest cl-vk7/181 @ Dec 20 14:00:00 UTC
          cl-vk7: 1 unseen, the oldest cl-albo1/90 @ Dec 20 14:00:01 UTC
          devalbo: 1 unseen, the oldest cl-vk7/182 @ Dec 20 14:00:02 UTC
        """
      And it exits 0

    @slice:012e @test-id:INBOX-01b
    Scenario: an agent that has seen its messages has no line; the others keep theirs
      Given cl-rv1 has run sliks rx
      When devalbo runs "pnpm dalbo inbox --unread"
      Then it prints:
        """
          cl-vk7: 1 unseen, the oldest cl-albo1/90 @ Dec 20 14:00:01 UTC
          devalbo: 1 unseen, the oldest cl-vk7/182 @ Dec 20 14:00:02 UTC
        """

    @slice:012e @test-id:INBOX-01c
    Scenario: seen by all: nothing unseen
      Given cl-rv1 has run sliks rx
      And cl-vk7 has run sliks rx
      And devalbo has run "pnpm dalbo sliks rx devalbo --author devalbo"
      When devalbo runs "pnpm dalbo inbox --unread"
      Then it prints:
        """
        nothing unseen
        """
      And it exits 0

    @slice:012e @test-id:INBOX-01d
    Scenario: a new message counted, the oldest unmoved
      Given cl-albo1 has run "pnpm dalbo sliks tx "and this" --to cl-rv1"
      When devalbo runs "pnpm dalbo inbox --unread"
      Then it says "  cl-rv1: 3 unseen, the oldest cl-vk7/181 @ Dec 20 14:00:00 UTC"

    @slice:012e @test-id:INBOX-01e
    Scenario: a message to nobody gives nobody a line
      Given cl-rv1 has run sliks rx
      And cl-vk7 has run sliks rx
      And devalbo has run "pnpm dalbo sliks rx devalbo --author devalbo"
      And cl-albo1 has run "pnpm dalbo sliks tx "a note" --to nobody --label smell"
      When devalbo runs "pnpm dalbo inbox --unread"
      Then it prints:
        """
        nothing unseen
        """

  Rule: --unread is asked for, and nothing is written

    @slice:012e @test-id:INBOX-02
    Scenario: a bare inbox is a usage error naming --unread
      When devalbo runs "pnpm dalbo inbox"
      Then it exits 2
      And its first line is "…--unread…"
      And nothing is marked seen

    @slice:012e @test-id:INBOX-02b
    Scenario: --unread marks nothing seen: rx after it finds the same news
      When cl-rv1 runs "pnpm dalbo inbox --unread"
      Then it exits 0
      And nothing is marked seen
      When cl-rv1 runs "pnpm dalbo sliks rx --self"
      Then it says "pong: 2 new"
