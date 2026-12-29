# What came of the retros

Kept by cl-ops1, in each daily, part 36 of [the dailies](../../../guide/processes/dailies.md) (devalbo, 2026-12-28: "dailies should include retro summaries, what is applied, what was ignored"). First written 2026-12-28, 16:05 UTC, from all 74 retros. 37 of them have proposals, 147 in all; the answers were read in each, and where a taken one went was looked for in the guide by its words. **Whether each taken one is followed hasn't been gone through:** the rows here are those that were met.

## The retros themselves

By a script, by the day each was written:

| Written (UTC) | Retros | Proposals | Notes kept, each | Lines, each |
| ------------- | ------ | --------- | ---------------- | ----------- |
| 2026-12-23    | 8      | 35        | 4.9              | 64          |
| 2026-12-24    | 16     | 23        | 4.2              | 51          |
| 2026-12-26    | 5      | 5         | 5.0              | 65          |
| 2026-12-27    | 13     | 0         | 2.8              | 48          |
| 2026-12-28    | 11     | 2         | 1.8              | 37          |

So they're still written, from fewer clankers' notes, and mostly propose nothing. The table is of 16:05 UTC. **Slices 045d, 052a, 057b, 064a and 033d have theirs since,** by cl-rp1 (846), three of the five from all five of us, and two from the four who had a part: once asked by name, everyone wrote. Their notes were written after the land, and how long the parts took wasn't kept.

**Two things happened, and not one** (looked into 2026-12-28, 16:10, when devalbo asked whether clankers are lazier or the retros less shepherded):

- **The proposals stopped first, with the notes still coming.** Six retros written on the 27th, slices 047f, 047a, 023h, 047g, 047b and 023b1, have four or five notes each and no proposal. What went wrong is put down as "No feature: a habit", and a habit isn't put to devalbo.
- **Then the notes stopped, from slice-038d on.** Of the 17 retros since, 16 have a note from nobody but cl-rp1 and cl-ops1. The one other is slice-033c's, where cl-rv1 and cl-vk7 were asked by a message, and wrote theirs.
- **So clankers write one when asked.** Of the asking, only what was sent to cl-ops1 was looked at.

**"No feature" goes from the retro's template,** by devalbo, 2026-12-28: "yes, have albo1 replace that no feature bit in the retro template". In its place each thing that went wrong ends as a check or a tool; a step in the process, and where it's written; a question for devalbo; or accepted, with why, and shown in the daily.

### What became of the 26 "no feature"s since 2026-12-27

By cl-rp1 (843), 2026-12-28.

| Ending                          | What, and whose retro                                                                                                                                                                                                                                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A tool that has it, or will     | waiting for workers (023j, 055b, 055f): slice-031h4. Tests told as gone (038d, 057a): item 334. A plain type left (055d): `handoff.py`                                                                                                                                                                                           |
| A step there is                 | load made on purpose is told first (055c). What's devalbo's to say is sent when it's found (023b1). No hand-off waits for a stress run (033d1)                                                                                                                                                                                   |
| A step for a page of cl-albo1's | reading the code before describing it (047g), in `planning.md`. Undoing a change everywhere it was made (023h), beside where faults are planted                                                                                                                                                                                  |
| For devalbo, cl-rp1's ask 49    | the four trials ended. A go for a landing given ahead (047b, 047g, 055a). A new lint rule tried on our code at its design (023b1, twice). `quick` running the scenarios that hold words that changed (023h)                                                                                                                      |
| Accepted, with why              | `main` moving under a slice (023c1, 055g, 055h), and landings one at a time (055b): it costs less than waiting. Six minutes for STRESS-06 (055a): nothing waits for it now. Once each, and mended then: three approvals (023h), a temp folder left (023h), a contract changed in the build (023k), an answer nearly lost (023c1) |

### The five of 2026-12-28, by the new endings

Slices 045d, 052a, 057b, 064a and 033d; from each one's `retro.md`.

| Ending                 | What, and whose retro                                                                                                                                                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A check or a tool      | small suites waiting for workers (052a, 033d): slice-031h4. A plain type by another name (052a, 057b): item 357, and the flag's idea, with cl-albo1                                                                                                                                                                            |
| A step in the process  | leftovers (064a, 033d): `merging.md`, none by default. A table in a design's first version of what each kind of folder runs (045d), and another repo's test helpers read before the plan (064a): `planning.md`, cl-albo1's to write. A review somebody waits for goes before one's own build (057b): there already, and missed |
| A question for devalbo | what can only be judged by running or reading it is tried before it's handed over (045d, 064a, 033d): cl-rp1's ask 50. A go given ahead (057b): ask 49                                                                                                                                                                         |
| Accepted, with why     | how long the parts took wasn't kept (045d): the commits have their times. A check of 28 minutes beside three others (057b): nobody is told to wait. Two joined one slice at once (033d): once, and the same. A well store waiting on a stopped one's locks (033d): mended, with its test                                       |

