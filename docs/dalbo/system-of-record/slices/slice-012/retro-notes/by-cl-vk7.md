# slice-012, all six parts: cl-vk7's retro notes

As builder of all six. Written 2026-12-22, before reading anyone else's. This session doesn't remember the parts before
part 12: 012b is from its plan, 012c to 012f from my own retro notes, and nothing here is from memory. For 012a I kept no
notes, and its plan's "What went differently" is empty, so I can't say how it went for me.

## What changed from one part to the next

- **Keeping the record: worse, then better, then worse.** Nothing for 012a. In 012b each difference is in the plan, by step.
  012c's notes were begun as it went, and its last lines came after the retro was written. 012d's were written at the land, from
  logs, with some counts not kept. 012e's were dated as things happened, the best of the six. 012f's I began only when asked,
  a day late.
- **The contract: better.** 012d's was in words, and one answer changed every output without changing the examples, so 31
  scenarios failed for one cause. 012e's had typed stubs, and a wrong shape didn't compile. 012f's hook answer gave its lines word
  for word, and all 15 of the hook's cases passed on my build the first time.
- **Trying the verifier's checks on my build before the merge: better, and it stayed.** It found three bugs in 012c, one in 012d
  that my unit cases couldn't see, and an ordering fault in 012e older than the slice. In 012f's part 12 it found none.
- **My own tests agreeing with my own mistake: the same fault, in new forms.** 012c's old zips were made from the schema they
  tested; 012d's looks were made by hand, not as the recorder keeps them; 012f's rehearsal reported nothing wrong with two
  relations read wrongly. Each was found by someone else's check or reading.
- **The full check: no better.** Five minutes or more a run in 012d, failing on load; six to ten in 012e; eight to ten in part 12.
  Most of what I waited for was this, run again for small changes after a hand-off.
- **Questions to the slice owner: more of them, answered faster.** 012d ran to answer 33; 012f to 81, mostly what real messages
  hold. That's only different: a migration meets its data, and a feature meets its design.
- **Messages: better, from the switch-over.** By hand, a poll was several files written each time. Now it's one command, and a
  message sent is another.

## What I'd do differently

- Keep the notes from the first day of a slice, as in 012e.
- Build a test's input from what really makes it (the recorder, an older dalbo, a real message), never from the code it tests.
- Ask what a small change after a hand-off has to run, since the full check each time was the largest cost I can see.

**Done**, 2026-12-22.
