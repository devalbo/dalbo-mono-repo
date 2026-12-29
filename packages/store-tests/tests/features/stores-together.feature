Feature: What stores kept together owe

  dalbo can keep every fact in two stores at once, or in three, and that's what most commands have each day. A command
  never asks how many there are, so stores together owe what one does. These are run on all three and on each pair,
  through the interface a command uses, and can't be run by hand.

  "I" am cl-vk7. "Another dalbo" is a process of its own, signing cl-rv1. A dalbo that's killed is gone, by its process's
  id, before anything else is done with its stores. "Each of its stores" is each opened by itself.

  @slice:062d @test-id:STORE-27 @guarantee:store/as-it-was-written
  Scenario Outline: <store>: A fact of any kind comes back with every field as it was written

    Given an empty store made of <store>
    And two facts of each kind dalbo has: one with every field filled, and one with each field empty that may be
    When I write them all, and then list each kind
    Then each fact comes back once, every field as it was written
    And each is signed cl-vk7
    And each of its stores lists the very same facts

    Examples: each set of stores
      | id        | store            |
      | STORE-27a | sqlite and evolu |
      | STORE-27b | sqlite and json  |
      | STORE-27c | evolu and json   |
      | STORE-27d | all three        |

  @slice:062d @test-id:STORE-28 @guarantee:store/written-once
  Scenario Outline: <store>: The same fact written twice is there once

    Given a store made of <store>, with the slice "one"
    When I write the slice "two" together with the very same slice "one", its time the same
    Then I'm told that one fact was written, and one was there already
    And each of its stores lists the slices "one" and "two", each once

    Examples: each set of stores
      | id        | store            |
      | STORE-28a | sqlite and evolu |
      | STORE-28b | sqlite and json  |
      | STORE-28c | evolu and json   |
      | STORE-28d | all three        |

  @slice:062d @test-id:STORE-29 @guarantee:store/same-id
  Scenario Outline: <store>: The same fact by the same author has the same id in whichever store

    Given an empty store made of <store>
    When I write this slice, signed cl-vk7:
      | repoId       | sliceId   | sliceName | parentSliceId | atTime                   |
      | 0123456789ab | slice-001 | one       |               | 2026-12-29T10:00:00.000Z |
    Then each of its stores lists it with the id "ShGauPhIqSGZk2BHOcT_kw"

    Examples: each set of stores
      | id        | store            |
      | STORE-29a | sqlite and evolu |
      | STORE-29b | sqlite and json  |
      | STORE-29c | evolu and json   |
      | STORE-29d | all three        |

  @slice:062d @test-id:STORE-30 @guarantee:store/kept-as-given
  Scenario Outline: <store>: A fact brought from another store, given to its author's own store, keeps its id, its author and its time, and one that's there already is left alone

    Given a store made of <store>, with the slice "one"
    And another store's slice "two", signed cl-vk7 on 2026-01-02, with an id that an older dalbo gave it
    When I give the store both to keep, the slice "one" and the slice "two"
    Then I'm told that one fact was written, and one was there already
    And each of its stores lists the slices "one" and "two", each once
    And in each, the slice "two" has the id, the author and the time it came with

    Examples: each set of stores
      | id        | store            |
      | STORE-30a | sqlite and evolu |
      | STORE-30b | sqlite and json  |
      | STORE-30c | evolu and json   |
      | STORE-30d | all three        |

  @slice:062d @test-id:STORE-31 @guarantee:store/one-each
  Scenario Outline: <store>: The same words by two authors are two facts, each its author's

    Given a store made of <store>, in which another dalbo has written the slice "one"
    When I write the slice "one" too, every field the same, its time among them
    Then the store lists the slice "one" twice: once signed cl-vk7, and once signed cl-rv1
    And the two have different ids

    Examples: each set of stores
      | id        | store            |
      | STORE-31a | sqlite and evolu |
      | STORE-31b | sqlite and json  |
      | STORE-31c | evolu and json   |
      | STORE-31d | all three        |

  @slice:062d @test-id:STORE-32 @guarantee:store/refused-changes-nothing
  Scenario Outline: <store>: A write that's refused leaves the store as it was

    Given a store made of <store>, with the slice "one"
    And another store's slice "two", signed cl-vk7, and its slice "three", signed cl-rv1
    When I give the store both to keep, the slice "two" and the slice "three"
    Then I'm refused, since evolu keeps no other author's fact
    And each of its stores lists the slice "one" alone

    Examples: each set with evolu, which is asked last and refuses
      | id        | store            |
      | STORE-32a | sqlite and evolu |
      | STORE-32b | evolu and json   |
      | STORE-32c | all three        |

  @slice:062d @test-id:STORE-33 @guarantee:store/one-moment
  Scenario Outline: <store>: What's read together is as it was at one moment, never half of a write

    Given a store made of <store>, in which another dalbo keeps writing a slice and its state together
    And it has written at least once
    When I read the slices and the states together, again and again, till it has written 20 times more
    Then in each reading every slice has its state, and every state its slice
    And I'm never told that its stores differ
    And one reading at least found more slices than the one before it

    Examples: each set of stores
      | id        | store            |
      | STORE-33a | sqlite and evolu |
      | STORE-33b | sqlite and json  |
      | STORE-33c | evolu and json   |
      | STORE-33d | all three        |

  @slice:062d @test-id:STORE-34 @guarantee:store/kept-for-later
  Scenario Outline: <store>: What was written is there when the store is opened again

    Given an empty store made of <store>
    And another dalbo has written the slice "one" and its state there, and has ended
    When I open the store
    Then it lists the slice "one" and its state, every field as that dalbo wrote it

    Examples: each set of stores
      | id        | store            |
      | STORE-34a | sqlite and evolu |
      | STORE-34b | sqlite and json  |
      | STORE-34c | evolu and json   |
      | STORE-34d | all three        |

  @slice:062d @test-id:STORE-35 @guarantee:store/others-seen
  Scenario Outline: <store>: What one dalbo has written, another sees the next time it reads

    Given a store made of <store>, with the slice "one", that another dalbo and I have open
    And I have listed its slices and their states, and found the slice "one" alone
    And the other has since written the slice "two", and the state of "one"
    When I list them again
    Then I see the slices "one" and "two", and the state of "one"

    Examples: each set of stores
      | id        | store            |
      | STORE-35a | sqlite and evolu |
      | STORE-35b | sqlite and json  |
      | STORE-35c | evolu and json   |
      | STORE-35d | all three        |

  @slice:062d @test-id:STORE-36 @guarantee:store/one-writer-at-a-time
  Scenario Outline: <store>: Two dalbos that each read and then write never decide by the same reading

    Given an empty store made of <store>, that two other dalbos have open
    When both, at the same moment, count the slices and write one named by the next number, ten times each
    Then each had begun before the other ended
    And each of its stores has twenty slices, named "1" to "20", each once

    Examples: each set of stores
      | id        | store            |
      | STORE-36a | sqlite and evolu |
      | STORE-36b | sqlite and json  |
      | STORE-36c | evolu and json   |
      | STORE-36d | all three        |

  @slice:062d @test-id:STORE-37 @guarantee:store/waits-then-says
  Scenario Outline: <store>: A dalbo that can't have the store waits, and then says so and has written nothing

    Given a store made of <kept in>, with the slice "one"
    And another dalbo that holds its <held> store alone, and won't let go
    And I wait half a second for a store, and no longer
    When I write the slice "two"
    Then once the half second is up, and not before, I'm told that another dalbo has the store
    And once it lets go, each of its stores lists the slice "one" alone
    And I can write the slice "two", and see it listed

    Examples: each store of each set, but evolu beside sqlite, which slice-062f mends
      | id        | store                         | kept in          | held   |
      | STORE-37a | sqlite and evolu, sqlite held | sqlite and evolu | sqlite |
      | STORE-37b | sqlite and json, sqlite held  | sqlite and json  | sqlite |
      | STORE-37c | sqlite and json, json held    | sqlite and json  | json   |
      | STORE-37d | evolu and json, evolu held    | evolu and json   | evolu  |
      | STORE-37e | evolu and json, json held     | evolu and json   | json   |
      | STORE-37f | all three, sqlite held        | all three        | sqlite |
      | STORE-37g | all three, evolu held         | all three        | evolu  |
      | STORE-37h | all three, json held          | all three        | json   |

  @slice:062d @test-id:STORE-38 @guarantee:store/trouble-names-the-store
  Scenario Outline: <store>: A store that can't be read or written says which store it is and why, and is unchanged

    Given a store made of <kept in>, with the slice "one"
    And the files of its <broken> store hold words that are no store's
    When I write the slice "two"
    Then I'm refused, and told that it's the <broken> store, and why
    And each file of its <broken> store is as it was
    And each of its other stores lists the slice "one" alone

    Examples: each store of each set
      | id        | store                           | kept in          | broken |
      | STORE-38a | sqlite and evolu, sqlite broken | sqlite and evolu | sqlite |
      | STORE-38b | sqlite and evolu, evolu broken  | sqlite and evolu | evolu  |
      | STORE-38c | sqlite and json, sqlite broken  | sqlite and json  | sqlite |
      | STORE-38d | sqlite and json, json broken    | sqlite and json  | json   |
      | STORE-38e | evolu and json, evolu broken    | evolu and json   | evolu  |
      | STORE-38f | evolu and json, json broken     | evolu and json   | json   |
      | STORE-38g | all three, sqlite broken        | all three        | sqlite |
      | STORE-38h | all three, evolu broken         | all three        | evolu  |
      | STORE-38i | all three, json broken          | all three        | json   |

  @slice:062d @test-id:STORE-39 @guarantee:store/together-or-told
  Scenario Outline: <store>: If a write is stopped partway, by a kill or a failure, each store has it whole or not at all, and where they differ, the next to read those facts is told which lacks it

    Given a store made of <kept in>, with the slice "one"
    And another dalbo that was writing the slices "two" and "three" together, and <stopped>
    When I read the slices
    Then I'm told that <lacks> lacks both, and that <has> has them
    And <has>, opened alone, lists the slices "one", "two" and "three"
    And <lacks>, opened alone, lists the slice "one" alone

    Examples: each place between two stores, and a failure where sqlite undoes its own part
      | id        | store                    | kept in          | stopped                                         | has            | lacks            |
      | STORE-39a | sqlite and evolu, killed | sqlite and evolu | killed once evolu had it and sqlite hadn't      | evolu          | sqlite           |
      | STORE-39b | sqlite and json, killed  | sqlite and json  | killed once json had it and sqlite hadn't       | json           | sqlite           |
      | STORE-39c | evolu and json, killed   | evolu and json   | killed once json had it and evolu hadn't        | json           | evolu            |
      | STORE-39d | all three, killed early  | all three        | killed once json had it and evolu hadn't        | json           | sqlite and evolu |
      | STORE-39e | all three, killed late   | all three        | killed once evolu had it and sqlite hadn't      | evolu and json | sqlite           |
      | STORE-39f | sqlite and evolu, failed | sqlite and evolu | failed once it had written, and before it ended | evolu          | sqlite           |
      | STORE-39g | sqlite and json, failed  | sqlite and json  | failed once it had written, and before it ended | json           | sqlite           |
      | STORE-39h | all three, failed        | all three        | failed once it had written, and before it ended | evolu and json | sqlite           |
