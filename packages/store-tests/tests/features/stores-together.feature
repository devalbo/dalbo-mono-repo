Feature: What stores kept together owe

  dalbo can keep every fact in two stores at once, or in three, and that's what most commands have each day. A command
  never asks how many there are, so stores together owe what one does. These are run on all three and on each pair,
  through the interface a command uses, and can't be run by hand. What they owe as files on the disk is in
  stores-together-on-disk.feature.

  "I" am cl-vk7. "Another dalbo" is a process of its own, signing cl-rv1. "Each of its
  stores" is each opened by itself.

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
