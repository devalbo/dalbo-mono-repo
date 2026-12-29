# slice-042d: the net's tokens as text, now, at a past time or replayed, to check the monitor by

Branch `slice-042d-tokens`. Decided by devalbo.

Affects: `packages/dalbo`: `src/pages/views/tokens`, new; `src/catalog`; `docs/dalbo/features`

**State: the first draft, by cl-albo1, 2026-12-29, read against `main` at `6aed73c1394adde261e31c73e397e38067268b0b` and slice-042a as it's approved. For cl-vk7, cl-rv1 and cl-rp1 to read, then devalbo.** What done means is agreed (ask 281, and replay with it, devalbo, 2026-12-29T17:31:51.025Z). A subslice of slice-042, `CgGcmrJJ`. Built beside slice-042a, by another builder.

## Why this slice

The monitor wakes a clanker by a request it hasn't seen. Nobody can see those requests as the monitor does, so nobody can tell a monitor that's right to be quiet from one that missed something.

## Interview

- devalbo, 2026-12-29T17:21:46.293Z: "as we implement the monitor, showing the raw tokens in a "text petrinet" view might be helpful to confirm/refute expected behaviors".
- 17:22:18.368Z: "this might be another "peer feature" slice that can help validate monitor implementaiton".
- 17:28:09.365Z: "ideally, we could replay the token view as well, from a point in time and for a number of steps or wall time".

## Goal

Anybody can read where every request is, was, and how it got there, and be told where a monitor did something else.

## Done when

- [ ] **One command prints every token there is now,** by clanker, and whether it should wake them.
- [ ] **It does the same for a past time.**
- [ ] **It replays from a time,** for so many steps or for so long, a line a step.
- [ ] **It lists each wake that had no token, and each token that should have woken a clanker and didn't.**
- [ ] **It changes nothing, and needs no new row.**

## Design and contracts

Contract: [tokens.contract.ts](tokens.contract.ts).

### The subslices

This is one. A builder who isn't slice-042a's, a reviewer who's neither, and somebody else for its scenarios.

### The design

1. **A token is a request that's with a clanker:** a message to it alone, sent `--asks`. It's put there as it's sent, marked as it's seen, and goes as it's answered, declined or replaced. **One more kind:** a message that asks nothing but takes the place of one that was seen and is owed is a token till it's seen, since slice-042a wakes by it.
2. **Everything is made from steps.** Each message row that puts, marks or takes a token is a step, by its own time; at one moment, in the order asked, seen, declined, answered, replaced, and then by id. **What's there at a time is the steps up to it, and "now" is all of them.** So the three ways to ask are one piece of code.
3. **Worked out apart from the monitor, on purpose.** slice-042a asks poll's queries, `newSliks` and `owed`, which look at the rows as they stand. This goes forward through what happened, and imports neither them nor `Wakes`; a lint fence holds that. It's a second definition of "owed", which we otherwise never write: here it's the point, since a fault that both shared would never be seen. A property holds the two equal, so neither can drift.
4. **The words:**
   - `dalbo view tokens`: each clanker with a token it hasn't seen, or a monitor, with those tokens. **What it has seen and still owes is counted, and not listed,** but with `--all`. By the trial there are 548 of those, the oldest from 2026-12-23, and 5 not seen: listed, they'd hide the five.
   - `--at <when>`: as it was then. `--agent <agent>`: that one's alone.
   - `--from <when>` with `--steps <n>` or `--for <how long>`: a line a step. One of the two, always, and never both.
   - `--json`: all of it, whatever's asked.
   - **It's a public read:** no name is needed.
5. **The monitors' files are read beside it,** as slice-042a leaves them, in `monitors/`. A replay has a step for each wake. **Compared, at the end of each way to ask:**
   - **a wake with no token:** something in its `by` that wasn't a token, not seen, at its `at`;
   - **a token with no wake:** one that was there at a wake and isn't in its `by`; and one that was there, not seen, for longer than a monitor may take, as a monitor waited to its end, or waits now. How long that is comes from the workspace's `clankerMonitor`: as many looks as make it lost.
   - **Said apart, and no fault:** a monitor that's stopped, over or lost; one that's working, which wakes as it's resumed.
