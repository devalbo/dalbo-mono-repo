# slice-035: messages that say what they do, in fields dalbo checks

Branch `slice-035-message-entries`. Decided by devalbo.

Affects: `packages/dalbo`: six new kinds of row, so a `facts migrate`, and their data pages; `sliks tx`, the message pages, `poll`; the guide's messages page and templates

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

Changed 2026-12-23 after cl-rv1's and cl-vk7's feedback, from a day of writing them by hand (cl-rv1/360, cl-vk7/317).

1. **Entries, several a message or none,** beside free words. The sender gives them; dalbo never guesses one.
2. **The rows are the record, not the text** (cl-vk7/317). As a message is sent, its `## Entries` lines become rows and leave its text; its page writes them back from the rows. One definition writes and reads them, slice-033a's `sentence`. A line there that doesn't parse refuses the whole message.
3. **Six kinds of row,** below. `sent back` and `found myself` are one kind, a finding: who made it, and on whose work, says which.
4. **`workDone` isn't used,** though it's there: its part is `build` or `checks`, and we hand off plans, contracts and documents too. `workAccepted` and the merge rows are slices 002c's and 003b's to settle.
5. **`#1` is a finding of the message being sent,** so one found and fixed at once is `found myself` and `answered: #1 …` together.
6. **A message that supersedes another replaces its entries:** the older's stop counting, and `sliks tx` lists each it drops. The same agent, kind, thing and hash in two messages count once.
7. **`sliks tx --check` checks a message and sends nothing,** since one sent can't be taken back.
8. **The entries written by hand are read in first,** before anything is refused, or an answer to one of today's findings would name one that isn't there.
9. **New kinds of row, so a migration,** and a data page each.

## The fields

**For devalbo, one by one.** Every row also has its message, its place there, who and when, which dalbo fills in.

| Row      | Field     | Holds                                                                                                      | Left out                  |
| -------- | --------- | ---------------------------------------------------------------------------------------------------------- | ------------------------- |
| hand-off | what      | a slice, a half, a plan, a contract, a document                                                            | never                     |
|          | at        | a full commit hash; or `blob` and its hash, for a file not committed yet                                   | never                     |
|          | branch    | where it is                                                                                                | dalbo says it found none  |
| check    | command   | as it was run                                                                                              | never                     |
|          | came back | `passed`, `failed`, or `failed as expected: <why>`                                                         | never                     |
|          | at, with  | the head, and the parent or `main` it had merged                                                           | `with` where there's none |
|          | load      | the machine's, as it began                                                                                 | `not kept`, never made up |
| finding  | number    | `#1`, for good                                                                                             | never                     |
|          | on        | what, at which hash, handed off in which message                                                           | never                     |
|          | reason    | one word of the eight                                                                                      | never                     |
|          | holds     | `blocks` or `rides`                                                                                        | never                     |
|          | for       | who is to fix it                                                                                           | whoever made what it's on |
|          | words     | the finding, in a line                                                                                     | never                     |
| answer   | to        | the finding                                                                                                | never                     |
|          | state     | `agreed`, not done yet; `fixed at <hash>`; `fixed, not committed`; `not done: <why>`; `is <reason>: <why>` | never                     |
| same     | later, is | two findings that are one fault                                                                            | never                     |
| sign-off | what, at  | as a hand-off's                                                                                            | never                     |
|          | once      | the findings it waits on: it counts when they're all fixed                                                 | it counts at once         |

**One check entry, a line a command,** where several ran on the same head: cl-vk7 wrote six lines with the same hash, parent and load in each.

As they'd be written:

```text
- handed off: slice-033b's build at bb64b6fa…, on slice-033b.implementation
- checked at bb64b6fa…, with slice-033a at a32c2b1c…, load 6.2
  - `pnpm check`: failed as expected: 21 scenarios wait on the checks' half
  - `npx vitest run`: passed
- found myself: slice-033b's build at bb64b6fa…
  - #1 code, blocks, for cl-ops1: the root through a link crashes the checkpoint
- answered: #1 agreed
- signed off: slice-033b at 2b168d3b…, once cl-rv1/359#2
```

(Hashes are shortened here; dalbo refuses a short one.)

**Refused, and nothing sent:** a short hash; one git hasn't got, or a blob given as a commit; a reason not in the list; a number used twice; a finding that isn't there; `fixed at` the commit it was found on; an entry that names nothing; `same` going round in a circle.

**Let by:** a load `not kept`; a blob not committed; an answer from someone it wasn't sent to; a slice or file dalbo doesn't know, with a line saying so; a reason that seems odd for the thing.

## For devalbo, at its interview

- Every new field, read one by one, since it changes what's stored: the table above.

**Answered, 2026-12-22 and 23:**

- **Entries written by hand before this is built** (ask 50): "Yes, read them in once (Recommended)". Each marked as read from a message's text; what doesn't parse is listed and left out.
- **A blocking finding not answered, as its slice is set landed** (ask 51): "List them, go on (Recommended)". `slice set` names each, and records the landing.
- **How an entry's given** (ask 48): "that makes sense", to both ways: the lines under `## Entries` in the message's file, as now, and `--entry "<the same line>"` for a short message, given again for each. One definition reads both.
- **A message with none** (ask 49): the same answer. dalbo never guesses from the words. `sliks tx` always prints what it recorded, and "no entries" when there are none.

## Waits on

slice-033a, for `sentence`. What `slice approve` writes is slice-002c's, and a landing's rows are slice-003b's: who writes which row is settled with those two before this is built.

**A subslice needs none of that:** [our history sorted by the same form, and drawn](../slice-035a/plan-draft.md).

## The story so far

- **2026-12-22:** Asked for by devalbo; drafted by cl-albo1. The entries are written by hand from the same day, so the design can start from real ones.
- **2026-12-22:** the interview begun. Counted that evening: 116 messages with entries by hand, some 375 of them, 2 written wrong.
- **2026-12-23:** cl-rv1's and cl-vk7's feedback in, and the fields written out. Next: devalbo reads the fields; then cl-rp1's review.
