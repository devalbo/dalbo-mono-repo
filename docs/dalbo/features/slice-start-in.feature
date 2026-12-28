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

  What it refuses is in [slice-start-in-refused.feature](slice-start-in-refused.feature), and a start stopped and run again
  in [slice-start-in-stopped.feature](slice-start-in-stopped.feature): files of their own, so the three run side by side. An
  install is a setting of `config.json`'s, which only a JSON store has, so those cases run where there's one.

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
        | START-39a | a draft in the main checkout          | slice-001              | slice-001 is added, and a draft is in the main checkout              | --plan-from {{main}}/draft.md                       |
        | START-39b | a draft in the folder, there already  | slice-001              | slice-001 is added, and a draft is committed on main                 | --plan-from {{the new folder}}/draft.md             |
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

    @test-id:START-39m @store-setup:with-json
    Scenario: the install is run in the new folder, and never stops to ask
      Given a repo with an install set, where slice-001 is added
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then the install was run once, in the new folder, with CI set to true
      And the new folder has no mark left on it

    @test-id:START-39n
    Scenario: with no install set, none is run, and it says so
      Given a repo where slice-001 is added
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then it exits 0
      And no install was run
      And what it says names sliceStart.install

  Rule: Without --in, nothing is run

    @test-id:START-42
    Scenario: what's printed is what was printed before, and no git step is run
      Given a repo where slice-001 is added
      When slice-001 is started without --in, with "--title 'Validate slice start'"
      Then it prints what slice start prints now
      And no git step was run

  Rule: A read makes no branch, and an install keeps nobody waiting

    @test-id:START-43a
    Scenario: slices, with a branch not made: its commands, and nothing made
      Given a repo where slice-001 is added
      And slice-001 was started without --in, with "--title 'Validate slice start'", and its branch never made
      When slices are listed there
      Then what it prints has the start's git commands
      And no git step was run

    @test-id:START-43b @store-setup:with-json
    Scenario: another's write while the install runs isn't kept waiting
      Given a repo with an install set, where slice-001 is added
      When slice-001 is started by --in, with "--title 'Validate slice start'", and cl-vk7 adds a slice while it installs
      Then cl-vk7's slice was added before the install ended
      And it exits 0

  Rule: It ends by telling the builder to merge first

    What the start is from has moved on by the time somebody builds: a merge, never a rebase, is their first step.

    @test-id:START-44a
    Scenario: said both ways, by hand after the commands
      Given two repos alike, where slice-001 is added
      When slice-001 is started by hand in one, and by --in in the other, with "--title 'Validate slice start'"
      Then each ends by saying the folder, the branch and the commit it's from, then "before the first line of code: git merge main"

    @test-id:START-44b
    Scenario: on another branch, that branch's name
      Given two repos alike, where slice-001 is started, its branch made, and slice-001a added under it
      When slice-001a is started by hand in one, and by --in in the other, with "--title 'A part'"
      Then each ends by saying the folder, the branch and the commit it's from, then "before the first line of code: git merge slice-001-validate-slice-start"

    @test-id:START-44c
    Scenario: said again by a start taken up again, when main has moved
      Given a repo where slice-001 is added
      And a start by --in was stopped at the plan's adding, with "--title 'Validate slice start'"
      And main has moved on since
      When slice-001 is started by --in, with "--title 'Validate slice start'"
      Then the branch is from the commit main was at before
      And each ends by saying the folder, the branch and the commit it's from, then "before the first line of code: git merge main"
