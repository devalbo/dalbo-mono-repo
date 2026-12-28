@command:check @slice:003a4 @store-setup:none
Feature: dalbo check

  ```text
  dalbo check [--before STEP] [--reviewing WHAT...] [--stop-at-first-failure] [--cached] [--author AGENT]
  ```

  **slice-003a4's contract.** Written by cl-rp1 from its plan and contract, before its code was read, for cl-vk7 to build to.

  A repo has a program of its own that runs its checks. `dalbo check` starts it, keeps what it did as a run, and never changes its
  answer: how it exits is how the checks did. What's kept is a log on this computer, and no store is opened. Its runs are read by
  `dalbo runs`, in [runs.feature](runs.feature), where it's also said which of them is its commit's pass.

  **The program here is made up, and runs no check.** The root's `package.json` names it, `"dalbo": { "checksBy": ["node", "tools/checks.mjs"] }`,
  and it does what the scenario says. Where it's said to pass them all, it tells of three checks: `sizes` and `naked-types` in the
  stage `static`, then `scenarios` in `tests`. It offers the steps `next-edit`, `review`, `main` and `next-day`, `review` where none is typed, and the reviews `source-code` and `docs`.
  **git is a stand-in,** put first on the `PATH`. **To run one by hand,** in a repo of your own: write such a program, name it, commit both, and type the command.

  Rule: The answer is the checks' own

    @test-id:CHECKS-01 @test-phase:quick+
    Scenario: Checking my work before I ask for a review, and having it on record

      I've finished a change. I want the checks that go before a review run over it, and to be able to show later that they were.

      Given a repo whose checks program prints as it goes, and passes them all
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 0
      And dalbo says "sizes: 1204 files, all right"
      And the checks program was started once, with "--before review"
      And the run is kept as passed
      And each of its checks is kept:
        | stage  | check       | place | how    | took | waited |
        | static | sizes       | root  | passed | 1200 | -      |
        | static | naked-types | root  | passed | 1200 | -      |
        | tests  | scenarios   | dalbo | passed | 9000 | 7000   |

    @test-id:CHECKS-02
    Scenario Outline: A check fails: it exits as the checks did, and what failed is kept: <does>
      Given a repo whose checks program <does>
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits <code>
      And the run is kept as failed in <stage>, by <check>

      Examples:
        | id        | does                                   | code | stage  | check       |
        | CHECKS-02a | fails naked-types, in static           | 1    | static | naked-types |
        | CHECKS-02b | fails scenarios, in tests              | 1    | tests  | scenarios   |
        | CHECKS-02c | fails scenarios, in tests, and exits 7 | 7    | tests  | scenarios   |

    @test-id:CHECKS-03
    Scenario Outline: A run that says less than a pass, or something else than it did, is no pass: <does>
      Given a repo whose checks program <does>
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits <code>
      And the run is kept as disagrees

      Examples:
        | id        | does                                                    | code |
        | CHECKS-03a | says all passed, and exits 1                            | 1    |
        | CHECKS-03b | tells nothing, and exits 0                              | 0    |
        | CHECKS-03c | names no check, and says it passed                      | 0    |
        | CHECKS-03d | says static failed, and that it passed                  | 0    |
        | CHECKS-03e | never ends tests, and says it passed                    | 0    |
        | CHECKS-03f | names typecheck, and never runs it                      | 0    |
        | CHECKS-03g | never says that it ended                                | 0    |
        | CHECKS-03h | says static passed, with naked-types among the failed   | 0    |
        | CHECKS-03i | says static passed, and that naked-types failed         | 0    |
        | CHECKS-03j | says static passed, and that naked-types isn't known    | 0    |
        | CHECKS-03k | says static passed, and nothing of naked-types          | 0    |
        | CHECKS-03l | tells a line that dalbo doesn't know, and says it passed | 0    |
        | CHECKS-03m | never says what it runs, and says it passed              | 0    |
        | CHECKS-03n | says that it failed, and exits 0                         | 0    |
        | CHECKS-03o | passes typecheck, which no stage said it runs            | 0    |

    @test-id:CHECKS-04
    Scenario: It tells nothing and fails: a failure, in no stage
      Given a repo whose checks program tells nothing, and exits 1
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 1
      And the run is kept as failed, in no stage

    @test-id:CHECKS-05
    Scenario: The program is killed: never taken for a pass
      Given a repo whose checks program is killed in tests
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it doesn't exit 0

    @test-id:CHECKS-06
    Scenario: Stopped partway: what had passed is kept, and what hadn't ended isn't known
      Given a repo whose checks program is stopped in tests
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 1
      And each of its checks is kept:
        | stage  | check       | place | how       | took | waited |
        | static | sizes       | root  | passed    | 1200 | -      |
        | static | naked-types | root  | passed    | 1200 | -      |
        | tests  | scenarios   | dalbo | not-known | 1200 | -      |

  Rule: What's asked for is the program's to understand

    @test-id:CHECKS-07
    Scenario Outline: Each word goes through as it's typed: <typed>
      Given a repo whose checks program passes them all
      When I run there:
        """
        pnpm dalbo check <typed> --author cl-vk7
        """
      Then it exits 0
      And the checks program was started once, with "<typed>"

      Examples:
        | id        | typed                                    |
        | CHECKS-07a | --before next-edit                       |
        | CHECKS-07b | --before main                            |
        | CHECKS-07c | --before next-day                        |
        | CHECKS-07d | --before review --stop-at-first-failure  |
        | CHECKS-07e | --before main --cached                   |

    @test-id:CHECKS-08
    Scenario: No step typed: the one the program would take
      Given a repo whose checks program passes them all
      When I run there:
        """
        pnpm dalbo check --author cl-vk7
        """
      Then it exits 0
      And the checks program was started once, with "--before review"

    @test-id:CHECKS-09
    Scenario: Only what a review is of: what's left out is named, and the run is a part
      Given a repo whose checks program runs sizes alone, and says what it leaves out
      When I run there:
        """
        pnpm dalbo check --before review --reviewing docs --author cl-vk7
        """
      Then it exits 0
      And the checks program was started once, with "--before review --reviewing docs"
      And dalbo says "naked-types"
      And dalbo says "scenarios"
      And the run is kept as passed in part

  Rule: Refused, no check started, and the way round dalbo named

    @test-id:CHECKS-10
    Scenario Outline: The repo names no program dalbo can start: its package.json <how>
      Given a repo whose checks program passes them all
      And its package.json <how>
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it refuses, <code>, naming check:direct
      And the checks program was never started
      And no run is kept

      Examples:
        | id        | how                                      | code               |
        | CHECKS-10a | names no checks program                  | NO_CHECKS_SET      |
        | CHECKS-10b | names its checks program with no words   | CHECKS_NOT_STARTED |
        | CHECKS-10c | names a checks program that isn't there  | CHECKS_NOT_STARTED |
        | CHECKS-10d | has a word of its own there              | CHECKS_NOT_STARTED |

    @test-id:CHECKS-11
    Scenario Outline: A word the program doesn't offer: those it does are named: <typed>
      Given a repo whose checks program passes them all
      When I run there:
        """
        pnpm dalbo check <typed> --author cl-vk7
        """
      Then it refuses, NOT_OFFERED, naming check:direct
      And dalbo says "<offered>"
      And the checks program was never started
      And no run is kept

      Examples:
        | id        | typed                            | offered     |
        | CHECKS-11a | --before lunch                   | next-edit   |
        | CHECKS-11b | --before review --reviewing tea  | source-code |

  Rule: A record that can't be kept costs the record, and nothing else

    @test-id:CHECKS-12
    Scenario Outline: The store is of no use, and the checks run as ever: it <how>
      Given a repo whose checks program fails scenarios, in tests, and exits 7
      And the store there <how>
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 7
      And the checks program was started once, with "--before review"

      Examples:
        | id        | how                                     |
        | CHECKS-12a | isn't set up                            |
        | CHECKS-12b | has a SQLite file that isn't a database |
        | CHECKS-12c | is a newer dalbo's                      |
        | CHECKS-12d | is an older dalbo's                     |

    @test-id:CHECKS-20
    Scenario: Another dalbo has the store's lock: run and kept, and nothing waited for
      Given a repo whose checks program fails scenarios, in tests, and exits 7
      And another dalbo has the lock of the store there
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 7
      And the run is kept as failed in tests, by scenarios

    @test-id:CHECKS-13
    Scenario: With no store there's nowhere to keep it, and it says so
      Given a repo whose checks program passes them all
      And the store there isn't set up
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 0
      And dalbo says "not recorded"

    @test-id:CHECKS-14
    Scenario: Nobody's name is known: run, and not recorded
      Given a repo whose checks program passes them all
      When I run there:
        """
        pnpm dalbo check --before review
        """
      Then it exits 0
      And dalbo says "not recorded"
      And no run is kept

    @test-id:CHECKS-15
    Scenario: The log of runs can't be written: run, and not recorded
      Given a repo whose checks program fails naked-types, in static
      And the log of runs can't be written
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 1
      And dalbo says "not recorded"
      And no run is kept

    @test-id:CHECKS-16
    Scenario: The log of results can't be written: the run is kept, and it says its checks aren't
      Given a repo whose checks program passes them all
      And the log of results can't be written
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 0
      And the run is kept as passed
      And dalbo says "results"

  Rule: A run can be done again as it was, and says nothing of a person's folders

    @test-id:CHECKS-17
    Scenario Outline: Typed in <folder>: the folder and the command are kept
      Given a repo whose checks program passes them all
      When I run there, in <folder>:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 0
      And the run is kept as typed in <folder>
      And the run's command is kept as "--before review"
      And the worktree's own folder is in its report, and in neither log

      Examples:
        | id        | folder         |
        | CHECKS-17a | .              |
        | CHECKS-17b | packages/dalbo |

  Rule: Each worktree's checks are its own

    @test-id:CHECKS-18
    Scenario: Another worktree's program does otherwise: each runs its own
      Given a repo whose checks program passes them all
      And another worktree, whose checks program fails naked-types, in static
      When I run in the other worktree:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 1
      And the run is kept as failed in static, by naked-types
      And the checks program was never started

    @test-id:CHECKS-19
    Scenario: Two at once: two runs, and neither's stages in the other
      Given a repo whose checks program waits to go on in static, and passes them all
      And another worktree, whose checks program waits to go on in static, and passes them all
      When I run there, and in the other worktree at once:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 0
      And each worktree's program was started once
      And two runs are kept, each with its own two stages and its own end
