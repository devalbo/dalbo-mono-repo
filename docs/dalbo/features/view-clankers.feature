@command:view-clankers
Feature: dalbo view clankers

  ```text
  dalbo view clankers [--author <agent>] [--relay URL]
  ```

  **slice-046c's contract.** Written by cl-vk7 from its design; what the design leaves open is said as cl-rv1 built it.

  Every clanker, and whom to poll: a line each, whoever most needs it first. It's read from the commands each has run, those
  not in the store yet among them, and from its messages. `never` is one that hasn't polled, `-` is dalbo knowing there's
  nothing. A clanker is an agent whose name begins `cl-`. `dalbo status` [gives it too](status.feature). Nothing is written,
  and git is asked nothing. [Every command](common.feature) holds too.

  Each command here is run at a time the scenario gives, on 2026-12-24 where it gives no day, so what's printed is the same
  however slow the machine is.

  Background:
    Given the store is the set's

  Rule: Each clanker, once, with its times and what it hasn't read

    @slice:046c @test-id:CLAN-01 @store-setup:each @test-phase:quick+
    Scenario: Seeing who hasn't read what, before I decide whom to poll

      Given these slices have been added:
        | slice     | name  | parent |
        | slice-001 | first |        |
      And slice-001 is building
      And at 09:45 cl-vk7 ran "pnpm dalbo poll --self"
      And at 09:48 cl-rv1 ran "pnpm dalbo poll --self"
      And at 09:55 cl-vk7 ran "pnpm dalbo sliks tx "it's ready" --to cl-rv1 --about slice-001"
      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-rv1   12 min       1       12 min              -
        cl-vk7   15 min       0       5 min               slice-001, building
        """
      And it exits 0
      And nothing was written

    @slice:046c @test-id:CLAN-02a
    Scenario: How long ago, from this minute to days

      Given at 10:00 cl-aa1 ran "pnpm dalbo poll --self"
      And at 09:01 cl-bb1 ran "pnpm dalbo poll --self"
      And at 06:55 cl-cc1 ran "pnpm dalbo poll --self"
      And at 09:59 on 2026-12-23 cl-dd1 ran "pnpm dalbo poll --self"
      And at 09:59 on 2026-12-22 cl-ee1 ran "pnpm dalbo poll --self"
      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-ee1   2 days       0       2 days              -
        cl-dd1   1 day        0       1 day               -
        cl-cc1   3 h 5 min    0       3 h 5 min           -
        cl-bb1   59 min       0       59 min              -
        cl-aa1   0 min        0       0 min               -
        """
      And it exits 0

    @slice:046c @test-id:CLAN-02b
    Scenario: What each last wrote about is its last message's, and a slice may have no state

      cl-rv1's last message names no slice, so what the one before it was about isn't shown.

      Given these slices have been added:
        | slice     | name  | parent |
        | slice-001 | first |        |
      And at 09:40 cl-rv1 ran "pnpm dalbo sliks tx "it's ready" --to devalbo --about slice-001"
      And at 09:50 cl-rv1 ran "pnpm dalbo sliks tx "a word" --to devalbo"
      And at 09:50 cl-vk7 ran "pnpm dalbo sliks tx "it's ready" --to devalbo --about slice-001"
      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-rv1   never        0       10 min              -
        cl-vk7   never        0       10 min              slice-001
        """
      And it exits 0

  Rule: Whoever most needs a poll is first

    @slice:046c @test-id:CLAN-03
    Scenario: Polling down the list, from the top

      Those with something unread come first, one that never polled before the rest; then those with nothing. In each, the longest since a poll is first.

      Given at 08:00 cl-aa1 ran "pnpm dalbo poll --self"
      And at 08:30 cl-bb1 ran "pnpm dalbo poll --self"
      And at 09:00 cl-cc1 ran "pnpm dalbo poll --self"
      And at 09:30 cl-dd1 ran "pnpm dalbo poll --self"
      And at 09:40 cl-dd1 ran "pnpm dalbo sliks tx "for you" --to cl-cc1,cl-bb1,cl-ee1"
      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-ee1   never        1       -                   -
        cl-bb1   1 h 30 min   1       1 h 30 min          -
        cl-cc1   1 h 0 min    1       1 h 0 min           -
        cl-aa1   2 h 0 min    0       2 h 0 min           -
        cl-dd1   30 min       0       20 min              -
        """
      And it exits 0

  Rule: What counts as a poll, and as doing something

    @slice:046c @test-id:CLAN-04
    Scenario: A poll that found nothing counts at once

      It wrote nothing to the store, and I've just had it done: I'm not sent back to that clanker.

      Given at 09:00 cl-rv1 ran "pnpm dalbo poll --self"
      And at 09:58 cl-rv1 ran "pnpm dalbo poll --self"
      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-rv1   2 min        0       2 min               -
        """
      And it exits 0

    @slice:046c @test-id:CLAN-05
    Scenario: A hook's check isn't the clanker's doing

      The hook runs poll --check at each prompt, and marks nothing seen. A command signed as the clanker is its own.

      Given at 09:00 cl-rv1 ran "pnpm dalbo poll --self"
      And at 09:30 cl-rv1 ran "pnpm dalbo slices"
      And at 09:59 cl-rv1 ran "pnpm dalbo poll --self --check"
      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-rv1   1 h 0 min    0       30 min              -
        """
      And it exits 0

  Rule: Who's shown

    @slice:046c @test-id:CLAN-06a
    Scenario: A new clanker nobody has polled yet

      Given at 09:50 devalbo ran "pnpm dalbo sliks tx "welcome" --to cl-new1"
      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-new1  never        1       -                   -
        """
      And it exits 0

    @slice:046c @test-id:CLAN-06b
    Scenario: A name no longer used drops off after 7 days, and a person is never there

      cl-old1 did nothing for longer, and a message to it is as old. cl-edge1 is there on its last day.

      Given at 09:59 on 2026-12-17 cl-old1 ran "pnpm dalbo poll --self"
      And at 09:59 on 2026-12-17 devalbo ran "pnpm dalbo sliks tx "still there?" --to cl-old1"
      And at 10:00 on 2026-12-17 cl-edge1 ran "pnpm dalbo poll --self"
      And at 09:50 cl-rv1 ran "pnpm dalbo sliks tx "for you" --to devalbo"
      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        CLANKER   LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
        cl-rv1    never        0       10 min              -
        cl-edge1  7 days       0       7 days              -
        """
      And it exits 0

    @slice:046c @test-id:CLAN-06c
    Scenario: A repo no clanker has worked in yet

      When at 10:00 devalbo runs "pnpm dalbo view clankers"
      Then it prints:
        """
        no agents yet
        """
      And it exits 0
