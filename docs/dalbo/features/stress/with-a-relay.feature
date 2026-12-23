Feature: At once, with a relay running

  Evolu writes what a sync brings without dalbo's lock, so the same cases are tried again with something to sync with.

  @slice:031e @test-id:STRESS-05 @store-setup:with-evolu
  Scenario: one author's two sends at once are both kept, with a relay
    Given an author who has sent before
    And a relay running
    When it sends two messages at once, 60 times
    Then each time both are kept, each with a number of its own

  @slice:031e @test-id:STRESS-05b @store-setup:with-evolu
  Scenario: five authors at work at once lose nothing, with a relay
    Given five authors, each with a message to answer
    And a relay running
    When each sends, labels and polls, all five at once, 20 times
    Then each time every message is there once, with a number of its own
    And each time nobody is refused
