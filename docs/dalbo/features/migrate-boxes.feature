@json-store
Feature: the boxes migrated, slice-012f's script

  ```text
  node packages/dalbo/scripts/migrate-boxes/bin.ts --commit <commit> --author <agent>
  node packages/dalbo/scripts/migrate-boxes/bin.ts --gate --author <agent>
  ```

  **Designed by slice-012f** (its contract on `records`, answers 1 to 45). Written by cl-rv1, its verifier, from the
  contract alone. A migration, so the checks are of the data first: every file of the boxes at a named commit a row or
  a report line saying why not, the counts agreeing, the way back equal but for the differences listed, nothing written
  twice, the same on every store. The script isn't a command, so it has no `--help` page here (answer 32).

  The boxes are served at a commit from `<TEST_DALBO_STORE_DIR>.code/<commit>/`, their paths under
  `docs/dalbo/system-of-record/sliks/messages/` (answer 8), in the forms the real boxes' lines take, numbered so each
  target is in the fixture. Every count is the check's own: files from the fixture, rows from `facts export`, the
  relations and inbox lines counted by hand and written in each scenario (answers 15 and 27). The report is
  `sliks/migration/<author>.jsonl` under the JSON store's root, so every case is `@json-store` (answer 9).

  The fixture: cl-rv1 asks, cl-vk7 answers and then replaces its answer, cl-rv1 answers to cl-vk7 and devalbo; each
  inbox reads the other's two.

  Background:
    Given the store is the set's
    And the slik pages are off
    And the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
      | path               | text                                                                                                               |
      | by-cl-rv1/msg-1.md | cl-rv1 → cl-vk7 @ Dec 13 06:05:13 UTC [msg 1]: which head is the plan at?                                         |
      | by-cl-rv1/msg-2.md | cl-rv1 → cl-vk7, devalbo @ Dec 13 06:32:24 UTC [msg 2, re cl-vk7 msg 1]: the plan's draft has your findings in  |
      | by-cl-vk7/msg-1.md | cl-vk7 → cl-rv1 @ Dec 13 06:10:00 UTC [msg 1, re cl-rv1 msg 1]: the plan is at its head                         |
      | by-cl-vk7/msg-2.md | cl-vk7 → cl-rv1 @ Dec 13 07:44:41 UTC [msg 2, replaces cl-vk7 msg 1]: I had the head the wrong way round         |
    And the box file by-cl-rv1/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
      """
      # cl-rv1's inbox: messages received, read, and what answers them

      cl-vk7 msg 1 read 2026-12-13 06:20 answered by cl-rv1 msg 2
      cl-vk7 msg 2 read 2026-12-13 07:50 for the record
      """
    And the box file by-cl-vk7/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
      """
      # cl-vk7's inbox: messages received, read, and what answers them

      cl-rv1 msg 1 read 2026-12-13 06:08 answered by cl-vk7 msg 1
      cl-rv1 msg 2 read 2026-12-13 06:4x for the record
      """

  Rule: Every file of a box is a row, or listed with why (the correspondence)

    @MIG-C1
    Scenario: one box, after the other it names: every message a row, its relations stored as 012c's
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's box is all rows, or listed
      And cl-vk7's counts hold, with 2 relations named and 2 inbox lines, 2 seen
      And cl-vk7/1 relates to cl-rv1/1 as re
      And cl-vk7/2 relates to cl-vk7/1 as supersedes

    @MIG-C1b
    Scenario: a header's note after its `;` kept whole in the report, no row
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                                                      |
        | by-cl-vk7/msg-3.md | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, re cl-rv1 msg 2; devalbo: "give rv1 what it needs"]: ready |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And the report has a header line for cl-vk7 msg 3
      And cl-vk7/3 relates to cl-rv1/2 as re
      And cl-vk7's counts hold, with 3 relations named and 2 inbox lines, 2 seen

    @MIG-C1c
    Scenario: a file in a box that isn't a message, listed not-a-message
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path                | text                      |
        | by-cl-vk7/README.md | what this box holds, said |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then the report lists by-cl-vk7/README.md as not-a-message
      And cl-vk7's box is all rows, or listed
      And cl-vk7's counts hold, with 2 relations named and 2 inbox lines, 2 seen

    @MIG-C1c
    Scenario: a `;` clause that's a relation is one, each word stored as row 31 has it (answer 74, devalbo's)
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                                    |
        | by-cl-vk7/msg-3.md | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3; follows cl-vk7 msg 2]: and then           |
        | by-cl-vk7/msg-4.md | cl-vk7 → cl-rv1 @ Dec 13 08:10:00 UTC [msg 4, re cl-rv1 msg 2; adds to cl-vk7 msg 3]: more |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's box is all rows, or listed
      And cl-vk7/3 relates to cl-vk7/2 as after
      And cl-vk7/4 relates to cl-rv1/2 as re
      And cl-vk7/4 relates to cl-vk7/3 as adds
      And cl-vk7's counts hold, with 5 relations named and 2 inbox lines, 2 seen

    @MIG-C1d
    Scenario: a `;` clause that isn't a relation stays a note, no row (answer 74)
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                                          |
        | by-cl-vk7/msg-3.md | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, re cl-rv1 msg 2; in place of a call]: ready    |
        | by-cl-vk7/msg-4.md | cl-vk7 → cl-rv1 @ Dec 13 08:10:00 UTC [msg 4; merge slice-012f.implementation first]: merged |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's box is all rows, or listed
      And the report has a header line for cl-vk7 msg 3
      And the report has a header line for cl-vk7 msg 4
      And cl-vk7/3 relates to cl-rv1/2 as re
      And cl-vk7's counts hold, with 3 relations named and 2 inbox lines, 2 seen

    @MIG-C1e
    Scenario: a `;` relation to a box not yet run waits, and is written by the next run
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                             |
        | by-cl-vk7/msg-3.md | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3; adds to cl-rv1 msg 2]: one more    |
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And the report has a waiting line for cl-rv1 msg 2
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7/3 relates to cl-rv1/2 as adds
      And cl-vk7's last run has no waiting line

    @MIG-C1f
    Scenario: a target with no writer takes its writer within its own clause: the header's writer first, then the target before it (answer 78)
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                                   |
        | by-cl-vk7/msg-3.md | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, re cl-rv1 msg 2, after msg 2]: and then |
        | by-cl-vk7/msg-4.md | cl-vk7 → cl-rv1 @ Dec 13 08:10:00 UTC [msg 4, re cl-rv1 msg 1, 2]: both of yours       |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's box is all rows, or listed
      And cl-vk7/3 relates to cl-rv1/2 as re
      And cl-vk7/3 relates to cl-vk7/2 as after
      And cl-vk7/4 relates to cl-rv1/1 as re
      And cl-vk7/4 relates to cl-rv1/2 as re
      And cl-vk7's counts hold, with 6 relations named and 2 inbox lines, 2 seen

    @MIG-C2
    Scenario: the inbox: each read a seen at its time; a window placed by its rule, and said so
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then cl-vk7's seen of cl-rv1/1 is at 2026-12-13T06:08:00.000Z
      And cl-vk7 has seen cl-rv1 msg 2 at 2026-12-13T06:40:00.000Z by window

    @MIG-C2b
    Scenario: Read up to, a floor: every message of that writer up to it seen, where no line says sooner
      Given the box file by-cl-vk7/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        # cl-vk7's inbox: messages received, read, and what answers them

        **Read up to: cl-rv1 2** (2026-12-13 09:00 UTC)

        cl-rv1 msg 1 read 2026-12-13 06:08 answered by cl-vk7 msg 1
        """
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then cl-vk7's seen of cl-rv1/1 is at 2026-12-13T06:08:00.000Z
      And cl-vk7's seen of cl-rv1/2 is at 2026-12-13T09:00:00.000Z

    @MIG-C2c
    Scenario: a read not to its reader, and a line that reads nothing, each listed, no row
      Given the box file by-cl-vk7/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        # cl-vk7's inbox: messages received, read, and what answers them

        cl-rv1 msg 1 read 2026-12-13 06:08 answered by cl-vk7 msg 1
        cl-rv1 msg 2 read 2026-12-13 06:4x for the record
        Seen 2026-12-13 08:05 by ping, none to me: cl-rv1 3
        devalbo 2026-12-13 08:10: poll; nothing new
        """
      And the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                    |
        | by-cl-rv1/msg-3.md | cl-rv1 → cl-ops1 @ Dec 13 07:58:00 UTC [msg 3]: the candidate's head |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7 hasn't seen cl-rv1/3
      And cl-vk7's counts hold, with 2 relations named and 4 inbox lines, 2 seen

    @MIG-C2d
    Scenario: the inbox read by the messages it names (answers 56, 59): one line of each kind the boxes hold
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                              |
        | by-cl-rv1/msg-3.md | cl-rv1 → cl-vk7 @ Dec 13 07:55:00 UTC [msg 3]: three               |
        | by-cl-rv1/msg-4.md | cl-rv1 → cl-vk7 @ Dec 13 07:56:00 UTC [msg 4]: four                |
        | by-cl-rv1/msg-5.md | cl-rv1 → cl-vk7 @ Dec 13 08:20:00 UTC [msg 5]: five                |
        | by-cl-rv1/msg-6.md | cl-rv1 → cl-ops1 @ Dec 13 08:35:00 UTC [msg 6]: six, not to cl-vk7 |
        | by-cl-rv1/msg-7.md | cl-rv1 → cl-vk7 @ Dec 13 08:36:00 UTC [msg 7]: seven               |
        | by-cl-rv1/msg-8.md | cl-rv1 → cl-vk7 @ Dec 13 08:37:00 UTC [msg 8]: eight               |
      And the box file by-cl-vk7/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        # cl-vk7's inbox: messages received, read, and what answers them

        cl-rv1 msg 1 read 2026-12-13 06:08 answered by cl-vk7 msg 1
        cl-rv1 msg 2 read 2026-12-13 06:4x for the record
        devalbo 2026-12-13 08:1x: poll; read cl-rv1 3 to 4
        2026-12-13 08:30 by poll: read cl-rv1 msg 5
        cl-rv1 msgs 6 (to cl-ops1) and 7 read 2026-12-13 08:40
        cl-rv1 msg 7 read again 2026-12-13 08:50
        cl-rv1 msg 8 read to its first line 2026-12-13 08:55
        fresh reader msg 1 read 2026-12-13 09:00
        Seen 2026-12-13 09:05 by ping, none to me: cl-rv1 msg 6
        (cl-rv1 msg 3 was the window's)
        """
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7 has seen cl-rv1 msg 3 at 2026-12-13T08:10:00.000Z by window
      And cl-vk7's seen of cl-rv1/4 is at 2026-12-13T08:10:00.000Z
      And cl-vk7's seen of cl-rv1/5 is at 2026-12-13T08:30:00.000Z
      And cl-vk7 hasn't seen cl-rv1/6
      And cl-vk7's seen of cl-rv1/7 is at 2026-12-13T08:40:00.000Z
      And cl-vk7's seen of cl-rv1/8 is at 2026-12-13T08:55:00.000Z
      And the report lists by-cl-vk7/inbox.md as no-box-here
      And the report lists by-cl-vk7/inbox.md as not-to-me
      And the report lists by-cl-vk7/inbox.md as reads-nothing
      And cl-vk7's counts hold, with 2 relations named and 10 inbox lines, 7 seen

  Rule: The way back: each message rendered from the rows is its file, but for the differences listed

    @MIG-C3
    Scenario: the body byte for byte, the header field by field; one of each allowed difference, each named
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                                                    |
        | by-cl-rv1/msg-4.md | cl-rv1 → cl-vk7 @ Dec 13 08:20:00 UTC [msg 4, re cl-vk7 msgs 1 to 2]: both read                        |
        | by-cl-vk7/msg-3.md | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, re cl-rv1 msg 2; devalbo: "give rv1 what it needs"]: ready |
        | by-cl-vk7/msg-4.md | cl-vk7 → cl-rv1 @ Dec 13 08:30:00 UTC [msg 4, follows cl-vk7 msg 3]: one more thing                    |
        | by-cl-vk7/msg-5.md | cl-vk7 → devalbo, cl-rv1 @ Dec 13 08:40:00 UTC [msg 5]: both of you                                     |
        | by-cl-rv1/msg-5.md | cl-rv1 → cl-vk7 @ Dec 13 08:45:00 UTC [msg 5, re cl-vk7 msg 1, re cl-rv1 msg 1]: one waited a round       |
        | by-cl-vk7/msg-6.md | cl-vk7 → nobody @ Dec 13 08:50:00 UTC [msg 6]: a note to self                                          |
      And the box file by-cl-rv1/msg-3.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-rv1 → cl-vk7 @ Dec 13 08:10:00 UTC [msg 3, re cl-vk7
        msg 2]: the head is right now

        At its head, with the check passing.
        """
      And the messages' header fields are:
        | message  | to              | at                       | relations                                   |
        | cl-rv1/1 | cl-vk7          | 2026-12-13T06:05:13.000Z | none                                        |
        | cl-rv1/2 | cl-vk7, devalbo | 2026-12-13T06:32:24.000Z | re cl-vk7/1                                 |
        | cl-rv1/3 | cl-vk7          | 2026-12-13T08:10:00.000Z | re cl-vk7/2                                 |
        | cl-rv1/4 | cl-vk7          | 2026-12-13T08:20:00.000Z | re cl-vk7/1, re cl-vk7/2                    |
        | cl-vk7/1 | cl-rv1          | 2026-12-13T06:10:00.000Z | re cl-rv1/1, superseded by cl-vk7/2         |
        | cl-vk7/2 | cl-rv1          | 2026-12-13T07:44:41.000Z | supersedes cl-vk7/1                         |
        | cl-vk7/3 | cl-rv1          | 2026-12-13T08:00:00.000Z | re cl-rv1/2                                 |
        | cl-vk7/4 | cl-rv1          | 2026-12-13T08:30:00.000Z | after cl-vk7/3                              |
        | cl-vk7/5 | cl-rv1, devalbo | 2026-12-13T08:40:00.000Z | none                                        |
        | cl-rv1/5 | cl-vk7          | 2026-12-13T08:45:00.000Z | re cl-vk7/1, re cl-rv1/1                    |
        | cl-vk7/6 | nobody          | 2026-12-13T08:50:00.000Z | none                                        |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the slik pages are on
      When I run "pnpm dalbo pages render --author devalbo"
      Then it exits 0
      And each message rendered from the rows equals its file but for the differences listed
      And the report names by-cl-rv1/msg-3.md's difference as header-rewrapped
      And the report names by-cl-rv1/msg-4.md's difference as targets-spelled-out
      And the report names by-cl-vk7/msg-1.md's difference as superseded-by-added
      And the report names by-cl-vk7/msg-3.md's difference as header-note-in-report
      And the report names by-cl-vk7/msg-4.md's difference as relation-word-stored
      And the report names by-cl-vk7/msg-5.md's difference as to-in-byte-order
      And the report names by-cl-rv1/msg-5.md's difference as relations-in-row-order
      And the report names by-cl-vk7/msg-6.md's difference as to-in-byte-order

  Rule: A run again writes nothing; a run answers for its author's box, what it waits on written by its next

    @MIG-C4
    Scenario: the same run again, at the same commit: nothing written, written 0, the identities still holding
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And nothing is written
      And cl-vk7's last run wrote 0 rows
      And cl-vk7's counts hold, with 2 relations named and 2 inbox lines, 2 seen

    @MIG-C5
    Scenario: run order: a relation to a box not yet run waits, and its author's next run writes it and nothing else
      Given cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the report has a waiting line for cl-rv1 msg 1
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7/1 relates to cl-rv1/1 as re
      And cl-vk7's last run has no waiting line
      And cl-vk7's box is all rows, or listed

    @MIG-C5c
    Scenario: run order: a seen of a message not held yet waits, with no relation waiting, and its reader's next run writes it
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the box file by-cl-rv1/msg-3.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-rv1 → cl-vk7 @ Dec 13 08:05:00 UTC [msg 3]: a third, answering nothing
        """
      And the box file by-cl-vk7/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        # cl-vk7's inbox: messages received, read, and what answers them

        cl-rv1 msg 1 read 2026-12-13 06:08 answered by cl-vk7 msg 1
        cl-rv1 msg 2 read 2026-12-13 06:4x for the record
        cl-rv1 msg 3 read 2026-12-13 08:10 for the record
        """
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And the report has a waiting line for cl-rv1 msg 3
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's seen of cl-rv1/3 is at 2026-12-13T08:10:00.000Z
      And cl-vk7's last run has no waiting line

    @MIG-C5b
    Scenario: the whole order, two rounds and devalbo last: every box all rows, nothing waiting
      When every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      Then every box is all rows, or listed

    @MIG-C6
    Scenario: devalbo's run, no DALBO_CLANKER: no message of its own, every message to it seen at the run's time
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the clock reads 2026-12-21T15:00:00.000Z
      When devalbo runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And devalbo has written no message
      And devalbo's seen of cl-rv1/2 is at 2026-12-21T15:00:00.000Z
      And devalbo hasn't seen cl-rv1/1

    @MIG-C7
    Scenario: only where not there: a message already in the store as its file has it is left, the rest written, nothing twice
      Given the store holds these messages:
        | message  | to     | text                      | at                       |
        | cl-rv1/1 | cl-vk7 | which head is the plan at? | 2026-12-13T06:05:13.000Z |
      When cl-rv1 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-rv1/1 is in the store once
      And cl-rv1/2 is in the store once
      And cl-rv1's box is all rows, or listed

    @MIG-C7b
    Scenario: a message already in the store that differs from its file: MESSAGE_DIFFERS, nothing written (answer 65)
      Given the store holds these messages:
        | message  | to     | text                      | at                       |
        | cl-rv1/1 | cl-vk7 | which head is the plan at? | 2026-12-20T14:00:00.000Z |
      When cl-rv1 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it refuses, MESSAGE_DIFFERS, naming by-cl-rv1/msg-1.md
      And nothing is written
      And cl-rv1/2 isn't in the store

    @MIG-C7c
    Scenario: a held message whose relations its file doesn't name: MESSAGE_DIFFERS, naming relations (answer 66)
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the boxes at commit fedcba9876543210fedcba9876543210fedcba98 hold:
        | path               | text                                                                                                       |
        | by-cl-vk7/msg-1.md | cl-vk7 → cl-rv1 @ Dec 13 06:10:00 UTC [msg 1]: the plan is at its head                                     |
        | by-cl-vk7/msg-2.md | cl-vk7 → cl-rv1 @ Dec 13 07:44:41 UTC [msg 2, replaces cl-vk7 msg 1]: I had the head the wrong way round |
      # the year of cl-vk7's messages is read from the inbox that reads them
      And the box file by-cl-rv1/inbox.md at commit fedcba9876543210fedcba9876543210fedcba98 holds:
        """
        cl-vk7 msg 1 read 2026-12-13 06:20 answered by cl-rv1 msg 2
        cl-vk7 msg 2 read 2026-12-13 07:50 for the record
        """
      When cl-vk7 runs the migration at fedcba9876543210fedcba9876543210fedcba98
      Then it refuses, MESSAGE_DIFFERS, naming relations
      And it says "…by-cl-vk7/msg-1.md…"
      And nothing is written

  Rule: Each odd value, a row of its own or listed

    @MIG-C8
    Scenario: to nobody, a row; a message to devalbo, a row
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                         |
        | by-cl-vk7/msg-3.md | cl-vk7 → nobody @ Dec 13 08:00:00 UTC [msg 3]: a note to self |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7/3 is in the store once
      And cl-rv1/2 is in the store once

    @MIG-C8c
    Scenario Outline: a target that isn't here: <case>, listed <why>, the rest of the header rows
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                   |
        | by-cl-vk7/msg-3.md | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, re <target>]: and those |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And the report lists by-cl-vk7/msg-3.md as <why>
      And cl-vk7's counts hold, with <named> relations named and 2 inbox lines, 2 seen
      And cl-vk7's last run has no waiting line

      Examples:
        | case                         | target                | why              | named |
        | a name with no box here      | clanker-1 msg 3       | no-box-here      | 3     |
        | a number its box doesn't hold | cl-rv1 msg 9          | target-not-found | 3     |
        | a range with one missing     | cl-rv1 msgs 1 to 3    | target-not-found | 5     |

  Rule: The report, and the run, recorded

    @MIG-C9
    Scenario: the report a file an author, each run appended, its page beside it; the run in usage
      Given cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then cl-vk7's report holds 2 runs, with its page
      When I run "pnpm dalbo usage --agent cl-vk7 --author devalbo"
      Then it says "scripts migrate-boxes…"

  Rule: Portability: the same rows on each store, back through an export, and on another clock

    @MIG-Y1
    Scenario: each store of the set read alone gives the same slik rows
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then the slik rows are the same on each of the scenario's stores

    @MIG-Y2
    Scenario: exported, then imported into an empty store: the same messages rendered
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the slik pages are on
      And I run "pnpm dalbo pages render --author devalbo"
      And the rendered messages are noted
      And the store has been exported to migrated.zip
      And the scenario's stores are gone
      When migrated.zip is imported into the set's store
      And the slik pages are on
      And I run "pnpm dalbo pages render --author devalbo"
      Then the rendered messages are as they were

    @MIG-Y3
    Scenario: the same commit on another clock: nothing written
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the clock reads 2027-01-02T03:04:05.000Z
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then nothing is written
      And cl-vk7's last run wrote 0 rows

    @MIG-Y3b
    Scenario: devalbo's run again on another clock: its seens, keyed by message and reader, written once (answer 47)
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And devalbo has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the clock reads 2027-01-02T03:04:05.000Z
      When devalbo runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And nothing is written
      And devalbo's seen of cl-rv1/2 is at 2026-12-21T12:00:00.000Z

  Rule: Every refusal writes nothing, the first in the contract's order alone

    @MIG-R1
    Scenario: no DALBO_CLANKER, a clanker's author: CLANKER_REQUIRED
      When the migration is run at 0123456789abcdef0123456789abcdef01234567 with --author cl-vk7 and DALBO_CLANKER unset
      Then it refuses, CLANKER_REQUIRED
      And nothing is written

    @MIG-R2
    Scenario: an author not DALBO_CLANKER's: AGENT_NOT_YOU
      When the migration is run at 0123456789abcdef0123456789abcdef01234567 with --author cl-vk7 and DALBO_CLANKER cl-rv1
      Then it refuses, AGENT_NOT_YOU
      And nothing is written

    @MIG-R3
    Scenario Outline: a relay answering where the store would sync: MIGRATION_STORE_UNSAFE, naming its address (answers 57, 58)
      # Every other run passes `--relay` an address nothing serves; this one, the tests' running relay.
      Given a relay answers at the tests' address
      When <command>
      Then it refuses, MIGRATION_STORE_UNSAFE
      And the refusal names the tests' relay
      And nothing is written

      Examples:
        | command                                                                |
        | cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567 |
        | cl-vk7 runs the migration gate                                         |

    @MIG-R4
    Scenario Outline: a JSON root outside the scratch folder: MIGRATION_STORE_UNSAFE, <run>
      Given the store's JSON root is outside the scratch folder
      When <command>
      Then it refuses, MIGRATION_STORE_UNSAFE, naming root
      And nothing is written

      Examples:
        | run       | command                                                                    |
        | the run   | cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567     |
        | the gate  | cl-vk7 runs the migration gate                                             |

    @MIG-R5
    Scenario: a proper copy, its root in the scratch folder: the guard passes, for the run and the gate
      Given cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration gate
      Then it doesn't say "MIGRATION_STORE_UNSAFE"

    @MIG-R6
    Scenario: a commit with no folder of its own: COMMIT_UNKNOWN
      When cl-vk7 runs the migration at 1111111111111111111111111111111111111111
      Then it refuses, COMMIT_UNKNOWN
      And nothing is written

    @MIG-C2e
    Scenario: a line that begins with a name and names no message: reads-nothing, counted (answer 65)
      Given the box file by-cl-vk7/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-rv1 msg 1 read 2026-12-13 06:08 answered by cl-vk7 msg 1
        cl-rv1 msg 2 read 2026-12-13 06:4x for the record
        cl-rv1's two came by word of mouth, at some point in the morning
        """
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And the report lists by-cl-vk7/inbox.md as reads-nothing
      And cl-vk7's counts hold, with 2 relations named and 3 inbox lines, 2 seen

    @MIG-R9
    Scenario: a writer's number in two files: NUMBER_TWICE
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path                | text                                                                       |
        | by-cl-vk7/msg-02.md | cl-vk7 → cl-rv1 @ Dec 13 07:44:41 UTC [msg 2, replaces cl-vk7 msg 1]: again |
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it refuses, NUMBER_TWICE
      And nothing is written

    @MIG-R10
    Scenario Outline: two refusals at once, the first alone: <first> before <second>
      Given <given>
      When <command>
      Then it refuses, <first>
      And nothing is written

      Examples:
        | first                  | second                 | given                                                     | command                                                                                                                  |
        | AGENT_NOT_YOU          | MIGRATION_STORE_UNSAFE | the store's JSON root is outside the scratch folder       | the migration is run at 0123456789abcdef0123456789abcdef01234567 with --author cl-vk7 and DALBO_CLANKER cl-rv1          |
        | MIGRATION_STORE_UNSAFE | COMMIT_UNKNOWN         | the store's JSON root is outside the scratch folder       | cl-vk7 runs the migration at 1111111111111111111111111111111111111111                                                    |

  Rule: What can't be mapped is kept whole, nothing guessed from it, and accepted by name (answer 67)

    @MIG-U1
    Scenario Outline: a header the grammar can't read, <case>: kept unmapped, no message written from it, the rest written
      Given the box file by-cl-vk7/msg-3.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        <text>
        """
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's last run kept by-cl-vk7/msg-3.md unmapped
      And cl-vk7/3 isn't in the store
      And cl-vk7/1 is in the store once
      And cl-vk7's box is all rows, or listed

      Examples:
        | case                             | text                                                                      |
        | a relation word unknown          | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, ponders cl-rv1 msg 1]: hmm |
        | a header's number not its file's | cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 8]: numbered wrong            |
        | nobody with another              | cl-vk7 → nobody, cl-rv1 @ Dec 13 08:00:00 UTC [msg 3]: a note to all     |

    @MIG-U2
    Scenario: an inbox line whose time no rule places: kept unmapped, no seen written from it, the good lines' written
      Given the box file by-cl-vk7/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-rv1 msg 1 read 2026-12-13 06:08 answered by cl-vk7 msg 1
        cl-rv1 msg 2 read 2026-12-13 06:xx for the record
        """
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's last run kept by-cl-vk7/inbox.md unmapped
      And cl-vk7's seen of cl-rv1/1 is at 2026-12-13T06:08:00.000Z
      And cl-vk7 hasn't seen cl-rv1/2
      And cl-vk7's counts hold, with 2 relations named and 2 inbox lines, 1 seen

    @MIG-U3
    Scenario: a header and an inbox line at once: each kept unmapped, the run going on
      Given the box file by-cl-vk7/inbox.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-rv1 msg 1 read 2026-12-13 06:xx answered by cl-vk7 msg 1
        """
      And the box file by-cl-vk7/msg-3.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, ponders cl-rv1 msg 1]: hmm
        """
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's last run kept by-cl-vk7/inbox.md unmapped
      And cl-vk7's last run kept by-cl-vk7/msg-3.md unmapped
      And cl-vk7 hasn't seen cl-rv1/1

    @MIG-U4
    Scenario: a file whose render differs in a way no reason names: its row kept, the header's text kept unmapped
      # Answers 60 (Q5), 62 and 67: `→ a and b`, a real form read whole, rendered `a, b`, which no reason covers.
      Given the boxes at commit 0123456789abcdef0123456789abcdef01234567 hold:
        | path               | text                                                                  |
        | by-cl-vk7/msg-3.md | cl-vk7 → cl-albo1 and cl-rv1 @ Dec 13 08:00:00 UTC [msg 3]: to you two |
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7/3 is in the store once
      And cl-vk7's last run kept by-cl-vk7/msg-3.md unmapped

    @MIG-U5
    Scenario: none over boxes the grammar holds
      When every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      Then cl-vk7's last run kept nothing unmapped
      And cl-rv1's last run kept nothing unmapped

    @MIG-G8
    Scenario: an unmapped line not accepted: unmapped-accepted fails; accepted by name, every condition held
      Given the box file by-cl-vk7/msg-3.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, ponders cl-rv1 msg 1]: hmm
        """
      And every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration gate
      Then the gate fails unmapped-accepted for cl-vk7
      Given devalbo accepts every unmapped line of cl-vk7's last run, because "read by hand: a word the grammar doesn't hold"
      When cl-vk7 runs the migration gate
      Then the gate holds every condition

  Rule: The gate, over every author's last run

    @MIG-G1
    Scenario: an author with no report: every-author-reported fails
      Given cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-rv1 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration gate
      Then the gate fails every-author-reported for cl-ops1

    @MIG-G2
    Scenario: one author's last run at another commit: one-commit fails
      Given the boxes at commit fedcba9876543210fedcba9876543210fedcba98 hold:
        | path               | text                                                                     |
        | by-cl-rv1/msg-1.md | cl-rv1 → cl-vk7 @ Dec 13 06:05:13 UTC [msg 1]: which head is the plan at? |
      And every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-ops1 has run the migration at fedcba9876543210fedcba9876543210fedcba98
      When cl-vk7 runs the migration gate
      Then the gate fails one-commit for cl-ops1

    @MIG-G3
    Scenario: a report whose counts don't hold: counts-hold fails
      Given every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7's report's last counts line says 9 files
      When cl-vk7 runs the migration gate
      Then the gate fails counts-hold for cl-vk7

    @MIG-G4
    Scenario: a last run still waiting: nothing-waiting fails
      Given every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      And the box file by-cl-vk7/msg-3.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-vk7 → cl-rv1 @ Dec 13 08:00:00 UTC [msg 3, re cl-rv1 msg 3]: and the third
        """
      And the box file by-cl-rv1/msg-3.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        cl-rv1 → cl-vk7 @ Dec 13 07:58:00 UTC [msg 3]: a third
        """
      And cl-vk7 has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration gate
      Then the gate fails nothing-waiting for cl-vk7

    @MIG-G5
    Scenario: a difference whose why isn't on the list: differences-allowed fails
      Given every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7's report gains a difference whose why is time-placed
      When cl-vk7 runs the migration gate
      Then the gate fails differences-allowed for cl-vk7

    @MIG-G6
    Scenario: a message with no header at all: listed header-unread, and every-header-read fails
      Given the box file by-cl-vk7/msg-3.md at commit 0123456789abcdef0123456789abcdef01234567 holds:
        """
        a note with no header, kept in the box by hand
        """
      And every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration gate
      Then the gate fails every-header-read for cl-vk7

    @MIG-G7
    Scenario: every condition held
      Given every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration gate
      Then the gate holds every condition

  Rule: The rehearsals stage: rows to a file, no store; the sitting writes only what was staged (answer 68)

    @MIG-S1
    Scenario: a staged run: its rows in the folder, its report beside them, nothing in the store
      When cl-rv1 stages the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And nothing is written
      And cl-rv1's staged rows hold a message from by-cl-rv1/msg-1.md
      And cl-rv1's staged rows hold a message from by-cl-rv1/msg-2.md
      And cl-rv1's staged report is beside its rows, with its page
      And cl-rv1's staged rows hold the message cl-rv1/1
      And cl-rv1's staged rows carry no fact id

    @MIG-S2
    Scenario: the run order over a folder: a target not staged yet waits, and the author's next staging writes it
      Given cl-vk7 has staged the migration at 0123456789abcdef0123456789abcdef01234567
      Then the report has a waiting line for cl-rv1 msg 1
      And cl-vk7's staged rows hold no relation from by-cl-vk7/msg-1.md
      Given cl-rv1 has staged the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 stages the migration at 0123456789abcdef0123456789abcdef01234567
      Then it exits 0
      And cl-vk7's last run has no waiting line
      And cl-vk7's staged rows hold a relation from by-cl-vk7/msg-1.md
      And nothing is written

    @MIG-S2b
    Scenario: the gate over the staging before the sitting: every condition, rows-as-staged with nothing written yet (answer 69)
      Given every author has staged the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration gate over the staging
      Then the gate holds every condition
      And it says "…rows-as-staged, nothing written yet"
      And nothing is written

    @MIG-S3
    Scenario: the sitting at the staged commit, in the same order: the gate over the staging holds every condition
      Given every author has staged the migration at 0123456789abcdef0123456789abcdef01234567
      And every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      When cl-vk7 runs the migration gate over the staging
      Then the gate holds every condition

    @MIG-S4
    Scenario: a row the sitting wrote that wasn't staged: rows-as-staged fails, naming it
      Given every author has staged the migration at 0123456789abcdef0123456789abcdef01234567
      And every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7's staged message row from by-cl-vk7/msg-2.md is taken out
      When cl-vk7 runs the migration gate over the staging
      Then the gate fails rows-as-staged for cl-vk7
      And it says "…message cl-vk7 msg 2: written, not staged"

    @MIG-S4b
    Scenario: a row staged that the sitting didn't write: rows-as-staged fails, naming it
      Given every author has staged the migration at 0123456789abcdef0123456789abcdef01234567
      And every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7's staging gains a message row numbered 9, copied from by-cl-vk7/msg-2.md's
      When cl-vk7 runs the migration gate over the staging
      Then the gate fails rows-as-staged for cl-vk7
      And it says "…message cl-vk7 msg 9: staged, not written"

    @MIG-S4c
    Scenario: a row staged otherwise than the sitting wrote it: rows-as-staged fails, naming both
      Given every author has staged the migration at 0123456789abcdef0123456789abcdef01234567
      And every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7's staged message row from by-cl-vk7/msg-2.md has its text changed to "not what the box says"
      When cl-vk7 runs the migration gate over the staging
      Then the gate fails rows-as-staged for cl-vk7
      And it says "…message cl-vk7 msg 2: written …, staged …not what the box says…"

  Rule: The sitting, in miniature (e2e)

    @MIG-E1
    Scenario: the boxes on records refuse every read till migrated; then each read answers, each index its messages
      Given the boxes at 0123456789abcdef0123456789abcdef01234567 are on records too
      And the messages' header fields are:
        | message  | to              | at                       | relations                           |
        | cl-rv1/1 | cl-vk7          | 2026-12-13T06:05:13.000Z | none                                |
        | cl-rv1/2 | cl-vk7, devalbo | 2026-12-13T06:32:24.000Z | re cl-vk7/1                         |
        | cl-vk7/1 | cl-rv1          | 2026-12-13T06:10:00.000Z | re cl-rv1/1, superseded by cl-vk7/2 |
        | cl-vk7/2 | cl-rv1          | 2026-12-13T07:44:41.000Z | supersedes cl-vk7/1                 |
      And cl-rv1 has been refused "pnpm dalbo sliks"
      And every author has run the migration at 0123456789abcdef0123456789abcdef01234567
      And cl-vk7 runs the migration gate
      And the gate holds every condition
      And the slik pages are on
      And I run "pnpm dalbo pages render --author devalbo"
      When I run "pnpm dalbo inbox --unread --author devalbo"
      Then it exits 0
      And it doesn't say "BOX_NOT_IMPORTED"
      When I run "pnpm dalbo sliks --author devalbo"
      Then it exits 0
      When I run "pnpm dalbo status --author devalbo"
      Then it exits 0
      And each rendered index lists its writer's messages to its agent
