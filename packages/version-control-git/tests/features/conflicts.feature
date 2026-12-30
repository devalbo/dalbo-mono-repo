Feature: What version control says of a merge that has stopped

  `pnpm imports:by-name --settle` settles what it can of a stopped merge, and leaves the rest to a person. These are run on
  real repos, made in a throwaway folder that has settings of its own, and through the interface it uses, so they can't
  be run by hand.

  "Ours" is the branch the folder is on, and "theirs" the one being merged into it. "I" am whoever asks.

  @slice:066 @test-id:VCS-25 @guarantee:versions/each-side-given
  Scenario Outline: <system>: A file in conflict is given as it was and as each side has it, by the name each side has for it

    Given a <system> repo where merging "theirs" has stopped, with these in conflict and "calm.txt" merged with no trouble:
      | file         | before the two parted | ours            | theirs                             |
      | both.txt     | "was"                 | changed to "us" | changed to "them"                  |
      | old-name.txt | "was", and nine lines | "us", and nine  | moved to "new-name.txt", and "them" for "was" |
      | half.txt     | "was"                 | taken away      | changed to "them"                  |
    And a second repo where no merge is stopped
    When I ask the first what's in conflict, then write "settled" in "both.txt", say that it's settled, and ask again
    And I ask the second what's in conflict
    Then the first time I'm given these three, and no other:
      | file         | as it was             | ours                  | theirs                  |
      | both.txt     | both.txt, "was"       | both.txt, "us"        | both.txt, "them"        |
      | new-name.txt | old-name.txt, "was"…  | old-name.txt, "us"…   | new-name.txt, "them"…   |
      | half.txt     | not to be merged by line, as one side hasn't it | | |
    And the second time I'm given "new-name.txt" and "half.txt" alone, and "both.txt" is as I wrote it
    And the second repo says that no merge is stopped, and not that none is in conflict

    Examples: git
      | id      | system |
      | VCS-25a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-25b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-25c | fossil |

  @slice:066 @test-id:VCS-26 @guarantee:versions/settled-by-line
  Scenario Outline: <system>: Changes to lines apart from each other are settled, and changes to one line, or to neighbours, are left in conflict, marked

    Given a <system> repo, and a text of the five lines "one" to "five"
    When I merge it by line four times, where ours and theirs have each changed one line of it:
      | time | ours has changed | theirs has changed   |
      | 1    | one, to "ONE"    | four, to "FOUR"      |
      | 2    | two, to "OURS"   | two, to "THEIRS"     |
      | 3    | two, to "OURS"   | three, to "THEIRS"   |
      | 4    | two, to "SAME"   | two, to "SAME"       |
    Then I'm told:
      | time | it is             | its text                                                               |
      | 1    | settled           | ONE, two, three, FOUR, five                                            |
      | 2    | still in conflict | "OURS" and "THEIRS" each between marks, and the other four lines once  |
      | 3    | still in conflict | "OURS" and "THEIRS" each between marks, and "one", "four", "five" once |
      | 4    | settled           | one, SAME, three, four, five                                           |

    Examples: git
      | id      | system |
      | VCS-26a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-26b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-26c | fossil |

  @slice:066 @test-id:VCS-27 @guarantee:versions/marked-as-it-stopped
  Scenario Outline: <system>: A merge by line has the marks that a merge stopped in that folder has, but for the sides' names, whatever a person's settings

    Given these <system> repos, in each a merge stopped with "both.txt" in conflict:
      | repo     | how its marks are to be laid out                                       |
      | usual    | nobody has said                                                        |
      | person's | a person's settings say to show what the lines were before, too        |
      | its-own  | the repo's own settings say so, and the person's say not to            |
    When I ask each what's in conflict, and merge the three texts of "both.txt" by line there
    Then in each the text I'm given is the one that "both.txt" has in the folder, but for the names after the marks
    And "person's" and "its-own" show what the lines were before, and "usual" doesn't

    Examples: git
      | id      | system |
      | VCS-27a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-27b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-27c | fossil |

  @slice:066 @test-id:VCS-28 @guarantee:versions/asks-without-a-lock
  Scenario Outline: <system>: Every question is answered while something else holds the repo

    Given a <system> repo with a merge stopped, and "both.txt" in conflict
    And I've asked it what's in conflict, and merged the three texts of "both.txt" by line
    When something else takes the hold that the system has for whoever writes, and keeps it, and I ask both again
    Then each has the answer it had before
    And the hold is there still, as it was taken

    Examples: git
      | id      | system |
      | VCS-28a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-28b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-28c | fossil |

  @slice:066 @test-id:VCS-29 @guarantee:versions/asking-changes-nothing
  Scenario Outline: <system>: Every question leaves each file, each branch and each recorded commit as it was

    Given a <system> repo with a merge stopped, and "both.txt" in conflict
    When I ask it what's in conflict, and merge the three texts of "both.txt" by line
    Then each file has the bytes and the time it had, and there's no new one
    And "both.txt" is in conflict still
    And each branch, and each commit it has, is as it was

    Examples: git
      | id      | system |
      | VCS-29a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-29b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-29c | fossil |

  @slice:066 @test-id:VCS-30 @guarantee:versions/failed-is-never-empty
  Scenario Outline: <system>: A question that can't be answered is a failure in the system's own words, and never an empty answer

    Given a <system> repo with a merge stopped, whose own list of what it keeps has been overwritten with "not a list"
    And a folder "plain" that's in no repo
    When I ask each of the two what's in conflict
    And I ask the first to merge by line a text that has a zero byte in it, which no system takes for lines
    Then each of the three fails, and says what was asked, how it ended, and the system's own words
    And "plain" isn't said to have no merge stopped

    Examples: git
      | id      | system |
      | VCS-30a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-30b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-30c | fossil |
