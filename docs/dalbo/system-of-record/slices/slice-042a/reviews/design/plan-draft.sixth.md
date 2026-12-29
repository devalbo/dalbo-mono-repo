# slice-042a: clankers wait for their messages and wake by them, `dalbo monitor`

Branch `slice-042a-monitor`. Decided by devalbo.

Affects: `packages/dalbo`: `src/poll/monitor/`, new, the catalog, `src/workspace/sections`; `AGENTS.md`; the guide's `messages.md`, `commands.md`, `concepts.md` and `records.md`; the README

**State: the sixth version, by cl-albo1, 2026-12-29, read against `main` at `6aed73c1`, for its three readers and then devalbo.** cl-ops1's four are in (1407), and it shows who is blocked (Design 13). It takes the place of `../slice-042/plan-draft.md` for this slice. **It wakes by a message that asks, and no longer waits for slice-035** (devalbo, 2026-12-29T16:31:36.218Z: "yes", cl-ops1's ask 26), which takes the turns it remembered out of it. slice-042a, a subslice of slice-042. Built after slice-049's second step, and read against `main` again then, since that moves the code this goes beside.

## Why this slice

A message reaches nobody till devalbo types `/dalbo poll` in that clanker's session. So work stops between clankers until devalbo comes by: 3,607 polls so far.

## Interview

- devalbo, 2026-12-29T16:29:49.895Z: "i think post 49, the next big thing should be to get "dalbo monitor" command working for a period of time". Then: "then, i can focus on the questions for devalbo page".
- 2026-12-29T16:48:35.088Z: "as part of monitor command, it'd be good to show if a clanker is blocked".
- Whole, 2026-12-23, in backlog item 187, each answer quoted there. In short: a command of its own; a receipt alone never wakes it, nor what was owed before, nor what was sent for the record; the rest is logged; its time always given; starting one is devalbo's go-ahead till then; stopped from anywhere.
- How often it may wake its clanker (ask 87): "maximum is fine, but should also be configurable via workspace config".
- 2026-12-23, of waiting for slice-035: "no, we need that 35 figured out... i don't want to 1/2 ass this". **Changed by the "yes" above.**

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

- [ ] A message that asks something, sent while a clanker waits, ends its monitor with the poll printed and marked seen (MON-01). So does one that replaces a message it has seen and not finished.
- [ ] A receipt, a message for the record, and what was owed before, never wake it (MON-02).
- [ ] It ends when its time is up, saying so, and takes no turn of the clanker's till then (MON-03).
- [ ] `resume` goes on with the same id, end and wakes left, and is refused once it's stopped or over (MON-04, 05).
- [ ] `stop`, Ctrl-C and a kill each stop it, while it waits and while its clanker works (MON-05).
- [ ] A send, a poll and a checkpoint go through while it waits, and none waits longer for it than for a read (MON-06).
- [ ] Anyone can see which clankers are blocked, on what, and since when, in one command.
- [ ] Each monitor's file has its looks, those refused, how long they took, and what woke it.
- [ ] `AGENTS.md`, the guide and the catalog say who starts one, and what it's a go-ahead for.

**What it misses,** said to devalbo as it was chosen: a turn that isn't a message to them, as the last sign-off of their hand-off. slice-035's turns fill that in later.

## Design and contracts

Contract: [monitor.contract.ts](monitor.contract.ts).

### The subslices

This is one of slice-042's three. slice-042b is the wake's prompt, tried on real sessions, before clankers are left to it with devalbo away; slice-042c is devalbo's screen, once there's some use to design it by. A builder, a reviewer who isn't the builder, and somebody else for its scenarios.

### The design

