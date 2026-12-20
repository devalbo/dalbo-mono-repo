Feature: the secrets scan's row for a line devalbo has accepted

  ```text
  node packages/dalbo/bin/scrubCheck.ts --row <file>:<line> --allowed <list>
  ```

  The secrets scan, a task in `pnpm check`, stops on a file, line and kind. Once devalbo has read the
  line and accepted it as no secret, this prints the row to add to the list, its `why` and `approved`
  left for the words: a row for each different match on the line, alone on stdout, and never the text
  matched; every other word is on stderr (slice-024, Design 5 and A2). Not a dalbo command: a check's own, run in this repo.

  It opens no store, so it runs in one set alone, `@parity`.

  Rule: A row for each different match on the line

    @SCAN-01 @parity
    Scenario: one match, one row to fill in
      Given notes.md's line 2 holds a relay's address
      And devalbo has accepted nothing
      When scrubCheck is run with --row notes.md:2 --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        {"file":"notes.md","sha256":"…","why":"","approved":""}
        """
      And it exits 0

    @SCAN-02 @parity
    Scenario: two different matches, two rows
      Given notes.md's line 2 holds a relay's address and another relay's address
      And devalbo has accepted nothing
      When scrubCheck is run with --row notes.md:2 --allowed secrets-scan-allowed.approved.json
      Then it prints:
        """
        {"file":"notes.md","sha256":"…","why":"","approved":""}
        {"file":"notes.md","sha256":"…","why":"","approved":""}
        """
      And what it says holds no address
      And it exits 0

    @SCAN-03 @parity
    Scenario: a match accepted already, said by its row
      Given notes.md's line 2 holds a relay's address
      And devalbo has accepted a relay's address in notes.md
      When scrubCheck is run with --row notes.md:2 --allowed secrets-scan-allowed.approved.json
      Then it prints nothing
      And it says on stderr:
        """
        notes.md:2: a relay address is allowed already, by the row …
        """
      And it exits 0

  Rule: No row, saying why

    @SCAN-04 @parity
    Scenario: nothing on the line the scan would stop on
      Given notes.md's line 2 holds nothing secret
      And devalbo has accepted nothing
      When scrubCheck is run with --row notes.md:2 --allowed secrets-scan-allowed.approved.json
      Then it prints nothing
      And it says on stderr:
        """
        notes.md:2: nothing the scan would stop on
        """
      And it exits 1

    @SCAN-05 @parity
    Scenario: a private key, never allowed
      Given notes.md's line 2 holds a private key's first line
      And devalbo has accepted nothing
      When scrubCheck is run with --row notes.md:2 --allowed secrets-scan-allowed.approved.json
      Then it prints nothing
      And it says on stderr:
        """
        notes.md:2: a private key is never allowed, so no row
        """
      And it exits 1

    @SCAN-06 @parity
    Scenario: a test value's file, never allowed
      Given tests/notes.md's line 2 holds a relay's address
      And devalbo has accepted nothing
      When scrubCheck is run with --row tests/notes.md:2 --allowed secrets-scan-allowed.approved.json
      Then it prints nothing
      And it says on stderr:
        """
        tests/notes.md:2: a test value is built from its parts, never allowed, so no row
        """
      And it exits 1

  Rule: Refused, when it can't look

    @SCAN-07 @parity
    Scenario: a file that isn't there
      Given devalbo has accepted nothing
      When scrubCheck is run with --row gone.md:2 --allowed secrets-scan-allowed.approved.json
      Then it prints nothing
      And it says on stderr:
        """
        scrubCheck: gone.md can't be read
        """
      And it exits 2

    # cl-rp1's 11: it needs the list, to say what's accepted already.
    @SCAN-08 @parity
    Scenario: without the list
      Given notes.md's line 2 holds a relay's address
      When scrubCheck is run with --row notes.md:2
      Then it prints nothing
      And it says on stderr:
        """
        usage: scrubCheck.ts [<export zip>] [--pending <file>…] [--text <file>…]
               scrubCheck.ts --repo [--allowed <list>]
               scrubCheck.ts --row <file>:<line> --allowed <list>
        """
      And it exits 2
