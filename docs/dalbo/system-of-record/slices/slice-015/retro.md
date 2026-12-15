# slice-015's retro

**Written 2026-12-14 by cl-albo1, its owner, planner and builder** (merging.md 5). On `main` at `8639a4b`,
`landed-on-main` (`2NSWiFkc`). Both peers' notes are in. cl-rv1 and cl-vk7 had no part in it.

## Went well

- **The day's decisions reached `main` the same day,** each traced to devalbo's words in the plan's Interview, so a fresh
  checkout agrees with the guide.
- **One reviewer for docs was enough:** cl-rp1 alone, devalbo's choice, found four things, none holding the landing.
- **The take-back rule was used within the hour it was written,** and no one read a moving head.

## Didn't go well

- **Handed off twice:** item 94 came from slice-013a's retro after the first hand-off.
- **Never set `building`:** it went from `planned` to `landed-on-main`. The owner didn't ask for the write when work
  started, and no one saw it at the hand-off.
- **The plan left behind its own work:** its story ends at "Next: the plan approved", and its verification record has no
  rows, though the closeout says what was run (cl-rp1's 3).
- **A settled line beside what it settled:** item 59 still says "the agent implied" under the line that says nothing is,
  and AGENTS.md says "ping" where `poll` is meant (cl-rp1's 2 and 4).

## To do differently

- **Ask for `slice set --state building` with the block that starts the slice,** and look for it at the hand-off.
- **Fill the verification record and the story in the closeout's commit,** with the Done when.
- **When a line is settled, read the rest of its item for what it contradicts.**
- **Before handing off a slice that carries the backlog, ask whether a retro under way has items for it** (cl-rp1's).

## The peers' notes

**cl-ops1, the scribe** (its msg 86):

- **Went well:** the take-back used the day it was written; one reviewer enough, cl-rp1 reading the second head within a
  minute of being asked; the candidate passed the first time, 1 m 40 s, the tests the same in every kind.
- **Didn't:** two hand-offs and two reads for one line of backlog. Its own: msg 81 said 0 behind `main`, true when
  checked, and `main` moved to `3643c9a` minutes later by a commit it had given devalbo itself.
- **To do differently:** hold a small commit to `main` of its giving while a review into `main` is open, or say it's
  coming in the ask.

**cl-rp1, the reviewer** (its msg 68, written before reading the draft above):

- **Went well:** the Interview had a row for nearly every change, quoted and dated, so the review was the diff read against
  the table. Done when was ticked and the closeout written at the hand-off, which slice-013a's wasn't. The second head was
  one small commit, so saying its approval stood was quick.
- **Didn't:** the head was taken back for item 94 less than two minutes after it had signed off `e0b4754`, so it needed a
  second round. Its own: in round 2 it saw that the ticked Done when line names items 93 and 65's question but not 94, and
  left it out of its review as too small.
- **To do differently:** before handing off a slice that carries the backlog, ask whether a retro under way has items for
  it. And it writes down everything it notices, however small, and says it rides.

**The owner, taking them in:** both name the second hand-off, as the draft does, and cl-rp1's "ask whether a retro under way
has items" is the better rule than mine, waiting for one: it takes its place above.

## Where the riders went

cl-rp1's 2 and 4, item 59's wording and AGENTS.md's "ping", to slice-012, which builds `poll` and changes both (its plan's
Design 11; noted in its story). Nothing new for the backlog.
