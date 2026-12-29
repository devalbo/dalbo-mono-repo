# slice-042: clankers wait for their messages, and devalbo can stop them

Branch `slice-042a-monitor`, then `slice-042b-wake-prompt`, then `slice-042c-monitors`. Decided by devalbo.

Affects: `packages/dalbo`: `src/poll/monitor/` (`src/` is full, at 12), the catalog, the looks; `AGENTS.md`; the guide's `messages.md`, `commands.md` and `concepts.md`; the README

**slice-042a has a plan of its own since 2026-12-29, `../slice-042a/plan-draft.md`, and that one is what's built.** This page keeps its story, and 042b's and 042c's starts.

**State: drafted** 2026-12-23 by cl-albo1; the second version, the same day, with what all four found in the first; to be read by all four. **slice-042** (`hwdJwEUq`), backlog item 187, interviewed whole the same day. **On the way to `main` again** (devalbo, 2026-12-23, to cl-ops1: "i want to bump up dalbo monitor command"), after slice-043, whose settings it has, and slice-035, which says whose turn it is.

## Why this slice

A message reaches nobody till devalbo types `/dalbo poll` in that clanker's session. So work stops between clankers until devalbo comes by, and devalbo spends the day finding out whom to poll.

## Interview

Whole, in backlog item 187, each answer quoted there. In short: a command of its own; what a poll would find wakes it, but never a receipt alone nor what was owed before, and never what was sent for the record; the rest is logged; its time always given; starting one is devalbo's go-ahead till then; stopped from anywhere, from where it shows, and in its loop; ended any way but by waking or its time is stopped.

## Goal

```text
$ dalbo monitor --self --for 2h --wakes 5
--self is cl-vk7, from DALBO_CLANKER
monitor Ab3dE_9x: waiting for cl-vk7 till 22:00 UTC, 5 wakes at most
20:14 cl-rv1 saw your 372
20:31 woke: cl-rv1/430 asks something of you

<the poll, as `dalbo poll --self` prints it>

<the wake's prompt: monitor-wake.md, filled in>
Then: dalbo monitor resume Ab3dE_9x

$ dalbo monitor stop cl-vk7
monitor Ab3dE_9x: stopped, cl-vk7's. It was working since 20:31, and may be still: ask it.
To start it again, in its session: /dalbo monitor --self --for 48m --wakes 4
```

## Done when

- [ ] A message that asks something, sent while a clanker waits, ends its monitor with the poll printed and marked seen (MON-01).
- [ ] A receipt, and what was owed before, never wake it (MON-02).
- [ ] It ends when its time is up, saying so, and takes no turn of the clanker's till then (MON-03).
- [ ] `resume` goes on with the same id, end and wakes left, and is refused once it's stopped or over (MON-04, 05).
- [ ] `stop`, Ctrl-C and a kill each stop it, while it waits and while its clanker works (MON-05).
- [ ] A send, a poll and a checkpoint go through while it waits, and none waits longer for it than for a read (MON-06).
- [ ] What one look costs is given, and an hour's; and each monitor's file has its looks refused, how long they took, and what woke it.
- [ ] `AGENTS.md`, the guide and the catalog say who starts one, and what it's a go-ahead for.

## Design and contracts

### The subslices

Each has its id in dalbo since 2026-12-24 (UTC), by the guide's planning 1.4.

| Subslice   | What you get                                                                                                           | How it's verified                                   | Who signs                   | Waits for                                                    |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------- | ------------------------------------------------------------ |
| slice-042a | a clanker waits, wakes, goes on, and is stopped; the rules that let it; the shipped prompt printed                     | scenarios, and integration tests of several at once | the verifier and a reviewer | slices 043 and 035c                                          |
| slice-042b | the wake's prompt: what a clanker does with it, and a workspace's own in its place                                     | real sessions, watched                              | cl-rp1, then devalbo        | slice-042a; before clankers are left to it with devalbo away |
| slice-042c | devalbo's screen, `dalbo monitors`: every monitor a line, live, the one picked stopped by a key; and `q` in a terminal | devalbo uses it, once it's designed                 | devalbo                     | some days' use of slice-042a                                 |

042b is devalbo's, 2026-12-23: "i think 42 needs "prompt engineering" as a design/testing subslice; this should be workspace configurable as well". This plan is 042a's whole. 042b's start is Design 13, and 042c's is Design 11.

### The design

**The contract, as code:** [monitor.contract.ts](monitor.contract.ts), with [examples](monitor.examples.ts).

