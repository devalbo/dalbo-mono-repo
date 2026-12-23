@command:secrets-scan
Feature: the secrets scan over the repo

  ```text
  node packages/dalbo/bin/scrubCheck.ts --repo [--allowed <list>]
  ```

  `secrets-scan`, a task in `pnpm check`: every file git has or would add, but the archives, read for
  what dalbo's scrubber would take, so no host's scanner refuses a push. It stops on each match no row
  of the list accepts, naming its file, line and kind, never its text (slice-024, Designs 1 to 3, and
  A2). Git's list is a stand-in's here, as no test runs real git.

  It opens no store, so it runs in one set alone, `@store-setup:none`.

  Rule: It passes when there's nothing left to stop on

    @slice:024 @test-id:SCAN-REPO-11 @store-setup:none
    Scenario: nothing a scanner would take
      Given notes.md's line 2 holds nothing secret
      And devalbo has accepted nothing
      And git lists notes.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        1 files read
        nothing it would change
        """
      And it exits 0

    @slice:024 @test-id:SCAN-REPO-12 @store-setup:none
    Scenario: a match devalbo has accepted
      Given notes.md's line 2 holds a relay's address
      And devalbo has accepted a relay's address in notes.md
      And git lists notes.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        1 files read
        allowed 1:
          notes.md:2: a relay address
        nothing it would change
        """
      And it exits 0

    @slice:024 @test-id:SCAN-REPO-13 @store-setup:none
    Scenario: an empty file and one gone, left out and counted
      Given notes.md's line 2 holds nothing secret
      And empty.md is an empty file
      And devalbo has accepted nothing
      And git lists notes.md and empty.md and gone.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        1 files read
        left out: 1 empty, 1 gone
        nothing it would change
        """
      And it exits 0

  Rule: It stops, exit 1

    @slice:024 @test-id:SCAN-REPO-14 @store-setup:none
    Scenario: a match in a file whose name is outside ASCII
      Given café.md's line 2 holds a relay's address
      And devalbo has accepted nothing
      And git lists café.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        1 files read
        it would change 1:
          café.md:2: a relay address
        """
      And it exits 1

    @slice:024 @test-id:SCAN-REPO-15 @store-setup:none
    Scenario: the accepted match changed, its row refused and the new one stopped on
      Given notes.md's line 2 holds another relay's address
      And devalbo has accepted a relay's address in notes.md
      And git lists notes.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        1 files read
        1 row of secrets-scan-allowed.approved.json refused:
          notes.md …: it matches nothing there now, so take it out
        it would change 1:
          notes.md:2: a relay address
        """
      And it exits 1

  Rule: Refused, when it can't look, exit 2

    @slice:024 @test-id:SCAN-REPO-16 @store-setup:none
    Scenario: git can't list the files
      Given devalbo has accepted nothing
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints nothing
      And it says on stderr:
        """
        scrubCheck: git couldn't list the repo's files
        """
      And it exits 2

    @slice:024 @test-id:SCAN-REPO-17 @store-setup:none
    Scenario: the list isn't there
      Given notes.md's line 2 holds nothing secret
      And git lists notes.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints nothing
      And it says on stderr:
        """
        scrubCheck: secrets-scan-allowed.approved.json can't be read
        """
      And it exits 2

    @slice:024 @test-id:SCAN-REPO-18 @store-setup:none
    Scenario: nothing to read
      Given devalbo has accepted nothing
      And git lists gone.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints nothing
      And it says on stderr:
        """
        scrubCheck: no file to read, so nothing was looked at
        """
      And it exits 2

  Rule: A link is read as git commits it, its target's path, never followed (A4)

    @slice:024 @test-id:SCAN-REPO-19 @store-setup:none
    Scenario: a link to a folder and one to a file outside the repo, each read as its path
      Given notes.md's line 2 holds nothing secret
      And skills is a link to a folder
      And outside.md is a link to a file outside the repo holding a relay's address
      And devalbo has accepted nothing
      And git lists notes.md and skills and outside.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        3 files read
        nothing it would change
        """
      And it exits 0

    @slice:024 @test-id:SCAN-REPO-20 @store-setup:none
    Scenario: a link whose own target path has a secret's shape
      Given relay.md is a link whose target is a relay's address
      And devalbo has accepted nothing
      And git lists relay.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        1 files read
        it would change 1:
          relay.md:1: a relay address
        """
      And it exits 1

    # cl-rp1's landing review, 1: git sees such a file as deleted, so the scan doesn't follow the link to it.
    @slice:024 @test-id:SCAN-REPO-21 @store-setup:none
    Scenario: a file under a folder that's become a link, gone as git sees it
      Given sub is a link to a folder outside the repo whose b.md holds a relay's address
      And devalbo has accepted nothing
      And git lists sub and sub/b.md
      When scrubCheck is run with --repo --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        1 files read
        left out: 1 gone
        nothing it would change
        """
      And it exits 0
