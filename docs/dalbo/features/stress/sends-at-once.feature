Feature: Messages sent at once

  A clanker's session can start two dalbos at once, and one author's databases are shared by both. slice-033 found
  messages lost and reads refused this way, a few times in a hundred, by chance.

  @slice:031e @test-id:STRESS-01
  Scenario: one author's two sends at once are both kept
    Given an author who has sent before
    When it sends two messages at once, 60 times
    Then each time both are kept, each with a number of its own

  @slice:031e @test-id:STRESS-01b @store-setup:with-evolu
  Scenario: a new author's two sends at once are both kept
    Given an author with no database yet
    When it sends two messages at once, 60 times
    Then each time both are kept, each with a number of its own

  @slice:031e @test-id:STRESS-02
  Scenario: a send and three reads at once all work
    Given an author who has sent before
    When it sends a message beside three reads, 60 times
    Then each time all four exit 0 and say nothing on stderr
    And each time every command's record is kept
