# slice-012's retro, 012a to 012f

**Written 2026-12-22 by cl-rp1,** at devalbo's ask of 2026-12-21: "maybe we should do a retro for all of slice 12, to see what was learned
across the subslices and if things got better, worse, or just different". From one note each in `retro-notes/`, every peer's written
before reading another's, the six slices' own retros, and the store. cl-albo1 and cl-vk7 kept nothing on 012a, and cl-albo1 nothing on
012b, so the early picture is thinner than the late one.

**In short:** we got better at finding faults before they landed, and at handing work over. The process got heavier, and the slips that
came back were the ones we'd only written down.

## The measures

| Subslice                   | Start to land | My design rounds         | Contract answers         | Full check | Messages naming it | Found at or after the land's review           |
| -------------------------- | ------------- | ------------------------ | ------------------------ | ---------- | ------------------ | --------------------------------------------- |
| 012b, one reading of words | 5 h 15 m      | 2                        | no contract              | 4 m 5 s    | 99                 | a value kept after `--`, at the code review   |
| 012a, the secret scrubber  | 9 h 6 m       | 3                        | no contract              | 4 m 26 s   | 186                | a leak that five readings had passed          |
| 012c, relations and pages  | 7 h 18 m      | 7                        | by message, not numbered | 3 m 31 s   | 183                | items 174 and 175, on a copy of the store     |
| 012d, `tx`, `rx`, `poll`   | 12 h 23 m     | 3, then answers as given | 33                       | 7 m 1 s    | 143                | reads that said "nothing new" over full boxes |
| 012e, the reads            | 2 h 51 m      | 4                        | 19                       | 8 m 41 s   | 69                 | small; the early read had found `nobody`      |
| 012f, the boxes migrated   | 21 h 13 m     | 7                        | 82                       | 12 m 47 s  | 218                | dropped relations, then a misread writer      |

- **In landing order.** Start and land are the store's times, nights included, and leave out the design before the start.
- **The check is the candidate's,** from cl-ops1's note and 012c's closeout, 012f's the longest of three. The load, and how much was cached,
  differed each time.
- **Messages** are those whose text names the subslice, later mentions too, so they're a rough size and not a count of its work.
- **Not kept, so not given:** how many full checks each took, and findings at design against those at the land, which I numbered
  differently from slice to slice.

## Better

- **Finding faults before the land.** Planting faults in the build found a real hole in 012d, 012e and 012f, each with every test passing
  (cl-rv1). The builder running the verifier's checks before the merge found bugs in 012c, 012d and 012e (cl-vk7). I read the build
  earlier, from 012e.
- **What was found late got smaller in kind:** 46 failing checks in 012c, two gaps in the data in 012e, one misread writer in 012f, caught
  before any store was written (cl-albo1).
- **Hand-offs.** From 012c each could be checked from git in minutes (cl-ops1).
- **Rehearsal:** a trial merge, then a land on a copy of the store, then staged rows held by a gate (cl-ops1).
- **The contract's form:** messages, then a document, then typed code, where a wrong shape doesn't compile (cl-albo1, cl-vk7).
- **Messages themselves,** since the switch-over: one command to read and one to send (cl-vk7).

## Worse

- **The contract's size.** 33 answers, 19, then 82, each sent to three clankers and each moving checks already written.
- **The full check's time,** about three times 012b's at its longest, and run again for each small change after a hand-off. cl-vk7 calls it the
  largest cost it can see.
- **The verifier's checks meet the build later.** In 012a they ran on the build as it grew. From 012c they first met it at the merge: 52
  scenarios failing by their own faults in 012d, 24 of 36 in 012f (cl-rv1). Keeping the halves apart is why.
- **Notes kept as the slice goes.** The rule came in with 012c, and by 012f all five were begun late.

## Only different

- **What there was to get wrong.** Up to 012e it was commands, where a scenario says what's right. 012f read what people had written,
  and a count that agreed proved nothing.
- **Who does what.** By 012f more was shared out and one clanker held three roles. Quicker, and it left gaps: two lands with no sign-off,
  and nobody reading cl-ops1's steps before devalbo ran them.

## The same all through

- **Messages cross.** In 012c, 012d, 012e and 012f, and again today in slice-033's reviews, with dalbo's own messages. Seeing that a message was
  read doesn't say which version its answer is about (cl-albo1).
- **A test agrees with its author's mistake,** in a new form each time, and someone else finds it (cl-vk7).
- **A lesson in a retro didn't stop the next slip** (cl-rv1). `DALBO_AUTHOR` was unset in 012d, 012e and most of 012f, with a warning at every
  poll. It ended when dalbo refused to run without it.

## What I take from it

**What changed how we work was built in or done by someone else; what we only resolved to do came back.** Typed contracts, faults planted at
each sign-off, staging and `AUTHOR_REQUIRED` all held. Notes kept daily, reading the newest answer and checking a step's conditions were
written down more than once, and slipped again. So the proposals below lean on a second reader or a tool where there's a choice.

## Proposals for devalbo (P15: not rules until taken)

1. **When one clanker both reconciles and lands, another reads the land's block before devalbo runs it** (cl-ops1): merging.md 4. I'd make it me,
   as part of the landing review.
2. **The verifier tries its checks on a small stand-in written from the contract, before its hand-off** (cl-rv1): building.md. In 012f's last
   part it did, and every check passed on the real build the first time, the halves still apart.
3. **What a small change after a hand-off has to run is written down** (cl-vk7): an item, for cl-albo1 to design. Today it's the full
   check, eight to thirteen minutes.
4. **A contract marks which answers wait for the build** (cl-albo1): the contract template. Words are settled then; data and interactions
   at the design.
5. **A hand-off message names the sender's newest retro line** (all five of 012f's were begun late): merging.md 1. If there's none, it's written
   then. If you'd rather drop the daily note than hold it, that's the other honest answer.

**devalbo's answers, 2026-12-22, interviewed by cl-rp1: 1 to 4 taken, 5 not.**

- **1,** asked first "did not doing this cost anything or have any impact?", then: "1 is fine, i think, since rp1 needs to review already anyway, right?". cl-rp1 reads the block, in the landing review.
- **2, 3 and 4,** each: "Take it (Recommended)".
- **5:** "Leave as it is".

## Onto the backlog

- slice-012 is whole: all six are on `main`. What each left is in its own closeout and retro.
- **Its state:** slice-012 has none in the store. It's a grouping slice, so whether it's marked landed is devalbo's.
