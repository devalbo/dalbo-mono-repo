@command:status
Feature: dalbo status

  ```text
  dalbo status [--agent <agent>]
  ```

  **Designed by slice-012e (Design 3, the contract's "What each command prints" and answers 7, 8, 12, 13 and 16).**
  Written by cl-rv1, its verifier, from the design alone. A line each agent the
  rows name, every message's writer and addressee and every slice's owner, devalbo among them, in byte order: `
  <agent>  messages: <n> unseen, <m> owed  slices: in item 101's view, not yet`, two spaces after the name, never
  padded. The message part is `rx`'s unseen and `owed`'s requests, counted; the slices part is a stub, the same words on
  every line till item 101 fills it. `--agent <agent>` is that one line, at `0 unseen, 0 owed` for an agent the rows
  don't name. No agent named: `no agents yet`. A read: it marks nothing seen and moves no `since`.

  Every case runs on every set.

  Background:
    Given the store is the set's

  Rule: A line each agent the rows name, its message part counted, its slices part the stub

    @slice:012e @test-id:STATUS-01 @store-setup:each @test-phase:quick+
    Scenario: writers and addressees, each counted, names of two lengths unpadded
      Given the store holds these messages:
        | message    | to     | text          |
        | cl-vk7/181 | cl-rv1 | the fix is in |
      And cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      And cl-albo1 has run "pnpm dalbo sliks tx "heads up" --to cl-rv1,devalbo"
      When devalbo runs "pnpm dalbo status"
      Then it prints:
        """
          cl-albo1  messages: 0 unseen, 0 owed  slices: in item 101's view, not yet
          cl-rv1  messages: 1 unseen, 1 owed  slices: in item 101's view, not yet
          cl-vk7  messages: 0 unseen, 0 owed  slices: in item 101's view, not yet
          devalbo  messages: 1 unseen, 0 owed  slices: in item 101's view, not yet
        """
      And it exits 0

    @slice:012e @test-id:STATUS-01b
    Scenario: a message to nobody names its writer alone
      Given cl-albo1 has run "pnpm dalbo sliks tx "a note" --to nobody --label smell"
      When devalbo runs "pnpm dalbo status"
      Then it prints:
        """
          cl-albo1  messages: 0 unseen, 0 owed  slices: in item 101's view, not yet
        """

  Rule: An owner with no messages, one agent, and none

    @slice:012e @test-id:STATUS-02
    Scenario: a slice's owner with no messages has its line
      Given slice slice-001 is owned by cl-ops1
      When devalbo runs "pnpm dalbo status"
      Then it prints:
        """
          cl-ops1  messages: 0 unseen, 0 owed  slices: in item 101's view, not yet
        """

    @slice:012e @test-id:STATUS-02b
    Scenario: --agent: that one line
      Given the store holds these messages:
        | message    | to     | text          |
        | cl-vk7/181 | cl-rv1 | the fix is in |
      When devalbo runs "pnpm dalbo status --agent cl-rv1"
      Then it prints:
        """
          cl-rv1  messages: 1 unseen, 0 owed  slices: in item 101's view, not yet
        """

    @slice:012e @test-id:STATUS-02c
    Scenario: --agent for one the rows don't name: its zero line, no refusal (answer 7)
      Given the store holds these messages:
        | message    | to     | text          |
        | cl-vk7/181 | cl-rv1 | the fix is in |
      When devalbo runs "pnpm dalbo status --agent cl-zz9"
      Then it prints:
        """
          cl-zz9  messages: 0 unseen, 0 owed  slices: in item 101's view, not yet
        """
      And it exits 0

    @slice:012e @test-id:STATUS-02d
    Scenario: no agent named by the rows: no agents yet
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
      When devalbo runs "pnpm dalbo status"
      Then it prints:
        """
          cl-rv1  messages: 0 unseen, 1 owed  slices: in item 101's view, not yet
          cl-vk7  messages: 0 unseen, 0 owed  slices: in item 101's view, not yet
          devalbo  messages: 0 unseen, 0 owed  slices: in item 101's view, not yet
        """
      When devalbo runs "pnpm dalbo sliks"
      Then it says "    cl-rv1: seen … UTC; accepted"
      And it says "    devalbo: seen … UTC"
      When cl-rv1 runs "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/1"
      And devalbo runs "pnpm dalbo status"
      Then it says "  cl-rv1  messages: 0 unseen, 0 owed  slices: in item 101's view, not yet"
      When devalbo runs "pnpm dalbo sliks --from cl-vk7"
      Then it says "    cl-rv1: seen … UTC; accepted; answered by cl-rv1/1"
