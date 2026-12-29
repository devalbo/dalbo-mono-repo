@command:poll
Feature: dalbo poll

  ```text
  dalbo poll <agent>|--self [--exit-code] [--check]
  ```

  **Designed by slice-012d (Designs 6, 7 and 9, R13 and R13b, the contract's "What each command prints" and answer 1).** Written by cl-rv1, its verifier, from the design alone. `poll` says first
  `--self is <agent>, from DALBO_CLANKER` where `--self` is given; then `sliks rx`, `sliks owed`, `sliks receipts` and
  `slices --changed`, each as its command prints it, under `## new`, `## owed`, `## receipts` and `## your slices`.
  Its seen marks are written once all four are printed. With nothing to do (nothing new, owed, received or changed),
  its whole answer is one line: `nothing new for <agent> since <writer>/<N>`, the last message it saw, or `nothing new
  for <agent>, none seen yet`. It exits 0 whenever it works; `--exit-code` gives 0 for nothing to do, 1 for something,
  2 unable. `--check` writes nothing: no seen mark, and no look that moves a `since`. Neither a name nor `--self` is
  refused `AGENT_REQUIRED`; another's name, `AGENT_NOT_YOU`.

  Every case runs on every set; requests are sent by `Given <agent> has run "<command>"`.

  Background:
    Given the store is the set's
    And the store holds these messages:
      | message    | to     | text          |
      | cl-vk7/181 | cl-rv1 | the fix is in |

  Rule: The four parts, in order, then the seen marks

    @slice:012d @test-id:POLL-01 @store-setup:each @test-phase:quick+
    Scenario: --self, the four parts under their headings
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then its first line is "--self is cl-rv1, from DALBO_CLANKER"
      And its headings are, in order:
        """
        ## new
        ## owed
        ## receipts
        ## your slices
        """
      And it says "pong: 2 new"
      And it says "  respond: dalbo label cl-vk7/182 accepted | declined --reason "<why>" | questioned [--reason "<why>"]"
      And it says "nothing owed"
      And it says "no news on what you sent"
      And it says "no change to your slices"
      And it exits 0
      And cl-rv1 has seen cl-vk7/181
      And cl-rv1 has seen cl-vk7/182

    @slice:012d @test-id:POLL-01b
    Scenario: the layout: a blank line between blocks, the --self line one, each part its heading then its lines
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        ## new
        pong: 1 new
        🐠 cl-vk7 → cl-rv1 @ Dec 20 14:00:00 UTC [msg 181]: the fix is in

        ## To

        - 🦋 cl-rv1: not seen

        respond to each request, do what they ask, send on what follows

        ## owed
        nothing owed

        ## receipts
        no news on what you sent

        ## your slices
        no change to your slices
        """

  Rule: Who it's for: --self, or the runner's own name

    @slice:012d @test-id:POLL-02
    Scenario: by its own name: no --self line
      When cl-rv1 runs "pnpm dalbo poll cl-rv1"
      Then its first line is "## new"
      And it exits 0

    @slice:012d @test-id:POLL-02b
    Scenario Outline: refused, <code>: <case>
      When cl-rv1 runs "<command>"
      Then it prints:
        """
        dalbo: <code>: <why>
          did you mean: <meant>
        """
      And it exits 2
      And nothing is marked seen

      Examples:
        | case                 | command                | code           | why                                              | meant                |
        | neither given        | pnpm dalbo poll        | AGENT_REQUIRED | poll needs an agent: name one, or --self         | dalbo poll --self    |
        | another agent's name | pnpm dalbo poll cl-vk7 | AGENT_NOT_YOU  | cl-vk7 isn't who's running this: you're cl-rv1   | dalbo poll cl-rv1    |

    @slice:012d @test-id:POLL-11
    Scenario Outline: --self with DALBO_CLANKER empty<case>: CLANKER_REQUIRED, its advice naming both variables
      When cl-rv1 runs "<command>"
      Then it prints:
        """
        dalbo: CLANKER_REQUIRED: --self needs DALBO_CLANKER, and it isn't set
          start the session as yourself: DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude
        """
      And it exits 2
      And nothing is marked seen

      Examples:
        | case                | command                                             |
        |                     | DALBO_CLANKER="" pnpm dalbo poll --self             |
        | , with --exit-code  | DALBO_CLANKER="" pnpm dalbo poll --self --exit-code |
        | , of sliks rx       | DALBO_CLANKER="" pnpm dalbo sliks rx --self         |
        | , of sliks owed     | DALBO_CLANKER="" pnpm dalbo sliks owed --self       |
        | , of sliks receipts | DALBO_CLANKER="" pnpm dalbo sliks receipts --self   |

    @slice:012e @test-id:POLL-11b
    Scenario: --self with DALBO_CLANKER not an agent's name: AGENT_INVALID, the same advice (answer 10)
      When cl-rv1 runs "DALBO_CLANKER=Bad.Name pnpm dalbo poll --self"
      Then it prints:
        """
        dalbo: AGENT_INVALID: DALBO_CLANKER is Bad.Name, not an agent's name
          start the session as yourself: DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude
        """
      And it exits 2
      And nothing is marked seen

  Rule: Nothing to do: one line

    @slice:012d @test-id:POLL-04
    Scenario: nothing to do since the last message seen
      Given cl-rv1 has run "pnpm dalbo poll --self"
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER
        nothing new for cl-rv1 since cl-vk7/181
        """
      And it exits 0
      And nothing is marked seen

    @slice:012d @test-id:POLL-04b
    Scenario: nothing ever seen
      When cl-albo1 runs "pnpm dalbo poll cl-albo1"
      Then it prints:
        """
        nothing new for cl-albo1, none seen yet
        """
      And it exits 0

  Rule: --exit-code, for a script

    @slice:012d @test-id:POLL-05
    Scenario Outline: --exit-code <code>: <case>
      When <agent> runs "<command>"
      Then it exits <code>

      Examples:
        | case            | agent    | command                                     | code |
        | nothing to do   | cl-albo1 | pnpm dalbo poll cl-albo1 --exit-code        | 0    |
        | something to do | cl-rv1   | pnpm dalbo poll --self --exit-code          | 1    |

    @slice:012d @test-id:POLL-05c
    Scenario: --exit-code 2: unable, its refusal said
      When cl-rv1 runs "pnpm dalbo poll cl-vk7 --exit-code"
      Then it says "dalbo: AGENT_NOT_YOU: cl-vk7 isn't who's running this: you're cl-rv1"
      And it exits 2

    @slice:012d @test-id:POLL-05b
    Scenario: without --exit-code, news or not, 0
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 1 new"
      And it exits 0

  Rule: A request owed is always something to do

    @slice:012d @test-id:POLL-06
    Scenario: a request owed, nothing else new: never the one line
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run "pnpm dalbo poll --self"
      When cl-rv1 runs "pnpm dalbo poll --self --exit-code"
      Then it says "## owed"
      And it says "  cl-vk7/182 @ … UTC: please review"
      And it doesn't say "nothing new for"
      And it exits 1

  Rule: --check writes nothing, and its look doesn't count

    @slice:012d @test-id:POLL-09
    Scenario: --check marks nothing seen
      When cl-rv1 runs "pnpm dalbo poll --self --check"
      Then it says "pong: 1 new"
      And it exits 0
      And nothing is marked seen

    @slice:012d @test-id:POLL-09b
    Scenario: after a --check, the next poll finds the news as it was
      Given cl-rv1 has run sliks rx
      And cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/181"
      And cl-vk7 has run sliks rx
      And cl-rv1 has run "pnpm dalbo poll --self --check"
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "  cl-vk7 saw your 1 at … UTC"
      And it doesn't say "nothing new for"

    @slice:012d @test-id:POLL-09c
    Scenario: the hook's own command, all three at once: something to do, 1, and nothing marked seen
      When cl-rv1 runs "pnpm dalbo poll --self --exit-code --check"
      Then it says "pong: 1 new"
      And it exits 1
      And nothing is marked seen
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 1 new"

    @slice:012d @test-id:POLL-07
    Scenario: --exit-code's 1 is a look done, though it writes nothing: it moves receipts' since
      Given cl-rv1 has run sliks rx
      And cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/181"
      And cl-vk7 has run sliks rx
      And cl-rv1 has run "pnpm dalbo poll --self --exit-code", which exits 1
      When cl-rv1 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        no news on what you sent
        """

  Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2)

    The bin `bin/pollHook.ts` with Claude Code's input on stdin, the session's two variables set (Design 7, R13b,
    answer 30). Each case then polls, to see the news unmoved.

    @slice:012d @test-id:HOOK-01
    Scenario: DALBO_CLANKER empty: the prompt through, silent
      When cl-rv1's session, its DALBO_CLANKER empty, submits "/dalbo poll --self"
      Then the hook lets the prompt through, silent
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 1 new"

    @slice:012d @test-id:HOOK-02
    Scenario: nothing to do: blocked, the hook's line, then poll's
      Given cl-rv1 has run sliks rx
      When cl-rv1's session submits "/dalbo poll --self"
      Then the hook blocks the prompt, showing:
        """
        poll hook fired: nothing to do, answered without the model
        --self is cl-rv1, from DALBO_CLANKER
        nothing new for cl-rv1 since cl-vk7/181
        """
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "nothing new for cl-rv1 since cl-vk7/181"

    @slice:012d @test-id:HOOK-02b
    Scenario: typed by poll's old name: blocked, the last line saying so
      Given cl-rv1 has run sliks rx
      When cl-rv1's session submits "/dalbo ping --self"
      Then the hook blocks the prompt, showing:
        """
        poll hook fired: nothing to do, answered without the model
        --self is cl-rv1, from DALBO_CLANKER
        nothing new for cl-rv1 since cl-vk7/181
        ping is poll's old name, being retired
        """

    @slice:012d @test-id:HOOK-03
    Scenario: something to do: the prompt through, the news still new
      When cl-rv1's session submits "/dalbo poll --self"
      Then the hook lets the prompt through, saying "poll hook fired: something to do, passed to cl-rv1"
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 1 new"

    @slice:012d @test-id:HOOK-03b
    Scenario: a request owed, nothing else new: the prompt through
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review" --to cl-rv1"
      And cl-rv1 has run sliks rx
      When cl-rv1's session submits "/dalbo poll --self"
      Then the hook lets the prompt through, saying "poll hook fired: something to do, passed to cl-rv1"
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it says "  cl-vk7/182 @ … UTC: please review"

    @slice:012d @test-id:HOOK-01b
    Scenario: DALBO_AUTHOR empty, nothing to do: the prompt through, never a block (answer 30)
      Given cl-rv1 has run sliks rx
      When cl-rv1's session, its DALBO_AUTHOR empty, submits "/dalbo poll --self"
      Then the hook lets the prompt through, saying "poll hook fired: DALBO_AUTHOR is unset, passed to cl-rv1"

    @slice:012d @test-id:HOOK-04
    Scenario: an agent the store has never seen: blocked, none seen yet, so a misspelt name shows at once
      When cl-ops1's session submits "/dalbo poll --self"
      Then the hook blocks the prompt, showing:
        """
        poll hook fired: nothing to do, answered without the model
        --self is cl-ops1, from DALBO_CLANKER
        nothing new for cl-ops1, none seen yet
        """

    @slice:012e @test-id:HOOK-06
    Scenario: typed by name, nothing to do: blocked, the hook's line, then what that poll prints, no --self line (answer 14)
      Given cl-rv1 has run sliks rx
      When cl-rv1's session submits "/dalbo poll cl-rv1"
      Then the hook blocks the prompt, showing:
        """
        poll hook fired: nothing to do, answered without the model
        nothing new for cl-rv1 since cl-vk7/181
        """

    @slice:012e @test-id:HOOK-06b
    Scenario: typed by name as ping: the same, then ping's last line
      Given cl-rv1 has run sliks rx
      When cl-rv1's session submits "/dalbo ping cl-rv1"
      Then the hook blocks the prompt, showing:
        """
        poll hook fired: nothing to do, answered without the model
        nothing new for cl-rv1 since cl-vk7/181
        ping is poll's old name, being retired
        """

    @slice:012e @test-id:IMP-01h @store-setup:with-json
    Scenario: a box not imported: poll refused, so the prompt through
      Given cl-rv1 has run sliks rx
      And the page sliks/messages/by-cl-vk7/msg-7.md holds:
        """
        cl-vk7 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 7]: written by hand
        """
      When cl-rv1's session submits "/dalbo poll --self"
      Then the hook lets the prompt through, saying "poll hook fired: poll was refused, passed to cl-rv1"

    @slice:012d @test-id:HOOK-05
    Scenario: any other prompt: through, silent
      When cl-rv1's session submits "/dalbo poll --self please"
      Then the hook lets the prompt through, silent

    @slice:012f @test-id:HOOK-05d
    Scenario: any other prompt, DALBO_AUTHOR empty: through, silent, the line for a poll alone
      When cl-rv1's session, its DALBO_AUTHOR empty, submits "please review the plan"
      Then the hook lets the prompt through, silent

    @slice:012f @test-id:HOOK-05b
    Scenario: another clanker's poll, not the session's own: through, silent
      When cl-rv1's session submits "/dalbo poll cl-vk7"
      Then the hook lets the prompt through, silent

    @slice:012f @test-id:HOOK-05c
    Scenario: input the hook can't read: through, silent
      When cl-rv1's session gives the hook "not json"
      Then the hook lets the prompt through, silent

    @slice:012f @test-id:HOOK-07
    Scenario: poll not ended in the hook's time: the prompt through, saying so
      Given cl-rv1 has run sliks rx
      When cl-rv1's session submits "/dalbo poll --self", poll never ending
      Then the hook lets the prompt through, saying "poll hook fired: poll didn't end in time, passed to cl-rv1"

    @slice:012f @test-id:HOOK-07b
    Scenario: poll ending by a code of no meaning here: said as refused, never as something to do
      Given cl-rv1 has run sliks rx
      When cl-rv1's session submits "/dalbo poll --self", poll exiting 3
      Then the hook lets the prompt through, saying "poll hook fired: poll was refused, passed to cl-rv1"

  Rule: What it reads keeps nobody out, and the lock is only for what it marks (slice-033c)

    On the three stores a poll waits at the folder's lock for a write under way, and lets it go before it reads; SQLite's
    is taken to write alone. So with SQLite held, it reads and shows, and can't mark.

    @slice:033c @test-id:POLL-20 @store-setup:all-together
    Scenario: shown, and then the lock can't be had: it says so, and marks nothing
      Given cl-vk7 has run "pnpm dalbo sliks tx "a second" --to cl-rv1"
      And cl-vk7 has run "pnpm dalbo sliks tx "a third" --to cl-rv1"
      And another dalbo is writing to SQLite
      And dalbo waits 200 ms for a lock
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 3 new"
      And it says "dalbo: STORE_LOCKED: another dalbo has been using the store at … for 0.2 s"
      And it says "  who had it: a dalbo that left no note"
      And it says "  the 3 messages above were shown and aren't marked seen: act on them, and don't poll again for them"
      And it says "  the next poll shows them again"
      And it exits 2
      When the other dalbo lets go
      Then nothing is marked seen

    @slice:049a @test-id:POLL-20b @store-setup:all-together
    Scenario: one shown, and then the lock can't be had: said of the one
      Given another dalbo is writing to SQLite
      And dalbo waits 200 ms for a lock
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 1 new"
      And it says "dalbo: STORE_LOCKED: another dalbo has been using the store at … for 0.2 s"
      And it says "  who had it: a dalbo that left no note"
      And it says "  the 1 message above was shown and isn't marked seen: act on it, and don't poll again for it"
      And it says "  the next poll shows it again"
      And it exits 2
      When the other dalbo lets go
      Then nothing is marked seen

    @slice:033c @test-id:POLL-21 @store-setup:all-together
    Scenario: the poll after one refused so shows them again, and tells its receipts from the poll before it
      Given cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/181"
      And cl-vk7 has run sliks rx
      And another dalbo is writing to SQLite
      And dalbo waits 200 ms for a lock
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "dalbo: STORE_LOCKED: another dalbo has been using the store at … for 0.2 s"
      And it exits 2
      When the other dalbo lets go
      And cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 1 new"
      And it says "  cl-vk7 saw your 1 at … UTC"
      And cl-rv1 has seen cl-vk7/181

    @slice:033c @test-id:POLL-22 @store-setup:all-together
    Scenario: --check takes no lock to write
      When cl-rv1 runs "pnpm dalbo poll --self --check"
      And I run "pnpm dalbo usage --locks --command poll --author cl-rv1"
      Then it lists poll on the folder lock alone

    @slice:033c @test-id:POLL-23 @store-setup:all-together
    Scenario: nor does a poll with nothing new
      When cl-albo1 runs "pnpm dalbo poll cl-albo1"
      And I run "pnpm dalbo usage --locks --command poll --author cl-albo1"
      Then it lists poll on the folder lock alone

  Rule: Each query's since: its own looks, succeeded, kept or pending

    @slice:012d @test-id:SINCE-01
    Scenario: a succeeded poll moves receipts' since, its run read before any write of its author's
      Given cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/181"
      And cl-vk7 has run sliks rx
      And cl-rv1 has run "pnpm dalbo poll --self"
      When cl-rv1 runs "pnpm dalbo sliks receipts --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        no news on what you sent
        """

    @slice:012d @test-id:SINCE-01b
    Scenario: a refused poll moves nothing
      Given cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/181"
      And cl-vk7 has run sliks rx
      And cl-rv1 has been refused "pnpm dalbo poll cl-vk7"
      When cl-rv1 runs "pnpm dalbo sliks receipts --self"
      Then it says "  cl-vk7 saw your 1 at … UTC"

    @slice:012d @test-id:SINCE-02
    Scenario: a read naming another agent leaves that agent's since
      Given cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/181"
      And cl-vk7 has run sliks rx
      And devalbo has run "pnpm dalbo sliks receipts cl-rv1"
      And these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is assigned to cl-rv1
      And devalbo has run "pnpm dalbo slices --changed cl-rv1"
      When cl-rv1 runs "pnpm dalbo sliks receipts --self"
      Then it says "  cl-vk7 saw your 1 at … UTC"
      When cl-rv1 runs "pnpm dalbo slices --changed --self"
      Then it says "  slice-001: owner set to cl-rv1 by devalbo at … UTC"

  Rule: --self must be the signer (answer 27)

    @slice:012d @test-id:SELF-01
    Scenario: DALBO_CLANKER isn't the run's author: AGENT_NOT_YOU, and no since moved
      Given cl-rv1 has run "pnpm dalbo sliks tx "done" --to cl-vk7 --re cl-vk7/181"
      And cl-vk7 has run sliks rx
      When I run "DALBO_CLANKER=cl-rv1 pnpm dalbo poll --self --author cl-vk7"
      Then its first line is "--self is cl-rv1, from DALBO_CLANKER"
      And its second line is "dalbo: AGENT_NOT_YOU: cl-rv1 isn't who's running this: you're cl-vk7"
      And its third line is "  did you mean: dalbo poll cl-vk7"
      And it exits 2
      And nothing is marked seen
      When cl-rv1 runs "pnpm dalbo sliks receipts --self"
      Then it says "  cl-vk7 saw your 1 at … UTC"

    @slice:012d @test-id:SELF-01b
    Scenario Outline: the same refusal for <command>
      When I run "DALBO_CLANKER=cl-rv1 pnpm dalbo <command> --author cl-vk7"
      Then its second line is "dalbo: AGENT_NOT_YOU: cl-rv1 isn't who's running this: you're cl-vk7"
      And its third line is "  did you mean: dalbo <meant> cl-vk7"
      And it exits 2

      Examples:
        | command                  | meant            |
        | sliks rx --self          | sliks rx         |
        | sliks owed --self        | sliks owed       |
        | sliks receipts --self    | sliks receipts   |
        | slices --changed --self  | slices --changed |

  Rule: A request's round trip, as two clankers run it

    @slice:012d @test-id:TRIP-01
    Scenario: sent, polled, accepted, answered, the answer polled, nothing owed
      Given cl-vk7 has run "pnpm dalbo sliks tx "please review the plan" --to cl-rv1"
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "  respond: dalbo label cl-vk7/182 accepted | declined --reason "<why>" | questioned [--reason "<why>"]"
      When cl-rv1 runs "pnpm dalbo label cl-vk7/182 accepted"
      Then it exits 0
      When cl-rv1 runs "pnpm dalbo sliks tx "approved, two nits" --to cl-vk7 --re cl-vk7/182"
      Then it says "cl-rv1 → cl-vk7 @ … UTC [msg 1, re cl-vk7 msg 182]: approved, two nits"
      And it says "  poll cl-vk7"
      When cl-vk7 runs "pnpm dalbo poll --self"
      Then it says "pong: 1 new"
      And it says "… cl-rv1 → cl-vk7 @ … UTC [msg 1, re cl-vk7 msg 182]: approved, two nits"
      And it says "  cl-rv1 saw your 182 at … UTC; accepted; answered by msg 1"
      When cl-rv1 runs "pnpm dalbo sliks owed --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER

        nothing owed
        """
      When cl-vk7 runs "pnpm dalbo poll --self"
      Then it prints:
        """
        --self is cl-vk7, from DALBO_CLANKER
        nothing new for cl-vk7 since cl-rv1/1
        """
      And it exits 0

  Rule: Each read refuses a box not imported (Design 0, answer 9)

    A box is files under the JSON store's root, so these run where there is one: its own set and the trio's. The words
    are `tx`'s (TX-07b). Every box is looked in, not the reader's; the first agent by byte order is named, with its
    lowest number that has no row. A page dalbo rendered from a row never counts.

    @slice:012e @test-id:IMP-01 @store-setup:with-json
    Scenario Outline: <command>: refused, naming the box and file, nothing marked seen
      Given the page sliks/messages/by-cl-vk7/msg-7.md holds:
        """
        cl-vk7 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 7]: written by hand
        """
      When cl-rv1 runs "<command>"
      Then it refuses, BOX_NOT_IMPORTED, naming cl-vk7
      And it prints:
        """
        dalbo: BOX_NOT_IMPORTED: cl-vk7's box holds msg-7.md, and the store has no row for it
          its messages are imported first (slice-012f)
        """
      And nothing is marked seen

      Examples:
        | command                            |
        | pnpm dalbo sliks rx cl-rv1         |
        | pnpm dalbo sliks owed cl-rv1       |
        | pnpm dalbo sliks receipts cl-rv1   |
        | pnpm dalbo poll cl-rv1             |
        | pnpm dalbo poll cl-rv1 --check     |
        | pnpm dalbo inbox --unread          |
        | pnpm dalbo sliks                   |
        | pnpm dalbo status                  |

    @slice:012e @test-id:IMP-01b @store-setup:with-json
    Scenario: --self: its line first, the refusal right under it (answer 11)
      Given the page sliks/messages/by-cl-vk7/msg-7.md holds:
        """
        cl-vk7 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 7]: written by hand
        """
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it prints:
        """
        --self is cl-rv1, from DALBO_CLANKER
        dalbo: BOX_NOT_IMPORTED: cl-vk7's box holds msg-7.md, and the store has no row for it
          its messages are imported first (slice-012f)
        """
      And it exits 2
      And nothing is marked seen

    @slice:012e @test-id:IMP-01c @store-setup:with-json
    Scenario: two boxes: the first agent by byte order, its lowest number
      Given the page sliks/messages/by-cl-vk7/msg-7.md holds:
        """
        cl-vk7 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 7]: written by hand
        """
      And the page sliks/messages/by-cl-albo1/msg-5.md holds:
        """
        cl-albo1 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 5]: written by hand
        """
      And the page sliks/messages/by-cl-albo1/msg-3.md holds:
        """
        cl-albo1 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 3]: written by hand
        """
      When cl-rv1 runs "pnpm dalbo sliks rx cl-rv1"
      Then it prints:
        """
        dalbo: BOX_NOT_IMPORTED: cl-albo1's box holds msg-3.md, and the store has no row for it
          its messages are imported first (slice-012f)
        """

    @slice:012e @test-id:IMP-01f @store-setup:with-json
    Scenario: a row of that number by another writer doesn't count: the box's own agent's is needed
      Given the page sliks/messages/by-cl-albo1/msg-181.md holds:
        """
        cl-albo1 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 181]: written by hand
        """
      When cl-rv1 runs "pnpm dalbo sliks rx cl-rv1"
      Then it prints:
        """
        dalbo: BOX_NOT_IMPORTED: cl-albo1's box holds msg-181.md, and the store has no row for it
          its messages are imported first (slice-012f)
        """
      And nothing is marked seen

    @slice:012e @test-id:IMP-01d @store-setup:with-json
    Scenario: every page with its row: taken
      Given cl-vk7 has run "pnpm dalbo sliks tx "is the head right?" --to cl-rv1"
      And cl-rv1 has run "pnpm dalbo pages render"
      When cl-rv1 runs "pnpm dalbo poll --self"
      Then it says "pong: 2 new"
      And it exits 0

    @slice:012e @test-id:IMP-01e @store-setup:with-json
    Scenario: the agent's refusals come first: another's name is AGENT_NOT_YOU, box or not
      Given the page sliks/messages/by-cl-vk7/msg-7.md holds:
        """
        cl-vk7 → cl-rv1 @ Dec 9 10:00:00 UTC [msg 7]: written by hand
        """
      When cl-rv1 runs "pnpm dalbo poll cl-vk7"
      Then it refuses, AGENT_NOT_YOU, naming cl-vk7
