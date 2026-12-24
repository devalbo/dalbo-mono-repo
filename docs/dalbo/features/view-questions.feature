@command:view-questions
Feature: dalbo view questions

  ```text
  dalbo view questions [<ask>] [--for <agent>] [--author <agent>] [--relay URL]
  ```

  **slice-046b's contract.** Written by cl-vk7 from its design; what the design leaves open is said as cl-rv1 built it.

  What's been asked of a person or a clanker, and not answered yet, the oldest first. Each asker keeps a file of its asks for
  each one it asks, `backlogs/for-<agent>/from-<asker>.md`, under the JSON store's root, so a store without one is refused.
  Nothing is written, no ask is closed, and git is asked nothing. [Every command](common.feature) holds too.

  In a scenario, `{{today}}` and `{{3 days ago}}` are days as an ask has them, `2026-12-24`, counted from the day it's run.

  Background:
    Given the store is the set's

  Rule: What's still to be answered, the oldest first

    @slice:046b @test-id:QUES-01 @test-phase:quick+ @store-setup:with-json
    Scenario: Sitting down to answer what everybody is waiting on me for

      Two clankers have asked me things on different days. I start with whoever has waited longest, and see what each holds up.

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 41: may I draft the plan? - open

        - **Kind:** decide.
        - **Asked:** {{today}}, in the session.
        - **Blocks:** the conflict finder's design
        """
      And cl-albo1 has asked devalbo:
        """
        ### cl-albo1 ask 98: read the monitor's plan? - open

        - **Kind:** read.
        - **Asked:** {{3 days ago}}.
        - **Blocks:** slice-042a's start

        ### cl-albo1 ask 99: take the three proposals? - open

        - **Kind:** decide.
        - **Asked:** {{1 day ago}}.
        - **Blocks:** slice-038a's closing
        """
      When I run "pnpm dalbo view questions --for devalbo --author devalbo"
      Then it prints:
        """
        ASK          KIND    WAITING  HOLDS UP                      QUESTION
        cl-albo1/98  read    3 days   slice-042a's start            read the monitor's plan?
        cl-albo1/99  decide  1 day    slice-038a's closing          take the three proposals?
        cl-rp1/41    decide  today    the conflict finder's design  may I draft the plan?
        """
      And it exits 0
      And nothing was written

    @slice:046b @test-id:QUES-02 @store-setup:with-json
    Scenario: Not being asked again what I've answered

      An ask is closed by a word at the end of its heading, or by its answer written under it. The word "closed" in a question closes nothing.

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 1: move it up? - done {{1 day ago}} 14:18

        - **Kind:** decide.
        - **Asked:** {{3 days ago}}.
        - **Blocks:** its start

        ### cl-rp1 ask 2: drop it? (dropped {{1 day ago}})

        - **Kind:** decide.
        - **Asked:** {{3 days ago}}.
        - **Blocks:** its start

        ### cl-rp1 ask 3: keep the name?

        - **Kind:** decide.
        - **Asked:** {{3 days ago}}.
        - **Blocks:** its start
        - **Answered** {{today}}: yes, keep it.

        ### cl-rp1 ask 4: which slices are closed?

        - **Kind:** do.
        - **Asked:** {{3 days ago}}.
        - **Blocks:** the roadmap
        """
      When I run "pnpm dalbo view questions --author devalbo"
      Then it prints:
        """
        ASK       KIND  WAITING  HOLDS UP     QUESTION
        cl-rp1/4  do    3 days   the roadmap  which slices are closed?
        """
      And it exits 0

  Rule: Whose they are

    @slice:046b @test-id:QUES-03a @store-setup:with-json
    Scenario: Seeing what one clanker has been asked, not everybody

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 1: move it up? - open

        - **Kind:** decide.
        - **Asked:** {{1 day ago}}.
        - **Blocks:** its start
        """
      And devalbo has asked cl-vk7:
        """
        ### devalbo ask 1: read the retro? - open

        - **Kind:** read.
        - **Asked:** {{1 day ago}}.
        - **Blocks:** its closing
        """
      When I run "pnpm dalbo view questions --for cl-vk7 --author devalbo"
      Then it prints:
        """
        ASK        KIND  WAITING  HOLDS UP     QUESTION
        devalbo/1  read  1 day    its closing  read the retro?
        """
      And it exits 0

    @slice:046b @test-id:QUES-03b @store-setup:with-json
    Scenario: Finding that nothing waits on anybody

      When I run "pnpm dalbo view questions --author devalbo"
      Then it prints:
        """
        nothing outstanding
        """
      And it exits 0

  Rule: One that can't be read whole is shown all the same

    @slice:046b @test-id:QUES-04a @store-setup:with-json
    Scenario: An ask whose asker left a line out

      It's listed under the rest with what it lacks, so I can answer it or send it back. It's never left out without a word.

      Given cl-vk7 has asked devalbo:
        """
        ### cl-vk7 ask 14: may a clanker run it itself? - open

        - **Kind:** decide.
        - **Asked:** {{1 day ago}}.

        ### cl-vk7 ask 15: take the list? - open

        - **Kind:** decide.
        - **Asked:** {{1 day ago}}.
        - **Waits on it:** the land
        """
      When I run "pnpm dalbo view questions --for devalbo --author devalbo"
      Then it prints:
        """
        ASK        KIND    WAITING  HOLDS UP  QUESTION
        cl-vk7/15  decide  1 day    the land  take the list?

        Can't be read whole:
        cl-vk7/14  no Blocks line  may a clanker run it itself?
        """
      And it exits 0

    @slice:046b @test-id:QUES-04b @store-setup:with-json
    Scenario: The only ask there is can't be read whole

      It still waits on me, so it doesn't say nothing is outstanding.

      Given cl-vk7 has asked devalbo:
        """
        ### cl-vk7 ask 14: may a clanker run it itself? - open

        - **Asked:** {{1 day ago}}.
        """
      When I run "pnpm dalbo view questions --author devalbo"
      Then it prints:
        """
        Can't be read whole:
        cl-vk7/14  no Kind, Blocks line  may a clanker run it itself?
        """
      And it exits 0

  Rule: One ask, whole

    @slice:046b @test-id:QUES-05 @store-setup:with-json
    Scenario Outline: Reading <which> ask before I answer, or to see what I said

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 1: move it up? - open

        - **Kind:** decide.
        - **Asked:** 2026-12-23.
        - **Blocks:** its start

        ### cl-rp1 ask 2: keep the name? - done 2026-12-24

        - **Kind:** decide.
        - **Asked:** 2026-12-23.
        - **Blocks:** its start
        - **Answered** 2026-12-24: yes, keep it.
        """
      When I run "pnpm dalbo view questions <ask> --author devalbo"
      Then it prints:
        """
        <heading>

        - **Kind:** decide.
        - **Asked:** 2026-12-23.
        - **Blocks:** its start<answer>
        """
      And it exits 0

      Examples:
        | id       | which     | ask      | heading                                            | answer                                     |
        | QUES-05a | an open   | cl-rp1/1 | ### cl-rp1 ask 1: move it up? - open               |                                            |
        | QUES-05b | an answered | cl-rp1/2 | ### cl-rp1 ask 2: keep the name? - done 2026-12-24 | \n- **Answered** 2026-12-24: yes, keep it. |

    @slice:046b @test-id:QUES-05c @store-setup:with-json
    Scenario: An ask with commands in it for me to run

      A command block may have a line that begins with #. It's the block's, and the ask goes on after it.

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 1: run this? - open

        ```sh
        # the first of two
        echo one
        ```

        - **Kind:** do.
        - **Asked:** 2026-12-23.
        - **Blocks:** its start
        """
      When I run "pnpm dalbo view questions cl-rp1/1 --author devalbo"
      Then it prints:
        """
        ### cl-rp1 ask 1: run this? - open

        ```sh
        # the first of two
        echo one
        ```

        - **Kind:** do.
        - **Asked:** 2026-12-23.
        - **Blocks:** its start
        """
      And it exits 0

    @slice:046b @test-id:QUES-06a @store-setup:with-json
    Scenario: Mistyping an ask's number

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 1: move it up? - open

        - **Kind:** decide.
        - **Asked:** 2026-12-23.
        - **Blocks:** its start
        """
      When I run "pnpm dalbo view questions cl-rp1/9 --author devalbo"
      Then it prints:
        """
        dalbo: ASK_NOT_FOUND: no ask cl-rp1/9 in backlogs
          pnpm dalbo view questions lists those there are
        """
      And it exits 2

    @slice:046b @test-id:QUES-06b @store-setup:without-json
    Scenario: A store that keeps no files for asks to be in

      It's refused, so I don't take it for nothing being asked.

      When I run "pnpm dalbo view questions --author devalbo"
      Then it prints:
        """
        dalbo: JSON_STORE_REQUIRED: …
        """
      And it exits 2

  Rule: Where an ask stands, beyond open and closed

    @slice:046b @test-id:QUES-07 @store-setup:with-json
    Scenario: Having answered only the first of two parts

      Each asker writes that its own way. Whichever it is, the ask still waits on me.

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 1: the name, and the order?

        - **Kind:** decide.
        - **Asked:** {{2 days ago}}.
        - **Blocks:** its start
        - **Answered, 1:** keep the name.

        ### cl-rp1 ask 2: both lists?

        - **Kind:** decide.
        - **Asked:** {{1 day ago}}.
        - **Blocks:** its land
        - **Answered in part** {{today}}: the first.

        ### cl-rp1 ask 3: the three proposals?

        - **Kind:** decide.
        - **Asked:** {{today}}.
        - **Blocks:** its close
        - **Answered** in part: the second.

        ### cl-rp1 ask 4: these eight?

        - **Kind:** decide.
        - **Asked:** {{today}}.
        - **Blocks:** its docs
        - **Answer to 1, 2, 3 and 8:** taken.
        """
      When I run "pnpm dalbo view questions --author devalbo"
      Then it prints:
        """
        ASK       KIND    WAITING  HOLDS UP   QUESTION
        cl-rp1/1  decide  2 days   its start  the name, and the order?
        cl-rp1/2  decide  1 day    its land   both lists?
        cl-rp1/3  decide  today    its close  the three proposals?
        cl-rp1/4  decide  today    its docs   these eight?
        """
      And it exits 0

    @slice:046b @test-id:QUES-08 @store-setup:with-json
    Scenario: An ask its asker has opened again

      It was answered, and the answer turned out not to settle it. The heading says open, and that's what counts.

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 1: move it up? - open

        - **Kind:** decide.
        - **Asked:** {{3 days ago}}.
        - **Blocks:** its start
        - **Answered** {{1 day ago}}: yes, but after which?
        """
      When I run "pnpm dalbo view questions --author devalbo"
      Then it prints:
        """
        ASK       KIND    WAITING  HOLDS UP   QUESTION
        cl-rp1/1  decide  3 days   its start  move it up?
        """
      And it exits 0

    @slice:046b @test-id:QUES-09 @store-setup:with-json
    Scenario: One to be asked another day

      It isn't mine to answer yet, so it's out of the table. Its name is in the last line, so it isn't forgotten.

      Given cl-rp1 has asked devalbo:
        """
        ### cl-rp1 ask 1: move it up? - open

        - **Kind:** decide.
        - **Asked:** {{1 day ago}}.
        - **Blocks:** its start
        """
      And cl-vk7 has asked devalbo:
        """
        ### cl-vk7 ask 14: may a clanker run it itself? - later

        - **Kind:** decide.
        - **Asked:** {{3 days ago}}.
        - **Blocks:** nothing yet
        """
      When I run "pnpm dalbo view questions --author devalbo"
      Then it prints:
        """
        ASK       KIND    WAITING  HOLDS UP   QUESTION
        cl-rp1/1  decide  1 day    its start  move it up?

        1 to be asked later: cl-vk7/14
        """
      And it exits 0
