@command:view-conflicts
Feature: dalbo view conflicts

  ```text
  dalbo view conflicts [SLICE...] [--author AGENT] [--relay URL]
  ```

  **slice-048's contract.** Written by cl-vk7 from its design, before it's built; read by cl-rp1.

  Which branches being built can't be merged into `main` as it is this minute, and in which files. Each branch is tried on
  `main` by itself, by git, which changes no branch and no file in a folder. With no slice named it's every one that's
  `building`, the first started first; with some named, those, in the order they're typed, whatever state they're in.

  A conflict is the answer, not a failure: it exits 0 with conflicts or without. `-` under CONFLICTS is a branch that was tried
  and merges. One that couldn't be tried says so in words there, and is never shown as `-`.

  **What it can't see** is said under every table: two changes that merge and still break each other, and work not committed. Nor
  does it say that two branches conflict with each other: that shows once the first has landed.

  **git is a stand-in,** put first on the `PATH` of each scenario here. It has `main` and the branches the scenario's table gives.
  It answers a branch's head by its name, and a merge of two commits, never of names; for anything else it fails.
  By hand the same state is a branch made from `main`, a line of a file changed on it and committed, and then the same line changed on `main`.

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice     | name   |
      | slice-001 | first  |
      | slice-002 | second |
      | slice-003 | third  |

  Rule: Each branch is tried on main as it is now

    @slice:048 @test-id:CONF-01a @test-phase:quick+
    Scenario: Finding out before I land anything which branches will need a merge put right

      Two slices are being built. Work has landed on `main` since they began, and I want to know now, not as a candidate is
      made, whether either has changed the same lines.

      Given main is at 7a08dcd5
      And these slices are being built, each on its branch, started in this order:
        | slice     | branch           | head     | conflicts with main in                      |
        | slice-001 | slice-001-first  | d28d6742 | docs/café notes.md, packages/facts/index.ts |
        | slice-002 | slice-002-second | 6b1f0c3e | nothing                                     |
      When I run "pnpm dalbo view conflicts --author devalbo"
      Then it prints:
        """
        On main at 7a08dcd5.

        SLICE      HEAD      CONFLICTS
        slice-001  d28d6742  2 files
        slice-002  6b1f0c3e  -

        slice-001:
          docs/café notes.md
          packages/facts/index.ts

        Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.
        """
      And it exits 0
      And nothing was written

    @slice:048 @test-id:CONF-01b
    Scenario: Looking again after something has landed

      A branch merged with `main` when I last looked. Another slice has landed since, and I look again as I would after each landing:
      the answer is for `main` as it is now.

      Given main is at 7a08dcd5
      And these slices are being built, each on its branch, started in this order:
        | slice     | branch          | head     | conflicts with main in |
        | slice-001 | slice-001-first | d28d6742 | nothing                |
      And devalbo has run "pnpm dalbo view conflicts"
      And main has moved on to c6472c53, which slice-001-first conflicts with in docs/notes.md
      When I run "pnpm dalbo view conflicts --author devalbo"
      Then it prints:
        """
        On main at c6472c53.

        SLICE      HEAD      CONFLICTS
        slice-001  d28d6742  1 file

        slice-001:
          docs/notes.md

        Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.
        """
      And it exits 0

  Rule: Which slices are tried

    @slice:048 @test-id:CONF-02
    Scenario: Asking of one slice, not all of them

      I'm about to land slice-003, which isn't marked as being built yet, and want to hear of it alone.

      Given main is at 7a08dcd5
      And these slices are being built, each on its branch, started in this order:
        | slice     | branch          | head     | conflicts with main in |
        | slice-001 | slice-001-first | d28d6742 | docs/notes.md          |
        | slice-003 | slice-003-third | 6b1f0c3e | nothing                |
      And slice-003 is planned
      When I run "pnpm dalbo view conflicts slice-003 --author devalbo"
      Then it prints:
        """
        On main at 7a08dcd5.

        SLICE      HEAD      CONFLICTS
        slice-003  6b1f0c3e  -

        Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.
        """
      And it exits 0

    @slice:048 @test-id:CONF-03a
    Scenario: Asking of everything that's being built

      I name no slice. Each one that's `building` is there, the first started first, whichever was added first. slice-002, which has
      only been planned, isn't.

      Given main is at 7a08dcd5
      And these slices are being built, each on its branch, started in this order:
        | slice     | branch           | head     | conflicts with main in |
        | slice-003 | slice-003-third  | 6b1f0c3e | nothing                |
        | slice-002 | slice-002-second | e41a90b7 | docs/notes.md          |
        | slice-001 | slice-001-first  | d28d6742 | nothing                |
      And slice-002 is planned
      When I run "pnpm dalbo view conflicts --author devalbo"
      Then it prints:
        """
        On main at 7a08dcd5.

        SLICE      HEAD      CONFLICTS
        slice-003  6b1f0c3e  -
        slice-001  d28d6742  -

        Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.
        """
      And it exits 0

    @slice:048 @test-id:CONF-03b @store-setup:each
    Scenario: Asking when nothing is being built

      There's nothing to try, and it says that, not that nothing conflicts.

      Given main is at 7a08dcd5
      When I run "pnpm dalbo view conflicts --author devalbo"
      Then it prints:
        """
        On main at 7a08dcd5.

        no slice is being built
        """
      And it exits 0

  Rule: A branch that couldn't be tried says so, and is never shown as having no conflict

    @slice:048 @test-id:CONF-04
    Scenario: A branch that isn't in my clone

      slice-002 was started on another machine, so its branch isn't here. I'm told that, beside the one that could be tried.

      Given main is at 7a08dcd5
      And these slices are being built, each on its branch, started in this order:
        | slice     | branch           | head            | conflicts with main in |
        | slice-001 | slice-001-first  | d28d6742        | nothing                |
        | slice-002 | slice-002-second | no such branch  | nothing                |
      When I run "pnpm dalbo view conflicts --author devalbo"
      Then it prints:
        """
        On main at 7a08dcd5.

        SLICE      HEAD      CONFLICTS
        slice-001  d28d6742  -
        slice-002  -         not tried: no branch slice-002-second here

        Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.
        """
      And it exits 0

    @slice:048 @test-id:CONF-05
    Scenario: A slice being built that dalbo never saw started

      slice-002 was begun by hand and marked `building`, so dalbo has no branch for it. It's listed after those that were started.

      Given main is at 7a08dcd5
      And slice-002 is building
      And these slices are being built, each on its branch, started in this order:
        | slice     | branch          | head     | conflicts with main in |
        | slice-001 | slice-001-first | d28d6742 | nothing                |
      When I run "pnpm dalbo view conflicts --author devalbo"
      Then it prints:
        """
        On main at 7a08dcd5.

        SLICE      HEAD      CONFLICTS
        slice-001  d28d6742  -
        slice-002  -         not tried: dalbo has no start of it, so no branch

        Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.
        """
      And it exits 0

  Rule: Refused, nothing tried

    @slice:048 @test-id:CONF-06
    Scenario: Mistyping a slice

      One of the two I name isn't a slice dalbo has. Nothing is tried, so I don't take a table with one missing for the whole answer.

      Given main is at 7a08dcd5
      And these slices are being built, each on its branch, started in this order:
        | slice     | branch          | head     | conflicts with main in |
        | slice-001 | slice-001-first | d28d6742 | nothing                |
      When I run "pnpm dalbo view conflicts slice-001 slice-009 --author devalbo"
      Then it prints:
        """
        dalbo: SLICE_NOT_FOUND: no slice slice-009
          pnpm dalbo slices lists those there are
        """
      And it exits 2
      And nothing was written
