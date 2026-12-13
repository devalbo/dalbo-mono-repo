# What commands cost by hand, beside what a tool would

devalbo, 2026-12-13: "do that analysis now and park it, because i'd like to see it vs. a back-of-the-envelope estimate of its cost if it were a tool (side by side, in analysis doc)". By cl-albo1.

**In short:** two commands are nearly all of it. `ping` is cheap each time and asked for constantly; `slik` is dearer each time. Built, each would likely pay for itself in one to two weeks at the rate
they've been used. Everything else is rare enough to leave by hand.

## Measured: by hand

From [`by-hand.md`](../by-hand.md), 2026-12-11 to 13: 261 entries, 239 of them these two.

| Command                                                                    | Times                                    | Cost each, typical | Cost each, average | All of them, about                    |
| -------------------------------------------------------------------------- | ---------------------------------------- | ------------------ | ------------------ | ------------------------------------- |
| `dalbo ping`                                                               | 122 logged; 150 turns in the transcripts | $0.25              | $0.39              | $58, measured over the 150            |
| `dalbo slik`                                                               | 117 logged                               | $0.33              | $0.60              | $70, the 58 with tokens scaled to 117 |
| `slice show`, `sliks`, `daily`, `reconcile`, `review fresh`, and five more | 1 or 2 each                              | not enough to say  |                    |                                       |

### In tokens

All four counts, as the API gives them. **In** is new input the model reads at full price: the latest prompt's few words, everything else having been cached. **Written to cache** is new input kept for the next reply, at twice that.
**Read from cache** is what was kept before, read again, at a twentieth. **Out** is what the model wrote, thinking included. `ping` is from the transcripts, 150 turns; `slik` from the 58 log lines that have them.

|        |                     |    In | Written to cache | Read from cache |     Out | Replies (one API call each) |
| ------ | ------------------- | ----: | ---------------: | --------------: | ------: | --------------------------: |
| `ping` | typical (median)    |    10 |            4,272 |         814,239 |   2,161 |                           4 |
|        | average             |    10 |           14,199 |       1,098,358 |   2,716 |                           4 |
|        | all 150             | 1,528 |        2,129,812 |     164,753,761 | 407,453 |                         630 |
|        | all 150, in dollars | $0.01 |           $17.04 |          $32.95 |   $8.15 |                      $58.14 |
| `slik` | typical (median)    |     8 |            7,847 |         694,094 |   3,368 |                         3.5 |
|        | average             |    14 |           24,609 |       1,311,541 |   6,835 |                           6 |
|        | all 58              |   830 |        1,427,295 |      76,069,356 | 396,453 |                         365 |
|        | all 58, in dollars  | $0.00 |           $11.42 |          $15.21 |   $7.93 |                      $34.56 |

