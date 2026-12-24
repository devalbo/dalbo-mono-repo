@command:slice-start @slice:044
Feature: dalbo slice start --in, refused

  **slice-044.** What `dalbo slice start --in <folder>` won't do, tried as [slice-start-in.feature](slice-start-in.feature)
  has it: git is a stand-in, and "changes nothing" is what git knows and every row, the same before and after. By cl-rv1.

  Background:
    Given the store is the set's

  Rule: Each refusal is the same both ways, and changes nothing

    Scenario Outline: refused both ways: <case>
      Given two repos alike, where <there>
      When <slice> is started by hand in one, and by --in in the other, with "<options>"
      Then both are refused <code>, exiting 2
      And neither changed anything

      Examples:
        | id        | case                              | code               | slice                  | there                                                               | options                                        |
        | START-40a | a slice not added                 | SLICE_NOT_FOUND    | slice-009              | slice-001 is added                                                  | --title "Validate slice start"                 |
        | START-40b | a slice started already           | SLICE_STARTED      | slice-001              | slice-001 is started, and its branch made                           | --title "Another title"                        |
        | START-40c | a slice past planned              | SLICE_MOVE_INVALID | slice-001              | slice-001 is added and building                                     | --title "Validate slice start"                 |
        | START-40d | a parent with no start            | ONTO_INVALID       | slice-001a             | slice-001a is added under slice-001, and branch by-hand is made      | --title "A part"                               |
        | START-40e | another branch than its parent's  | ONTO_INVALID       | slice-001a             | slice-001 is started, its branch made, and slice-001a added under it | --title "A part" --onto main                   |
        | START-40f | a branch to start on not there    | BRANCH_NOT_FOUND   | slice-001a             | slice-001a is added under slice-001, and branch by-hand is made      | --title "A part" --onto nowhere                |
        | START-40g | its branch there, with other work | BRANCH_EXISTS      | slice-001              | slice-001 is added, and its branch has somebody's work on it         | --title "Validate slice start"                 |
        | START-40h | a file at its plan's path         | PLAN_EXISTS        | slice-001              | slice-001 is added, and another file is committed at its plan's path | --title "Validate slice start"                 |
        | START-40i | a plan's file that isn't there    | PLAN_INVALID       | slice-001              | slice-001 is added                                                  | --plan-from nowhere.md                         |
        | START-40j | a purpose subslice given a title  | VALUE_INVALID      | slice-001.verification | slice-001 is started, its branch made, and its verification added    | --title "A part"                               |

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
      And a start by --in was stopped at the branch, with "--title 'Validate slice start'"
      And the folder has been removed since, git not told
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then it's refused FOLDER_TAKEN, naming the folder
      And git worktree unlock is said, and git worktree remove after it
      And nothing changed
