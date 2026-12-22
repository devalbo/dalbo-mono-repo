# slice-NNNa: our history sorted by the same form, and drawn

A subslice of the message-entries slice (item 208). Decided by devalbo.

Affects: a file a clanker, a slice, on `records`; a script that counts and draws. No change to `packages/dalbo`, unless its rows are read in later

**State: drafted 2026-12-22, not approved yet.** Its id comes from `slice add`, once its parent has one.

## Why this slice

devalbo, 2026-12-22: "subslice could be for clankers to go through their histories with message sendback/reasoning schema/template and classify each message as an item (if it applies)... we should then be able to turn into a graph structure and maybe visualization".

## Source material

- [Eight real messages, and the entries they'd become](examples.md): easy ones, ones two readers would sort differently, and one that isn't an item.
- [The trial on slice-012d](README.md), its [data](slice-012d.json) and its [script](graph.py).
- What each clanker said of its own history: [cl-vk7/301](../../../../sliks/messages/by-cl-vk7/msg-301.md), [cl-rv1/336](../../../../sliks/messages/by-cl-rv1/msg-336.md), [cl-rp1/235](../../../../sliks/messages/by-cl-rp1/msg-235.md).

## Goal

For the slices already landed, what came back, why, and who found it: as data, counted and drawn, so a pattern across slices can be seen before months of new entries have gathered.

## Done when

- [ ] Each clanker has gone through its own messages for each slice chosen, and each that applies is an item in the message form's words.
- [ ] Each item names the message it's from, and is marked `worked out`; what can't be told is `can't tell`, never filled in.
- [ ] Each return is sorted by its sender and its receiver, neither seeing the other's; how often they agree is given.
- [ ] A sample is read against its messages by somebody who wasn't in them, and how many were wrong is given.
- [ ] A graph a slice, and one for them all, made from the data.
- [ ] A page saying what it shows, and what it can't.

## Design, so far

1. **Each reads only its own:** the messages it sent and was sent, and its own transcripts, as AGENTS.md has it.
2. **A script first, to cut the reading down:** it lists a slice's messages for a clanker, by `--about`, by `re`, and by the slice's name. The clanker reads those. The script never sorts them: of 12 of my messages with words like "sent back", most weren't rework.
3. **The same finding told twice is one item,** by the message it was first said in.
4. **Kept apart from what's recorded as it happens.** If these are read into the store one day, each row says it was worked out after, by whom.
5. **One slice first, all five clankers, then stop and look:** whether it's worth doing the rest. slice-012d is half done ([the trial](README.md)).
6. **When a clanker is free,** never before building: a long check running elsewhere is a good time for it.
7. **The examples are settled first,** and everyone sorts by them.

## For devalbo, at its interview

- The three points the examples still raise about the form ([examples](examples.md), the end).
- Which slices. cl-albo1 would take 012c, 012d, 012e and 012f: the newest, with all five clankers in them, and their messages complete.
- How much of the clankers' time it may take. Counting by the last message numbers, there are about 1,900 messages; nobody has measured what reading them costs. The first slice would say.
- Whether `design` and `contract` are one word for the history, since cl-rp1 couldn't tell them apart afterwards.

## Waits on

Its parent's id. Not on its parent's build: the form is written already.
