# A sample for backlog item 216: COPY-09, written for a person who doesn't know dalbo. Its commands were run by hand on
# 2026-12-22 in a throwaway store, and did what it says. Not run by any check.
Feature: getting my stores to agree again

  @slice:003a3 @test-id:COPY-09 @store-setup:all-together
  Scenario: Getting back to work when my stores don't match

    dalbo keeps the same facts in three places. A crash can leave one of them with something the others are missing,
    and dalbo then stops, so that nothing is built on half a record. I want to find out what's missing, put it right
    with the command dalbo gives me, and carry on.

    Given I am in the repo's folder
    And I have set up a new dalbo store, kept in three places (SQLite, Evolu and JSON files), by running:
      """
      pnpm dalbo init --store trio --root /tmp/my-records --author devalbo
      """
    And I have added a slice to SQLite only, so that the three no longer match, by running:
      """
      DALBO_STORE=sqlite pnpm dalbo slice add --name "half written" --author devalbo
      """
    When I list my slices:
      """
      pnpm dalbo slices --author devalbo
      """
    Then dalbo doesn't list them, and says "STORE_PARITY: the stores differ"
    And it says that slice-001 isn't in evolu, and that slice-001 isn't in jsonl-fs
    And it tells me the command that fixes it, "pnpm dalbo facts copy --author devalbo"
    And the command's exit code is 2
    When I run the command it told me to run:
      """
      pnpm dalbo facts copy --author devalbo
      """
    Then it says it copied slice-001 to evolu, and copied slice-001 to jsonl-fs
    And the command's exit code is 0
    When I list my slices again:
      """
      pnpm dalbo slices --author devalbo
      """
    Then I see slice-001, named "half written"
    And the command's exit code is 0
