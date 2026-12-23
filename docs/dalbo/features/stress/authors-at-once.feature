Feature: Authors at work at once

  Clankers share one store, and send, label and poll whenever they like.

  @slice:031e @test-id:STRESS-03
  Scenario: five authors at work at once lose nothing
    Given five authors, each with a message to answer
    When each sends, labels and polls, all five at once, 20 times
    Then each time every message is there once, with a number of its own
    And each time nobody is refused
