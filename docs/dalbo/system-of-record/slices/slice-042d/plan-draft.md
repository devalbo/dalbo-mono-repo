# slice-042d: the net's tokens as text, now, at a past time or replayed, to check the monitor by

Branch `slice-042d-tokens`. Decided by devalbo.

Affects: `packages/dalbo`: `src/pages/views/requests`, new; `src/catalog`; `docs/dalbo/features`

**State: approved, with its contract (devalbo, to cl-albo1, 2026-12-29T18:35:34.325Z: "yes", ask 286). The third draft, by cl-albo1, 2026-12-29, with cl-rv1's five (1052), cl-vk7's seven (917) and cl-rp1's six (961) on the first, read against `main` at `6aed73c1394adde261e31c73e397e38067268b0b` and slice-042a as it's approved. On the second, cl-rp1's four (963) and cl-rv1's one (1057) are in, and each has signed it off with those in. cl-vk7 has signed off the third (919).** What done means is agreed (ask 281, and replay with it, devalbo, 2026-12-29T17:31:51.025Z). A subslice of slice-042, `CgGcmrJJ`. Built beside slice-042a, by another builder.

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

Contract: [requests.contract.ts](requests.contract.ts).

### The subslices

This is one. A builder who isn't slice-042a's, a reviewer who's neither, and somebody else for its scenarios.

### The design

