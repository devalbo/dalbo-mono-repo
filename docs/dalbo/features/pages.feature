@command:pages-render
Feature: the pages dalbo renders, and pages render

  ```text
  dalbo pages render [--check] --author <agent>
  ```

  **Designed and built by slice-012c (Design 2, Design 7).** Written by cl-rv1, its
  verifier, from the design alone. The JSON store's pages are five kinds, each rendered from the rows alone: `slices.md`,
  each slice's `slice.md`, each message's `by-<writer>/msg-<N>.md`, each agent's `inbox.md` and each writer's
  `to-<agent>.md`, the sliks' under `sliks/messages/`. A write renders exactly its fact type's pages; dalbo writes no
  path that isn't one of them, nor a file there without its generated line. `pages render` renders every page again,
  `--check` writing nothing (cl-albo1 msg 459, 5). Its lines are each page written, or with `--check` each missing or
  stale, `  <path>: <found>`, sorted by path; then the counts: `<N> written, <M> current`, with `, <K> stale` where a
  page kept by hand was left; with `--check`, the missing and stale counts where there are any, then `<M> current`,
  exit 1 for any missing or stale. A store with no JSON store is refused, `JSON_STORE_REQUIRED`, exit 2 (cl-albo1
  msg 511).

  They run where there's a JSON store, its own set and the trio's (`@store-setup:with-json`), the messages put in by `facts import`
  (R9, cl-albo1 msg 477). PAGES-04 and PAGES-05 fail today only at the messages' import, the JSON store's
  being R9's; 05 first sees the message's page there, so it can't hold with nothing to look at.

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message    | to              | text          |
      | cl-vk7/181 | cl-rv1, cl-ops1 | the fix is in |

  Rule: A message's pages, rendered from its rows

    @slice:012c @test-id:PAGES-01 @store-setup:with-json
    Scenario: a message's page, and its writer's indexes
      When I run "pnpm dalbo pages render --author devalbo"
      Then it exits 0
      And sliks/messages/by-cl-vk7/msg-181.md is dalbo's page
      And sliks/messages/by-cl-vk7/msg-181.md has a line with "cl-vk7 → " and "msg 181" and "the fix is in"
      And sliks/messages/by-cl-vk7/msg-181.md has a line with "cl-rv1: not seen"
      And sliks/messages/by-cl-vk7/msg-181.md has a line with "cl-ops1: not seen"
      And sliks/messages/by-cl-vk7/to-cl-rv1.md is dalbo's page
      And sliks/messages/by-cl-vk7/to-cl-rv1.md has a line with "181" and "the fix is in"
      And sliks/messages/by-cl-vk7/to-cl-ops1.md has a line with "181" and "the fix is in"
      And every page passes the formatter

    @slice:012c @test-id:PAGES-02 @store-setup:with-json
    Scenario: a response shows on the message's page, and touches only it
      When I run "pnpm dalbo label cl-vk7/181 declined --reason "not mine" --author cl-ops1", noting the pages
      Then it exits 0
      And only these pages changed:
        | page                                |
        | sliks/messages/by-cl-vk7/msg-181.md |
      And sliks/messages/by-cl-vk7/msg-181.md has a line with "cl-ops1:" and "declined: not mine"
      And sliks/messages/by-cl-vk7/msg-181.md has a line with "cl-rv1: not seen"
      And every page passes the formatter

    @slice:012c @test-id:PAGES-03 @store-setup:with-json
    Scenario: an agent's one response stands on the page, a second refused leaving it (R11)
      Given cl-rv1 has said questioned because "which head?" to cl-vk7/181
      When I run "pnpm dalbo label cl-vk7/181 accepted --author cl-rv1", noting the pages
      Then it exits 2
      And no page changed
      And sliks/messages/by-cl-vk7/msg-181.md has a line with "cl-rv1:" and "questioned: which head?"

    @slice:012c @test-id:PAGES-04 @store-setup:with-json
    Scenario: a slice's write touches only the slice's pages
      When I run "pnpm dalbo slice add --name "first" --author devalbo", noting the pages
      Then it exits 0
      And only these pages changed:
        | page                      |
        | slices.md                 |
        | slices/slice-001/slice.md |

    @slice:012c @test-id:PAGES-05 @store-setup:with-json
    Scenario: a read touches no page
      Given sliks/messages/by-cl-vk7/msg-181.md is dalbo's page
      When I run "pnpm dalbo slices --author devalbo", noting the pages
      Then it exits 0
      And no page changed

  Rule: What dalbo didn't write, it never writes

    @slice:012c @test-id:PAGES-06 @store-setup:with-json
    Scenario: the boxes kept by hand, where no row puts a page, untouched
      Given board.md is written by hand, holding:
        """
        # the board, kept by hand
        """
      And sliks/messages/by-cl-albo1/msg-400.md is written by hand, holding:
        """
        cl-albo1 → cl-rv1 [msg 400]: kept by hand
        """
      And sliks/messages/by-cl-albo1/inbox.md is written by hand, holding:
        """
        # cl-albo1's inbox, kept by hand
        """
      When I run "pnpm dalbo pages render --author devalbo", noting the pages
      Then it exits 0
      And it prints:
        """
        0 written, … current
        """
      And board.md is as it was written by hand
      And sliks/messages/by-cl-albo1/msg-400.md is as it was written by hand
      And sliks/messages/by-cl-albo1/inbox.md is as it was written by hand
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it exits 0
      And it prints:
        """
        … current
        """

    @slice:012c @test-id:PAGES-07 @store-setup:with-json
    Scenario: a page's path holding a file kept by hand: the facts kept, the page not written, said
      Given sliks/messages/by-cl-vk7/to-cl-rv1.md is written by hand, holding:
        """
        # kept by hand
        """
      When I run "pnpm dalbo label cl-vk7/181 accepted --author cl-rv1"
      Then it exits 0
      And the stores hold 1 rowLabelled facts
      And sliks/messages/by-cl-vk7/to-cl-rv1.md is as it was written by hand
      When I run "pnpm dalbo pages render --author devalbo", noting the pages
      Then it exits 0
      And it prints:
        """
        0 written, … current, 1 stale
        """
      And no page changed
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it prints:
        """
          sliks/messages/by-cl-vk7/to-cl-rv1.md: stale
        1 stale, … current
        """
      And it exits 1

  Rule: Every page rendered again from the rows

    @slice:012c @test-id:PAGES-08 @store-setup:with-json
    Scenario: a page missing, then one changed: checked, rendered, checked again
      Given sliks/messages/by-cl-vk7/msg-181.md is deleted
      And a line is added to sliks/messages/by-cl-vk7/to-cl-ops1.md
      When I run "pnpm dalbo pages render --check --author devalbo", noting the pages
      Then it prints:
        """
          sliks/messages/by-cl-vk7/msg-181.md: missing
          sliks/messages/by-cl-vk7/to-cl-ops1.md: stale
        1 missing, 1 stale, … current
        """
      And it exits 1
      And no page changed
      When I run "pnpm dalbo pages render --author devalbo", noting the pages
      Then it prints:
        """
          sliks/messages/by-cl-vk7/msg-181.md: written
          sliks/messages/by-cl-vk7/to-cl-ops1.md: written
        2 written, … current
        """
      And it exits 0
      And only these pages changed:
        | page                                   |
        | sliks/messages/by-cl-vk7/msg-181.md    |
        | sliks/messages/by-cl-vk7/to-cl-ops1.md |
      When I run "pnpm dalbo pages render --author devalbo", noting the pages
      Then it exits 0
      And no page changed
      And it prints:
        """
        0 written, … current
        """
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it exits 0

  Rule: A path is a page only when its params build it back

    @slice:012c @test-id:PAGES-09 @store-setup:with-json
    Scenario: near-miss paths beside a message's page: never written, never named
      Given sliks/messages/by-cl-vk7/msg-0181.md is written by hand, holding:
        """
        leading zero
        """
      And sliks/messages/by-cl-vk7/msg-181-old.md is written by hand, holding:
        """
        a suffix
        """
      And sliks/messages/by-cl-vk7/msg%20181.md is written by hand, holding:
        """
        an escape
        """
      And sliks/messages/by-cl.vk7/msg-181.md is written by hand, holding:
        """
        not a canonical name
        """
      When I run "pnpm dalbo pages render --author devalbo"
      Then it exits 0
      And sliks/messages/by-cl-vk7/msg-181.md is dalbo's page
      And sliks/messages/by-cl-vk7/msg-0181.md is as it was written by hand
      And sliks/messages/by-cl-vk7/msg-181-old.md is as it was written by hand
      And sliks/messages/by-cl-vk7/msg%20181.md is as it was written by hand
      And sliks/messages/by-cl.vk7/msg-181.md is as it was written by hand
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it exits 0

  Rule: Only where there's a JSON store

    @slice:012c @test-id:PAGES-10 @store-setup:without-json
    Scenario: a store with no JSON store: refused, both ways, nothing written
      When I run "pnpm dalbo pages render --author devalbo"
      Then it refuses, JSON_STORE_REQUIRED
      And it exits 2
      And nothing was written
      When I run "pnpm dalbo pages render --check --author devalbo"
      Then it refuses, JSON_STORE_REQUIRED
      And it exits 2
      And nothing was written
