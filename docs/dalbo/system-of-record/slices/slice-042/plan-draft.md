# slice-042: clankers wait for their messages, and devalbo can stop them

Branch `slice-042a-monitor`, then `slice-042b-monitors`. Decided by devalbo.

Affects: `packages/dalbo`: `src/monitor/`, the catalog, the looks; `AGENTS.md`; the guide's `messages.md`, `commands.md` and `concepts.md`; the README

**State: drafted** 2026-12-23 by cl-albo1; devalbo's two questions answered the same day; to be read by all four. **slice-042** (`hwdJwEUq`), backlog item 187, interviewed whole the same day. Not on the short list (devalbo, 2026-12-23); after slice-043, when it comes up.

## Why this slice

A message reaches nobody till devalbo types `/dalbo poll` in that clanker's session. So work stops between clankers until devalbo comes by, and devalbo spends the day finding out whom to poll.

## Interview

Whole, in backlog item 187, each answer quoted there. In short: a command of its own; what a poll would find wakes it, but never a receipt alone nor what was owed before; the rest is logged; its time always given; starting one is devalbo's go-ahead till then; stopped from anywhere, from where it shows, and in its loop; ended any way but by waking or its time is stopped.

## Goal

```text
$ dalbo monitor --self --for 2h --wakes 5
--self is cl-vk7, from DALBO_CLANKER
monitor Ab3dE_9x: waiting for cl-vk7 till 22:00 UTC, 5 wakes at most
20:14 cl-rv1 saw your 372
20:31 woke: cl-rv1/430 asks something of you

<the poll, as `dalbo poll --self` prints it>

monitor Ab3dE_9x: 1 of 5 wakes used, till 22:00 UTC. Once you've done what it asks: dalbo monitor resume Ab3dE_9x

$ dalbo monitor stop cl-vk7
monitor Ab3dE_9x: stopped, cl-vk7's. It won't start again by itself.
```

## Two parts

| Part       | What's checked                                                                                                                       | When                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------ |
| slice-042a | a clanker waits, wakes, goes on, and is stopped; the rules that let it                                                               | first                          |
| slice-042b | devalbo's screen, `dalbo monitors`: every monitor a line, live, the one picked stopped by a key; and `q` in a monitor's own terminal | after, once 042a has been used |

This plan is 042a's whole, and 042b's in Design 11 alone.

## Done when

- [ ] A message that asks something, sent while a clanker waits, ends its monitor with the poll printed and marked seen (MON-01).
- [ ] A receipt, and what was owed before, never wake it (MON-02).
- [ ] It ends when its time is up, saying so, and takes no turn of the clanker's till then (MON-03).
- [ ] `resume` goes on with the same id, end and wakes left, and is refused once it's stopped, lost or over (MON-04, 05).
- [ ] `stop`, Ctrl-C and a kill each stop it, while it waits and while its clanker works (MON-05).
- [ ] A send, a poll and a checkpoint go through while it waits, and none waits longer for it than for a read (MON-06).
- [ ] What one look costs is given, and an hour's.
- [ ] `AGENTS.md`, the guide and the catalog say who starts one, and what it's a go-ahead for.

## Design and contracts

**The contract, as code:** [monitor.contract.ts](monitor.contract.ts), with [examples](monitor.examples.ts).

