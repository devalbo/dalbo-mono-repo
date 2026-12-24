@command:pages-render
Feature: dalbo pages render

  ```text
  usage: dalbo pages render [--check] [--author AGENT]

  Every page rendered again from the rows; --check writes nothing.
  ```

  **On slice-012c's branch** (part 8; R1: devalbo, "Build it here"). Every page the JSON store's rows
  make, `slices.md`, each `slice.md` and the sliks' boxes, rendered again through the write check: a
  page already what the rows would write is left, one kept by hand (no generated line) is left and
  counted stale, and any other written; run after a template changes (devalbo, 2026-12-16: "i want
  to make sure we can regenerate rendered content somehow, in case we want to update template").
  `--check` writes nothing, names each page missing or stale, and exits 1 for any: a checkpoint's
  step before `records` is committed. A store with no JSON store has no pages, and is refused. The
  JSON store's root is the scenario's own, so a page is named by its path under it (Design 11).
  Written by cl-vk7, the builder, for cl-rv1's review.

  Background:
    Given the store is the set's

  Rule: Every page rendered again from the rows

    @slice:012c @test-id:PAGES-RENDER-01 @store-setup:with-json
    Scenario: every page current, after the writes that made them
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
        | slice-002 | two  |
      When I run "pnpm dalbo pages render --author devalbo"
      Then it prints:
        """
        0 written, 3 current
        """
      And it exits 0

    @slice:012c @test-id:PAGES-RENDER-02 @store-setup:with-json @test-phase:quick+
    Scenario: a page gone, written again
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And the page slices/slice-001/slice.md is gone
      When I run "pnpm dalbo pages render --author devalbo"
      Then it prints:
        """
          slices/slice-001/slice.md: written
        1 written, 1 current
        """
      And it exits 0
      And the page slices/slice-001/slice.md is there

    @slice:012c @test-id:PAGES-RENDER-03 @store-setup:with-json
    Scenario: a page an older template wrote, written as this one writes it
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And the page slices.md is as an older template wrote it
      When I run "pnpm dalbo pages render --author devalbo"
      Then it prints:
        """
          slices.md: written
        1 written, 1 current
        """
      And it exits 0
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it prints:
        """
        2 current
        """
      And it exits 0

    @slice:012c @test-id:PAGES-RENDER-04 @store-setup:with-json
    Scenario: a page kept by hand, left as it is
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And the page slices/slice-001/slice.md holds:
        """
        kept by hand
        """
      When I run "pnpm dalbo pages render --author devalbo"
      Then it prints:
        """
        0 written, 1 current, 1 stale
        """
      And it exits 0
      And the page slices/slice-001/slice.md holds:
        """
        kept by hand
        """

    @slice:012c @test-id:PAGES-RENDER-05 @store-setup:with-json
    Scenario: the boxes kept by hand beside a store with no slik rows, left alone
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And the page sliks/messages/by-cl-vk7/msg-1.md holds:
        """
        kept by hand
        """
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it prints:
        """
        2 current
        """
      And it exits 0
      And the page sliks/messages/by-cl-vk7/msg-1.md holds:
        """
        kept by hand
        """

  Rule: --check writes nothing, and names each page missing or stale

    @slice:012c @test-id:PAGES-RENDER-06 @store-setup:with-json
    Scenario: one page missing and one stale, each named, exit 1
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And the page slices.md is as an older template wrote it
      And the page slices/slice-001/slice.md is gone
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it prints:
        """
          slices.md: stale
          slices/slice-001/slice.md: missing
        1 missing, 1 stale, 0 current
        """
      And it exits 1
      And the page slices/slice-001/slice.md isn't there

  Rule: Refused, nothing written

    @slice:012c @test-id:PAGES-RENDER-07 @store-setup:without-json
    Scenario: a store with no JSON store
      When I run "pnpm dalbo pages render --author devalbo"
      Then it prints:
        """
        dalbo: JSON_STORE_REQUIRED: this store keeps no JSON store, and the pages are rendered from its rows
          set one up with init --root, jsonl-fs or the trio, or run it where one is
        """
      And it exits 2
      And nothing was written

  Rule: The slik pages behind a feature flag, off from the first import to the switch-over (slice-012f, answer 1)

    Written by cl-rv1, slice-012f's verifier. `config.json` in the JSON store's root, written as a file
    (answer 25); absent, every flag its default, the slik pages on (F3, held by TX-01b as it is).

    @slice:012f @test-id:PAGES-F1 @store-setup:with-json
    Scenario: the flag off: a message writes no page of its own, and the slice pages are written as before
      Given the slik pages are off
      And these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it exits 0
      And the stores hold 1 slikWritten facts
      And the page sliks/messages/by-cl-vk7/msg-1.md isn't there
      And the page slices.md is there

    @slice:012f @test-id:PAGES-F1b @store-setup:with-json
    Scenario: the flag off: --check names no slik page, even one missing
      Given cl-vk7 has run "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      And sliks/messages/by-cl-vk7/msg-1.md is deleted
      And the slik pages are off
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it exits 0
      And it doesn't say "sliks/messages/"

    @slice:012f @test-id:PAGES-F2 @store-setup:with-json
    Scenario: the flag on again: pages render writes the slik pages from the rows
      Given the slik pages are off
      And cl-vk7 has run "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      And the page sliks/messages/by-cl-vk7/msg-1.md isn't there
      And the slik pages are on
      When I run "pnpm dalbo pages render --author devalbo"
      Then it exits 0
      And sliks/messages/by-cl-vk7/msg-1.md is dalbo's page

  Rule: A config that isn't right, with no copy of a right one, refuses where slik pages render, and nowhere else (slice-012f, R11)

    @slice:012f @test-id:PAGES-F4 @store-setup:with-json
    Scenario Outline: refused, CONFIG_INVALID, where slik pages render: <case>
      Given records/config.json holds:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When cl-vk7 runs "<command>"
      Then it refuses, CONFIG_INVALID
      And the stores hold 0 slikWritten facts

      Examples:
        | case                | command                                              |
        | a message written   | pnpm dalbo sliks tx "is the head right?" --to cl-rv1 |
        | the pages checked   | pnpm dalbo pages render --check --author devalbo     |

    @slice:012f @test-id:PAGES-F4b @store-setup:with-json
    Scenario Outline: taken, the flags not read: <case>
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And records/config.json holds:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When I run "<command>"
      Then it exits 0

      Examples:
        | case                                | command                                                            |
        | a write that renders no slik page   | pnpm dalbo slice set slice-001 --state building --author devalbo |
        | a read                              | pnpm dalbo slices --author devalbo                                 |
