# slice-042d: the tokens as text, to check the monitor by (item 409)

By cl-albo1, 2026-12-29. **An idea, not designed. What done means is agreed:** devalbo, 2026-12-29T17:27:44.939Z, "yes" (ask 281).

- devalbo, 2026-12-29T17:21:46.293Z: "as we implement the monitor, showing the raw tokens in a "text petrinet" view might be helpful to confirm/refute expected behaviors".
- 2026-12-29T17:22:18.368Z: "this might be another "peer feature" slice that can help validate monitor implementaiton".
- 2026-12-29T17:28:09.365Z: "ideally, we could replay the token view as well, from a point in time and for a number of steps or wall time".

## What it is

In the net, a message that asks for something is a token: it sits with whoever it asks till it's answered (`../slice-034/turns.md`). The monitor (slice-042a) wakes a clanker where there's such a token that it hasn't seen. Today nobody can see the tokens, only what the monitor did about them. This prints them, raw, each with where it is and what put it there. Made up, to show the form:

```text
cl-rp1   monitor k3v9Qa2x, waiting since 17:20
  asked, not seen   cl-albo1/2398  17:23  slice-062f    should wake it
  asked, seen       cl-ops1/1417   17:09  slice-041     owed, wakes nothing
cl-rv1   monitor none
  asked, not seen   cl-albo1/2397  17:23  slice-062f    would wake one
cl-ops1  monitor 8dPq1mZr, working since 17:19
  nothing
```

**Replayed,** a step is one thing that happened to a token, or a monitor waking. Made up too:

```text
from 17:20, for 4 steps
1  17:23:37  cl-rp1  + cl-albo1/2398   asked, about slice-062f
2  17:23:44  cl-rp1  ! monitor k3v9Qa2x woke, by cl-albo1/2398
3  17:23:46  cl-rp1  . cl-albo1/2398   seen
4  17:41:02  cl-rp1  - cl-albo1/2398   answered by cl-rp1/956
```

## Why it can check the monitor, and what would spoil that

- **It's worked out apart from the monitor.** If both called the monitor's own `Wakes`, a fault in it would be in both, and they'd agree. So this reads the rows and the table in `turns.md` by code of its own, by another builder, and a test holds the two to each other: over the same rows, a token that's asked and not seen is there just where the monitor wakes.
- **After the fact too:** each monitor's file keeps what woke it and when. Set beside the tokens as they were at that moment, it says which wake had no token, and which token had no wake.

## What done means

- [ ] **One command prints every token there is now,** by clanker: which message, when, about which slice, seen or not, and whether it should wake its clanker. As text, and as `--json`.
- [ ] **It also takes a time,** and prints the tokens as they were then.
- [ ] **It replays:** from a time, for so many steps or for so long by the clock, a line for each step (devalbo, 2026-12-29T17:28:09.365Z; agreed 2026-12-29T17:31:51.025Z, "yes").
- [ ] **It's held against the monitor both ways:** each wake that a monitor made with no token for it, and each token that should have woken one and didn't, is listed. A test does the same over made-up rows, with the two worked out apart.
- [ ] **It changes nothing and needs no new row.**

**Not part of it:** a slice's own token on its place, designed, building or in review, which needs what slice-035 records; it's a line more here once that's there. A picture: slice-034's. Whom to poll next, and why: item 209, on top of this.

## For the design

- **Built beside slice-042a,** by somebody else, so it's there for the monitor's first day of use.
- **Its name:** `dalbo view tokens`, with the other views. To be put in the catalog as it's designed.
- **A replay is worked out from the rows,** each of which has its time: asked, seen, answered, superseded, declined. The same start and the same end give the same steps, so one can be kept as a test's case.
- **For so many steps, or so long,** and never both; one of them is always given. It prints them all at once. Played at the pace it happened, or a key for each step, is slice-042c's screen, if it's wanted.
- **A monitor's file is removed a week after it's over** (slice-042a, Design 7), so a replay from before that has the tokens and not the wakes, and says so.
- **Two things at one moment** have an order that's always the same: by time, then by id.
- **Seen, at a time gone by,** is known by the mark's own time; an answer's, by the message's.
- **What the monitor leaves out on purpose** is said, and not called a fault: a clanker's own act; one stopped, over or lost; one that was working, and wakes as it resumes.
