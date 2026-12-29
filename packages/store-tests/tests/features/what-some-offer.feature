Feature: What only some stores offer

  A command that needs one of these asks for it, and a store that hasn't it can't be given. Each is run on every store
  that offers it, by itself, through the interface a command uses, and can't be run by hand.

  "I" am cl-vk7. "Another dalbo" is a process of its own, signing cl-rv1.

  @slice:062d @test-id:STORE-06 @guarantee:store/copied-whole
  Scenario Outline: <store>: A copy made while others write opens, and has whole writes only

    Given a <store> store that another dalbo keeps writing to, two slices at a time
    And it has written at least once
    When I copy the store to a new folder
    Then the other dalbo has written again since the copy began
    And the copy opens, and has at least one write
    And it has both slices of each write, or neither

    Examples: the stores that copy themselves
      | id        | store  |
      | STORE-06a | sqlite |
      | STORE-06b | evolu  |

  @slice:062d @test-id:STORE-22 @guarantee:store/knows-its-version
  Scenario Outline: <store>: A store that keeps a list of its migrations says which it has had

    Given a <store> store made by a dalbo that hadn't this one's last migration
    And another that this dalbo made
    When I ask each which migrations it has had
    Then the first names all of this dalbo's but the last, in order
    And the second names all of them, in order

    Examples: the stores that keep a list
      | id        | store  |
      | STORE-22a | sqlite |

  @slice:062d @test-id:STORE-23 @guarantee:store/held-open
  Scenario Outline: <store>: A write held open is undone if what's done meanwhile fails

    Given a <store> store with the slice "one"
    And a write of the slice "two" that I hold open while something else is done
    When that something else fails
    Then I'm given its failure, in its own words
    And the store lists the slice "one" alone

    Examples: the stores that hold a write open
      | id        | store  |
      | STORE-23a | sqlite |

  @slice:062d @test-id:STORE-24 @guarantee:store/taken-back
  Scenario Outline: <store>: A finished write can be taken back, and leaves the store as it was

    Given a <store> store with the slice "one"
    And I have written the slice "two" and its state, and still hold the store
    When I take that write back
    Then the store lists the slice "one" alone, and no state
    And each file that holds its facts is as it was before the write

    Examples: the stores whose writes can be taken back
      | id        | store |
      | STORE-24a | json  |

  @slice:062d @test-id:STORE-25 @guarantee:store/pages-follow
  Scenario Outline: <store>: Once a write is done, each page it touches says what the facts say, or is said to be behind and put right by the next write

    Given a <kept in> store with the slice "one", and its page "slices.md"
    When I write the slice "two"
    Then "slices.md" lists the slices "one" and "two"
    And nothing is said of a page left behind

    Examples: the stores that keep pages
      | id        | store              | kept in |
      | STORE-25a | json, page written | json    |

  @slice:062d @test-id:STORE-26 @guarantee:store/pages-follow
  Scenario Outline: <store>: Once a write is done, each page it touches says what the facts say, or is said to be behind and put right by the next write

    Given a <kept in> store with the slice "one", and its page "slices.md"
    And I have written the slice "two" while "slices.md" couldn't be written
    And I was told that "slices.md" is behind, and the store lists the slices "one" and "two"
    When I write the slice "three", now that "slices.md" can be written
    Then "slices.md" lists the slices "one", "two" and "three"
    And nothing is said of a page left behind

    Examples: the stores that keep pages
      | id        | store             | kept in |
      | STORE-26a | json, page behind | json    |
