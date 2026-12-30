Feature: What version control says of the folder I'm working in

  dalbo and its checks ask version control through one interface, and never the system itself. So whatever system is behind
  it has to answer alike. These are run on real repos, made in a throwaway folder that has settings of its own, and through
  the interface alone, so they can't be run by hand.

  "I" am whoever asks. "A person's settings" are those of the computer's user, which a repo they made follows.

  @slice:066 @test-id:VCS-01 @guarantee:versions/files-once
  Scenario Outline: <system>: Each file kept or new is given once, one in conflict too, and none that's ignored

    Given a <system> repo that has committed "kept.txt", "taken-away.txt" and "both.txt"
    And its own settings ignore each file that ends in ".log"
    And a merge has stopped there, with "both.txt" in conflict
    And I've made the files "new.txt" and "noise.log", and taken "taken-away.txt" off the disk
    When I ask which files it has, and of each of the five whether it's kept
    Then I'm given these files, each once, and no other:
      | file           |
      | both.txt       |
      | kept.txt       |
      | new.txt        |
      | taken-away.txt |
    And "both.txt", "kept.txt" and "taken-away.txt" are kept, and "new.txt" and "noise.log" aren't

    Examples: git
      | id      | system |
      | VCS-01a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-01b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-01c | fossil |

  @slice:066 @test-id:VCS-02 @guarantee:versions/changed-in-full
  Scenario Outline: <system>: Every file that isn't as committed is named, a new one and both names of a moved one too, whatever a person's settings

    Given a person's <system> settings hide new files, and show a moved file by its new name alone
    And a <system> repo that has committed "same.txt", "edited.txt", "gone.txt" and "old-name.txt"
    And its own settings ignore each file that ends in ".log"
    And there, not committed:
      | file         | what I did                        |
      | edited.txt   | changed a line                    |
      | gone.txt     | took it away                      |
      | old-name.txt | moved it to "new-name.txt"        |
      | drafts/a.txt | made it, in a folder that's new   |
      | drafts/b.txt | made it beside that one           |
      | noise.log    | made it                           |
    When I ask what's changed everywhere, and then the same with what's ignored too
    Then the first time I'm given "drafts/a.txt", "drafts/b.txt", "edited.txt", "gone.txt", "new-name.txt" and "old-name.txt", and no other
    And the second time I'm given those and "noise.log", and no other

    Examples: git
      | id      | system |
      | VCS-02a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-02b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-02c | fossil |

  @slice:066 @test-id:VCS-03 @guarantee:versions/lines-changed
  Scenario Outline: <system>: Each line that's new, or beside one taken out, is named, and a file that's new or gone is said to be

    Given a <system> repo whose first commit has "ten-lines.txt", "picture.bin", "gone.txt" and "old-name.txt", ten lines in each but the picture
    And since then, some of it committed and some not:
      | file          | what I did                                         | committed |
      | ten-lines.txt | wrote line 3 again in other words                  | yes       |
      | ten-lines.txt | took out line 7                                    | no        |
      | picture.bin   | changed a byte that's no text                      | no        |
      | gone.txt      | took it away                                       | yes       |
      | old-name.txt  | moved it to "new-name.txt", its lines as they were | yes       |
      | new.txt       | made it                                            | no        |
    When I ask what has changed since the first commit
    Then I'm given these files, and no other:
      | file          | lines   |
      | ten-lines.txt | 3, 6, 7 |
      | picture.bin   | all     |
      | gone.txt      | gone    |
      | old-name.txt  | gone    |
      | new-name.txt  | all     |
      | new.txt       | all     |

    Examples: git
      | id      | system |
      | VCS-03a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-03b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-03c | fossil |

  @slice:066 @test-id:VCS-04 @guarantee:versions/where-it-is
  Scenario Outline: <system>: A folder is said to be on its branch, on a branch whose name we don't take, on none, or in no checkout

    Given these folders, each with a folder "inside" in it, and each <system> repo with one commit:
      | folder    | what it is                                           |
      | ordinary  | a repo on the branch "slice-001"                     |
      | odd-name  | a repo on the branch "feat/x#1", a name dalbo refuses |
      | no-branch | a repo at its commit, on no branch                   |
      | plain     | a folder that's in no repo                           |
    When I ask in each one's "inside" which branch it's on and where its top is, and in each repo's which commit it's at
    Then I'm told:
      | folder    | branch                      | top       |
      | ordinary  | slice-001, by its name      | ordinary  |
      | odd-name  | feat/x#1, in words alone    | odd-name  |
      | no-branch | none                        | no-branch |
      | plain     | none                        | none      |
    And each repo is at its own commit

    Examples: git
      | id      | system |
      | VCS-04a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-04b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-04c | fossil |

  @slice:066 @test-id:VCS-05 @guarantee:versions/stopped-is-known
  Scenario Outline: <system>: What isn't settled yet is known, as a merge, a pick or a revert that's stopped

    Given these <system> repos, the last three each stopped by a conflict in "both.txt":
      | repo      | what was being done there                         |
      | at-rest   | nothing, with a change to "both.txt" not committed |
      | merging   | another branch was being merged                   |
      | picking   | one commit of another branch was being put on it  |
      | reverting | an earlier commit was being taken back            |
    When I ask of each whether something isn't settled, then settle and commit the last three, and ask again
    Then the first time "merging", "picking" and "reverting" aren't settled, and "at-rest" is
    And the second time all four are settled

    Examples: git
      | id      | system |
      | VCS-05a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-05b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-05c | fossil |

  @slice:066 @test-id:VCS-06 @guarantee:versions/at-by-files
  Scenario Outline: <system>: The commit a folder is at is the same read from the system's files as asked of it

    Given these <system> folders, each repo's last commit another one:
      | folder    | what it is                                                                   |
      | ordinary  | a <system> repo on a branch                                                  |
      | tidied    | one on a branch, after the system has packed its own files away              |
      | second    | another folder of "ordinary"'s repo, on a branch of its own, one commit on   |
      | no-branch | one at an earlier commit, on no branch                                       |
      | plain     | a folder that's in no repo                                                   |
    When I ask each repo which commit it's at, and read the same from the system's files in all five
    Then the two are the same commit in "ordinary", "tidied", "second" and "no-branch"
    And "ordinary" and "second" are at two different commits
    And "plain" has none by its files, and nothing fails

    Examples: git
      | id      | system |
      | VCS-06a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-06b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-06c | fossil |

  @slice:066 @test-id:VCS-07 @guarantee:versions/path-as-written
  Scenario Outline: <system>: A path is taken as it's written, whatever characters are in it

    Given a <system> repo that has committed these files, and each has since been changed in the folder:
      | file             |
      | [id].ts          |
      | i.ts             |
      | *.md             |
      | read me.md       |
      | :(top)notes.txt  |
      | notes.txt        |
      | "quoted".txt     |
      | été 🐿️.txt       |
      | -v               |
    When I ask:
      | question                                       |
      | what's changed, everywhere                     |
      | what's changed within "[id].ts"                |
      | what's changed everywhere but "*.md"           |
      | what's changed within ":(top)notes.txt" and "-v" |
      | whether "?.ts" is kept                         |
      | whether the branch has "?.ts"                  |
      | the text of "[id].ts" as it was committed      |
    Then I'm answered, in the same order:
      | answer                                    |
      | all nine, each by the name it's written by |
      | [id].ts, and no other                     |
      | all but *.md, "read me.md" among them     |
      | :(top)notes.txt and -v, and no other      |
      | no                                        |
      | no                                        |
      | the text committed as [id].ts, not i.ts's |

    Examples: git
      | id      | system |
      | VCS-07a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-07b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-07c | fossil |

  @slice:066 @test-id:VCS-08 @guarantee:versions/asks-without-a-lock
  Scenario Outline: <system>: Every question is answered while something else holds the repo

    Given a <system> repo with a merge stopped in it, a changed file and a new one
    And I've asked it each question there is about a folder: its top, its commit, the same by its files, its branch, its files, whether one is kept, what's changed, what's changed since its first commit, and whether it's settled
    When something else takes the hold that the system has for whoever writes, and keeps it, and I ask them all again
    Then each has the answer it had before
    And the hold is there still, as it was taken

    Examples: git
      | id      | system |
      | VCS-08a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-08b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-08c | fossil |

  @slice:066 @test-id:VCS-09 @guarantee:versions/asking-changes-nothing
  Scenario Outline: <system>: Every question leaves each file, each branch and each recorded commit as it was

    Given a <system> repo with a merge stopped in it, a changed file, one put forward to be committed, a new one and an ignored one
    And each file of the folder has been written again with the same words, so that its time is new and nothing else
    When I ask it each question there is about a folder: its top, its commit, the same by its files, its branch, its files, whether one is kept, what's changed, what's changed since its first commit, and whether it's settled
    Then each file has the bytes and the time it had
    And the same is put forward to be committed as was
    And each branch, and each commit it has, is as it was

    Examples: git
      | id      | system |
      | VCS-09a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-09b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-09c | fossil |

  @slice:066 @test-id:VCS-10 @guarantee:versions/failed-is-never-empty
  Scenario Outline: <system>: A question that can't be answered is a failure in the system's own words, and never an empty answer

    Given a <system> repo with a changed file and a new one, whose own list of what it keeps has been overwritten with "not a list"
    And a folder "plain" that's in no repo
    When I ask the repo for its files, whether one is kept, what's changed, and what's changed since its first commit
    And I ask "plain" for its commit, its files, whether one is kept, what's changed, and whether it's settled
    Then each of the nine fails, and says what was asked, how it ended, and the system's own words
    And none gives an answer

    Examples: git
      | id      | system |
      | VCS-10a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-10b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-10c | fossil |
