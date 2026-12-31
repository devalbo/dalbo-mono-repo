Feature: A writer killed partway

  A dalbo can be stopped at any moment, by its terminal closing or the machine going down.

  @slice:031e @test-id:STRESS-04
  Scenario: a writer killed partway leaves its write whole, or not there
    Given a store with a slice in it
    When a dalbo adding a slice is killed partway, before each of its steps in turn
    Then each time the next command works, or does once its own advice is followed
    And a read that finds it in some stores alone says that the next write finishes it
    And each time the slice is there whole, or not at all, once the next write has ended
