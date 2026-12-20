Feature: the commit-msg hook's merges

  ```text
  node packages/dalbo/bin/commitMsg.ts <message file>
  ```

  The repo's `commit-msg` hook runs it before commitlint (slice-029, Design 2; devalbo: "Refuse any
  merge body"). While a merge is in progress, the merge's message is its subject alone: every line
  after it refuses it, git's `# Conflicts:` lines among them, as git keeps them in a merge committed
  with `--no-edit` though commitlint reads them as comments. Outside a merge it takes the message,
  leaving it to commitlint, as an edited message's `#` lines are git's help, stripped after the hook.
  Whether a merge is in progress is a stand-in git's here, as no test runs real git.

  It opens no store, so it runs in one set alone, `@parity`.

  Rule: A merge's message is its subject alone

    @MSG-01 @parity
    Scenario: a merge with its subject alone
      Given a merge is in progress
      And the commit's message is:
        """
        merge: the halves into the reconciliation
        """
      When commitMsg runs on the message
      Then it prints nothing
      And it exits 0

    @MSG-02 @parity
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
        dalbo: MERGE_BODY: a merge's message is its subject alone, and 2 lines follow it (git keeps "#" lines in a merge committed without an editor): commit the merge with -m "<subject>"
        """
      And it exits 1

    @MSG-03 @parity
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
        dalbo: MERGE_BODY: a merge's message is its subject alone, and 1 line follows it (git keeps "#" lines in a merge committed without an editor): commit the merge with -m "<subject>"
        """
      And it exits 1

  Rule: Outside a merge, the message is commitlint's

    @MSG-04 @parity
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

    @MSG-05 @parity
    Scenario: git can't say
      Given git can't say where the repo is
      And the commit's message is:
        """
        step 2: a merge's body refused
        """
      When commitMsg runs on the message
      Then it says on stderr:
        """
        dalbo: GIT_FAILED: git couldn't say whether a merge is in progress
        """
      And it exits 2
