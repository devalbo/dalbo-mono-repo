Feature: What version control says of what's committed

  These are run on real repos, made in a throwaway folder that has settings of its own, and through the interface that
  dalbo and its checks use, so they can't be run by hand.

  A table of commits has the oldest first, each made a minute after the one above it. "I" am whoever asks.

  @slice:066 @test-id:VCS-11 @guarantee:versions/which-repo
  Scenario Outline: <system>: A whole clone, and a worktree of the same beginning, are the same repo

    Given a <system> repo "first" with two commits
    And "clone", a whole clone of it, which has had a commit since
    And "second-folder", another folder of "first"'s, on a branch of its own
    And "lookalike", a repo made by itself, with the same files and words in its two commits, a day later
    When I ask each of the four which repo it is
    Then "first", "clone" and "second-folder" are the same repo
    And "lookalike" is another
    And each says that its system is <system>

    Examples: git
      | id      | system |
      | VCS-11a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-11b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-11c | fossil |

  @slice:066 @test-id:VCS-12 @guarantee:versions/short-is-said
  Scenario Outline: <system>: A clone that hasn't all its history says so

    Given a <system> repo with three commits
    And a whole clone of it, and a clone that was given its last commit alone
    When I ask each of the three whether it's whole
    Then the repo and the whole clone are
    And the clone with the last commit alone isn't

    Examples: git
      | id      | system |
      | VCS-12a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-12b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-12c | fossil |

  @slice:066 @test-id:VCS-13 @guarantee:versions/no-branch-is-no-failure
  Scenario Outline: <system>: A branch that isn't there is said not to be, and a tag of its name is never taken for it

    Given a <system> repo with the file "a.txt" and these commits on "main":
      | commit |
      | one    |
      | two    |
    And a clone of it, made then, after which "main" there had the commit "three"
    And in the clone, a tag "later" at "one", where there's no branch "later"
    And in the clone, a tag "main" at "one" too
    When I ask the clone about the branches "main" and "later"
    Then I'm told:
      | question                                    | main | later        |
      | its last commit                             | two  | not there    |
      | its last commit as it was last shared       | two  | not there    |
      | whether it has "a.txt"                      | yes  | no           |
      | whether it has "b.txt"                      | no   | no           |
      | whether it has been at "one"                | yes  | no           |

    Examples: git
      | id      | system |
      | VCS-13a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-13b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-13c | fossil |

  @slice:066 @test-id:VCS-14 @guarantee:versions/own-line
  Scenario Outline: <system>: A branch's own line has each merge as one step, with all it brought

    Given a <system> repo on "main" with these commits:
      | commit | on   | what it did                                      |
      | A      | main | added "a.txt"                                    |
      | S1     | side | from A, added "s1.txt"                           |
      | S2     | side | added "s2.txt"                                   |
      | B      | main | changed "a.txt"                                  |
      | M      | main | merged "side", and says "merge: side" and why, over three lines |
    When I ask for its own line since A, and then from its first commit
    Then since A I'm given these steps, in this order, each with all that its commit says:
      | step | its parents | its files       |
      | M    | B, S2       | s1.txt, s2.txt  |
      | B    | A           | a.txt           |
    And from its first commit I'm given those two, and then:
      | step | its parents | its files |
      | A    | none        | a.txt     |

    Examples: git
      | id      | system |
      | VCS-14a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-14b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-14c | fossil |

  @slice:066 @test-id:VCS-15 @guarantee:versions/parted-where
  Scenario Outline: <system>: Where two lines parted is found, with what's being merged taken as merged, and none is said where they never met

    Given a <system> repo with these commits:
      | commit | on    | what it's made from             |
      | A      | main  | nothing                         |
      | B      | main  | A                               |
      | C      | slice | A                               |
      | X      | apart | nothing: a beginning of its own |
    And a folder "at-rest" on "slice"
    And a folder "merging" on a second branch at C, where merging "main" has stopped by a conflict
    When I ask each folder where it parted from "main", by the branch's name and then by the commit B, and each where it left X
    Then I'm told:
      | folder  | from "main" by its name | from B | from X |
      | at-rest | A                       | A      | none   |
      | merging | A                       | B      | none   |

    Examples: git
      | id      | system |
      | VCS-15a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-15b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-15c | fossil |

  @slice:066 @test-id:VCS-16 @guarantee:versions/been-at
  Scenario Outline: <system>: A branch has been at its own commits, and never at one that only a merge brought

    Given a <system> repo with these commits:
      | commit | on   | what it's made from |
      | A      | main | nothing             |
      | S      | side | A                   |
      | B      | main | A                   |
      | M      | main | B, with S merged    |
      | N      | side | S                   |
    When I ask whether "main" has been at each of the five
    Then it has been at A, B and M
    And it hasn't been at S, which the merge brought, nor at N, which it hasn't at all

    Examples: git
      | id      | system |
      | VCS-16a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-16b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-16c | fossil |

  @slice:066 @test-id:VCS-17 @guarantee:versions/all-that-was-said
  Scenario Outline: <system>: Every commit that one has and another hasn't is given, with all it says, whatever a person's settings

    Given a person's <system> settings show each commit by one short line, with who signed it
    And a <system> repo with these commits:
      | commit | on   | what it's made from | what it says            |
      | A      | main | nothing             | the beginning           |
      | S      | side | A                   | step 1: a side's own    |
      | B      | main | A                   | the words below         |
      | M      | main | B, with S merged    | merge: side             |
    And what B says is:
      """
      fix: a title 🐿️

      # a line that begins as a comment does

      commit 0123456789012345678901234567890123456789
      Its last line.
      """
    When I ask what M has that A hasn't
    Then I'm given M, B and S, in that order, and not A
    And each has all that it says, B's as it's written above

    Examples: git
      | id      | system |
      | VCS-17a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-17b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-17c | fossil |

  @slice:066 @test-id:VCS-18 @guarantee:versions/as-committed
  Scenario Outline: <system>: A file at a commit is as it was committed, whatever has been put in its place since

    Given a person's <system> settings end each line of a file as Windows does
    And a <system> repo whose first commit has these files:
      | file        | its text                                           |
      | docs/b.md   | "first", with no new line at its end               |
      | docs/Z.md   | "capital", and a new line                          |
      | docs/a/c.md | two lines, the first ending in two spaces and a tab |
      | other.md    | "not asked for", and a new line                    |
    And each of them has been changed and committed since, and changed again in the folder
    And the system has been told to show other words in place of what the first commit has as "docs/b.md"
    When I ask for every file in "docs" at the first commit, and for the hash that "docs/b.md"'s text would have if it were kept
    Then I'm given "docs/Z.md", "docs/a/c.md" and "docs/b.md", in that order, each to the byte as it was committed
    And the hash is the one that the first commit has that file by

    Examples: git
      | id      | system |
      | VCS-18a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-18b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-18c | fossil |

  @slice:066 @test-id:VCS-19 @guarantee:versions/texts-in-order
  Scenario Outline: <system>: Files at a commit are given in the order asked, and one that wasn't there is said not to be

    Given a <system> repo whose first commit has "a.txt", "z.txt" and "empty.txt", the last with nothing in it
    And whose second commit adds "later.txt"
    When I ask for the texts at the first commit of "z.txt", "later.txt", "empty.txt", "a.txt" and "z.txt" again, in one question
    Then I'm given five answers, in that order: "z.txt"'s text, not there, an empty text, "a.txt"'s text, and "z.txt"'s again

    Examples: git
      | id      | system |
      | VCS-19a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-19b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-19c | fossil |

  @slice:066 @test-id:VCS-20 @guarantee:versions/ever-held
  Scenario Outline: <system>: Words that a file ever had are found, those that only a merge brought too

    Given a <system> repo where "list.txt" has had these words, and "other.txt" the words "elsewhere":
      | words        | how they came, and went                                             |
      | came-and-went | put in by one commit, and taken out by the next                    |
      | on-the-side  | put in and taken out on a branch that was then merged              |
      | by-the-merge | in neither side: written as the merge was settled, and taken out since |
      | too-late     | put in by the last commit                                          |
    When I ask whether "list.txt" ever held each of these, up to the commit before the last
    Then I'm told:
      | words         | ever held |
      | came-and-went | yes       |
      | on-the-side   | yes       |
      | by-the-merge  | yes       |
      | too-late      | no        |
      | elsewhere     | no        |
      | c.me-and-went | no        |

    Examples: git
      | id      | system |
      | VCS-20a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-20b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-20c | fossil |

  @slice:066 @test-id:VCS-21 @guarantee:versions/not-there-is-said
  Scenario Outline: <system>: A commit that isn't here is refused by its name

    Given a <system> repo with two commits, and a clone that was given its last commit alone
    When I ask the clone for the text of "a.txt", and for every file in "docs", at the first commit
    And I ask the repo for the same two at "0123456789012345678901234567890123456789"
    Then each of the four is refused as a commit that isn't known, and names the commit asked for
    And none says that the files weren't there

    Examples: git
      | id      | system |
      | VCS-21a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-21b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-21c | fossil |

  @slice:066 @test-id:VCS-22 @guarantee:versions/asks-without-a-lock
  Scenario Outline: <system>: Every question is answered while something else holds the repo

    Given a <system> repo with two branches, one of them merged into the other, and a clone's word of where it's shared
    And I've asked it each question there is about what's committed: which repo it is, whether it's whole, a branch's last commit, the same as last shared, whether a branch has been at a commit, where two parted by name and by commit, what was said, its own line, whether a branch has a file, texts at a commit, a folder's files at a commit, whether words were ever held, and the hash of a text
    When something else takes the hold that the system has for whoever writes, and keeps it, and I ask them all again
    Then each has the answer it had before
    And the hold is there still, as it was taken

    Examples: git
      | id      | system |
      | VCS-22a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-22b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-22c | fossil |

  @slice:066 @test-id:VCS-23 @guarantee:versions/asking-changes-nothing
  Scenario Outline: <system>: Every question leaves each file, each branch and each recorded commit as it was

    Given a <system> repo with two branches, one of them merged into the other, a changed file, and one put forward to be committed
    When I ask it each question there is about what's committed: which repo it is, whether it's whole, a branch's last commit, the same as last shared, whether a branch has been at a commit, where two parted by name and by commit, what was said, its own line, whether a branch has a file, texts at a commit, a folder's files at a commit, whether words were ever held, and the hash of a text it has never had
    Then each file has the bytes and the time it had
    And the same is put forward to be committed as was
    And each branch, and each commit it has, is as it was
    And the text whose hash I asked for isn't kept

    Examples: git
      | id      | system |
      | VCS-23a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-23b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-23c | fossil |

  @slice:066 @test-id:VCS-24 @guarantee:versions/failed-is-never-empty
  Scenario Outline: <system>: A question that can't be answered is a failure in the system's own words, and never an empty answer

    Given a <system> repo on "main" with three commits, whose last two have been taken out of its own files, though "main" still names the last
    When I ask it:
      | question                                                         |
      | which repo it is                                                 |
      | whether "main" has been at its last commit but one               |
      | where this folder parted from "main"                             |
      | where this folder left its last commit                           |
      | what was said up to its last commit, since its first             |
      | its own line                                                     |
      | whether "main" has "a.txt"                                       |
      | whether "a.txt" ever held "first", up to its last commit         |
    Then each fails, and says what was asked, how it ended, and the system's own words
    And none gives an answer

    Examples: git
      | id      | system |
      | VCS-24a | git    |

    @not-built:item-404
    Examples: jujutsu
      | id      | system  |
      | VCS-24b | jujutsu |

    @not-built:item-405
    Examples: fossil
      | id      | system |
      | VCS-24c | fossil |
