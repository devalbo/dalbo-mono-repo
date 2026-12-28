Feature: q
  @not-built:slice-020
  Scenario: 1 LET BY, as it says
    Given a start that works
    When the program says "not built: slice-020"
    Then it says "slice-002"
  @not-built:slice-020
  Scenario: 2 LET BY, at an And after a Then
    When the program says "not built: slice-020"
    Then it says "not built: slice-020"
    And it says "slice-002"
  @not-built:slice-020
  Scenario: 3 fails, another slice
    When the program says "not built: slice-021"
    Then it says "slice-002"
  @not-built:slice-020
  Scenario: 4 fails, at its Given
    Given a start that breaks
    Then it says "slice-002"
  @not-built:slice-020
  Scenario: 5 fails, a crash at its When
    When the program crashes
    Then it says "slice-002"
  @not-built:slice-020
  Scenario: 6 fails, it passes
    When the program says "slice-002"
    Then it says "slice-002"
  @not-built:slice-020
  Scenario: 7 fails, the helper breaks at a Then
    When the program says "not built: slice-020"
    Then the helper breaks
  @not-built:slice-020
  Scenario: 8 fails, a Then that times out
    When the program says "not built: slice-020"
    Then it waits for ever
  @not-built:slice-020
  Scenario: 9 fails, another hook's own check
    Given the store is left wrong
    When the program says "not built: slice-020"
    Then it says "slice-002"
  Scenario: 10 fails, no tag
    When the program says "not built: slice-020"
    Then it says "slice-002"
  @not-built:slice-020
  Scenario Outline: 11 LET BY one row, one fails <n>
    When the program says "<said>"
    Then it says "slice-002"
    Examples:
      | n | said                 |
      | a | not built: slice-020 |
      | b | broken               |
