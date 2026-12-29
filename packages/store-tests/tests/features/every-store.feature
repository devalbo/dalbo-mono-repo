Feature: What every store owes

  dalbo keeps its facts in whichever store you choose. A command never asks which it is, so each one has to behave the
  same. These are run on each store by itself, the one in memory too, through the interface a command uses. No command
  does just one of these things, so, unlike a command's scenarios, they can't be run by hand.

  "I" am cl-vk7, with the store open. "Another dalbo" is cl-rv1, with the same store open: a process of its own, but
  where the store is in memory.

  @slice:062d @test-id:STORE-07 @guarantee:store/as-it-was-written
  Scenario Outline: <store>: A fact of any kind comes back with every field as it was written

    Given an empty <store> store
    And two facts of each kind dalbo has: one with every field filled, and one with each field empty that may be
    And a slice's state whose note is:
      """
      It's "done" 🐿️

      	a tab before this, and a \n that's no new line
      """
    When I write them all, and then list each kind
    Then each fact comes back once, every field as it was written
    And each is signed cl-vk7

    Examples: every store
      | id        | store  |
      | STORE-07a | sqlite |
      | STORE-07b | evolu  |
      | STORE-07c | json   |
      | STORE-07d | memory |

  @slice:062d @test-id:STORE-08 @guarantee:store/written-once
  Scenario Outline: <store>: The same fact written twice is there once

    Given a <store> store with the slice "one"
    When I write the slice "two" together with the very same slice "one", its time the same
    Then I'm told that one fact was written, and one was there already
    And the store lists the slices "one" and "two", each once

    Examples: every store
      | id        | store  |
      | STORE-08a | sqlite |
      | STORE-08b | evolu  |
      | STORE-08c | json   |
      | STORE-08d | memory |

  @slice:062d @test-id:STORE-09 @guarantee:store/same-id
  Scenario Outline: <store>: The same fact by the same author has the same id in whichever store

    Given an empty <store> store
    When I write this slice, signed cl-vk7:
      | repoId       | sliceId   | sliceName | parentSliceId | atTime                   |
      | 0123456789ab | slice-001 | one       |               | 2026-12-29T10:00:00.000Z |
    Then the store lists it with the id "ShGauPhIqSGZk2BHOcT_kw"

    Examples: every store
      | id        | store  |
      | STORE-09a | sqlite |
      | STORE-09b | evolu  |
      | STORE-09c | json   |
      | STORE-09d | memory |

  @slice:062d @test-id:STORE-10 @guarantee:store/kept-as-given
  Scenario Outline: <store>: A fact brought from another store, given to its author's own store, keeps its id, its author and its time, and one that's there already is left alone

    Given a <store> store with the slice "one"
    And another store's slice "two", signed cl-vk7 on 2026-01-02, with an id that an older dalbo gave it
    When I give the store both to keep, the slice "one" and the slice "two"
    Then I'm told that one fact was written, and one was there already
    And the store lists the slices "one" and "two", each once
    And the slice "two" has the id, the author and the time it came with

    Examples: every store
      | id        | store  |
      | STORE-10a | sqlite |
      | STORE-10b | evolu  |
      | STORE-10c | json   |
      | STORE-10d | memory |

  @slice:062d @test-id:STORE-11 @guarantee:store/one-each
  Scenario Outline: <store>: The same words by two authors are two facts, each its author's

    Given a <store> store in which another dalbo has written the slice "one"
    When I write the slice "one" too, every field the same, its time among them
    Then the store lists the slice "one" twice: once signed cl-vk7, and once signed cl-rv1
    And the two have different ids

    Examples: every store
      | id        | store  |
      | STORE-11a | sqlite |
      | STORE-11b | evolu  |
      | STORE-11c | json   |
      | STORE-11d | memory |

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

  @slice:062d @test-id:STORE-12 @guarantee:store/one-moment
  Scenario Outline: <store>: What's read together is as it was at one moment, never half of a write

    Given a <store> store in which another dalbo keeps writing a slice and its state together
    And it has written at least once
    When I read the slices and the states together, again and again, till it has written 20 times more
    Then in each reading every slice has its state, and every state its slice
    And one reading at least found more slices than the one before it

    Examples: every store
      | id        | store  |
      | STORE-12a | sqlite |
      | STORE-12b | evolu  |
      | STORE-12c | json   |
      | STORE-12d | memory |

  @slice:062d @test-id:STORE-13 @guarantee:store/every-fact-once
  Scenario Outline: <store>: Every fact the store holds is given once, whoever wrote it

    Given a <store> store in which I have written the slice "one" and its state
    And another dalbo has written the slice "two"
    When every fact the store holds is asked for, on nobody's behalf
    Then these are given, each once, and no other:
      | fact               | signed |
      | the slice "one"    | cl-vk7 |
      | the state of "one" | cl-vk7 |
      | the slice "two"    | cl-rv1 |

    Examples: every store
      | id        | store  |
      | STORE-13a | sqlite |
      | STORE-13b | evolu  |
      | STORE-13c | json   |
      | STORE-13d | memory |