1. **It wakes a clanker by ending.** The clanker runs it in the background, and Claude Code gives it a turn when a background command ends, and none before. So waiting costs no tokens, and each wake is one process ended, and one more started by `resume`.
2. **A look reads the messages by the queries `poll` has,** with no lock, through the store's own way to read, as any read does. It never asks which store it has.
3. **What wakes it is `Wakes`:** a message to it that it hasn't seen, and that asks something still owed, or replaces one that is.
   - **What's new is what isn't seen,** so nothing is remembered between looks: a wake's poll marks it. One sent while it worked wakes it as it resumes, and one there at the start wakes it at once.
   - **One that replaces a message it's working on wakes it too, whatever it was sent as,** since what it's doing may be the wrong thing. It happened on 2026-12-29: cl-ops1 replaced a message seconds after two clankers had polled it.
   - **An answer of devalbo's is a message that asks,** sent as devalbo to whoever asked, so it wakes them by the same rule, and is kept in their exact words with its time. slice-050a gives the page the line to answer each ask by; till then it's `sliks tx --asks`.
   - **Logged, a line each and once, and it goes on waiting:** any other message, a receipt, a change to its slices. The next wake's poll prints those whole.
   - **slice-035's turns take the place of this one function** when they come, and nothing else changes.
4. **Never by itself:** a clanker's own acts wake nothing of its own.
5. **`--wakes`, the most times;** left out, the workspace's setting, shipped as 1.
6. **A wake, in this order:** `working` is written, with what woke it; then a real poll is made; then the prompt is printed; then the wake is counted, **by the process that waits, once it has printed all of it.**
   - **The process that waits only waits.** As it wakes it starts a fresh dalbo for all of that, `dalbo monitor wake <id>`, by the launcher it was started with, prints what it prints, and ends as it ends. The fresh one writes nothing in the monitor's file. **Killed alone, either of them,** the wake isn't counted: where the waiting one is gone, the other marks messages seen and prints to nobody, so `resume` wakes at once and names them, as below (cl-rv1/1042). So after a landing, or a new build, the poll and the prompt are the new dalbo's, and no older one draws a page. It has loaded all it waits by before its first look. `monitor wake` is in the catalog as what a waiting monitor runs, and is refused, `MONITOR_NOT_FOUND`, for one that isn't waiting.
   - **A poll that's refused uses no wake.** It goes back to waiting, as a look refused, and the next try takes the place of the one not printed.
   - **Killed in between,** it can be resumed: a wake that was written and never printed wakes it at once. It names each message in the wake's `by`, and each that this clanker has marked seen since the wake's `at`, since one may have come between the look and its poll (cl-vk7/900). The marks have their time, so nothing more is remembered.
   - **A poll that can't have the lock to mark what it showed** says "don't poll again for them" today. Under a monitor the next try prints them again, so there it says that instead.
7. **Two files beside the stores,** in `monitors/`, and no row: `<id>.json`, written by the monitor alone, and `<id>.stop.json`, by whoever stops it. So two writers never meet in one file. Those over for a week are removed as one starts.
8. **One monitor an agent.** Starting and resuming look and write under the store folder's lock, held for that moment alone, so of two at once the second is `MONITOR_OPEN`. One that's lost, over, or on its last wake gives way.
9. **What it is now is worked out,** `StandingOf`: a `working` one is over once its time has passed, so a session closed after a wake holds nobody up the next day.
10. **`stop <agent>|--all`** writes the stop, and a waiting one ends within a second. **It ends the wait and not the clanker,** so it names each that was working and since when, and prints the line that starts each again. A clanker stops its own. Another's, or `--all`, is devalbo's, or a clanker's with `--asked-by devalbo`; else `MONITOR_NOT_YOURS`. **Stopped first, with `--all`:** a landing with a migration, and a store restarted. Any other landing needs nothing stopped, by 6.
11. **Its settings are the section `clankerMonitor` of `config.json`:** `maxWakes`, shipped as 1 and **20 in this workspace, for devalbo to approve,** since 41 of cl-ops1's 49 polls of 2026-12-29 had something new; a look each 10 s, a look for a stop each second, lost after 6 looks missed, giving up after 30 refused. They're first guesses, and each monitor's file keeps what would set them better.
    - **A store that a newer dalbo has changed never comes right by waiting,** so it ends at once and says so.
    - **`config.json` gone wrong while it waits:** said once, and it goes on waiting, by the settings it began with. It wakes nobody for that, since only devalbo can mend it.
    - **A laptop asleep looks lost and isn't:** it looks once as it wakes, and goes on if nobody has stopped it or taken its place.
