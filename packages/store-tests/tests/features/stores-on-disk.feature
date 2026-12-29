Feature: What every store on disk owes

  What's kept in files outlasts the dalbo that wrote it, and more than one dalbo can have it open. These are run on each
  such store by itself, through the interface a command uses, and can't be run by hand.

  "I" am cl-vk7. "Another dalbo" is a process of its own, signing cl-rv1. A dalbo that's killed is gone, by its process's
  id, before anything else is done with its store.

  @slice:062d @test-id:STORE-01 @guarantee:store/kept-whole
  Scenario Outline: <store>: A write is kept whole or not at all, even if dalbo is killed partway

    Given three empty <store> stores
    And in each, another dalbo that writes the slices "one", "two" and "three" together
    And the first is killed before its write begins
    And the second is killed once its write is seen on the disk, and before it ends
    And the third is killed once it has been told that its write is done
    And the same is done in as many stores more as this run tries, each killed at a moment of its own: none in an ordinary check, 10 in a whole one, 30 in a daily
    When I open each store and list its slices
    Then the first has none of the three
    And the third has all three
    And each of the others has all three, or none
    And in each I can write the slice "four", and see it listed

    Examples: every store on disk
      | id        | store  |
      | STORE-01a | sqlite |
      | STORE-01b | evolu  |
      | STORE-01c | json   |

  @slice:062d @test-id:STORE-14 @guarantee:store/kept-for-later
  Scenario Outline: <store>: What was written is there when the store is opened again

    Given an empty <store> store
    And another dalbo has written the slice "one" and its state there, and has ended
    When I open the store
    Then it lists the slice "one" and its state, every field as that dalbo wrote it

    Examples: every store on disk
      | id        | store  |
      | STORE-14a | sqlite |
      | STORE-14b | evolu  |
      | STORE-14c | json   |

  @slice:062d @test-id:STORE-03 @guarantee:store/others-seen
  Scenario Outline: <store>: What one dalbo has written, another sees the next time it reads

    Given a <store> store with the slice "one", that another dalbo and I have open
    And I have listed its slices and their states, and found the slice "one" alone
    And the other has since written the slice "two", and the state of "one"
    When I list them again
    Then I see the slices "one" and "two", and the state of "one"

    Examples: every store on disk
      | id        | store  |
      | STORE-03a | sqlite |
      | STORE-03b | evolu  |
      | STORE-03c | json   |

  @slice:062d @test-id:STORE-04 @guarantee:store/one-writer-at-a-time
  Scenario Outline: <store>: Two dalbos that each read and then write never decide by the same reading

    Given an empty <store> store that two other dalbos have open
    When both, at the same moment, count the slices and write one named by the next number, ten times each
    Then each had begun before the other ended
    And the store has twenty slices, named "1" to "20", each once

    Examples: every store on disk
      | id        | store  |
      | STORE-04a | sqlite |
      | STORE-04b | evolu  |
      | STORE-04c | json   |

  @slice:062d @test-id:STORE-15 @guarantee:store/waits-then-says
  Scenario Outline: <store>: A dalbo that can't have the store waits, and then says so and has written nothing

    Given a <store> store with the slice "one"
    And another dalbo that holds the store and won't let go
    And I wait half a second for a store, and no longer
    When I write the slice "two"
    Then once the half second is up, and not before, I'm told that another dalbo has the store
    And once it lets go, the store lists the slice "one" alone
    And I can write the slice "two", and see it listed

    Examples: every store on disk
      | id        | store  |
      | STORE-15a | sqlite |
      | STORE-15b | evolu  |
      | STORE-15c | json   |

  @slice:062d @test-id:STORE-05 @guarantee:store/made-once
  Scenario Outline: <store>: Two dalbos making the same store at once end with one, and neither fails

    Given a folder with no <store> store in it
    When two other dalbos make the store there at the same moment, and each writes a slice of its own
    Then each had begun before the other ended
    And neither is refused
    And the store lists both slices

    Examples: every store on disk
      | id        | store  |
      | STORE-05a | sqlite |
      | STORE-05b | evolu  |
      | STORE-05c | json   |

  @slice:062d @test-id:STORE-16 @guarantee:store/made-after-a-stop
  Scenario Outline: <store>: A store whose making was stopped partway is made whole by the next dalbo that asks

    Given a folder with no <store> store in it
    And another dalbo that was making the store there, and was killed once the first of it was seen on the disk
    When I make the store there
    Then I'm not refused
    And I can write the slice "one", and see it listed

    Examples: every store on disk
      | id        | store  |
      | STORE-16a | sqlite |
      | STORE-16b | evolu  |
      | STORE-16c | json   |

  @slice:062d @test-id:STORE-17 @guarantee:store/looking-makes-nothing
  Scenario Outline: <store>: Asking whether a store is there makes and changes nothing

    Given a folder with no <store> store in it
    And another folder with a <store> store that has the slice "one"
    When I ask in each folder whether a <store> store is there
    Then in the first there's none, and the folder is still empty
    And in the second there's one, and each of its files is as it was

    Examples: every store on disk
      | id        | store  |
      | STORE-17a | sqlite |
      | STORE-17b | evolu  |
      | STORE-17c | json   |

  @slice:062d @test-id:STORE-18 @guarantee:store/brought-up-keeps-all
  Scenario Outline: <store>: A store brought up to a newer dalbo still has every fact it had

    Given a <store> store as an older dalbo left it, with the slice "one" signed cl-vk7 and the slice "two" signed cl-rv1
    When I bring the store up to this dalbo
    Then it lists the slices "one" and "two", each once, with the ids, authors and times they had
    And I can write a fact of a kind that the older dalbo hadn't, and see it listed

    Examples: every store on disk
      | id        | store  |
      | STORE-18a | sqlite |
      | STORE-18b | evolu  |
      | STORE-18c | json   |

  @slice:062d @test-id:STORE-19 @guarantee:store/old-rows-as-they-were
  Scenario Outline: <store>: An older dalbo's rows are given as they were written, before anything is changed

    Given a <store> store as an older dalbo left it, with a fact that has a field this dalbo no longer has
    When I ask for its rows as they were written
    Then that fact is given once, every field as it was written, that one too
    And asked again, the store gives the very same rows

    Examples: every store on disk
      | id        | store  |
      | STORE-19a | sqlite |
      | STORE-19b | evolu  |
      | STORE-19c | json   |

  @slice:062d @test-id:STORE-20 @guarantee:store/rewritten-whole
  Scenario Outline: <store>: Old rows are written again whole, and where that was stopped, the same asked again ends the same

    Given two <store> stores as an older dalbo left them, the same old rows in each, some signed cl-vk7 and some cl-rv1
    And another dalbo has written the old rows of the first again, from beginning to end
    And another was doing the same in the second, and was killed once a new row was seen on the disk
    When I ask the second for the same again
    Then neither store has an old row left
    And the two hold the same rows, each once

    Examples: every store on disk
      | id        | store  |
      | STORE-20a | sqlite |
      | STORE-20b | evolu  |
      | STORE-20c | json   |

  @slice:062d @test-id:STORE-21 @guarantee:store/trouble-names-the-store
  Scenario Outline: <store>: A store that can't be read or written says which store it is and why, and is unchanged

    Given a <kept in> store with the slice "one"
    And its files <are wrong>
    When I <ask>
    Then I'm refused, and told that it's the <kept in> store, and why
    And each of its files is as it was

    Examples: every store on disk, with what's wrong after its name
      | id        | store              | kept in | are wrong                          | ask                   |
      | STORE-21a | sqlite, unreadable | sqlite  | hold words that are no store's     | list its slices       |
      | STORE-21b | evolu, unreadable  | evolu   | hold words that are no store's     | list its slices       |
      | STORE-21c | json, unreadable   | json    | hold words that are no store's     | list its slices       |
      | STORE-21d | sqlite, unwritable | sqlite  | may be read by me, and not written | write the slice "two" |
      | STORE-21e | evolu, unwritable  | evolu   | may be read by me, and not written | write the slice "two" |
      | STORE-21f | json, unwritable   | json    | may be read by me, and not written | write the slice "two" |
