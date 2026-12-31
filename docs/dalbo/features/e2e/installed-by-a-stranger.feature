@slice:078
Feature: Installing dalbo in a project of my own

  I've never used dalbo, and my project has nothing to do with the repo it's made in. I do what its page says,
  packages/dalbo/INSTALLING.md, word for word: each command given "by" a heading is on that page, under it.

  To do it by hand, follow the page in a new project. What the test puts in for itself is in this folder's README.

  @test-id:INSTALL-01
  Scenario: I install dalbo, start a piece of work with it, and write to somebody

    I want to see that it works in my project before I tell anybody about it: that it installs with no key and no
    account, keeps its record in my repo, gives a piece of work a branch and a folder, and takes a message.

    Given a computer with Node, pnpm and git on it, where I'm signed in to nothing
    And a project of mine on it: a git repo with a package.json and one commit
    When I add to pnpm-workspace.yaml, by "Install it":
      """
      allowBuilds:
        "dalbo@git+https://github.com/devalbo/dalbo-mono-repo.git": true
      """
    And I run, by "Install it":
      """
      pnpm add --save-dev "github:devalbo/dalbo-mono-repo#main&path:/packages/dalbo"
      """
    And I run, by "Install it":
      """
      pnpm dalbo --version
      git add package.json pnpm-lock.yaml pnpm-workspace.yaml
      git commit -m "add dalbo"
      """
    Then dalbo has said it's built from the newest commit of main
    And node_modules/dalbo has these alone, and none of the messages or plans of the repo it's made in:
      """
      README.md
      installed
      node_modules
      package.json
      """
    And node_modules/dalbo/installed has these alone:
      """
      app
      build.json
      defaults
      schemas
      skills
      """
    When I run, by "Set it up":
      """
      export DALBO_AUTHOR=ada
      """
    And I run, by "Set it up":
      """
      pnpm dalbo init --store jsonl-fs --root docs/dalbo
      """
    And I run, by "Try it":
      """
      pnpm dalbo slice add --name "say hello"
      pnpm dalbo slice start slice-001 --title "say hello" --in ../say-hello
      pnpm dalbo slices
      """
    Then among what it says is:
      """
      dalbo: it's in …/say-hello, on branch slice-001-say-hello, from main at …
      slice-001  building  -  say hello  plan docs/dalbo/plans/slice-001-say-hello.md
      """
    When I run, by "Try it":
      """
      pnpm dalbo sliks tx "can you look at slice-001?" --to bob --asks
      pnpm dalbo poll ada
      """
    Then among what it says is:
      """
      ada → bob @ … [msg 1]: can you look at slice-001?
      nothing new for ada, none seen yet
      """
    When I run, by "Try it":
      """
      git add docs/dalbo
      git commit -m "start dalbo's record"
      """
    And I run, in the slice's folder, ../say-hello:
      """
      pnpm install
      git branch --show-current
      ls docs/dalbo/plans
      pnpm dalbo slices
      """
    Then among what it says is:
      """
      slice-001-say-hello
      slice-001-say-hello.md
      slice-001  building  -  say hello  plan docs/dalbo/plans/slice-001-say-hello.md
      """
    And I was asked for no key and no password

  @test-id:INSTALL-04
  Scenario: dalbo is sent as an archive, the way GitHub sends it, and still says which commit it is

    GitHub gives pnpm the files of one commit and nothing of git's. dalbo is built from those on my computer, and I want it
    to say which commit I have, as it would from a clone.

    Given a computer with Node, pnpm and git on it, where I'm signed in to nothing
    And a project of mine on it: a git repo with a package.json and one commit
    And I've done all that the page says under "Install it"
    And dalbo is sent to me as GitHub sends it, an archive with no git in it
    When I run:
      """
      pnpm install --frozen-lockfile
      pnpm dalbo --version
      """
    Then dalbo has said it's built from the newest commit of main
    And among what it says is:
      """
      dalbo, built … as an archive of it; …
      """
