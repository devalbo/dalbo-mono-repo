Feature: q
  @not-built:slice-020
  Scenario: A fails as it says, midway
    Given a start
    When it runs
    Then it says fine
    And it ends
  @not-built:slice-020
  Scenario: B fails as it says, last step
    Given a start
    When it runs
    Then it says fine
  @not-built:slice-021
  Scenario: C another slice
    Given a start
    When it runs
    Then it says fine
    And it ends
  @not-built:slice-020
  Scenario: D fails at its Given
    Given a broken start
    When it runs
    Then it says fine
  @not-built:slice-020
  Scenario: E fails otherwise
    Given a start
    When it runs otherwise
    Then it says fine
    And it ends
  @not-built:slice-020
  Scenario: F passes
    Given a start
    When it runs well
    Then it says fine
