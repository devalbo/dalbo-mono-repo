Feature: What stores kept together owe on the disk

  These go on from stores-together.feature, and are run the same way, on all three stores and on each pair: what's there
  later, what another dalbo sees and waits for, and what's said where one of the stores is in trouble, or a write is
  stopped between two of them.

  "I" am cl-vk7. "Another dalbo" is a process of its own, signing cl-rv1. A dalbo that's killed is gone, by its process's
  id, before anything else is done with its stores. "Each of its stores" is each opened by itself.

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

    Given the tries <tries>, of 1 in an ordinary check, 11 in a whole one and 31 in a daily
    And for each, an empty store made of <kept in>, that two other dalbos have open
    When on each, both at the same moment count the slices and write one named by the next number, ten times
    Then each had begun before the other ended
    And each time, each of its stores has twenty slices, named "1" to "20", each once

    Examples: each set of stores, and the tries each row has: a run leaves out those past its own
      | id         | store                            | kept in          | tries    |
      | STORE-36a  | sqlite and evolu                 | sqlite and evolu | 1        |
      | STORE-36a2 | sqlite and evolu, tries 2 to 6   | sqlite and evolu | 2 to 6   |
      | STORE-36a3 | sqlite and evolu, tries 7 to 11  | sqlite and evolu | 7 to 11  |
      | STORE-36a4 | sqlite and evolu, tries 12 to 16 | sqlite and evolu | 12 to 16 |
      | STORE-36a5 | sqlite and evolu, tries 17 to 21 | sqlite and evolu | 17 to 21 |
      | STORE-36a6 | sqlite and evolu, tries 22 to 26 | sqlite and evolu | 22 to 26 |
      | STORE-36a7 | sqlite and evolu, tries 27 to 31 | sqlite and evolu | 27 to 31 |
      | STORE-36b  | sqlite and json                  | sqlite and json  | 1        |
      | STORE-36b2 | sqlite and json, tries 2 to 6    | sqlite and json  | 2 to 6   |
      | STORE-36b3 | sqlite and json, tries 7 to 11   | sqlite and json  | 7 to 11  |
      | STORE-36b4 | sqlite and json, tries 12 to 16  | sqlite and json  | 12 to 16 |
      | STORE-36b5 | sqlite and json, tries 17 to 21  | sqlite and json  | 17 to 21 |
      | STORE-36b6 | sqlite and json, tries 22 to 26  | sqlite and json  | 22 to 26 |
      | STORE-36b7 | sqlite and json, tries 27 to 31  | sqlite and json  | 27 to 31 |
      | STORE-36c  | evolu and json                   | evolu and json   | 1        |
      | STORE-36c2 | evolu and json, tries 2 to 6     | evolu and json   | 2 to 6   |
      | STORE-36c3 | evolu and json, tries 7 to 11    | evolu and json   | 7 to 11  |
      | STORE-36c4 | evolu and json, tries 12 to 16   | evolu and json   | 12 to 16 |
      | STORE-36c5 | evolu and json, tries 17 to 21   | evolu and json   | 17 to 21 |
      | STORE-36c6 | evolu and json, tries 22 to 26   | evolu and json   | 22 to 26 |
      | STORE-36c7 | evolu and json, tries 27 to 31   | evolu and json   | 27 to 31 |
      | STORE-36d  | all three                        | all three        | 1        |
      | STORE-36d2 | all three, tries 2 to 6          | all three        | 2 to 6   |
      | STORE-36d3 | all three, tries 7 to 11         | all three        | 7 to 11  |
      | STORE-36d4 | all three, tries 12 to 16        | all three        | 12 to 16 |
      | STORE-36d5 | all three, tries 17 to 21        | all three        | 17 to 21 |
      | STORE-36d6 | all three, tries 22 to 26        | all three        | 22 to 26 |
      | STORE-36d7 | all three, tries 27 to 31        | all three        | 27 to 31 |

  @slice:062d @test-id:STORE-37 @guarantee:store/waits-then-says
  Scenario Outline: <store>: A dalbo that can't have the store waits, and then says so and has written nothing

    Given a store made of <kept in>, with the slice "one"
    And another dalbo that holds its <held> store alone, and won't let go
    And I wait half a second for a store, and no longer
    When I write the slice "two"
    Then once the half second is up, and not before, I'm told that another dalbo has the store
    And once it lets go, each of its stores lists the slice "one" alone
    And I can write the slice "two", and see it listed

    Examples: each store of each set
      | id        | store                         | kept in          | held   |
      | STORE-37a | sqlite and evolu, sqlite held | sqlite and evolu | sqlite |
      | STORE-37b | sqlite and json, sqlite held  | sqlite and json  | sqlite |
      | STORE-37c | sqlite and json, json held    | sqlite and json  | json   |
      | STORE-37d | evolu and json, evolu held    | evolu and json   | evolu  |
      | STORE-37e | evolu and json, json held     | evolu and json   | json   |
      | STORE-37f | all three, sqlite held        | all three        | sqlite |
      | STORE-37g | all three, evolu held         | all three        | evolu  |
      | STORE-37h | all three, json held          | all three        | json   |
      | STORE-37i | sqlite and evolu, evolu held  | sqlite and evolu | evolu  |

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

  @slice:062g @test-id:STORE-39 @guarantee:store/together-or-told
  Scenario Outline: <store>: If a write is stopped partway, by a kill or a failure, each store has it whole or not at all, the next to read those facts is given all of it, and the next write puts it in each store that lacks it

    Given a store made of <kept in>, with the slice "one"
    And another dalbo that was writing the slices "two" and "three" together, and <stopped>
    When I read the slices
    Then I'm given the slices "one", "two" and "three"
    And <has>, opened alone, lists the slices "one", "two" and "three"
    And <lacks>, opened alone, lists the slice "one" alone
    When <writer> next writes the slice "four"
    Then each of its stores lists the slices "one", "two", "three" and "four", each once

    Examples: each place between two stores, and a failure where sqlite undoes its own part; only a row's own author puts it in evolu
      | id        | store                    | kept in          | stopped                                         | has            | lacks            | writer         |
      | STORE-39a | sqlite and evolu, killed | sqlite and evolu | killed once evolu had it and sqlite hadn't      | evolu          | sqlite           | I              |
      | STORE-39b | sqlite and json, killed  | sqlite and json  | killed once json had it and sqlite hadn't       | json           | sqlite           | I              |
      | STORE-39c | evolu and json, killed   | evolu and json   | killed once json had it and evolu hadn't        | json           | evolu            | its own writer |
      | STORE-39d | all three, killed early  | all three        | killed once json had it and evolu hadn't        | json           | sqlite and evolu | its own writer |
      | STORE-39e | all three, killed late   | all three        | killed once evolu had it and sqlite hadn't      | evolu and json | sqlite           | I              |
      | STORE-39f | sqlite and evolu, failed | sqlite and evolu | failed once it had written, and before it ended | evolu          | sqlite           | I              |
      | STORE-39g | sqlite and json, failed  | sqlite and json  | failed once it had written, and before it ended | json           | sqlite           | I              |
      | STORE-39h | all three, failed        | all three        | failed once it had written, and before it ended | evolu and json | sqlite           | I              |
