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

    @PAGES-01 @json-store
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

    @PAGES-02 @json-store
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

    @PAGES-03 @json-store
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

    @PAGES-04 @json-store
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

    @PAGES-05 @json-store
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

    @PAGES-06 @json-store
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

    @PAGES-07 @no-json-store
    Scenario: a store with no JSON store
      When I run "pnpm dalbo pages render --author devalbo"
      Then it prints:
        """
        dalbo: JSON_STORE_REQUIRED: this store keeps no JSON store, and the pages are rendered from its rows
          set one up with init --root, jsonl-fs or the trio, or run it where one is
        """
      And it exits 2
      And nothing was written