6. **What it can't tell, and says:** a monitor's file goes a week after it's over, so a replay from before the first one kept has "no monitor's file is kept from then". How late a wake was after a `resume` isn't known, as a monitor doesn't keep when it was resumed.
7. **A row from another computer** has its own time, so what a past moment looked like can change once more rows come. A replay says what the rows here say.

What it prints, made from the trial's real steps, the monitor's own made up. _To be tried on people before it's approved:_

```text
cl-vk7   no monitor
  not seen  cl-albo1/2396  17:23:37  slice-062f   should wake it
  and 140 seen and still owed, the oldest from 2026-12-23
cl-rv1   monitor k3v9Qa2x, waiting since 17:19
  not seen  cl-albo1/2397  17:23:37  slice-062f   should wake it
  and 134 seen and still owed, the oldest from 2026-12-23

monitors: 3 wakes, each with its token; no token was missed
```

```text
from 17:20:00, 4 steps
17:20:24  cl-rv1  +  cl-vk7/910     asked
17:22:47  cl-rv1  !  monitor k3v9Qa2x woke, by cl-vk7/910
17:22:49  cl-rv1  .  cl-vk7/910     seen
17:41:02  cl-rv1  -  cl-vk7/910     answered by cl-rv1/1051
```

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `view tokens`, its entry in the catalog, a feature file, a lint fence. **Reworks:** nothing. **Takes out:** nothing.
- **No row, no migration, no dependency.** It reads the five kinds of message rows, and the monitors' files.
- **Crosses:** slice-042a, whose file's form it reads: it's built on that one's contract, and its scenarios with a monitor wait for its code. slice-035's turns, when they come, are more kinds of step. Item 209, whom to poll and why, can stand on this.
- **The guide's pages, and their words:** `docs/guide/commands.md`: `view tokens`. `docs/guide/recipes.md`: "Which requests hasn't a clanker seen, and should its monitor have woken it? `pnpm dalbo view tokens --agent <agent>`. What happened between 17:00 and 18:00? `pnpm dalbo view tokens --from <when> --for 1h`." `docs/guide/concepts.md`: "A token: a request that's with a clanker till it's answered."

## Implementation steps

1. The steps, and the tokens at a time, with the property.
2. The three ways to ask, by the catalog's entry, and their scenarios.
3. The monitors' files, and the comparing.

## Validation

- **A property:** over any rows, the tokens at the end are what `newSliks` and `owed` give, for every clanker.
- **A property:** the tokens at a time are what the rows up to that time give by themselves; a replay cut in two is the whole one.
- **Scenarios:** asked, seen, answered, declined, declined and then accepted, replaced by one that asks, by one that doesn't, and by one that's replaced itself; `--at` between each; `--from` with `--steps`, with `--for`, with both and with neither, refused; a time that's to come, refused; two rows at one moment, the same order each time.
- **With a monitor, faults planted:** a wake whose `by` has no token; a token left out of a wake; one not seen as a monitor waits past its looks. Each is listed. Stopped, over, lost and working ones aren't.
- **`Wakes` with a fault planted in it,** so that it misses a message that replaces another: this lists it.
- **Two at once:** a send while it reads: the steps are as of one moment.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` and `property` in `dalbo`; and the scenarios of `view tokens`, `common` and, once it's there, `monitor`, on every set.

## Timings

The trial read this repo's logs and sorted 29,529 things that happened to messages, 11,116 of them steps, in half a second. `view tokens` on this store, kept and shown, holding nothing up.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29:** devalbo's idea, [idea.md](idea.md); what done means agreed; added as slice-042d.
- **2026-12-29:** [a trial](trial/tokens.py), over this repo's own messages, by cl-albo1: the steps' tokens were each of the 548 that `sliks owed` gives for the five clankers, in the same order.
- **2026-12-29:** the first draft.
- **Next:** cl-vk7, cl-rv1 and cl-rp1 read it; then devalbo.
