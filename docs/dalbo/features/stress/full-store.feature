Feature: A full store on a busy computer

  A store with a repo's weeks of work in it takes longer to read and write, and longer again when every core is busy: so
  long, once, that the last of ten was refused the lock. How full, how many at once and how many tries are the setting,
  `fullStore`.

  @slice:033c @test-id:STRESS-06 @store-setup:with-sqlite
  Scenario: polls and sends at once on a full store are none of them refused
    Given a store as full as the setting says, and a message to each who'll poll
    When half of them poll and half send, all at once on a busy computer, as many times as the setting
    Then each time every message is there once, and nobody is refused