1. **It wakes a clanker by ending.** The clanker runs it as a background command; Claude Code gives the clanker a turn when a background command ends, and none before. So waiting costs no tokens, and each wake is one process ended and one more started by `resume`.
2. **A look finds by the four queries `poll` has,** and writes nothing. It opens one store, the quickest the repo has, SQLite where there is one, since it only decides whether to poll. **The wake is then a real poll,** through `poll`'s own body, over every store, kept as a `poll` run of its own. So what's seen, and since when, is right by the rules there are, and the monitor's own run is no look.
3. **What wakes it:** a new message that asks something; a change to its slices, by somebody else. There already as it starts, it wakes at once. **What's only logged,** a line each and once: a receipt; a message for the record. The next wake's poll prints those whole.
4. **Never by itself:** a clanker's own acts wake nothing of its own.
5. **`--wakes`, the most times,** left out, the workspace config's (12). With more, a wake leaves it `working`, and `resume` goes on. It takes the place of `--again`.
6. **Two files beside the stores,** in `monitors/`, and no row: `<id>.json`, written by the monitor alone, and `<id>.stop.json`, by whoever stops it. Two writers never meet in one file, so a stop can't be lost under a look. Those over for a week are removed as one starts.
7. **Only one that's `working` is resumed.** So one killed while it waited, or stopped while its clanker worked, can't go on, and its clanker is told `MONITOR_STOPPED` and not to start another. One monitor an agent: `MONITOR_OPEN` for a second, but for one that's lost, which is marked stopped and gives way.
8. **`stop <agent>|--all`** writes the stop, and the monitor ends within a second. A clanker may stop its own; any, devalbo. Before a land that changes a store, or a machine that's to be quiet, `--all`.
9. **A look refused is tried again,** since a write halfway gives `STORE_PARITY` for a moment: logged once, and after five minutes of nothing else it gives up and says the refusal. A dalbo on `main` newer than the one that's waiting is one way there.
10. **The times are the contract's `MonitorTimings`,** shipped: a look each 10 s, a stop each second, giving up after 5 minutes, lost after 1. Tests give their own by the stepped clock. A laptop asleep looks lost and isn't: it looks once as it wakes, and goes on if nobody has stopped it.
11. **042b, the screen,** reads the same files, so 042a needs nothing changed for it. Its keys and its terminal are designed once 042a has been used for some days.

12. **Its knobs are the workspace config's `monitor` section** (devalbo, above): `wakes`, and the four times of 10. It's read through `ctx.workspaceConfig`, and each knob says itself, with what it does and what's shipped, to the list of them all (slice-043, which comes first).

### The rules that change with it

- **`AGENTS.md`, "READ MESSAGES ONLY WHEN devalbo SAYS", gains:** "devalbo starting a monitor for you is that go-ahead till its time or its wakes are up: each wake is a poll. You never start one yourself, nor another once it's stopped. An approval, a push, a land and every write that's devalbo's stay so: with one of those next, say it to devalbo, and resume."
- **`/dalbo monitor …`** typed by devalbo is run by the clanker in the background. `messages.md`, "Between polls", says how to go on after a wake.

### The cases

| Case   | How         | Shows                                                                                                                                                              |
| ------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| MON-01 | scenario    | a message that asks something, sent while it waits; one there as it starts; a slice changed by another: each wakes it, the poll printed and the message seen after |
| MON-02 | scenario    | a receipt, an old request still owed, its own change to its slice, a message for the record: logged once, or not at all, and it waits                              |
| MON-03 | scenario    | nothing comes: it ends at its time, says so, exit 0; no `--for`, refused                                                                                           |
| MON-04 | scenario    | `--wakes 2`: woken, resumed, woken, then `MONITOR_ENDED`; the end is the first one's, and not later                                                                |
| MON-05 | scenario    | stopped while it waits, while its clanker works, by a signal, and killed: each `resume` is `MONITOR_STOPPED`; `--all`; a second start `MONITOR_OPEN`               |
| MON-06 | integration | a send and a poll while five wait, each on a real dalbo: none refused `STORE_LOCKED`, and what each waited is kept                                                 |
| MON-07 | unit        | a look judged: each kind found, alone and together, new and already logged; standing, each, at the moment it turns                                                 |
| MON-08 | unit        | looks refused, then right, and refused for five minutes; the stop's file there before a look ends                                                                  |

Whoever isn't its builder writes them, from this, before it's built. cl-albo1 would have cl-rv1 build it and cl-vk7 write its cases.

## Answered by devalbo, 2026-12-23 (ask 87)

1. **How often one may wake its clanker:** "maximum is fine, but should also be configurable via workspace config". So `--wakes`, and left out, the workspace config's `monitor.wakes`, shipped as 1.
2. **A message sent for the record doesn't wake it:** "i agree with no, wait for next wake".

## Implementation steps

1. The two files, standing, and the judging of a look, with their unit tests.
2. `monitor`, `resume` and `stop`, by the catalog's entry, then their scenarios.
3. The rules, the guide, the README; the times; the hand-off.

### Risks

- **Clankers in a circle:** bounded by `--wakes` and `--for`, and shown by `usage`.
- **A look slows a writer,** if reading holds a lock for long. MON-06 is what says so; if it does, a look reads less often.
- **It rests on Claude Code giving a turn when a background command ends.** It does today; the builder tries it first, before anything else is built.

## Validation

`pnpm check:whole`. Then by hand, with devalbo: two clankers waiting, a message sent, one stopped while it works.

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
- **Next:** read by all four.
