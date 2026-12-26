@command:slice-start @slice:044
Feature: dalbo slice start --in, stopped and run again

  **slice-044.** A start by `--in` stopped at each of its steps, then typed again, tried as
  [slice-start-in.feature](slice-start-in.feature) has it. By cl-rv1.

  Not here, for a unit test: a stop between its two rows, which nothing outside dalbo can make. An install is a setting of
  `config.json`'s, which only a JSON store has, so those cases run where there's one.

  Background:
    Given the store is the set's

  Rule: Stopped anywhere, it's run again as typed

    What was made stays, and the next run goes on from it. A step is stopped by the stand-in, which fails it once. The end is
    a start's that was never stopped.

    Scenario Outline: stopped at <at>, then run again
      Given two repos alike, where slice-001 is added
      And in one of them a start by --in was stopped at <at>, with "--title 'Validate slice start'"
      When slice-001 is started by --in in both, with "--title 'Validate slice start'"
      Then both exit 0
      And both kept the same rows
      And both have the same plan
      And both have the same branch, from the same commit, with the same files in its one commit

      Examples:
        | id        | at                  |
        | START-41a | the folder          |
        | START-41c | the plan's file     |
        | START-41d | the branch          |
        | START-41e | the plan's adding   |
        | START-41f | the plan's commit   |
        | START-41g | the mark's removal  |
        | START-41h | the start's row     |

    @test-id:START-41b @store-setup:with-json
    Scenario: stopped at the install, then run again
      Given a repo with an install set, where slice-001 is added
      And a start by --in was stopped at the install, with "--title 'Validate slice start'"
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then it exits 0
      And the install was run once, in the new folder, with CI set to true

    Scenario Outline: main moved after <after>: the start stays at the commit it began from
      Given a repo where slice-001 is added
      And a start by --in was stopped at <at>, with "--title 'Validate slice start'"
      And main has moved on since
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then it exits 0
      And the branch is from the commit main was at before

      Examples:
        | id        | after                       | at                |
        | START-41j | the folder was made         | the plan's file   |
        | START-41k | the plan's file was written | the branch        |
        | START-41l | the branch was made         | the plan's adding |

    @test-id:START-41m
    Scenario: its own branch, out in the first folder, asked for in another
      Given a repo where slice-001 is added
      And a start by --in was stopped at the plan's adding, with "--title 'Validate slice start'"
      When slice-001 is started by --in in another folder, with "--title 'Validate slice start'"
      Then it's refused BRANCH_EXISTS, naming the first folder
      And nothing changed

    @test-id:START-41n
    Scenario: the plan mended since it was committed
      Given a repo where slice-001 is added, and a draft is in the main checkout
      And a start by --in was stopped at the mark's removal, with "--plan-from {{main}}/draft.md"
      And the draft has been mended since
      When slice-001 is started by --in, with "--plan-from {{main}}/draft.md"
      Then it's refused BRANCH_EXISTS, saying the branch has an earlier version of the plan
      And it doesn't say to give another --short
      And nothing changed

    @test-id:START-41o @store-setup:with-json
    Scenario: another start of the slice got in while it installed
      Given a repo with an install set, where slice-001 is added
      When slice-001 is started by --in, with "--title 'Validate slice start'", and by hand by cl-vk7 while it installs
      Then it's refused SLICE_STARTED
      And one start of the slice is kept
      And the new folder and its branch are still there, and are said
