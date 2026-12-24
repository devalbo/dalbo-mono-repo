@command:slice-start @slice:044
Feature: dalbo slice start --in

  ```text
  dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] --in <folder> [--author <agent>]
  ```

  **slice-044.** One command makes the folder, the branch and the plan's commit, installs, and marks the slice as being
  built: what `slice start` prints for a person to run, run by dalbo, and `slice set --state building` after it. Without
  `--in`, everything is as [slice-start.feature](slice-start.feature) has it. Written by cl-rv1, for cl-vk7 to build to.

  **Each case is tried both ways, from two repos alike:** by hand, where the step runs each line `slice start` printed and
  then sets the slice as building; and by `--in`. What each left is compared, all but ids and times. git is a stand-in in every
  one, which keeps the folders, branches and commits it's asked for, and no real git is run.

  Background:
    Given the store is the set's

  Rule: The two ways do the same

    The git steps are the same but for the folder's own, which only `--in` has: it's made, marked and unmarked.

    Scenario Outline: started both ways: <case>
      Given two repos alike, where <there>
      When <slice> is started by hand in one, and by --in in the other, with "<options>"
      Then both took the same git steps, in the same order
      And both kept the same rows
      And both have the same plan
      And both have the same branch, from the same commit, with the same files in its one commit
      And the main checkout of the one started by --in is as it was

      Examples:
        | id        | case                                  | slice                  | there                                                               | options                                             |
        | START-39a | a draft in the main checkout          | slice-001              | slice-001 is added, and a draft is in the main checkout              | --plan-from draft.md                                |
        | START-39b | a draft in the new folder             | slice-001              | slice-001 is added, and a draft is committed on main                 | --plan-from {{the new folder}}/draft.md             |
        | START-39c | a draft outside the repo              | slice-001              | slice-001 is added, and a draft is outside the repo                  | --plan-from {{outside}}/draft.md                    |
        | START-39d | a title                               | slice-001              | slice-001 is added                                                  | --title "Validate slice start"                      |
        | START-39e | a short name given                    | slice-001              | slice-001 is added                                                  | --title "Validate slice start" --short brief        |
        | START-39f | a slice planned already               | slice-001              | slice-001 is added and planned                                      | --title "Validate slice start"                      |
        | START-39g | a part, from its parent's branch      | slice-001a             | slice-001 is started, its branch made, and slice-001a added under it | --title "A part"                                    |
        | START-39h | a part, from the branch --onto names  | slice-001a             | slice-001a is added under slice-001, and branch by-hand is made      | --title "A part" --onto by-hand                     |
        | START-39i | a purpose subslice, with no plan      | slice-001.verification | slice-001 is started, its branch made, and its verification added    |                                                     |
        | START-39j | a purpose subslice, its branch there  | slice-001.verification | slice-001 is started, and its verification added, its branch made    |                                                     |

    @test-id:START-39k
    Scenario: a difference is found
      Given two repos alike, where slice-001 is added
      When slice-001 is started by hand in both, with "--title 'Validate slice start'", one of them never committing its plan
      Then the two are found to differ in their git steps, and in their branch

    @test-id:START-39l
    Scenario: a field that differs is found
      Given two repos alike, where slice-001 is added
      When slice-001 is started by hand in both, with "--title 'Validate slice start'", one of them set as planned at the end
      Then the two are found to differ in their rows

    @test-id:START-39m
    Scenario: the install is run in the new folder, and nothing is kept waiting for an answer
      Given two repos alike, where slice-001 is added
      When slice-001 is started by hand in one, and by --in in the other, with "--title 'Validate slice start'"
      Then the install was run once, in the new folder, with CI set to true
      And the new folder has no mark left on it

    @test-id:START-39n
    Scenario: with no install set, none is run, and it says so
      Given a repo where slice-001 is added, and its config sets no install
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then it exits 0
      And no install was run
      And what it says names sliceStart.install

  Rule: Each refusal is the same both ways, and changes nothing

    Scenario Outline: refused both ways: <case>
      Given two repos alike, where <there>
      When <slice> is started by hand in one, and by --in in the other, with "<options>"
      Then both are refused <code>, exiting 2
      And neither changed anything

      Examples:
        | id        | case                              | code               | slice                  | there                                                               | options                                        |
        | START-40a | a slice not added                 | SLICE_NOT_FOUND    | slice-009              | slice-001 is added                                                  | --title "Validate slice start"                 |
        | START-40b | a slice started already           | SLICE_STARTED      | slice-001              | slice-001 is started, and its branch made                           | --title "Validate slice start"                 |
        | START-40c | a slice past planned              | SLICE_MOVE_INVALID | slice-001              | slice-001 is added and building                                     | --title "Validate slice start"                 |
        | START-40d | a parent with no start            | ONTO_INVALID       | slice-001a             | slice-001a is added under slice-001, and branch by-hand is made      | --title "A part"                               |
        | START-40e | another branch than its parent's  | ONTO_INVALID       | slice-001a             | slice-001 is started, its branch made, and slice-001a added under it | --title "A part" --onto main                   |
        | START-40f | a branch to start on not there    | BRANCH_NOT_FOUND   | slice-001a             | slice-001a is added under slice-001, and branch by-hand is made      | --title "A part" --onto nowhere                |
        | START-40g | its branch there, with other work | BRANCH_EXISTS      | slice-001              | slice-001 is added, and its branch has somebody's work on it         | --title "Validate slice start"                 |
        | START-40h | a file at its plan's path         | PLAN_EXISTS        | slice-001              | slice-001 is added, and another file is committed at its plan's path | --title "Validate slice start"                 |
        | START-40i | a plan's file that isn't there    | PLAN_INVALID       | slice-001              | slice-001 is added                                                  | --plan-from nowhere.md                         |
        | START-40j | a purpose subslice given a title  | VALUE_INVALID      | slice-001.verification | slice-001 is started, its branch made, and its verification added    | --title "A part"                               |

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
        | START-41b | the install         |
        | START-41c | the plan's file     |
        | START-41d | the branch          |
        | START-41e | the plan's adding   |
        | START-41f | the plan's commit   |
        | START-41g | the mark's removal  |
        | START-41h | the start's row     |
        | START-41i | the building row    |

    Scenario Outline: main moved after <after>: the start stays at the commit it began from
      Given a repo where slice-001 is added
      And a start by --in was stopped after <after>, with "--title 'Validate slice start'"
      And main has moved on since
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then it exits 0
      And the branch is from the commit main was at before, and so was the install

      Examples:
        | id        | after       |
        | START-41j | the folder  |
        | START-41k | the install |
        | START-41l | the branch  |

    @test-id:START-41m
    Scenario: its own branch, out in the first folder, asked for in another
      Given a repo where slice-001 is added
      And a start by --in was stopped after the branch, with "--title 'Validate slice start'"
      When slice-001 is started by --in in another folder, with "--title 'Validate slice start'"
      Then it's refused BRANCH_EXISTS, naming the first folder
      And nothing changed

    @test-id:START-41n
    Scenario: the plan mended since it was committed
      Given a repo where slice-001 is added, and a draft is in the main checkout
      And a start by --in was stopped after the plan's commit, with "--plan-from draft.md"
      And the draft has been mended since
      When slice-001 is started by --in, with "--plan-from draft.md"
      Then it's refused BRANCH_EXISTS, saying the branch has an earlier version of the plan
      And it doesn't say to give another --short
      And nothing changed

    @test-id:START-41o
    Scenario: another start of the slice got in while it installed
      Given a repo where slice-001 is added
      When slice-001 is started by --in, with "--title 'Validate slice start'", and by hand by cl-vk7 while it installs
      Then it's refused SLICE_STARTED
      And the stores hold 1 sliceStartedOnBranch facts
      And the new folder and its branch are still there, and are said

  Rule: Another's folder is never touched

    Scenario Outline: a folder that isn't its own: <case>
      Given a repo where slice-001 is added
      And <folder>
      When slice-001 is started by --in in that folder, with "--title 'Validate slice start'"
      Then it's refused FOLDER_TAKEN, naming the folder
      And nothing changed

      Examples:
        | id        | case                                     | folder                                                          |
        | START-41p | the main checkout, clean, on main        | that folder is the main checkout, on main                       |
        | START-41q | the main checkout, on its own branch     | that folder is the main checkout, on slice-001-validate-slice-start |
        | START-41r | one made by hand, on main's line         | that folder was made by hand, at main's commit, with no mark    |
        | START-41s | one with another slice's mark            | that folder has the mark of a start of slice-002                |
        | START-41t | a folder that's no worktree              | that folder is somebody's, and git doesn't know it              |

    @test-id:START-41u
    Scenario: a folder that's gone, and git still has it
      Given a repo where slice-001 is added
      And a start by --in was stopped after the folder, with "--title 'Validate slice start'"
      And the folder has been removed since, git not told
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then it's refused FOLDER_TAKEN, naming the folder
      And it says "git worktree unlock" before "git worktree prune"
      And nothing changed

  Rule: Without --in, nothing is run

    @test-id:START-42
    Scenario: what's printed is what was printed before, and no git step is run
      Given a repo where slice-001 is added
      When slice-001 is started without --in, with "--title 'Validate slice start'"
      Then it prints:
        """
        {{started-slice-001}}
        """
      And no git step was run

  Rule: A read makes no branch, and an install keeps nobody waiting

    @test-id:START-43a
    Scenario: slices, with a branch not made: its commands, and nothing made
      Given a repo where slice-001 is added
      And slice-001 was started without --in, with "--title 'Validate slice start'", and its branch never made
      When I run "pnpm dalbo slices"
      Then what it prints has the start's git commands
      And no git step was run

    @test-id:START-43b
    Scenario: another's write while the install runs isn't kept waiting
      Given a repo where slice-001 is added
      When slice-001 is started by --in, with "--title 'Validate slice start'", and cl-vk7 adds a slice while it installs
      Then cl-vk7's slice was added before the install ended
      And it exits 0