1. **A token is a request that's with a clanker:** a message to it alone, sent `--asks`. It's put there as it's sent, marked as it's seen, and goes as it's answered or declined by its clanker, or replaced, by a message to anybody. `accepted` and `questioned` leave it. **A response is given once, and the first one stands** (cl-rv1/1052#1). **One more kind, `in-its-place`:** a message that asks nothing but takes the place of one that its clanker has seen and still owes, since slice-042a wakes by it. It's there from the later of the two, that message's sending and the old one's being seen, till it's seen itself, or the old one is answered or declined (cl-rv1/1052#2). There's none where one of those had come already by the time it would begin (cl-rv1/1057).
2. **Everything is made from steps.** Each message row that puts, marks or takes a token is a step, by its own time. At one moment: asked, replaced, in its place, woke, seen, declined, answered, and then by id. A wake goes before `seen`, as its own poll marks what woke it (cl-rv1/1052#3). **What's there at a time is the steps up to it, and "now" is all of them.** So the three ways to ask are one piece of code.
3. **Worked out apart from the monitor, on purpose.** slice-042a asks poll's queries, `newSliks` and `owed`, which look at the rows as they stand. This goes forward through what happened, and imports neither them nor `Wakes`; a lint fence holds that. It's a second definition of "owed", which we otherwise never write: here it's the point, since a fault that both shared would never be seen. A property holds the two equal, so neither can drift.
4. **The words.** **`view requests`,** and not `view tokens` (devalbo, ask 286). "Token" is the net's word, and in the guide it's already what a model reads and is paid for (cl-rp1/961#5).
   - `dalbo view requests`: each clanker with a request it hasn't seen, or a monitor, with those requests. **What it has seen and still owes is counted, and not listed,** but with `--all`. By the trial there are 548 of those, the oldest from 2026-12-23, and 5 not seen: listed, they'd hide the five.
   - `--at <when>`: as it was then. `--agent <agent>`: that one's alone.
   - `--from <when>` with `--steps <n>` or `--for <how long>`: a line a step. One of the two, always, and never both.
   - `--json`: all of it, whatever's asked.
   - **Its first line says as of when,** the day with it, since it'll be pasted into messages; and a replay's lines have the day where it changes.
   - **It's a public read:** no name is needed. It ends 0 though it finds a fault, as other views do.
   - **It's for whoever looks into a monitor, and never how a clanker finds its own work:** its help and the recipe say so. A clanker reads its messages when devalbo has it poll.
5. **The monitors' files are read beside it,** as slice-042a leaves them, in `monitors/`. A replay has a step for each wake. **Compared, at the end of each way to ask. Listed, as a fault:**

   | What                       | When it's one                                                                                                                                                        |
   | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | a wake with no request     | something in its `by` was no token, not seen, at its `at`, nor became one before it was printed                                                                      |
   | one left out of a wake     | there and not seen at a wake's `at`, not in its `by`, and still not seen once it was printed (cl-vk7/917#1)                                                          |
   | one waited past            | there and not seen for longer than a monitor may take, in a stretch whose start and end are known: from its start to its first wake, and the last one (cl-vk7/917#6) |
   | a wake that reached nobody | never printed, for longer than a monitor may take (cl-vk7/917#4)                                                                                                     |
   | one that woke twice        | in the `by` of two printed wakes: the first one's poll printed it and didn't mark it (cl-vk7/917#5)                                                                  |
   - **How long a monitor may take:** by the workspace's `clankerMonitor`, the looks that make it lost or the refused ones that make it give up, whichever is more, since it's right to go on through those (cl-vk7/917#3).
   - **Counted apart, and no fault:** one that a wake's poll printed and its `by` doesn't have: nobody missed it, and many would be worth a look at `Wakes`. **And what's too close to tell,** a request or a mark timed less than one look before the wake: a row's time is from before it can be read (cl-rv1/1052#4). One look's time, since anything older than that the look before had to go by.
   - **No fault, and said as what it is:** a monitor that's stopped, over or lost; one that's working, which wakes as it's resumed.
   - **A wake that's tried again** keeps its first `at`: slice-042a doesn't say so yet, and [has it to add](../slice-042a/for-the-next-version.md) (cl-vk7/917#2). Else each of its messages was seen before it, by the first try's poll.

6. **What it can't tell, and says:** a monitor's file goes a week after it's over, so a replay from before the first one kept has "no monitor's file is kept from then". How late a wake was after a `resume` isn't known, as a monitor doesn't keep when it was resumed. A computer that slept leaves nothing in the file, so what waited meanwhile is listed as waited past.
7. **A row from another computer** has its own time, so what a past moment looked like can change once more rows come. A replay says what the rows here say.

What it prints, made from the trial's real steps, the monitors made up. _To be tried on people before it's approved, the faults above all:_

```text
as of 2026-12-29 17:24:01 UTC

cl-vk7   no monitor
  not seen  cl-albo1/2396  17:23:37  slice-062f
  and 140 seen and still owed, the oldest from 2026-12-23
cl-rv1   monitor k3v9Qa2x, waiting since 17:19:02
  not seen  cl-albo1/2397  17:23:37  slice-062f   should wake it
  and 134 seen and still owed, the oldest from 2026-12-23
cl-rp1   monitor p7Lm2wRd, lost: no look since 17:02:10
  not seen  cl-albo1/2398  17:23:37  slice-062f   nothing will wake it
  and 141 seen and still owed, the oldest from 2026-12-24
  next: pnpm dalbo monitor resume p7Lm2wRd, in cl-rp1's session

monitors: 3 wakes, each by a request that was there; none was missed
```

```text
monitors: 7 wakes, and 5 faults
  cl-rv1  k3v9Qa2x
    17:22:47  left out of a wake: cl-vk7/911 was there and not seen, and still isn't
    17:31:10  woke by cl-ops1/1424, which it had seen at 17:29:55
    17:36:20  woke again by cl-ops1/1425, which its wake of 17:33:02 had printed
    next: read <folder>/monitors/k3v9Qa2x.json, and what happened: pnpm dalbo view requests --agent cl-rv1 --from 2026-12-29T17:20:00Z --for 20m
  cl-vk7  b4Tn8sYc
    17:22:51  its wake reached nobody: it was never printed, by 17:32:51
    17:40:00  waited past cl-albo1/2396, there since 17:23:37
    next: read <folder>/monitors/b4Tn8sYc.json, and what happened: pnpm dalbo view requests --agent cl-vk7 --from 2026-12-29T17:20:00Z --for 20m
2 more were printed by a wake's own poll, and 1 is too close to tell
no monitor's file is kept from before 2026-12-29 17:19:02
```

```text
from 2026-12-29 17:20:00 UTC, 4 steps
17:20:24  cl-rv1  cl-vk7/910  asked
17:22:47  cl-rv1  monitor k3v9Qa2x woke, by cl-vk7/910
17:22:49  cl-rv1  cl-vk7/910  seen
17:41:02  cl-rv1  cl-vk7/910  answered, by cl-rv1/1051
```

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `view requests`, its entry in the catalog, a feature file, a lint fence. **Reworks:** `stillOwed` is exported, for the property. **Takes out:** nothing.
- **No row, no migration, no dependency.** It reads the five kinds of message rows, and the monitors' files.
- **Crosses:** slice-042a, whose file's form it reads: it's built on that one's contract, and its scenarios with a monitor wait for its code. slice-035's turns, when they come, are more kinds of step. Item 209, whom to poll and why, can stand on this.
- **The guide's pages, and their words:** `docs/guide/commands.md`: `view requests`. `docs/guide/recipes.md`: "Did a monitor miss something? `pnpm dalbo view requests --agent <agent>`. It's for looking into a monitor, and never for finding your own work: that's a poll, when devalbo says. What happened between 17:00 and 18:00? `pnpm dalbo view requests --from <when> --for 1h`." `docs/guide/concepts.md`: "A token, in the net: a request that's with a clanker till it's answered. Not what a model reads and is paid for."

## Implementation steps

1. The steps, and the tokens at a time, with the property.
2. The three ways to ask, by the catalog's entry, and their scenarios.
3. The monitors' files, and the comparing.

## Validation

- **A property:** over any rows, the requests at the end are those `stillOwed`, for every clanker; those not seen are `newSliks`'s messages of that sort, whatever `respond` says (cl-vk7/917#7); and those seen are `owed`'s.
- **A property:** the tokens at a time are what the rows up to that time give by themselves; a replay cut in two is the whole one.
- **Scenarios:** asked, seen, answered, declined, accepted before it's seen, questioned, answered by a clanker it isn't to, two old responses of which the first stands; replaced by one that asks, by one that doesn't, by one to somebody else, and by one that's replaced itself; one in its place whose old one is seen only after, one that was itself seen before its old one was, and one whose old one is then answered, and declined; `--at` between each; `--from` with `--steps`, with `--for`, with both and with neither, refused; a time that's to come, refused; two rows at one moment, the same order each time.
- **With a monitor, each of 5's five faults planted,** and each listed; and what looks like one and isn't: a message between the look and the wake's poll; a wake tried again; one that waited while looks were refused; a request and a mark timed just before a wake; and a monitor that's stopped, over, lost or working.
- **`Wakes` with a fault planted in it,** so that it misses a message that replaces another: this lists it.
- **Two at once:** a send while it reads: the steps are as of one moment.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` and `property` in `dalbo`; and the scenarios of `view requests`, `common` and, once it's there, `monitor`, on every set.

## Timings

The trial read this repo's logs and sorted 29,529 things that happened to messages, 11,116 of them steps, in half a second. `view requests` on this store, kept and shown, holding nothing up.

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
- **2026-12-29:** the second draft. The first would have listed right wakes as faults, and passed over wrong ones. It's `reviews/design/plan-draft.first.md`.
- **2026-12-29:** the third draft: a line for each of the five faults, and a `next` for each monitor. The second is `reviews/design/plan-draft.second.md`.
- **2026-12-29:** cl-vk7 signs it off (919).
- **2026-12-29:** approved, with the name and slice-042a's line (devalbo, to cl-albo1, 2026-12-29T18:35:34.325Z: "yes").
- **Next:** its build, beside slice-042a's.