1. **It wakes a clanker by ending.** The clanker runs it as a background command; Claude Code gives the clanker a turn when a background command ends, and none before. So waiting costs no tokens, and each wake is one process ended and one more started by `resume`.
2. **A look finds by the four queries `poll` has, and never through `poll` itself,** which holds the store's write lock the whole time it runs. They're functions over one store, SQLite where there is one, opened for the look and closed after. A reader doesn't stop a writer there: cl-rv1 had five reading without a pause beside 1,462 writes, none refused (msg 438).
3. **What wakes it is slice-035's answer to whose turn it is, and no other rule** (devalbo, 2026-12-23: "no, we need that 35 figured out... i don't want to 1/2 ass this"). `NewTurns` gives the turns it has now and hadn't as it began; one there wakes it. So this comes after slice-035.
   - **Logged, a line each and once, and it goes on waiting:** a message that's nobody's turn or somebody else's, a receipt, a change to its slices. The next wake's poll prints those whole.
   - **What's new is what isn't in its file,** which keeps the turns its last poll read, as that poll read them and not as they are when it's written (cl-rv1/448#1). It can't be worked out from what's been seen, as a turn may come by a message it was never sent: the last sign-off of its hand-off.
   - **So one made while it worked wakes it as it resumes.** At a first start there's no file: a turn whose message it hasn't seen wakes it at once, and the rest are taken as old and printed, so none is lost unsaid.
   - **A wake prints each turn and why it's theirs, above the poll,** which may have nothing new to show.

4. **Never by itself:** a clanker's own acts wake nothing of its own.
5. **`--wakes`, the most times,** left out, the workspace's setting, shipped as 1 (devalbo's answer 1).
6. **A wake, in this order:** `working` is written, with what woke it; then a real poll is made, by `poll`'s own body and over every store; then the prompt is printed; then the wake is counted. So:
   - **A poll that's refused uses no wake.** It goes back to waiting, as a look refused, and the next try takes the place of the one not printed.
   - **Killed in between,** it can be resumed. The turn isn't in its file yet, so `resume` wakes it at once, and names its message, to be read, where the poll had marked it seen.
7. **Two files beside the stores,** in `monitors/`, and no row: `<id>.json`, written by the monitor alone, and `<id>.stop.json`, by whoever stops it. Two writers never meet in one file. Those over for a week are removed as one starts.
8. **One monitor an agent.** Starting and resuming look and write under the folder lock dalbo has, held for that moment alone, so of two at once the second is `MONITOR_OPEN`. One that's lost, over, or on its last wake gives way.
9. **What it is now is worked out,** `StandingOf`: a `working` one is over once its time has passed, so a session closed after a wake holds nobody up the next day. Only one that says it's waiting can be lost.
10. **`stop <agent>|--all`** writes the stop, and a waiting one ends within a second. **It ends the wait and not the clanker,** so it names each that was working and since when, and prints the line that starts each again with the time and wakes it had left. A clanker stops its own. Another's, or `--all`, is devalbo's, or a clanker's with `--asked-by devalbo`; else `MONITOR_NOT_YOURS`.
    - **What needs `--all` first:** a land with a migration or a change to a store's format, and a store restarted, since a store is being replaced as it's read. Nothing else does, by what's been seen (cl-ops1/353).
11. **042c, the screen,** reads the same files, so 042a needs nothing changed for it.
12. **Its settings are the section `clankerMonitor` of `config.json`** (slice-043): `maxWakes`, and four more. Two are times: a look each 10 s, and a look for a stop each second. Two are numbers of looks, so they can't be set against the times: lost after 6 missed, and giving up after 30 refused. **They're first guesses,** and each monitor's file keeps what would set them better.
    - **A refused look counts as tried,** so one that's only being refused is never taken for lost.
    - **A store that a newer dalbo has changed never comes right by waiting,** so that one ends at once and says so.
    - **A laptop asleep looks lost and isn't:** it looks once as it wakes, and goes on if nobody has stopped it or taken its place.
13. **The wake's prompt is a file, [monitor-wake.md](monitor-wake.md), with places by name,** `{{monitor}}`, `{{until}}`, `{{next}}` (devalbo: "ideally, we'd use a .md file as a template"; "ok, i'm fine with slots to start"). No loops and no conditions: what varies is worked out in the code and put in as one value.
    - A place that isn't declared is refused by name, and so is a prompt without `{{next}}`: the `resume` line or, on the last wake, "This was the last wake: say where things stand, and stop. Don't start another."
    - What's put in is never filled again: a message with `{{until}}` in its words prints those words.
    - It's read as any file is. Node imports text only behind `--experimental-import-text`, tried on 26.15.1.
    - **Each wake keeps its prompt's blob,** so what a clanker did can be set beside what it was told.
    - **042b's own:** a workspace's file in its place, shown by `dalbo config`, which needs a kind of setting that's a file of text; the situations it's tried on, by cl-rp1 (msg 433); and how many tries, which is devalbo's to say, as they're tokens.

### The rules that change with it

- **`AGENTS.md`, "READ MESSAGES ONLY WHEN devalbo SAYS", gains:** "devalbo starting a monitor for you is that go-ahead till its time or its wakes are up: each wake is a poll, and prints its rules: hold to them. You never start one yourself, nor another once it's stopped." The rules themselves have one home, the prompt.
- **`/dalbo monitor …`** typed by devalbo is run by the clanker in the background. `messages.md`, "Between polls", says how to go on after a wake; and that a clanker whose session was closed under a monitor reads that wake's messages first, as they're marked seen.
- **`records.md`:** a clanker that has said its files are ready for a checkpoint resumes no monitor till it's made.

