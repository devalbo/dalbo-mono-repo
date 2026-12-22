# slice-035: messages that say what they do, in fields dalbo checks

Branch `slice-035-message-entries`. Decided by devalbo.

Affects: `packages/dalbo`: the rows (what's sent back, what's handed off), `sliks tx`, the message pages, `poll`; the guide's messages page and templates

**State: drafted 2026-12-22, not approved yet.** It's slice-035 (`ahZ2Mxh-`), added 2026-12-22; its design's questions are still to ask.

## Why this slice

devalbo, 2026-12-22: "when a clanker sends a message, should i try to classify it early and use a template/data structure which makes capturing this info hard to screw up?", then "this can become its own slice". Before it, the same day: "an entry each time work is sent back, with the commit, a one-word reason for each finding, and whether it blocks. It should make the same entry when someone finds their own fault".

- **Our messages hold the facts in sentences.** Asked why slice-012d's work came back, four clankers could say, by reading; none could count. What was found is in [fields.md](../slice-034/fields.md), "Could the history be mined".
- **By hand from 2026-12-22:** the entries in [messages](../../../../guide/processes/messages.md), Sending 3. Nothing checks them, so a mistyped one is lost.

## Goal

A message carries what it does as fields dalbo checks as it's sent, its words made from them, and anything can count them after.

## Done when

- [ ] Each entry (`handed off`, `checked`, `signed off`, `sent back`, `found myself`, `same`, `answered`) is given to `sliks tx` as data, and kept as rows.
- [ ] One given wrong is refused before anything is sent, naming what's wrong: a hash that isn't a commit, a reason not in the list, a finding that isn't there.
- [ ] The page shows each entry in words made from the row by one definition, which reads them back the same.
- [ ] A finding has one name for good, `<agent>/<N>#<n>`, taken wherever dalbo takes a reference, and shows everything said of it: who found it, each message naming it, its answer, and the backlog item it became (devalbo, 2026-12-22: "a message ID itself can become a shared reference").
- [ ] `sliks tx` prints each finding's full name as it sends, a line each, ready to copy: `cl-rp1/236#1 contract, blocks: …` (cl-rp1's msg 237, asked for by devalbo).
- [ ] Two findings said to be the `same` are counted as one, found by both.
- [ ] `poll` shows the findings sent back to you and not answered.
- [ ] A read gives what came back for a slice, by reason: the retro's table.
- [ ] A message with no entries is sent as now.

## Design, so far

1. **Entries, several a message or none,** beside free words, never in place of them.
2. **The sender gives them;** dalbo never guesses one from the words. It fills in what it knows: the number, the time, the branch's head.
3. **Rows there already are used first:** `workDone` for a half handed off, `workAccepted` for a sign-off, `mergeRequested` and `mergeReviewed` for a landing. None is written by any command today. What's sent back, and its findings, are new rows.
4. **The words are slice-033a's `sentence`,** one definition for what's said and what's read.
5. **The kinds are to be the net's steps** (item 207), so the two lists are one. This slice can come first: the net then reads its rows.

## For devalbo, at its interview

- How an entry is given: options on `sliks tx`, or a small file beside the text. cl-albo1 would take the file for anything with findings.
- Whether a message that reads like a hand-off, with no entry, is let through with a line asking, or refused. cl-albo1 would let it through.
- Whether the messages sent by hand with entries, from today, are read in as rows once it's built.
- Every new field, read one by one, since it changes what's stored.

## Waits on

slice-033a, for `sentence`. What `slice approve` writes is slice-002c's, and a landing's rows are slice-003b's: who writes which row is settled with those two before this is built.

**A subslice needs none of that:** [our history sorted by the same form, and drawn](../slice-035a/plan-draft.md).

## The story so far

- **2026-12-22:** Asked for by devalbo; drafted by cl-albo1. The entries are written by hand from the same day, so the design can start from real ones.
