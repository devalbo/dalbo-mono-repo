@command:view-checks @store-setup:none
Feature: dalbo view checks

  ```text
  dalbo view checks [--exit-code] [--author <agent>] [--relay URL] [<slice or folder>...]
  ```

  **slice-046f1's.** Drafted by cl-albo1 with its design; CHECKS-NOW-11 added by its builder, cl-rp1.

  Who has this computer's workers now, and who's waiting: a line a check, the longest running first. It opens no store, and
  changes nothing. `-` is what nobody said. A check whose process has gone without a word is never shown as running.

  The SLICE column is the slice its branch is of, or else its folder's name, and what's typed is whatever that column shows, or a folder's
  name though the column has its slice.

  `--exit-code` is for a script, as `poll` has it: 0 for no check there, 1 for one running or waiting, 2 for unable. A slice or a
  folder that no check has ever been run of here is refused, so a name typed wrong is never taken for a check that has ended.
  **0 is also what one gives whose next check hasn't begun.**

  Each scenario has a home folder of its own, and each command here is run at a time the scenario gives.

  Rule: A line a check, with what it has and what it waits for

    @slice:046f1 @test-id:CHECKS-NOW-01 @test-phase:quick+
    Scenario: Seeing who has the workers, before I start a long run

      Given this computer lets 13 workers run at once
      And at 09:48 cl-vk7 started "check" on slice-003a4, for "slice-003a4's hand-off"
      And its suite dalbo:scenarios has 9 workers
      And at 09:56 cl-rv1 started "check:all" on slice-033d2
      And its suite dalbo:unit has been waiting since 09:56
      When at 10:00 I run "pnpm dalbo view checks"
      Then it prints:
        """
        CHECK      WHOSE   SLICE        SINCE   WORKERS  WAITING         FOR
        check      cl-vk7  slice-003a4  12 min  9        -               slice-003a4's hand-off
        check:all  cl-rv1  slice-033d2  4 min   0        1 suite, 4 min  -
        9 of 13 workers in use
        """
      And it exits 0

    @slice:046f1 @test-id:CHECKS-NOW-02
    Scenario: A suite started by itself is named, with its folder where nothing says a slice

      Given this computer lets 13 workers run at once
      And at 09:54 cl-rp1 started the suite dalbo:stress by itself, in the folder dalbo-mono-repo-057j, and it has 6 workers
      When at 10:00 I run "pnpm dalbo view checks"
      Then it prints:
        """
        CHECK                WHOSE   SLICE                 SINCE  WORKERS  WAITING  FOR
        vitest dalbo:stress  cl-rp1  dalbo-mono-repo-057j  6 min  6        -        -
        6 of 13 workers in use
        """

    @slice:046f1 @test-id:CHECKS-NOW-03
    Scenario: Nothing is running

      Given this computer lets 13 workers run at once
      When I run "pnpm dalbo view checks"
      Then it prints:
        """
        no check is running
        """
      And it exits 0

    @slice:046f1 @test-id:CHECKS-NOW-07
    Scenario: A check that's still at its static checks has no suite yet, and waits for none

      Given this computer lets 13 workers run at once
      And at 09:59 cl-vk7 started "check" on slice-003a4
      When at 10:00 I run "pnpm dalbo view checks"
      Then it prints:
        """
        CHECK  WHOSE   SLICE        SINCE  WORKERS  WAITING  FOR
        check  cl-vk7  slice-003a4  1 min  0        -        -
        0 of 13 workers in use
        """

  Rule: One that's gone is never shown as running

    @slice:046f1 @test-id:CHECKS-NOW-04
    Scenario: A check that was killed

      Given this computer lets 13 workers run at once
      And cl-vk7 started "check" on slice-003a4
      And its suite dalbo:scenarios has 9 workers
      And that check and its suite are killed
      When I run "pnpm dalbo view checks"
      Then it prints:
        """
        no check is running
        1 check has gone without a word, and 9 workers are still down as its: the next suite to ask frees them, or pnpm workers:tidy
        """

  Rule: A script can wait for a slice's check to end

    @slice:046f1 @test-id:CHECKS-NOW-05
    Scenario Outline: --exit-code <code>: <case>

      Given a check of slice-033d2 that has ended
      And cl-vk7 started "check" on slice-003a4
      And its suite dalbo:scenarios <has>
      And cl-ops1 started "check:all" on the branch candidate/main/031h4, in the folder dalbo-mono-repo-candidate
      When I run "pnpm dalbo view checks --exit-code <asked>"
      Then it exits <code>

      Examples:
        | case                          | has           | asked                     | code |
        | the slice's is running        | has 9 workers | slice-003a4               | 1    |
        | the slice's is waiting        | is waiting    | slice-003a4               | 1    |
        | the slice's has ended         | has 9 workers | slice-033d2               | 0    |
        | a candidate's, by its folder  | has 9 workers | dalbo-mono-repo-candidate | 1    |

    @slice:046f1 @test-id:CHECKS-NOW-11
    Scenario: A folder typed whose check is listed by its slice: it's found all the same, so a script never goes ahead

      Given this computer lets 13 workers run at once
      And at 09:54 cl-vk7 started "check" on the branch slice-003a4-some-work, in the folder dalbo-mono-repo-003a4
      And its suite dalbo:unit has 4 workers
      And at 09:55 cl-rv1 started "check" on slice-033d2
      And its suite dalbo:unit has 9 workers
      When at 10:00 I run "pnpm dalbo view checks --exit-code dalbo-mono-repo-003a4"
      Then it prints:
        """
        CHECK  WHOSE   SLICE        SINCE  WORKERS  WAITING  FOR
        check  cl-vk7  slice-003a4  6 min  4        -        -
        13 of 13 workers in use
        """
      And it exits 1

    @slice:046f1 @test-id:CHECKS-NOW-08
    Scenario: A name typed wrong is refused, so that a script doesn't go ahead

      Given a check of slice-033d2 that has ended
      When I run "pnpm dalbo view checks --exit-code slice-033d9"
      Then it prints:
        """
        dalbo: CHECK_NOT_KNOWN: no check of slice-033d9 has been run on this computer
          name a slice or a folder as the SLICE column shows it: pnpm dalbo view checks
        """
      And it exits 2

  Rule: What it can't see is said, and never taken for nothing running

    @slice:046f1 @test-id:CHECKS-NOW-09
    Scenario: A newer dalbo has closed the record to this one

      Given a newer dalbo has closed the record to those before format 2
      When I run "pnpm dalbo view checks --exit-code"
      Then it prints:
        """
        dalbo: CHECKS_NEED_NEWER: …/.dalbo/machine/shared.sqlite needs a dalbo that knows format 2, and this one knows 1
          merge main here, and run it again
        """
      And it exits 2

    @slice:046f1 @test-id:CHECKS-NOW-10
    Scenario: A row of the record that can't be read

      Given a row of the record's suites that has no package
      When I run "pnpm dalbo view checks --exit-code"
      Then it prints:
        """
        dalbo: CHECKS_UNREADABLE: …/.dalbo/machine/shared.sqlite: has a row in suites that can't be read: …
              → at package
          so whether a check is running can't be said
        """
      And it exits 2

  Rule: It changes nothing

    @slice:046f1 @test-id:CHECKS-NOW-06
    Scenario: A computer that has never run a suite is left as it was

      Given a home folder with nothing in it
      When I run "pnpm dalbo view checks"
      Then it prints:
        """
        no check is running
        """
      And the home folder still has nothing in it
