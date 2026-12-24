@command:config
Feature: dalbo config

  ```text
  usage: dalbo config [SECTION | SECTION.SETTING]

  Every setting there is: what it is now, what's shipped, where it's from and what it does.
  ```

  **slice-043.** One file has every setting of a workspace, `config.json`, under the JSON store's root, edited by hand. A wrong one is
  never used in part: the last right one, which dalbo keeps, stands in for the whole of it, and each command that reads a setting says
  so. CONFIG-02 to 04 are unit tests, `packages/dalbo/tests/unit/workspace/`. Written by cl-vk7, for cl-rv1 to build to.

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

    @slice:043 @test-id:CONFIG-01b @store-setup:with-json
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

  Rule: A wrong file is stood in for by the last right one, whole, and never in silence

    @slice:043 @test-id:CONFIG-05a @store-setup:with-json
    Scenario: a comma taken out: a command does as before, and says so once
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And cl-vk7 has run "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false }
        """
      When cl-vk7 runs "pnpm dalbo sliks tx "and this one?" --to cl-rv1"
      Then it exits 0
      And stderr says "config.json is wrong" once
      And the page sliks/messages/by-cl-vk7/msg-2.md isn't there

    @slice:043 @test-id:CONFIG-05b @store-setup:with-json
    Scenario: a comma taken out: dalbo config says what's wrong and what's in force, and exits 1
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And cl-vk7 has run "pnpm dalbo config"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false }
        """
      When cl-vk7 runs "pnpm dalbo config"
      Then it exits 1
      And it says "featureFlags.messagePages…false…true…backup…"
      And it names config.json

    @slice:043 @test-id:CONFIG-05c @store-setup:with-json
    Scenario: poll says it in its own output, above its messages
      Given cl-rv1 has run "pnpm dalbo sliks tx "is the head right?" --to cl-vk7"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": true } }
        """
      And cl-vk7 has run "pnpm dalbo config"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When cl-vk7 runs "pnpm dalbo poll cl-vk7"
      Then it exits 0
      And it prints "config.json is wrong" before "## new"

    @slice:043 @test-id:CONFIG-05i @store-setup:with-json
    Scenario: poll, wrong from the first: the messages shown, none marked seen, and it isn't refused
      Given cl-rv1 has run "pnpm dalbo sliks tx "is the head right?" --to cl-vk7"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When cl-vk7 runs "pnpm dalbo poll cl-vk7"
      Then it exits 0
      And it prints "there's no right copy" before "is the head right?"
      And it prints "no message is marked seen" before "## new"
      And the stores hold 0 slikSeen facts

    @slice:043 @test-id:CONFIG-05d @store-setup:with-json
    Scenario: mended: the file is in force again, and nothing is said
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And cl-vk7 has run "pnpm dalbo config"
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      And cl-vk7 has run "pnpm dalbo config", which exits 1
      And config.json is edited to be:
        """
        { "featureFlags": { "messagePages": true } }
        """
      When cl-vk7 runs "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      Then it exits 0
      And stderr says nothing of config.json
      And the page sliks/messages/by-cl-vk7/msg-1.md is there

    @slice:043 @test-id:CONFIG-05e @store-setup:with-json
    Scenario Outline: wrong from the first, so there's no right one: refused, and nothing sent: <case>
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": "maybe" } }
        """
      When cl-vk7 runs "<command>"
      Then it refuses, CONFIG_INVALID, naming featureFlags.messagePages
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
    Scenario: the file gone, where there was one: the backup's in force, and it's a fault
      Given config.json is edited to be:
        """
        { "featureFlags": { "messagePages": false } }
        """
      And cl-vk7 has run "pnpm dalbo config"
      And config.json is taken away
      When cl-vk7 runs "pnpm dalbo config"
      Then it exits 1
      And it says "featureFlags.messagePages…false…true…backup…"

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
