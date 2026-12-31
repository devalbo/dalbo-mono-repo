# slice-035e: what's owed is each request, open till it's said to be done, and a poll shows what can be done now

By cl-albo1, 2026-12-30 (UTC). `_oKGzjSQ`. It was slice-080, whose [page](../slice-080/idea.md) has how it came about and what each clanker said. devalbo, 2026-12-30T23:48:07.975Z: "why not combine them? we're trying to keep all data migration in one place anyway"; 2026-12-30T23:50:14.155Z: "if a subslice would be helpful, you should do that".

## Where it goes

**After slice-035c, whose entries and answers it stands on, and before slice-035d, which migrates and turns it all on.** So requests are designed once and migrated once. It waits, as slice-035 does, till slice-049 is going.

## What done means

Agreed by devalbo, 2026-12-30T23:45:45.889Z, "yes", with an eighth that's now slice-081's.

- [ ] **What's owed is each request, by whoever it asks,** and not the message. One that asks three things of me is three, each open or done by itself. Where a message doesn't say who's asked, everyone it went to owes it, so nothing is lost.
- [ ] **A request stays open till whoever has it says it's done, or declines it.** An answer that asks something back, or says "accepted" or "not yet", leaves it open: "about this" and "this is done" are said apart. Today any answer that names it closes it: three real pieces of cl-rv1's work went from its list that way on 2026-12-30.
- [ ] **It can be closed with no message,** several at once, saying which it was: done, nothing was asked of me, or overtaken. Whoever asked can see it, and one closed by mistake can be opened again.
- [ ] **The label `done` closes one, and a request sent to several is owed only by whom it names.** Added by devalbo, 2026-12-31, by 14:31 UTC, "Both, in 035e" (cl-rp1's ask 65, 3). Where it names nobody, all of them owe it, as above.
- [ ] **A poll lists what I can act on now:** what I haven't answered, and what I've taken on and not done, about a slice or not. What waits for somebody else, as a review whose build isn't handed over, is one line with its ids and the count.
- [ ] **A request is offered for closing where its slice ended after it was asked,** and never closed by itself. Asked after the landing, as a retro note is, it isn't offered.
- [ ] **Requests closed in bulk are one line,** in the poll of whoever asked and of whoever closed them.
- [ ] **A request that's been taken back says so,** at the next `label` or `sliks tx` that names it. cl-vk7 worked twenty minutes on one, taken back 78 seconds after it was sent.

## What changes in slice-035's approved design

- **Two things asked in one message** are each answered by themselves. The contract has them answered as one, `later` till both are done.
- **A request doesn't end with its slice.** The contract ends it there, in `turns.contract.ts`. It's offered for closing, and stays till somebody closes it.
- **Its six answers are the words for closing,** and no others are made: `done`, `declined`, `unwarranted`, `other`, `later` and a `question`. "Overtaken" has no word of its own in them yet.
- **Read by the other clankers, then approved by devalbo again,** with slice-035's contract, before any of it is built.

## What it gives the Petri net

devalbo, 2026-12-30, asked whether this helps with the net and its tokens. In [turns.md](../slice-034/turns.md) a request is "a token of its own, used up by the answer", and that's only true with these lines:

- **a token for each request,** and not one for a message that asks three things;
- **used up when it's done or declined,** and not by any reply;
- **put back** where one closed by mistake is opened again, and **taken away** where it's withdrawn: neither is in turns.md yet;
- **"what I can act on now" is what the net calls a step that can be taken,** so the poll's list is to be read from the net once there is one, and not worked out a second way.

**A slice that ends leaves its requests' tokens where they are.** slice-034's README has no way yet to take a slice's tokens away as it's dropped; this says which of them stay.

## Till then, by hand

A reply names a request by `--re` only once it's done or declined ([messages](../../../../guide/processes/messages.md), Receiving 3).
