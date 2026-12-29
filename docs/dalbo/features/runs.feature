@command:runs @slice:003a4 @store-setup:none
Feature: dalbo runs

  ```text
  dalbo runs [RUN] [--commit COMMIT] [--agent AGENT] [--author AGENT]
  ```

  **slice-003a4's contract.** Written by cl-rp1 from its plan and contract, before its code was read, for cl-vk7 to build to.

  What `dalbo check` has kept on this computer: the last twenty runs, newest first, or one of them whole. It reads two logs and opens
  no store. **A hand-off rests on a run that is its commit's pass of `review`:** all of that step passed, with every file committed as
  it began and none moved by its end. Any other is listed too, in words that can't be taken for one.

  The program, git and the repo are the made-up ones [check.feature](check.feature) has.

  Rule: What can be taken for a commit's pass, and what can't

    @test-id:RUNS-01 @test-phase:quick+
    Scenario: Finding the run that shows my commit passed before I ask for a review
      Given a repo whose checks program passes them all
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs --commit {{main}} --author cl-rp1
        """
      Then it exits 0
      And it lists 1 run
      And run 1 of the list has "cl-vk7"
      And its commit has a pass of review

    @test-id:RUNS-02
    Scenario: What had passed over the same files may come from the cache, for a step that lets it
      Given a repo whose checks program passes them all, from the cache
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then its commit has a pass of review

    @test-id:RUNS-03
    Scenario Outline: Its checks passed, and the commit still has no pass of review: it <does>
      Given a repo whose checks program <does>
      When I run there:
        """
        pnpm dalbo check <typed> --author cl-vk7
        """
      Then it exits 0
      And the run is listed for its commit, and is no pass of review
      And run 1 of the list has "<says>"

      Examples:
        | id       | does                                                                   | typed                             | says                                                       |
        | RUNS-03a | passes them all                                                        | --before next-edit                | passed                                                     |
        | RUNS-03b | runs sizes alone, and says what it leaves out                          | --before review --reviewing docs  | passed in part                                             |
        | RUNS-03c | passes them all, from the cache, for a step that asks for a fresh run  | --before review --cached          | passed, from the cache, and this step asks for a fresh run |
        | RUNS-03d | changes a file before its first line                                   | --before review                   | passed, files moved as it ran                              |
        | RUNS-03e | changes a file as it runs                                              | --before review                   | passed, files moved as it ran                              |
        | RUNS-03f | passes them all, a file changed and the log closed once they've begun  | --before review                   | passed, files moved as it ran                              |

    @test-id:RUNS-15
    Scenario: I committed as it ran: what passed is neither commit's
      Given a repo whose checks program waits to go on in static, and passes them all
      When I run there, and commit notes.md as it waits:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then the run is listed for its commit, and is no pass of review
      And run 1 of the list has "passed, files moved as it ran"

    @test-id:RUNS-04
    Scenario Outline: A file wasn't committed as it began: said, and no pass: <there>
      Given a repo whose checks program passes them all
      And <there>
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 0
      And the run is listed for its commit, and is no pass of review
      And run 1 of the list has "passed, files not committed"

      Examples:
        | id       | there                                           |
        | RUNS-04a | notes.md has been changed there, and not committed |
        | RUNS-04b | notes.md is there, and git doesn't know it      |

    @test-id:RUNS-05
    Scenario: The log's last line couldn't be written: its end is from its report, and it says so
      Given a repo whose checks program passes them all, the log closed once they've begun
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs --author cl-rp1
        """
      Then it exits 0
      And it lists 1 run
      And run 1 of the list has "passed"
      And run 1 of the list has "end not recorded"

  Rule: How each came out is said, and one with no end never passed

    @test-id:RUNS-06
    Scenario: Killed partway, dalbo with it: never ended, and never passed
      Given a repo whose checks program is killed in tests, and dalbo with it
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs --author cl-rp1
        """
      Then the run is kept, with no end
      And it lists 1 run
      And run 1 of the list has "never ended"
      And run 1 of the list doesn't have "passed"

    @test-id:RUNS-07
    Scenario: Still going: running, and never passed
      Given a repo whose checks program waits to go on in static, and passes them all
      When I run there "pnpm dalbo check --before review --author cl-vk7", and as it waits:
        """
        pnpm dalbo runs --author cl-rp1
        """
      Then it exits 0
      And it lists 1 run
      And run 1 of the list has "running"
      And run 1 of the list doesn't have "passed"

    @test-id:RUNS-08
    Scenario: What failed is said, by its stage and its check
      Given a repo whose checks program fails naked-types, in static
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs --author cl-rp1
        """
      Then it lists 1 run
      And run 1 of the list has "failed: static: naked-types"

    @test-id:RUNS-09
    Scenario: Another computer's run with no end: nobody here can say whether it's still going
      Given a repo whose checks program passes them all
      And the log of runs has, from before:
        | who    | before | began                    | ended | computer         |
        | cl-rv1 | main   | 2026-12-28T01:40:00.000Z | no    | another-computer |
      When I run there:
        """
        pnpm dalbo runs --author cl-rp1
        """
      Then it lists 1 run
      And run 1 of the list has "no end recorded"

  Rule: Which are listed

    @test-id:RUNS-10
    Scenario: The newest first, and twenty
      Given a repo whose checks program passes them all
      And the log of runs has 23 runs, a minute apart
      When I run there:
        """
        pnpm dalbo runs --author cl-rp1
        """
      Then it exits 0
      And it lists 20 runs
      And they're listed newest first
      And dalbo says "the newest 20 of 23"

    @test-id:RUNS-11
    Scenario: One clanker's runs
      Given a repo whose checks program passes them all
      And the log of runs has, from before:
        | who    | before | began                    | ended  | computer         |
        | cl-vk7 | review | 2026-12-28T01:40:00.000Z | passed | another-computer |
        | cl-rv1 | review | 2026-12-28T01:50:00.000Z | failed | another-computer |
      When I run there:
        """
        pnpm dalbo runs --agent cl-rv1 --author cl-rp1
        """
      Then it lists 1 run
      And run 1 of the list has "cl-rv1"

    @test-id:RUNS-17
    Scenario: One commit's runs, and no other's
      Given a repo whose checks program passes them all
      And the log of runs has, from before:
        | who    | before | began                    | ended  | computer         |
        | cl-rv1 | review | 2026-12-28T01:40:00.000Z | passed | another-computer |
      And notes.md has been committed there since
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs --commit {{main}} --author cl-rp1
        """
      Then it lists 1 run
      And run 1 of the list has "cl-vk7"

    @test-id:RUNS-12
    Scenario Outline: The log has <what>: passed over, and counted
      Given a repo whose checks program passes them all
      And the log of runs has, from before:
        | who    | before | began                    | ended  | computer         |
        | cl-vk7 | review | 2026-12-28T01:40:00.000Z | passed | another-computer |
      And the log of runs has <what>
      When I run there:
        """
        pnpm dalbo runs --author cl-rp1
        """
      Then it exits 0
      And it lists 1 run
      And dalbo says "1 line"

      Examples:
        | id       | what                              |
        | RUNS-12a | a line cut short                  |
        | RUNS-12b | the end of a run that never began |

    @test-id:RUNS-13
    Scenario: A line cut short doesn't spoil the run after it
      Given a repo whose checks program passes them all
      And the log of runs has a line cut short
      When I run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      Then it exits 0
      And its commit has a pass of review

  Rule: One run, whole

    @test-id:RUNS-14
    Scenario: What a run was and how each of its checks did, after its report is gone
      Given a repo whose checks program passes them all
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      And the run's report has been taken away
      When I run there:
        """
        pnpm dalbo runs {{the run}} --author cl-rp1
        """
      Then it exits 0
      And dalbo says "node tools/checks.mjs --before review"
      And dalbo says "static"
      And dalbo says "naked-types"
      And dalbo says "scenarios"
      And dalbo says "9 s"
      And dalbo says "7 s"

    @test-id:RUNS-20
    Scenario: One that ran part of a step says what it left out, and where it was typed
      Given a repo whose checks program runs sizes alone, and says what it leaves out
      And I have run there, in packages/dalbo:
        """
        pnpm dalbo check --before review --reviewing docs --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs {{the run}} --author cl-rp1
        """
      Then it exits 0
      And dalbo says "naked-types, scenarios"
      And dalbo says "packages/dalbo"

    @test-id:RUNS-21
    Scenario: A run that this computer hasn't got is refused, and never an empty list
      Given a repo whose checks program passes them all
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs AAAAAAAAAAAAAAAAAAAAAA --author cl-rp1
        """
      Then it exits 2
      And dalbo says "RUN_NOT_FOUND"

    @test-id:RUNS-18
    Scenario: An earlier run is shown as it was, and nothing of the one after it
      Given a repo whose checks program passes them all
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      And its checks program now fails naked-types, in static
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs {{the run before it}} --author cl-rp1
        """
      Then it exits 0
      And dalbo says "naked-types"
      And dalbo doesn't say "failed"

    @test-id:RUNS-19
    Scenario: A check that came from the cache names the run that really ran it
      Given a repo whose checks program passes them all
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      And its checks program now passes them all, sizes from the cache
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs {{the run}} --author cl-rp1
        """
      Then it exits 0
      And it says sizes is from the cache, run by the run before it

    @test-id:RUNS-16
    Scenario: The log of results has a line cut short: the others are shown, and it's counted
      Given a repo whose checks program passes them all
      And the log of results has a line cut short
      And I have run there:
        """
        pnpm dalbo check --before review --author cl-vk7
        """
      When I run there:
        """
        pnpm dalbo runs {{the run}} --author cl-rp1
        """
      Then it exits 0
      And dalbo says "naked-types"
      And dalbo says "scenarios"
      And dalbo says "1 line"