12. **The wake's prompt is a file, [monitor-wake.md](monitor-wake.md), with places by name,** `{{monitor}}`, `{{until}}`, `{{next}}`. No loops and no conditions. A place that isn't declared is refused by name, and so is a prompt without `{{next}}`: the `resume` line or, on the last wake, "This was the last wake: say where things stand, and stop. Don't start another." What's put in is never filled again. Each wake keeps its prompt's blob.
    - **It sends every question to the clanker's asks, whole,** since devalbo means to work from that page. So slice-050a goes beside this one.

13. **A clanker that's blocked says on what, and dalbo says when that's over.** It goes back to waiting with `dalbo monitor resume <id> --blocked-on <what>`, once for each: `ask:cl-rp1/60`, `message:cl-rv1/1039`, or `slice:slice-062d`. **What's named is always something dalbo has,** so it's cleared by what's recorded, and nobody has to take it off: an ask that's closed, a message that's answered, a slice that's on `main`. One that isn't there is refused.
    - **Said by the clanker, and not worked out,** since a message of its own not answered yet may hold up nothing. It knows, and the prompt asks it to say.
    - **Shown in `dalbo view clankers`,** which has a line for each already, by two columns: whether it's waiting, working or has no monitor, and till when; and `BLOCKED ON`, what, and since when. What waits on devalbo comes first there. The monitor prints it too, as it goes back to waiting.
    - **Cleared, it wakes nobody by itself.** An answer is a message, and wakes it. A slice that lands isn't one, unless whoever landed it says so, as cl-ops1 does.
    - **Being blocked is over with its monitor,** stopped or ended: what's shown is what holds now.

```text
$ dalbo view clankers
CLANKER   MONITOR              BLOCKED ON                        LAST POLLED  UNREAD
cl-rp1    waiting till 22:00   ask:cl-rp1/60, devalbo's, 40 min  40 min       0
cl-vk7    working since 20:31  -                                 2 min        0
cl-rv1    -                    -                                 3 h          4
```

### What it rests on

| It relies on                                                       | The source says                                                                                                         | Where                                                    | So                                                                                                                   |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| a session is given a turn when a background command ends           | "it keeps running across turns and re-invokes you when it exits"                                                        | Claude Code's Bash tool, `run_in_background`, 2026-12-29 | 1. Seen as well: a two-hour wait, and an idle session woken, 2026-12-24                                              |
| not used: Claude Code's Monitor tool, a turn for each line printed | "Every monitor expires after `timeout_ms` (default 5 minutes, at most 30 minutes): it is killed and you get one notice" | its own description, 2026-12-29                          | a wait of hours takes a turn each 30 minutes for nothing. By reading, with no trial; the builder's to try if 1 fails |
| not used: `/loop`, a prompt run again on an interval               | "Run a prompt or slash command on a recurring interval"                                                                 | the skill's own description, 2026-12-29                  | a turn at each interval, message or none. By reading, with no trial                                                  |

### What it changes, and what that reaches

- **Adds:** `monitor`, `monitor resume`, `monitor stop` and `monitor wake`; the section `clankerMonitor`; five refusals; a folder beside the stores, left out of a backup. **Reworks:** `view clankers`, two columns; its contract's change is written when this is read against `main` again. **Takes out:** nothing.
- **No row, no migration, no dependency.**
- **`AGENTS.md`, "READ MESSAGES ONLY WHEN devalbo SAYS", gains:** "devalbo starting a monitor for you is that go-ahead till its time or its wakes are up: each wake is a poll, and prints its rules: hold to them. You never start one yourself, nor another once it's stopped."
- **The guide's pages, and their words:** `messages.md`, "Between polls": "Woken by a monitor, do what its messages ask, then run the `resume` line it gave. If your session was closed under one, read that wake's messages first: they're marked seen." `records.md`: "A clanker that has said its files are ready for a checkpoint resumes no monitor till it's made." `commands.md`: the four commands. `merging.md`, by cl-ops1 as it lands: a landing's commands go in an ask, whole, where devalbo isn't in the session. `concepts.md`: "A monitor: a clanker waiting for its messages, for a time devalbo gave it."

## Implementation steps

