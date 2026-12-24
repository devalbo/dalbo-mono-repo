@command:commit-msg
Feature: the commit-msg hook's merges

  ```text
  node packages/dalbo/bin/commitMsg.ts <message file>
  ```

  The repo's `commit-msg` hook runs it before commitlint (slice-029, Design 2; devalbo: "Refuse any
  merge body"). While a merge, cherry-pick or revert is in progress, the message is its subject
  alone: every line after it refuses it, git's `# Conflicts:` lines among them, as git keeps them in
  one committed with `--no-edit` though commitlint reads them as comments (a cherry-pick and a revert
  since cl-rp1's review, finding 1). Outside a merge it takes the message,
  leaving it to commitlint, as an edited message's `#` lines are git's help, stripped after the hook.
  Whether one is in progress is a stand-in git's here, as no test runs real git.

  It opens no store, so it runs in one set alone, `@store-setup:none`.

  Rule: A merge's message is its subject alone

    @slice:029 @test-id:MSG-01 @store-setup:none @test-phase:quick+
    Scenario: a merge with its subject alone
      Given a merge is in progress
      And the commit's message is:
        """
        merge: the halves into the reconciliation
        """
      When commitMsg runs on the message
      Then it prints nothing
      And it exits 0

    @slice:029 @test-id:MSG-02 @store-setup:none
    Scenario: a conflicted merge committed with --no-edit, git's conflict lines kept
      Given a merge is in progress
      And the commit's message is:
        """
        merge: the halves into the reconciliation

        # Conflicts:
        #	packages/dalbo/src/x.ts
        """
      When commitMsg runs on the message
      Then it says on stderr:
        """
        dalbo: MERGE_BODY: a message committed in a merge, cherry-pick or revert is its subject alone, and 2 lines follow it (git keeps "#" lines when it's committed without an editor): commit it with -m "<subject>"
        """
      And it exits 1

    @slice:029 @test-id:MSG-03 @store-setup:none
    Scenario: a merge with a body of words
      Given a merge is in progress
      And the commit's message is:
        """
        merge: the halves into the reconciliation

        why they were merged
        """
      When commitMsg runs on the message
      Then it says on stderr:
        """
        dalbo: MERGE_BODY: a message committed in a merge, cherry-pick or revert is its subject alone, and 1 line follows it (git keeps "#" lines when it's committed without an editor): commit it with -m "<subject>"
        """
      And it exits 1

    @slice:029 @test-id:MSG-06 @store-setup:none
    Scenario: a conflicted cherry-pick committed with --no-edit, git's conflict lines kept
      Given a cherry-pick is in progress
      And the commit's message is:
        """
        step 2: a merge's body refused

        # Conflicts:
        #	packages/dalbo/src/x.ts
        """
      When commitMsg runs on the message
      Then it says on stderr:
        """
        dalbo: MERGE_BODY: a message committed in a merge, cherry-pick or revert is its subject alone, and 2 lines follow it (git keeps "#" lines when it's committed without an editor): commit it with -m "<subject>"
        """
      And it exits 1

    @slice:029 @test-id:MSG-07 @store-setup:none
    Scenario: a revert with a body of words
      Given a revert is in progress
      And the commit's message is:
        """
        revert: step 2

        why it was reverted
        """
      When commitMsg runs on the message
      Then it says on stderr:
        """
        dalbo: MERGE_BODY: a message committed in a merge, cherry-pick or revert is its subject alone, and 1 line follows it (git keeps "#" lines when it's committed without an editor): commit it with -m "<subject>"
        """
      And it exits 1

  Rule: Outside a merge, the message is commitlint's

    @slice:029 @test-id:MSG-04 @store-setup:none
    Scenario: a commit written in the editor, git's help lines in it
      Given no merge is in progress
      And the commit's message is:
        """
        step 2: a merge's body refused

        # Please enter the commit message for your changes.
        """
      When commitMsg runs on the message
      Then it prints nothing
      And it exits 0

    @slice:029 @test-id:MSG-05 @store-setup:none
    Scenario: git can't say
      Given git can't say where the repo is
      And the commit's message is:
        """
        step 2: a merge's body refused
        """
      When commitMsg runs on the message
      Then it says on stderr:
        """
        dalbo: GIT_FAILED: git couldn't say whether a merge, cherry-pick or revert is in progress
        """
      And it exits 2
