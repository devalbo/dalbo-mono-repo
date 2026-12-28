@command:records-checkpoint
Feature: dalbo records checkpoint

  ```text
  usage: dalbo records checkpoint --subject TEXT [--author AGENT] [PATH...]

  One commit on records: the store's logs, every page, by-hand.md, and the files and folders named.
  ```

  **slice-033b's contract, cases 9 to 22 and 27.** Written by cl-rv1, its verifier, from the contract alone.
  The pages are rendered, then the store and what was asked for are staged under the store's lock, let go before the commit: so any number of
  dalbos may be writing, and what each wrote is in the commit whole, or not at all. A path is from the top of the records' repo,
  the scenario's own folder here, its JSON store's root `records/`.

  **git is a stand-in,** put first on the `PATH` of every scenario that runs a checkpoint: it knows the commands the contract lists, and fails for any
  other. As a scenario starts nothing is committed, so every file is a change. `The commit` is the last one made, and `has` a file as the folder has it.

  Background:
    Given the store is the set's
    And these slices have been added:
      | slice     | name  |
      | slice-001 | first |

  Rule: One commit, with the store whole and what was asked for

    @slice:033 @test-id:CHECK-09 @store-setup:with-json @test-phase:quick+
    Scenario: a document named, and another that isn't
      Given docs/notes.md has been changed
      And docs/other.md has been changed
      And records/by-hand.md has been changed
      When I run "pnpm dalbo records checkpoint docs/notes.md --subject 'slice-001 records: the notes' --author devalbo"
      Then it prints:
        """
        dalbo: committed … on records, files …: slice-001 records: the notes
        """
      And it exits 0
      And one commit is made, "slice-001 records: the notes"
      And the commit has docs/notes.md
      And the commit has records/by-hand.md
      And every log and every page is in the commit
      And the commit hasn't docs/other.md
      And nothing is staged

    @slice:033 @test-id:CHECK-10 @store-setup:with-json
    Scenario: a page an older template wrote, rendered, then committed
      Given the page slices.md is as an older template wrote it
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: the pages' --author devalbo"
      Then it prints:
        """
        dalbo: pages rendered again: 1
        dalbo: committed … on records, files …: slice-001 records: the pages
        """
      And it exits 0
      And every log and every page is in the commit

    # A write stopped between its facts and its pages: what it left can't be read, so it's every page (slice-033c, Design 13a).
    @slice:033c @test-id:CHECK-24 @store-setup:with-json
    Scenario: a write's pages not written yet, as the checkpoint begins
      Given records/slices/slice-001/slice.md has been removed
      And records/store/pages-to-write/0b7c1f5e-3d0a-4c55-9a51-6a4d5e0f7c21.json has been changed
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: both' --author devalbo"
      Then it exits 0
      And the commit has records/slices/slice-001/slice.md
      And every log and every page is in the commit
      And the commit hasn't records/store/pages-to-write/0b7c1f5e-3d0a-4c55-9a51-6a4d5e0f7c21.json

    @slice:033 @test-id:CHECK-23a @store-setup:with-json
    Scenario: a document removed since it was committed
      Given docs/notes.md has been changed
      And devalbo has run "pnpm dalbo records checkpoint docs/notes.md --subject 'slice-001 records: the notes'"
      And docs/notes.md has been removed
      When I run "pnpm dalbo records checkpoint docs/notes.md --subject 'slice-001 records: no notes' --author devalbo"
      Then it exits 0
      And one commit is made, "slice-001 records: no notes"
      And the commit hasn't docs/notes.md

    @slice:033 @test-id:CHECK-23b @store-setup:with-json
    Scenario Outline: a name git would read as more than a name: <why>
      Given <path> has been changed
      And docs/other.md has been changed
      When I run "pnpm dalbo records checkpoint '<path>' --subject 'slice-001 records: a name' --author devalbo"
      Then it exits 0
      And the commit has <path>
      And the commit hasn't docs/other.md

      Examples:
        | why              | path           |
        | a space in it    | docs/a note.md |
        | a pathspec's     | :(top)docs     |
        | a pattern        | docs/*.md      |

  Rule: A write at the same time is in the commit whole, or not at all

    @slice:033 @test-id:CHECK-11a @store-setup:with-json
    Scenario: a write held partway as the checkpoint begins
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: both' --author devalbo" while a write is held partway
      Then it exits 0
      And one commit is made, "slice-001 records: both"
      And the commit holds slice-002
      And every log and every page is in the commit

    @slice:033 @test-id:CHECK-11b @store-setup:with-json
    Scenario: a slice added between the staging and the commit
      Given slice-002 is added as the checkpoint commits
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: before' --author devalbo"
      Then it exits 0
      And one commit is made, "slice-001 records: before"
      And the commit holds slice-001
      And the commit holds nothing of slice-002
      When I run "pnpm dalbo records checkpoint --subject 'slice-002 records: after' --author devalbo"
      Then it exits 0
      And the commit holds slice-002

  Rule: What's never committed

    @slice:033 @test-id:CHECK-22 @store-setup:with-json
    Scenario: the store's own files, and one half written, inside a folder named
      Given the page slices/slice-001/slice.md holds:
        """
        kept by hand
        """
      And records/store/journal.jsonl.writing has been changed
      And records/slices/slice-001/slice.md.writing has been changed
      And records/roadmap.md has been changed
      When I run "pnpm dalbo records checkpoint records --subject 'slice-001 records: all of it' --author devalbo"
      Then it exits 0
      And the commit has records/roadmap.md
      And the commit has records/slices.md
      And the commit hasn't records/store/pages-stale.jsonl
      And the commit hasn't records/store/journal.jsonl.writing
      And the commit hasn't records/slices/slice-001/slice.md.writing
      And the commit hasn't records/slices/slice-001/slice.md

    @slice:033 @test-id:CHECK-22b @store-setup:with-json
    Scenario Outline: one of them by name: <path>
      Given <path> has been changed
      When I run "pnpm dalbo records checkpoint <path> --subject 'slice-001 records: one' --author devalbo"
      Then it refuses, PATH_NOT_CHANGED, naming <path>
      And no commit is made
      And nothing is staged

      Examples:
        | path                                     |
        | records/store/pages-stale.jsonl          |
        | records/store/journal.jsonl.writing      |
        | records/slices/slice-001/slice.md.writing |

  Rule: A page that couldn't be written

    @slice:033 @test-id:CHECK-27a @store-setup:with-json
    Scenario: one a write left named stale, which can be written now
      Given the page slices/slice-001/slice.md can't be written
      And devalbo has run "pnpm dalbo slice set slice-001 --state building"
      And the page slices/slice-001/slice.md can be written again
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: mended' --author devalbo"
      Then it exits 0
      And every log and every page is in the commit
      And slices/slice-001/slice.md has a line with building

    @slice:033 @test-id:CHECK-27b @store-setup:with-json
    Scenario: one that still can't be written: said once, and the rest committed
      Given the page slices/slice-001/slice.md can't be written
      And devalbo has run "pnpm dalbo slice set slice-001 --state building"
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: the facts' --author devalbo"
      Then it says on stderr:
        """
        dalbo: slices/slice-001/slice.md wasn't written: …
        """
      And it exits 0
      And the commit has records/store/slices/slice-001/slice.log.jsonl
      And the commit has records/slices.md
      And the commit has records/slices/slice-001/slice.md
      Given the page slices/slice-001/slice.md can be written again
      When I run "pnpm dalbo slice add --name another --author devalbo"
      Then it exits 0
      And slices/slice-001/slice.md has a line with building

    @slice:033 @test-id:CHECK-27c @store-setup:with-json
    Scenario: one kept by hand is left out, unless it's named by itself
      Given the page slices/slice-001/slice.md holds:
        """
        kept by hand
        """
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: the store' --author devalbo"
      Then it says on stderr:
        """
        dalbo: slices/slice-001/slice.md wasn't written: …
        """
      And it exits 0
      And the commit has records/slices.md
      And the commit hasn't records/slices/slice-001/slice.md
      When I run "pnpm dalbo records checkpoint records/slices/slice-001/slice.md --subject 'slice-001 records: by hand' --author devalbo"
      Then it exits 0
      And the commit has records/slices/slice-001/slice.md
      And slices/slice-001/slice.md is as it was written by hand

  Rule: Refused, with nothing committed

    @slice:033 @test-id:CHECK-12 @store-setup:without-json
    Scenario: a store that keeps no JSON store
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: none' --author devalbo"
      Then it refuses, JSON_STORE_REQUIRED
      And no commit is made

    @slice:033 @test-id:CHECK-13 @store-setup:with-json
    Scenario Outline: the records aren't checked out: <branch>
      Given the records are on <branch>
      And the page slices.md is as an older template wrote it
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: elsewhere' --author devalbo", noting the pages
      Then it refuses, NOT_ON_RECORDS
      And no page changed
      And no commit is made
      And nothing is staged

      Examples:
        | branch    |
        | main      |
        | no branch |

    @slice:033 @test-id:CHECK-14 @store-setup:with-json
    Scenario: a merge under way
      Given the records have a merge under way
      And the page slices.md is as an older template wrote it
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: merging' --author devalbo", noting the pages
      Then it prints:
        """
        dalbo: CHECKPOINT_MERGING: a merge is under way on records: finish it (git commit), or leave it (git merge --abort), then run this again
        """
      And it exits 2
      And no page changed
      And no commit is made

    @slice:033 @test-id:CHECK-15 @store-setup:with-json
    Scenario: something staged already
      Given docs/notes.md has been staged by hand
      And the page slices.md is as an older template wrote it
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: staged' --author devalbo", noting the pages
      Then it prints:
        """
        dalbo: CHECKPOINT_STAGED: already staged, by hand or by a checkpoint that stopped: docs/notes.md. Commit them, or take them out: git reset
        """
      And it exits 2
      And no page changed
      And no commit is made
      And docs/notes.md is still staged

    @slice:033 @test-id:CHECK-16 @store-setup:with-json
    Scenario: a path with no change
      Given docs/notes.md has been changed
      And the page slices.md is as an older template wrote it
      When I run "pnpm dalbo records checkpoint docs/notes.md docs/none.md --subject 'slice-001 records: no path' --author devalbo", noting the pages
      Then it refuses, PATH_NOT_CHANGED, naming docs/none.md
      And it doesn't say "docs/notes.md"
      And no page changed
      And no commit is made
      And nothing is staged

    @slice:033 @test-id:CHECK-17 @store-setup:with-json
    Scenario: the store's lock held past the wait
      Given the page slices.md is as an older template wrote it
      And another dalbo holds the store's folder
      And dalbo waits 200 ms for a lock
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: held' --author devalbo", noting the pages
      Then it refuses, STORE_LOCKED
      And no page changed
      And no commit is made
      And nothing is staged

    @slice:033 @test-id:CHECK-18 @store-setup:with-json
    Scenario: another git at work in the same repo
      Given another git is using the records
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: busy' --author devalbo"
      Then it prints:
        """
        dalbo: GIT_BUSY: another git is using the records: run this again once it's done.
        """
      And it exits 2
      And no commit is made
      And nothing is staged

    @slice:033 @test-id:CHECK-19 @store-setup:with-json
    Scenario: nothing to commit
      Given devalbo has run "pnpm dalbo records checkpoint --subject 'slice-001 records: once'"
      When I run "pnpm dalbo records checkpoint --subject 'slice-001 records: twice' --author devalbo", noting the pages
      Then it refuses, CHECKPOINT_NOTHING
      And no page changed
      And no commit is made
      And nothing is staged

    @slice:033 @test-id:CHECK-20 @store-setup:with-json
    Scenario: something else staged between the staging and the commit
      Given docs/notes.md has been changed
      And docs/other.md is staged by hand as the checkpoint commits
      When I run "pnpm dalbo records checkpoint docs/notes.md --subject 'slice-001 records: changed' --author devalbo"
      Then it prints:
        """
        dalbo: CHECKPOINT_CHANGED: something else was staged as this ran, so nothing is committed and all of it is still staged: git status shows it, git reset takes it out
        """
      And it exits 2
      And no commit is made
      And docs/notes.md is still staged
      And docs/other.md is still staged

    @slice:033 @test-id:CHECK-21 @store-setup:with-json
    Scenario: the repo's hook refuses the commit
      Given the hook refuses every commit, saying "a subject says what kind of commit it is"
      When I run "pnpm dalbo records checkpoint --subject 'no kind' --author devalbo"
      Then it prints:
        """
        dalbo: COMMIT_REFUSED: git refused the commit, and nothing is staged:
          a subject says what kind of commit it is
        """
      And it exits 2
      And no commit is made
      And nothing is staged