1. The two files, standing, and the judging of a look, with their unit tests.
2. `monitor`, `resume` and `stop`, by the catalog's entry, then their scenarios.
3. The rules, the guide, the README; the hand-off.

## Validation

| Case   | How         | Shows                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MON-01 | scenario    | a message that asks, sent while it waits, and one there as it starts: the poll printed, then the prompt, and the message seen after. **One that replaces a message it has seen and not finished, sent while it waits, and while it works: woken. devalbo's answer to an ask of its own: woken**                                                                                                                                               |
| MON-02 | scenario    | a message it sends to itself, a receipt, a message for the record, one that replaces a message already answered, an old request still owed, a change to its slice: logged once, or not at all, and it waits                                                                                                                                                                                                                                   |
| MON-03 | scenario    | nothing comes: it ends at its time, says so, exit 0, and its file has its looks, those refused, how long each took and, in MON-01's, what woke it; no `--for`, refused                                                                                                                                                                                                                                                                        |
| MON-04 | scenario    | `--wakes 2`: woken, resumed, woken with the last wake's words, then `MONITOR_ENDED`; the end is the first one's, and not later                                                                                                                                                                                                                                                                                                                |
| MON-05 | scenario    | stopped while it waits, while its clanker works, and by Ctrl-C: each `resume` is `MONITOR_STOPPED`. Ended by `kill -9`, it writes nothing, and is lost once enough looks are missed. `--all` names who was working. Another's, with and without devalbo's word. A lost one gives way                                                                                                                                                          |
| MON-06 | integration | five looking while one writes: every write goes through. Two starts at once, and two resumes: one gets through. The store's lock held by somebody all along: its looks are still made                                                                                                                                                                                                                                                         |
| MON-07 | unit        | a look judged: each kind, alone and together. Standing, each, at the moment it turns; `working` past its time is `ended`                                                                                                                                                                                                                                                                                                                      |
| MON-08 | unit        | looks refused, then right; refused till it gives up, and never lost meanwhile; a newer store; `config.json` gone wrong; the stop's file there before a look ends                                                                                                                                                                                                                                                                              |
| MON-09 | integration | dalbo changed between the start and the wake: the poll and the prompt are the new one's. A message that came between the look and its poll, the wake then killed: `resume` names it. The waiting one killed alone, and the fresh one alone, after each of the four acts, and its poll refused: nothing is lost, and only a printed one is counted; a message sent after the poll has read and before the wake is counted wakes it at `resume` |
| MON-11 | scenario    | blocked on an ask, a message and a slice, each: shown by `view clankers` with since when; gone once the ask is closed, the message answered, the slice on `main`; one that isn't there, refused; the monitor stopped, and nothing is shown                                                                                                                                                                                                    |
| MON-10 | unit        | the prompt filled: a place unknown, `{{next}}` missing, a value that has a place in it                                                                                                                                                                                                                                                                                                                                                        |

- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` and `integration` in `dalbo`; and the scenarios of `monitor`, `poll`, `sliks tx`, `config` and `common`, on every set.
- **Then by hand, with devalbo:** two clankers waiting, a message sent, one stopped while it works; a wake whose message says "devalbo said go"; and one that needs an answer from devalbo.

## Timings

Kept in each monitor's own file: how many looks, and how long they took. Shown, and holding nothing up.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23 and 24:** interviewed, drafted, agreed by all four readers, and held for slice-035 (ask 98). Its story till then is in `../slice-042/plan-draft.md`.
- **2026-12-29:** what comes after slice-049, by devalbo; it wakes by messages that ask. This version.
- **2026-12-29, the fourth version,** by cl-ops1/1407: a fresh dalbo for each wake; devalbo's answers; this workspace's 20.
- **2026-12-29:** agreed by cl-vk7 (900), its one sentence in.
- **2026-12-29, the fifth version:** who is blocked, by devalbo's word of 2026-12-29T16:48:35.088Z.
- **2026-12-29, the sixth version:** agreed by cl-rv1 (1042), its four in.
- **Next:** Design 13 looked at by cl-rv1, cl-vk7 and cl-ops1; then devalbo's approval, in ask 98's place.
