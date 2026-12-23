Feature: Authors at work at once

  Clankers share one store, and send, label and poll whenever they like. How many is the setting, `dalbosAtOnce`.

  @slice:031e @test-id:STRESS-03
  Scenario: authors at work at once lose nothing, as many as the setting
    Given as many authors as the setting has dalbos at once, each with a message to answer
    When each sends, labels and polls, all of them at once, 20 times
    Then each time every message is there once, with a number of its own
    And each time nobody is refused
