@command:config
Feature: dalbo config

  ```text
  usage: dalbo config [SECTION | SECTION.SETTING]

  Every setting there is: what it is now, what's shipped, where it's from and what it does.
  ```

  **slice-043.** One file has every setting of a workspace, `config.json`, under the JSON store's root, edited by hand. While it's
  wrong in any part, or gone, every command that needs a setting is refused, `poll` too. dalbo keeps a copy of the last right one, to put
  back by hand, and never goes by it. CONFIG-02 to 04 are unit tests, `packages/dalbo/tests/unit/workspace/`. Written by cl-vk7, for cl-rv1 to build to.

  Background:
    Given the store is the set's

  Rule: Every setting, with what it is and where that's from

    @slice:043 @test-id:CONFIG-01a @store-setup:with-json
    Scenario: no file: every setting as shipped
      When cl-vk7 runs "pnpm dalbo config"
      Then it exits 0
      And it says "featureFlags.messagePages…true…true…shipped…"
      And it says "branchNaming.nameRules…shipped…"
      And it says "branchNaming.branchKinds…shipped…"
      And stderr says nothing of config.json

    @slice:043 @test-id:CONFIG-01b @store-setup:with-json @test-phase:quick+
    Scenario: one setting changed: that one from the file, the others as shipped
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      When cl-vk7 runs "pnpm dalbo config"
      Then it exits 0
      And it says "featureFlags.messagePages…false…true…file…"
      And it says "branchNaming.nameRules…shipped…"

    @slice:043 @test-id:CONFIG-01c @store-setup:with-json
    Scenario: a section's name alone: its settings, and no other's
      When cl-vk7 runs "pnpm dalbo config branchNaming"
      Then it exits 0
      And it says "branchNaming.nameRules…"
      And it says "branchNaming.branchKinds…"
      And it doesn't say "featureFlags"

    @slice:043 @test-id:CONFIG-01d @store-setup:with-json
    Scenario: a setting's name: it alone
      When cl-vk7 runs "pnpm dalbo config featureFlags.messagePages"
      Then it exits 0
      And it doesn't say "branchNaming"

    @slice:043 @test-id:CONFIG-01e @store-setup:with-json
    Scenario Outline: a name there isn't: refused, the nearest named: <typed>
      When cl-vk7 runs "pnpm dalbo config <typed>"
      Then it refuses, SETTING_NOT_FOUND, naming <nearest>

      Examples:
        | typed                    | nearest                   |
        | featureFlags.messagePage | featureFlags.messagePages |
        | featureFlag              | featureFlags              |

    @slice:043 @test-id:CONFIG-01f @store-setup:without-json
    Scenario: no JSON store: as shipped, and told there's nowhere to set one yet
      When cl-vk7 runs "pnpm dalbo config"
      Then it exits 0
      And it says "featureFlags.messagePages…shipped…"
      And it says "…JSON store…"

  Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand

    @slice:043 @test-id:CONFIG-05a @store-setup:with-json
    Scenario Outline: a comma taken out: refused, the fault and the copy named, and no store has anything of it: <case>
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And cl-vk7 has run "pnpm dalbo config"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false }
          "branchNaming": {} }
        """
      When cl-vk7 runs "<command>"
      Then it refuses, CONFIG_INVALID, naming comma
      And it names dalbo-config.backup.json
      And the stores hold 0 slikWritten facts

      Examples:
        | case              | command                                              |
        | a message written | pnpm dalbo sliks tx "is the head right?" --to cl-rv1 |
        | the pages checked | pnpm dalbo pages render --check                      |

    @slice:043 @test-id:CONFIG-05b @store-setup:with-json
    Scenario: a comma taken out: dalbo config says what's wrong, that nobody can say what's in force, and where the copy is, and exits 1
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And cl-vk7 has run "pnpm dalbo config"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false }
          "branchNaming": {} }
        """
      When cl-vk7 runs "pnpm dalbo config"
      Then it exits 1
      And it says "featureFlags.messagePages…nobody can say…true…"
      And it names config.json
      And it names dalbo-config.backup.json

    @slice:043 @test-id:CONFIG-05c @store-setup:with-json
    Scenario Outline: poll and sliks rx, with something new: refused, no message shown, and nothing marked seen: <command>
      Given cl-rv1 has run "pnpm dalbo sliks tx "is the head right?" --to cl-vk7"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When cl-vk7 runs "<command>"
      Then it refuses, CONFIG_INVALID, naming featureFlags.messagePages
      And it doesn't say "is the head right?"
      And the stores hold 0 slikSeen facts

      Examples:
        | command                        |
        | pnpm dalbo poll cl-vk7         |
        | pnpm dalbo poll cl-vk7 --check |
        | pnpm dalbo sliks rx cl-vk7     |

    @slice:043 @test-id:CONFIG-05i @store-setup:with-json
    Scenario Outline: poll, with nothing new: refused the same: <command>
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When cl-vk7 runs "<command>"
      Then it refuses, CONFIG_INVALID, naming featureFlags.messagePages

      Examples:
        | command                        |
        | pnpm dalbo poll cl-vk7         |
        | pnpm dalbo poll cl-vk7 --check |

    @slice:043 @test-id:CONFIG-05j @store-setup:with-json
    Scenario: a command that needs no setting goes on
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When cl-vk7 runs "pnpm dalbo slices"
      Then it exits 0
      And stderr says nothing of config.json

    @slice:043 @test-id:CONFIG-05k @store-setup:with-json
    Scenario: facts import, to a root whose config.json is wrong: refused, and no store made till it's mended
      Given these slices have been added:
        | slice     | name |
        | slice-001 | one  |
      And the store has been exported to facts.zip
      And the store hasn't been set up
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When facts.zip is imported into the set's store
      Then it refuses, CONFIG_INVALID, naming featureFlags.messagePages
      When cl-vk7 runs "pnpm dalbo slices"
      Then it refuses, STORE_NOT_SET_UP
      Given config.json is edited to be:
        """
        {}
        """
      When facts.zip is imported into the set's store
      Then it exits 0

    @slice:043 @test-id:CONFIG-05d @store-setup:with-json
    Scenario: the copy put back by hand: all is as it was
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And cl-vk7 has run "pnpm dalbo config"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false }
          "branchNaming": {} }
        """
      And cl-vk7 has run "pnpm dalbo config", which exits 1
      And config.json's copy is put back by hand
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it exits 0
      And stderr says nothing of config.json
      And the page sliks/messages/by-cl-vk7/msg-1.md isn't there

    @slice:043 @test-id:CONFIG-05e @store-setup:with-json
    Scenario Outline: wrong from the first, so there's no right one: refused, and nothing sent: <case>
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When cl-vk7 runs "<command>"
      Then it refuses, CONFIG_INVALID, naming featureFlags.messagePages
      And it says "…there's no copy of a right one…"
      And the stores hold 0 slikWritten facts

      Examples:
        | case              | command                                              |
        | a message written | pnpm dalbo sliks tx "is the head right?" --to cl-rv1 |
        | the pages checked | pnpm dalbo pages render --check                      |

    @slice:043 @test-id:CONFIG-05f @store-setup:with-json
    Scenario: only names this dalbo doesn't know: the refusal says it may be older than the file, and to use main's
      Given config.json is edited to be:
        """
        { "clankerMonitoring": { "maxWakes": 5 } }
        """
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it refuses, CONFIG_INVALID, naming clankerMonitoring
      And it names older
      And it names main's

    @slice:043 @test-id:CONFIG-05g @store-setup:with-json
    Scenario Outline: the file gone, where there was one: refused the same way: <command>
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And cl-vk7 has run "pnpm dalbo config"
      And config.json is taken away
      When cl-vk7 runs "<command>"
      Then it refuses, CONFIG_INVALID, naming gone
      And it names dalbo-config.backup.json

      Examples:
        | command                                              |
        | pnpm dalbo poll cl-vk7                               |
        | pnpm dalbo sliks tx "is the head right?" --to cl-rv1 |

    @slice:043 @test-id:CONFIG-05h @store-setup:with-json
    Scenario: the backup can't be written: said, and the command done
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And the store's folder is read-only, its files not
      When cl-vk7 runs "pnpm dalbo config"
      Then it exits 0
      And it says "featureFlags.messagePages…false…true…file…"
      And stderr says "dalbo-config.backup.json" once
