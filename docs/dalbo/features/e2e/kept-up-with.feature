@slice:078
Feature: Keeping up with dalbo, once it's in my project

  dalbo is in my project, put there by packages/dalbo/INSTALLING.md. There are no releases, so its newest commit is what I
  update to; and I work on more than one computer.

  To do it by hand, follow the page in a new project. What the test puts in for itself is in this folder's README.

  @test-id:INSTALL-02
  Scenario: I update dalbo to a newer commit, and carry on

    Something I want has come to dalbo since I installed it. I want that, and my work still there, and only the lockfile
    changed, so that I can see what I'm about to commit.

    Given a computer with Node, pnpm and git on it, where I'm signed in to nothing
    And a project of mine on it: a git repo with a package.json and one commit
    And I've done all that the page says under "Install it", "Set it up" and "Try it"
    And main has a commit since the one I installed
    When I run, by "Update it":
      """
      pnpm update dalbo
      pnpm dalbo --version
      """
    Then dalbo has said it's built from the newest commit of main
    When I run:
      """
      git status --short
      pnpm dalbo slices
      """
    Then it says this alone:
      """
       M pnpm-lock.yaml
      slice-001  building  -  say hello  plan docs/dalbo/plans/slice-001-say-hello.md
      """
    And I was asked for no key and no password

  @test-id:INSTALL-03
  Scenario: Somebody else has the same dalbo, the same slices and my message, on another computer

    Bob works on the project too. They clone it on a computer of their own that has never had dalbo on it, and want what I
    have there: the pieces of work, and what I wrote to them.

    Given a computer with Node, pnpm and git on it, where I'm signed in to nothing
    And a project of mine on it: a git repo with a package.json and one commit
    And I've done all that the page says under "Install it", "Set it up" and "Try it"
    And main has a commit since the one I installed
    And another computer, Bob's, with a clone of my project and nothing else of mine
    When Bob runs, by "On another computer":
      """
      pnpm install
      export DALBO_AUTHOR=bob
      pnpm dalbo init --store jsonl-fs --root docs/dalbo
      pnpm dalbo slices
      """
    Then among what it says is:
      """
      dalbo: kept jsonl-fs as it is, at …
      slice-001  building  -  say hello  plan docs/dalbo/plans/slice-001-say-hello.md
      """
    When Bob runs:
      """
      pnpm dalbo --version
      pnpm dalbo poll bob
      """
    Then dalbo has said it's built from the commit I installed
    And among what it says is:
      """
      pong: 1 new
      … ada → bob @ … [msg 1]: can you look at slice-001?
      """
    And Bob was asked for no key and no password
