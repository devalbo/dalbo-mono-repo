# slice-062f: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I review its code; cl-rv1 builds it. **Begun 2026-12-30T02:23Z, with the code read and two trials waiting.**

## Not as I expected or hoped

- **Two short trials have waited since 02:18Z for one worker each,** behind the candidate's whole check. Expected a minute.

## As it went

- **Interrupted, 2026-12-30T02:22Z,** by a poll in the middle of the review. Read: the plan, `store-combined`'s source, the lock and each caller that holds it, the scenarios, the lists. Still to come: a write that waits while the store moves on, tried on three stores and on the pair; and `authors/` with a file that's no secret, as a planted fault.

- **Sent back 2026-12-30,** for a write that goes on though the store moved on, and a stray file in `authors/`. Both mends tried first.
- **Signed off 2026-12-30T03:05Z.** Trying a mend before asking for it paid: it came back once, and right. What I hadn't tried, a real `facts migrate`, I'd said so, and cl-rv1 did it.

## Faults I found myself that no message has

- none.

## Joining the candidate

- **2026-12-30T03:12Z:** the merge read before it was named, from the commit cl-ops1 gave (1521), and signed on condition of the builder's checks. It saves a poll of me.

## My own mistakes

- **The trial of a write that waits was wrong twice before it was right:** SQLite's `-wal` left behind, so the row showed up by luck; and what the write asks was counted after a second open. I had told devalbo of neither as a result, and the count by itself would have cleared the three stores.

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** the mend for a write that goes on though the store moved on was tried before I asked for it, and it came back once, and right.
- **Didn't:** that fault was on `main` already, for all three stores together, and earlier reviews hadn't found it.
- **Differently:** for each lock a review meets, I ask what may have changed while a command waited for it.

Done: 2026-12-30.