**Model:** every reply was `claude-opus-5-5`, 929 of 929 in the ping turns (one more marked synthetic, the harness's own).

**Time to process** (a ping, from devalbo's typing it to the clanker's last reply, 150 turns): typical 20 seconds; middle half 16 to 30; one in ten over 48; 69 minutes in all. A tool's part would take under a
second; the clanker's reading and answering would stay, so about 10 seconds, a guess. `slik`'s time isn't measured: its log lines have no start.

Each reply reads the whole conversation again, about 261,500 tokens for a ping and 208,400 for a slik. Nearly all the tokens are that: 98% of a ping's. They're the cheapest kind, and still over half of what it costs.

**Where a ping's money goes** (the typical one, 4 replies): about two thirds is the clanker's whole conversation read again for each reply, some 261,500 tokens a time; the rest, in about equal parts,
what it writes and what's newly kept. So what a command costs by hand is mostly **how many replies it takes, times how long the conversation is**, and hardly what the command does.

**32 of the 122 pings found nothing new.** That's a quarter spent to learn there was nothing to learn.

## Estimated: as a tool

Back of the envelope. Each "as a tool" is the replies that would be left, at the same conversation length. Tokens by hand are the typical ones, measured; a tool's are estimates.

|                              | `ping`, by hand              | `ping`, as a tool                               | `slik`, by hand              | `slik`, as a tool                                     |
| ---------------------------- | ---------------------------- | ----------------------------------------------- | ---------------------------- | ----------------------------------------------------- |
| Replies                      | 4                            | 2: run it, answer                               | 6 on average                 | 2: write the words, done                              |
| What the tool takes over     |                              | finding what's new, marking it seen, logging it |                              | the number, the header, the file, the format, the log |
| What the clanker still does  |                              | reads the messages, and says what it'd do       |                              | writes the words                                      |
| Tokens each: read from cache | 814,000                      | 523,000                                         | 694,000                      | 417,000                                               |
| written to cache             | 4,300                        | 3,000                                           | 7,800                        | 2,000                                                 |
| out                          | 2,200                        | 800                                             | 3,400                        | 1,500                                                 |
| Time each                    | 20 s typical                 | about 10 s, a guess                             | not measured                 | a few seconds, a guess                                |
| Cost each                    | $0.25 typical, $0.39 average | about $0.14                                     | $0.33 typical, $0.60 average | about $0.13                                           |
| Saved each                   |                              | $0.11 to $0.25                                  |                              | $0.20 to $0.47                                        |
| Uses a day, as lately        |                              | about 45                                        |                              | about 45                                              |
| Saved a day                  |                              | $5 to $11                                       |                              | $9 to $21                                             |
| To build                     |                              | $40 to $80                                      |                              | $60 to $120                                           |
| Pays for itself in           |                              | 4 to 16 days                                    |                              | 3 to 13 days                                          |

**A better saving for `ping`:** `dalbo inbox --for cl-vk7`, run by devalbo, says whether there's anything to ping about, and costs no tokens at all. It would have saved the 32 that found nothing, about $8, and
somebody's typing.

**The build figure is the weakest number here.** Nothing records what a slice cost in tokens. All of this project's sessions in the transcripts come to about $840, over some eight slices landed or nearly, so
a whole slice is near $100 with its planning and reviews, and these are taken as half to one of those.

## The parts of each command

devalbo, the same day: "the command phrase should be parseable later to understand which components were involved for each command and cost". Tried on these entries:

| Command                      | Its parts, as typed                                                                   | What that shows                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `ping`                       | never anything but the word: 122 of 122                                               | the agent is always implied, so the argument is one nobody types |
| `slik`                       | to one clanker, 51; to two, 8; to three or four, 8; not said where it can be read, 50 | most are to one; and the log can't say for nearly half           |
| `slik --re`, what it answers | 2 of 117 say so in the log, though far more messages do in their own header           | what was logged isn't what was done                              |

So what's logged by hand can't be taken apart well: it keeps the phrase a person used, and not the full command it came to. That's what `commandRan` now does ([commands run](../../../guide/data/commands-run.md)).

## How far to trust it

- **It's one person's use.** Every one of these was asked for by devalbo, and done by five clankers on one model in one repo. So it says what's worth building for this group, and nothing yet about
  anybody else. devalbo, 2026-12-13: "i am aware that all the bias/intents/etc come from a single user... a goal is to get this to a wider audience, which helps with validation in a real world
  scenario/context!"
- **Prices are the API's list prices** for Claude Opus 5.5, the model in every one of these sessions: $4 a million tokens in, $8 written to cache (held an hour), $0.20 read from it, $20 out. What's really paid
  depends on the plan; the proportions hold either way.
- **The log's token lines stop too soon.** They count up to when the line is written, before the answer is, so a typical ping reads as $0.09 there and is $0.25. Pings here are from whole turns in the
  transcripts; **`slik` is from the log, so it's likely higher than shown.**
- **One line in the log is $70,** plainly a whole stretch of work counted as a ping. The transcripts' figures don't have it.
- **A turn is counted whole,** so where a clanker went on to do the work it was pinged about, that's in the average. The typical figure is the fairer one for `ping`.
- **The busiest three days there have been.** At half the rate, each takes twice as long to pay for itself.

## What it leaves out

Tokens aren't all of it. devalbo types every ping and carries every message, some 240 times in three days. And by hand goes wrong in ways a tool wouldn't: numbers used twice, a message not sent, a file not
formatted, three token counts taken from another clanker's session.

## So

1. **`dalbo slik` first,** the most saved each time, and what every [label](../../../guide/data/said-about-rows.md#the-labels) needs to work.
2. **`dalbo inbox`, run by devalbo,** small, and it saves the pings there was no need for.
3. **The rest stay by hand** until they're asked for more.
4. **Keep conversations short.** It's the biggest part of every command's cost, built or not.

## A team-improvement tool

What this showed, and what devalbo drew from it, 2026-12-13: "this can really be considered a self-improvement or team-improvement tool with its feedback loop!"

- **Every command wrapped,** so whatever it is, the same is kept: what was typed, what it came to, its parts, when it started, **how long it took to run**, how it ended, the tokens and
  model where a clanker did it, which dalbo and which catalog. ("each command should be wrapped in something that records these analytics fields")
- **What led to it.** "clanker/conversation context before command invocation can also be useful... can clankers provide their prompt data that led to tool usage on tool invocation?" They
  can: the request that set the clanker on it is the slik devalbo wrote, and the clanker can give the words it acted on, or a pointer into its transcript, as an argument kept with the command,
  `--because`. Not the whole conversation: it's long, and may hold what isn't the group's to keep.
- **Timestamps show what's used together, and what's never used:** commands run one after another, the same pair again and again, is a combined command waiting to emerge; an option nobody
  passes is a candidate to drop.
- **A wider group would show what one can't:**
  - which words they come up with before they've seen ours;
  - which of ours they use differently, or never;
  - what they ask for that nobody here has needed;
  - which things were only ever one person's habits.
- **What that asks of the design, already in it:** the label, stage and workflow lists are each repo's own, so another group starts from ours and changes them; and a newcomer's first days are the
  most telling, when they type what they'd say before they learn our way, so `commandRan` keeps what's typed even when dalbo doesn't know the word, and should be working before anyone else
  tries dalbo. **A likely first group:** bfg's monorepo, next to adopt it.
