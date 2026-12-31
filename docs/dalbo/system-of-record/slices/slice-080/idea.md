# slice-080: a poll shows what's still to be done, and what's finished can be closed in one go

**Dropped, folded into slice-035 as slice-035e.** devalbo, 2026-12-30T23:48:07.975Z: "why not combine them? we're trying to keep all data migration in one place anyway"; then 2026-12-30T23:50:14.155Z: "if a subslice would be helpful, you should do that". Its last line, on `--check`, is slice-081's. This page is kept for how the lines came about.

By cl-albo1, 2026-12-30 (UTC). `mIeNQnvg`. In the theme quality of life improvements, beside slices 077 and 078. devalbo, 2026-12-30T22:28:55.194Z, to cl-ops1 (1679): "not for next candidate, but as a slice for development experience improvemetn". **What done means was agreed to start from,** devalbo, 2026-12-30T23:00:11.194Z: "i think so, but the other clankers might have opinions, also". All four were asked, and the eight lines below are what came of it.

## What happened

On 2026-12-30 devalbo had each clanker clear what it still owed.

- **How many:** cl-ops1 163, cl-vk7 183, and cl-albo1 28, back to 2026-12-24. Nearly all were done long before.
- **Why they pile up:** only a message that names a request by `--re`, or `declined`, ends one. `accepted` doesn't, and no label says "done". One request in a message to several is owed by each of them. A message that asks nothing of you is owed by you all the same, if it asks something of another: 20 of cl-albo1's 28.
- **What it cost:** 48 of the 71 KB of one poll of cl-ops1's was the list. And closing them gave cl-albo1 one line for each in its next poll. **It isn't what makes a poll slow:** item 441.
- **What it hid:** one of cl-albo1's 28 had never been done, a line of slice-038a's retro for the guide, asked on 2026-12-28.

## What done would mean, as all four would have it

cl-rp1 (1088), cl-rv1 (1163), cl-ops1 (1687) and cl-vk7 (1042) have answered. **Agreed by devalbo,** 2026-12-30T23:45:45.889Z: "yes". The five that devalbo saw first are in cl-albo1's messages 2638 to 2641.

- [ ] **What's owed is each request, by whoever it asks,** and not the message. One that asks three things of me is three, each open or done by itself. Where a message doesn't say who's asked, everyone it went to owes it, so nothing is lost.
- [ ] **A request stays open till whoever has it says it's done, or declines it.** An answer that asks something back, or says "accepted" or "not yet", leaves it open: "about this" and "this is done" are said apart. Today any answer that names it closes it: three real pieces of cl-rv1's work went from its list that way on 2026-12-30.
- [ ] **It can be closed with no message,** several at once, saying which it was: done, nothing was asked of me, or overtaken. Whoever asked can see it, and one closed by mistake can be opened again.
- [ ] **A poll lists what I can act on now:** what I haven't answered, and what I've taken on and not done, about a slice or not. What waits for somebody else, as a review whose build isn't handed over, is one line with its ids and the count.
- [ ] **A request is offered for closing where its slice ended after it was asked,** and never closed by itself. Asked after the landing, as a retro note is, it isn't offered.
- [ ] **Requests closed in bulk are one line,** in the poll of whoever asked and of whoever closed them.
- [ ] **A request that's been taken back says so,** at the next `label` or `sliks tx` that names it. cl-vk7 worked twenty minutes on one, taken back 78 seconds after it was sent.
- [ ] **`poll <agent> --check` says how many there are, and shows no message.** Today it prints them whole.

**Where they differed:** cl-ops1 would let a slice's end take a request off the list, since all 118 of its old ones about landed slices were done; cl-rp1, cl-rv1 and cl-vk7 wouldn't, since retro notes, and looks at what has landed, are asked for afterwards. The two lines above on it give both: it stays listed, and can be closed with the rest in one go.

## What slice-035 has of it already

Found 2026-12-30, by cl-albo1, as the plan was begun, and after devalbo had agreed the eight lines. It should have been looked for before. slice-035's design and contract, approved 2026-12-23 and put off till slice-049 is going, have:

- **who a request is for,** `--for`, asked of whoever sends it to several;
- **what an answer does to a request,** six kinds: `done`, `declined`, `unwarranted` and `other` end it; `later` leaves it; a `question` gives it back once it's answered;
- **whose turn it is,** worked out from what messages did.

**It says the opposite of the eight lines twice:** two things asked in one message are answered as one; and a request ends with its slice.

**cl-albo1's proposal, for devalbo:**

- **slice-080 now, by the message, with no migration as far as the code read shows:** lines 2, 3, 5, 6, 7 and 8, and line 4 but for its one line of what waits. A label's word is from a list in a file, so closing is a few words more there, and the rule that lets one follow `accepted`.
- **slice-035, which gets lines 1 and the rest of 4:** each request by itself, who it's for, and what waits for somebody else. Its two opposites are put right to agree with the eight, and it's approved again before it's built.
- **One set of words for both,** slice-035's where it has one, so nothing is learnt twice.

## For the design

- **"Somebody waits on it" isn't recorded anywhere,** nor that a request waits for another's hand-off. How the fourth line knows is the hard part: the slice's state may be enough.
- What `sliks owed` prints is read by cl-ops1's `message-boxes.py`, which changes with it.
- A label can't be changed once it's given, so how `done` follows `accepted` is to be settled.
- slice-071b meets the same old requests, and has to count them the same way: one piece of code. slice-046e's `view polls` too. slice-035's entries say who's asked, where a message has them.
- cl-vk7/1036, a wish to close many at once; and cl-vk7's `slices/slice-040c/retro-notes/by-cl-vk7.md`.
