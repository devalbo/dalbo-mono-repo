# A draft of six of them, by cl-albo1 (slice-062d), for how they read. The rest are written by whoever verifies, from the plan's table.
Feature: What every store owes

  dalbo keeps its facts in whichever store you choose. A command never asks which it is, so each one has to behave the
  same. These are run on each store by itself, through the interface a command uses. No command does just one of these
  things, so, unlike a command's scenarios, they can't be run by hand.

  @slice:062d @test-id:STORE-01 @guarantee:store/kept-whole
  Scenario Outline: <store>: A write is kept whole or not at all, even if dalbo is killed partway

    Given three empty <store> stores
    And in each, another dalbo that writes the slices "one", "two" and "three" together
    And the first is killed before its write begins
    And the second is killed once its write is seen on the disk, and before it ends
    And the third is killed once it has been told that its write is done
    When I open each store and list its slices
    Then the first has none of the three
    And the second has all three, or none
    And the third has all three
    And in each I can write the slice "four", and see it listed

    Examples: every store on disk
      | id        | store  |
      | STORE-01a | sqlite |
      | STORE-01b | evolu  |
      | STORE-01c | json   |

  @slice:062d @test-id:STORE-02 @guarantee:store/refused-changes-nothing
  Scenario Outline: <store>: A write that's refused leaves the store as it was

    Given a <store> store with the slice "one"
    When I write the slice "two" together with a slice whose name is empty
    Then the write is refused
    And the store lists the slice "one" alone

    Examples: every store
      | id        | store  |
      | STORE-02a | sqlite |
      | STORE-02b | evolu  |
      | STORE-02c | json   |
      | STORE-02d | memory |

  @slice:062d @test-id:STORE-03 @guarantee:store/others-seen
  Scenario Outline: <store>: What one dalbo has written, another sees the next time it reads

    Given a <store> store that two dalbos have open
    And the second has listed its slices, and found none
    And the first has since written the slice "one"
    When the second lists its slices again
    Then it sees the slice "one"

    Examples: every store on disk
      | id        | store  |
      | STORE-03a | sqlite |
      | STORE-03b | evolu  |
      | STORE-03c | json   |

  @slice:062d @test-id:STORE-04 @guarantee:store/one-writer-at-a-time
  Scenario Outline: <store>: Two dalbos that each read and then write never decide by the same reading

    Given an empty <store> store that two dalbos have open
    When both, at the same moment, count the slices and write one named by the next number, ten times each
    Then the store has twenty slices, named "1" to "20", each once

    Examples: every store on disk
      | id        | store  |
      | STORE-04a | sqlite |
      | STORE-04b | evolu  |
      | STORE-04c | json   |

  @slice:062d @test-id:STORE-05 @guarantee:store/made-once
  Scenario Outline: <store>: Two dalbos making the same store at once end with one, and neither fails

    Given a folder with no <store> store in it
    When two dalbos make the store there at the same moment, and each writes a slice of its own
    Then neither is refused
    And the store lists both slices

    Examples: every store on disk
      | id        | store  |
      | STORE-05a | sqlite |
      | STORE-05b | evolu  |
      | STORE-05c | json   |

  @slice:062d @test-id:STORE-06 @guarantee:store/copied-whole
  Scenario Outline: <store>: A copy made while others write opens, and has whole writes only

    Given a <store> store that another dalbo keeps writing to, two slices at a time
    And it has written at least once
    When I copy the store to a new folder
    Then the other dalbo has written again since the copy began
    And the copy opens
    And it has both slices of each write, or neither

    Examples: the stores that copy themselves
      | id        | store  |
      | STORE-06a | sqlite |
      | STORE-06b | evolu  |
