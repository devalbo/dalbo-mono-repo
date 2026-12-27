Feature: Seeing which landing moved a count

  Each landing keeps what every checker counted, in a folder named for its commit, under historic/runs. I want to
  see whether a count went up or down, and where, without running the checkers again.

  @slice:023h @test-id:COUNTS-01
  Scenario Outline: Comparing two landings when <what happened>

    Given the first landing's folder has lint-dailies' result, counting <before> of "eslint/max-params" in "packages/dalbo/src/cli"
    And the second landing's folder has lint-dailies' result, counting <after> there
    When I ask what moved, by running:
      """
      pnpm counts:trend historic/runs --between <first commit> <second commit>
      """
    Then it says "<said>"
    And it ends with exit code 0

    Examples:
      | what happened      | before | after | said                                                          |
      | the count went up  | 41     | 44    | up 3: eslint/max-params in packages/dalbo/src/cli, 41 to 44   |
      | the count fell     | 44     | 41    | down 3: eslint/max-params in packages/dalbo/src/cli, 44 to 41 |
      | the last one went  | 1      | none  | down 1: eslint/max-params in packages/dalbo/src/cli, 1 to none |
      | the first one came | none   | 1     | up 1: eslint/max-params in packages/dalbo/src/cli, none to 1  |
      | nothing changed    | 41     | 41    | nothing moved                                                 |

  @slice:023h @test-id:COUNTS-02
  Scenario: One place got better and another got worse

    Given the first landing counted 5 of "eslint/max-params" in "packages/dalbo/src/cli" and 2 in "packages/dalbo/src/poll"
    And the second landing counted 3 in "packages/dalbo/src/cli" and 4 in "packages/dalbo/src/poll"
    When I ask what moved between them, as above
    Then it says "up 2: eslint/max-params in packages/dalbo/src/poll, 2 to 4"
    And it says "down 2: eslint/max-params in packages/dalbo/src/cli, 5 to 3"
    And it doesn't say "nothing moved"
    And it ends with exit code 0

  @slice:023h @test-id:COUNTS-06
  Scenario: A smell moved from one file to another in the same package, which the approved list can't show

    Given the first landing counted 2 of "mutable" in "packages/lint/src/a.ts" and 1 in "packages/lint/bin/b.ts"
    And the second landing counted 1 in "packages/lint/src/a.ts" and 2 in "packages/lint/bin/b.ts"
    When I ask what moved between them, as above
    Then it says "up 1: mutable in packages/lint/bin/b.ts, 1 to 2"
    And it says "down 1: mutable in packages/lint/src/a.ts, 2 to 1"
    And it ends with exit code 0

  @slice:023h @test-id:COUNTS-03
  Scenario Outline: Being told when the two can't simply be compared, because <what's wrong>

    Given the first landing's folder has lint-dailies' result
    And for the second landing there's <what's there>
    When I ask what moved between them, as above
    Then it says "<said>"
    And it ends with exit code <code>

    Examples:
      | what's wrong            | what's there                                | said                                                                 | code |
      | the commit is mistyped  | no folder at all                            | nothing was kept for <second commit>                                 | 2    |
      | the file is damaged     | a lint-dailies.json with its commit missing | lint-dailies.json isn't a check's result: commit is missing          | 2    |
      | the format is unknown   | a lint-dailies.json that says format 2      | lint-dailies.json is format 2, and this reads format 1               | 2    |
      | it wasn't counted there | a folder with naked-types.json alone        | lint-dailies wasn't counted at the second, which isn't the same as 0 | 0    |
      | the tool has changed    | one measured by another version of oxlint    | measured differently: oxlint 1.98.0, then oxlint 1.99.0             | 0    |

  @slice:023h @test-id:COUNTS-04
  Scenario: Seeing every count over all the landings

    Given three landings, whose lint-dailies counted 41, then nothing kept by it, then 44 of "eslint/max-params"
    And in the same three naked-types counted 9, then 8, then 7 of "string"
    When I ask for the trend, by running:
      """
      pnpm counts:trend historic/runs
      """
    Then the first line is "up 3: lint-dailies eslint/max-params: 41, not counted, 44"
    And a line after it is "down 1: naked-types string: 9, 8, 7"
    And it ends with exit code 0

  @slice:023h @test-id:COUNTS-05
  Scenario Outline: Keeping a landing's counts when <what happened>

    Given a small project with one checker, where <the project>
    When I keep its counts, by running:
      """
      pnpm counts:keep historic/runs
      """
    Then it says "<said>"
    And it ends with exit code <code>

    Examples:
      | what happened                | the project                             | said                                                                   | code |
      | all is well                  | everything is committed                 | kept: naked-types at <commit>                                          | 0    |
      | it was done already          | its counts are kept at this commit      | already kept: naked-types at <commit>                                  | 0    |
      | something isn't committed    | a file is changed and not committed     | not kept: naked-types read files that aren't committed                 | 1    |
      | the checker couldn't look    | the checker can't list the files        | not kept: naked-types couldn't look, which isn't the same as finding 0 | 1    |
