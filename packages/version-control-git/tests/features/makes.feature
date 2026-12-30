Feature: What dalbo makes through version control

  dalbo starts a slice's branch and folder, commits a checkpoint of the records, and tries a merge without making it. These
  are run on real repos, made in a throwaway folder that has settings of its own, and through the interface dalbo uses. A
  command does the same with more around it: its own scenarios are in `docs/dalbo/features/`.

  "I" am dalbo, asked by one of its commands.

  @slice:066 @test-id:VCS-31 @guarantee:versions/start-is-whole
  Scenario Outline: <system>: A slice's branch and folder are made with its plan in them, or it's said how far that got

    Given a <system> repo "willing" with one commit on "main"
    And a <system> repo "strict", the same, which refuses every new commit with the words "not today"
    When I start "slice-001" from "main" in each, in a new folder beside it, with the plan "docs/slice-001.md"
    Then "willing" says that all of it was done, and from which commit
    And its new folder is one of its folders, on the branch "slice-001", with nothing changed there
    And that branch has one commit of its own, which adds "docs/slice-001.md" and does nothing else
    And "strict" says that it stopped as it was to commit the plan, with the words "not today"
    And its new folder is one of its folders, on the branch "slice-001", with "docs/slice-001.md" there and not committed
    And that branch has no commit of its own
    And in both, "main" and the folder it's in are as they were

    Examples: git
      | id      | system |
      | VCS-31a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-31b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-31c | fossil |

  @slice:066 @test-id:VCS-32 @guarantee:versions/only-what-was-named
  Scenario Outline: <system>: A checkpoint commits the files it was given, and nothing else that's changed or not yet committed

    Given a <system> repo on "records" that has committed "a.md", "b.md", "c.md", "store/log.jsonl" and "store/gone.jsonl"
    And there, not committed:
      | file                | what I did   |
      | a.md                | changed it   |
      | b.md                | changed it   |
      | c.md                | changed it   |
      | new.md              | made it      |
      | store/log.jsonl     | changed it   |
      | store/gone.jsonl    | took it away |
      | store/new.jsonl     | made it      |
      | store/half.partial  | made it      |
    When I make a checkpoint of "a.md" and the folder "store", but nothing that ends in ".partial"
    And I put "c.md" forward for a second, and somebody else puts "b.md" forward before I commit it
    Then the first made a commit of "a.md", "store/log.jsonl", "store/gone.jsonl" and "store/new.jsonl", and no other file
    And the second made none, and says that what was put forward had changed
    And once I've taken back what was put forward, nothing is, and "b.md", "c.md", "new.md" and "store/half.partial" are as they were, and not committed

    Examples: git
      | id      | system |
      | VCS-32a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-32b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-32c | fossil |

  @slice:066 @test-id:VCS-33 @guarantee:versions/trying-changes-nothing
  Scenario Outline: <system>: Trying a merge changes no branch and no file, and nothing that's not yet committed

    Given a <system> repo on "main", with these branches from its first commit:
      | branch | what it changed, beside "main"                      |
      | clash  | a line of "both.txt" that "main" changed too        |
      | apart  | "other.txt", which "main" hasn't touched            |
    And in its folder a file changed, one put forward to be committed, and a new one
    When I try merging "clash" into "main", and then "apart"
    Then "clash" conflicts in "both.txt" and nowhere else, and "apart" conflicts nowhere
    And no merge is stopped there
    And each branch is at the commit it was at
    And each file has the bytes and the time it had, and the same is put forward to be committed as was

    Examples: git
      | id      | system |
      | VCS-33a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-33b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-33c | fossil |

  @slice:066 @test-id:VCS-34 @guarantee:versions/failed-is-never-empty
  Scenario Outline: <system>: A question that can't be answered is a failure in the system's own words, and never an empty answer

    Given a <system> repo with one commit, and a folder "plain" that's in no repo
    When I ask "plain" for a checkpoint's state, for what's changed in "a.md", for the last commit of "main", for the repo's folders, and for what "main" has
    And I ask the repo to try merging the commit "0123456789012345678901234567890123456789", which it hasn't
    Then each of the six fails, and says what was asked, how it ended, and the system's own words
    And the merge isn't said to conflict, nor to have no conflict

    Examples: git
      | id      | system |
      | VCS-34a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-34b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-34c | fossil |