### The cases

| Case   | How         | Shows                                                                                                                                                                                                            |
| ------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MON-01 | scenario    | each kind that wakes, sent while it waits, and one there as it starts: the poll printed, then the prompt, and the message seen after                                                                             |
| MON-02 | scenario    | each kind that doesn't, an old request still owed, and its own change to its slice: logged once, or not at all, and it waits                                                                                     |
| MON-03 | scenario    | nothing comes: it ends at its time, says so, exit 0; no `--for`, refused                                                                                                                                         |
| MON-04 | scenario    | `--wakes 2`: woken, resumed, woken with the last wake's words, then `MONITOR_ENDED`; the end is the first one's, and not later; its question answered while it worked, so the same ask is its turn again: woken  |
| MON-05 | scenario    | stopped while it waits, while its clanker works, and by a signal: each `resume` is `MONITOR_STOPPED`. `--all` names who was working. Another's, with and without devalbo's word. A lost one gives way            |
| MON-06 | integration | five looking while one writes: no write waits on a look, and what each waited is kept. Two starts at once, and two resumes: one gets through                                                                     |
| MON-07 | unit        | a look judged: each kind, alone and together, new and already logged. Standing, each, at the moment it turns; `working` past its time is `ended`                                                                 |
| MON-08 | unit        | looks refused, then right; refused till it gives up, and never lost meanwhile; a newer store; the stop's file there before a look ends                                                                           |
| MON-09 | integration | a wake stopped after each of its four acts, and its poll refused: nothing is lost, and only a printed one is counted; a message sent after the poll has read and before the wake is counted wakes it at `resume` |
| MON-10 | unit        | the prompt filled: a place unknown, `{{next}}` missing, a value that has a place in it                                                                                                                           |

Whoever isn't its builder writes them, from this, before it's built.

## Answered by devalbo, 2026-12-23 (ask 87)

1. **How often one may wake its clanker:** "maximum is fine, but should also be configurable via workspace config". So `--wakes`, and left out, the workspace config's `clankerMonitor.maxWakes`, shipped as 1.
2. **A message sent for the record doesn't wake it:** "i agree with no, wait for next wake".

## Implementation steps

1. **Done before the build:** a wait of two hours in the background ended by itself and said so, and a session that was idle was woken by one ending ("The story so far").
1. The two files, standing, and the judging of a look, with their unit tests.
1. `monitor`, `resume` and `stop`, by the catalog's entry, then their scenarios.
1. The rules, the guide, the README; the times; the hand-off.

### Risks

- **Clankers in a circle:** bounded by `--wakes` and `--for`, and shown by `usage`.
- **A look slows a writer,** if reading holds a lock for long. MON-06 is what says so; if it does, a look reads less often.
- **It rests on Claude Code giving a turn when a background command ends.** It has after 25 minutes (cl-rv1/438), after two hours, and in a session idle for three minutes. One idle for hours hasn't been seen.

## Validation

`pnpm check:all`. Then by hand, with devalbo: two clankers waiting, a message sent, one stopped while it works; and a wake whose message says "devalbo said go", and one that needs an answer from devalbo, each watched once.

## Timings

One look, and an hour of looks by five clankers, against the machine at rest. A poll is 1.3 s at the median today, 1,115 of them (`dalbo usage`); a look starts no process and opens one store, so it should be far less, and nobody has measured it.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** interviewed whole, made slice-042, and drafted by cl-albo1.
- **2026-12-23:** devalbo answered both; the config section is in.
- **2026-12-23:** the second version: the wake's order, what the four times follow from, who may stop whom, the prompt as a file, and three parts. From cl-ops1/348 and 353, cl-rv1/438 and 441, cl-vk7/382, and cl-rp1/425 to 434.
- **2026-12-23:** it wakes by slice-035's turns alone, at devalbo's word; the rule for the time between is out.
- **2026-12-23:** cl-vk7/391's: `--for` in seconds too, so a test can reach its end; one unprinted wake at most.
- **2026-12-23:** cl-rv1/447's and cl-rp1/451's: the turns known are kept in its file; a turn's key has its reason; a wake prints its turns.
- **2026-12-23, tried:** a two-hour wait in the background, 21:58:43 to 23:58:43 UTC, ended by itself and told the session so, with nothing lost. **The session was at work as it ended, so this doesn't show an idle one being woken;** seen the next day, below.
- **2026-12-24 (UTC), seen:** cl-albo1's session was idle from 00:00:18 to 00:03:21, when slice-031c's check ended in its background; it was given a turn at once, with nobody typing.
- **2026-12-24, read against `main` at `82b02916`:** `packages/dalbo/src/` is at its limit of 12, so the code goes in `src/poll/monitor/`. Its three parts are subslices, added.
- **2026-12-24 (UTC), to settle before it's approved** (cl-rv1/499#4): slice-043 refuses `poll --check` while `config.json` is wrong, and the monitor asks it over and over. I'd have the monitor say so once and go on waiting, and wake nobody: only devalbo can mend the file.
- **Next:** devalbo's approval of slice-042a (ask 98).