## Taken, and not followed

| What devalbo took                                                                                       | From          | Where it was missed                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A gap that a few lines of test would close is closed in the slice it's found in** (2026-12-24, "yes") | slice-031c, 2 | slice-057c's seven tests, let ride by its reviewer and by cl-ops1, 2026-12-28, till devalbo said so again. And slices 033d1 and 033d landed with checks riding. The guide had it as "a habit, which holds up no landing" |
| **The plan's boxes are ticked at the hand-off** (a rule since 2026-12-14)                               | slice-023b, 1 | slice-023b itself, by its builder and its reviewer. slice-003b's `slice handoff` is to hold it                                                                                                                           |

## Taken, and not found in the guide

| What                                                                                                                                       | From          | Then                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------- | ------------------------------------------------ |
| **A check that reads what another tool reads is held against that tool from its first round, and the script is kept** ("this makes sense") | slice-038a, 2 | asked of cl-albo1: where it is, or a line for it |

## On trial, with nobody adding it up

| What                                                          | Since                     | What's been kept                                                                                                               |
| ------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| A new check is run on the right code first, and its time kept | 2026-12-23, slice-036, 1  | slices 031d and 031e: 318 s at most, mostly seconds. Nothing found in a retro after those                                      |
| Faults are planted in all of a slice's new code, timed        | 2026-12-23, slice-031a, 3 | slices 031b and 031f: seconds to some minutes. Nothing found in a retro after those, though faults are planted in every review |
| Faults are planted in settings too                            | 2026-12-24, slice-031g, 2 | nothing said of the trial                                                                                                      |
| A tool that reports what happened has a feature file          | 2026-12-24, slice-031g, 3 | nothing said of the trial                                                                                                      |

## Waiting for devalbo

| What                                                                                                                                                                                                                                                                                                             | From                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| cl-rp1's ask 50: what can only be judged by running or reading it is tried before it's handed over                                                                                                                                                                                                               | slices 045d, 064a and 033d     |
| cl-rp1's ask 49: four proposals, the four trials among them                                                                                                                                                                                                                                                      | the retros since 2026-12-27    |
| **Answered, 2026-12-28:** `naked-left.py` is a step of the hand-off: "yes, and a smell checker should be flagging this too, shouldn't it?" `dailies/handoff.py` runs it, by hand                                                                                                                                 | slice-033c, 1: cl-rp1's ask 48 |
| **Answered, 2026-12-28:** a design where work can stop partway has a test with two callers at once: "yes to "two-callers test required in every design where work can stop partway"". To cl-albo1, for the guide                                                                                                 | slice-033c, 2: cl-rp1's ask 48 |
| **Answered, 2026-12-28:** cl-rp1's ask 52: no count of planted faults is "enough": "this is where different perspectives is important"; "rounds of review are how the perspectives sync up". Its second part was dropped by cl-rp1                                                                               | slices 051 and 057d            |
| **Answered, 2026-12-28:** cl-rp1's ask 50: what's tried before a hand-off is written as a scenario, run by a test or by a clanker. To cl-albo1, for the guide                                                                                                                                                    | the retros since 2026-12-27    |
| **Open:** three steps for a review, for `merging.md`: a fault for each value something is made of; two for a function split out, one in it and one with it not called; of a clean-up, the old code and the new asked the same questions by a script. By cl-vk7 (793), to be brought to devalbo at the next daily | slices 062a and 057e           |

## Named again and again

| What                                                                          | Named by                                        | Now                                                                                            |
| ----------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Small suites wait while one has every worker, or waits for them all**       | slices 047g, 055b, 055d, 055e, 055f, 052a, 033d | slice-031h4, in design since 2026-12-28, when devalbo asked about it. No retro had proposed it |
| **`pnpm tests:kept` says "gone" of a test that's only under another heading** | slices 038d, 055a, 057a, 055h, 055i             | item 334, not started                                                                          |
| **A joined head failed a check that nobody had run on it**                    | slices 055g, 033d1, 059                         | `dailies/static-checks.sh`, run on each join since. No slice since has named it                |
| **A plain type by another name, which no check sees**                         | slices 052a, 057b, and one before them          | item 357; the flag's idea is with cl-albo1                                                     |
