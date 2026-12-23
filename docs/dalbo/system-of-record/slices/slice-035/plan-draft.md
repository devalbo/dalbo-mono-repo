# slice-035: messages that say what they do, in fields dalbo checks

Branch `slice-035-message-entries`. Decided by devalbo.

Affects: `packages/dalbo`: six new kinds of row, so a `facts migrate`, and their data pages; `sliks tx`, the message pages, `poll`; the guide's messages page and templates

**State: drafted 2026-12-22, not approved yet.** It's slice-035 (`ahZ2Mxh-`), added 2026-12-22. Its questions are answered; the design signed off by cl-rp1, 2026-12-23. devalbo approves it with its contract.

## Why this slice

devalbo, 2026-12-22: "when a clanker sends a message, should i try to classify it early and use a template/data structure which makes capturing this info hard to screw up?", then "this can become its own slice". Before it, the same day: "an entry each time work is sent back, with the commit, a one-word reason for each finding, and whether it blocks. It should make the same entry when someone finds their own fault".

- **Our messages hold the facts in sentences.** Asked why slice-012d's work came back, four clankers could say, by reading; none could count. What was found is in [fields.md](../slice-034/fields.md), "Could the history be mined".
- **By hand from 2026-12-22:** the entries in [messages](../../../../guide/processes/messages.md), Sending 3. Nothing checks them, so a mistyped one is lost.

## Goal

A message carries what it does as fields dalbo checks as it's sent, its words made from them, and anything can count them after.

## Done when

- [ ] Each entry (`handed off`, `checked`, `tried`, `signed off`, `sent back`, `found myself`, `noticed`, `same`, `answered`, `withdrawn`) is given to `sliks tx` as data, and kept as rows.
- [ ] One given wrong is refused before anything is sent, naming what's wrong: a hash that isn't a commit, a reason not in the list, a finding that isn't there.
- [ ] The page shows each entry in words made from the row by one definition, which reads them back the same.
- [ ] A finding has one name for good, `<agent>/<N>#<n>`, taken wherever dalbo takes a reference, and shows everything said of it: who found it, each message naming it, its answer, and the backlog item it became (devalbo, 2026-12-22: "a message ID itself can become a shared reference").
- [ ] `sliks tx` prints each finding's full name as it sends, a line each, ready to copy: `cl-rp1/236#1 contract, blocks: …` (cl-rp1's msg 237, asked for by devalbo).
- [ ] A message sent to several gives each finding one name, and one answer settles it for all.
- [ ] A sign-off that waits never counts at a commit without the fix, nor on the word of anyone but the finding's finder or who it's for.
- [ ] Two findings said to be the `same` are counted as one, found by both.
- [ ] `poll` shows the findings sent back to you and not answered.
- [ ] Nothing that counts checks counts one that was `tried`.
- [ ] A read gives what came back for a slice, by reason and by who found it: the retro's table, as slice-033's has it, with nothing read from the words. The finder's reason is what's counted; one an answer disputes is listed.
- [ ] A message with no entries is sent as now.

## Design, so far

Changed 2026-12-23 after cl-rv1's and cl-vk7's feedback, from a day of writing them by hand (cl-rv1/360, cl-vk7/317).

1. **Entries, several a message or none,** beside free words. The sender gives them; dalbo never guesses one.
2. **The rows are the record, not the text** (cl-vk7/317). As a message is sent, its `## Entries` lines become rows and leave its text; its page writes them back from the rows. One definition writes and reads them, slice-033a's `sentence`. A line there that doesn't parse refuses the whole message.
3. **Six kinds of row,** below. **A finding comes one of three ways,** and each says whose work it's on: `sent back`, of work handed to you; `found myself`, of your own, refused on somebody else's; `noticed`, of another's that nobody handed you (cl-rp1/274#2: 10 of slice-033's 21 `found myself` weren't the maker's).
4. **These rows are the only record of an act,** whether a message or a command gave it. The older kinds for the same acts go (Waits on).
5. **`#1` is a finding of the message being sent,** so one found and fixed at once is `found myself` and `answered: #1 …` together.
6. **A finding has one name, whoever it's sent to** (cl-rp1/274#6: 42 of 150 written by hand have two or more). A send's entries are kept once, under its first number, and every copy's page shows that name; an answer to it is an answer for all.
   - **Two people settle a finding, for every use:** its finder and who it's for, the newest of their answers standing. Anybody else's is kept and shown, and settles nothing (cl-rp1/278#1).
   - **Superseding replaces only what no other message has named** (cl-rp1/274#5). A finding that's been answered, said to be the `same`, or waited on stays, and `sliks tx` lists each that stays and each that goes.
   - **To take one back,** its finder says `withdrawn: <finding>: <why>`. It keeps its name and stops counting.
   - **Two entries are joined only by `same`,** never because they look alike: a second round's findings on one head, and a check run again, are each their own (cl-rp1/274#7). A finding sent again in the same words is asked about: is it the `same`?
7. **`sliks tx --check` checks a message and sends nothing,** since one sent can't be taken back.
8. **The entries written by hand are read in first,** before anything is refused, or an answer to one of today's findings would name one that isn't there. One sent to several is joined under its first number. A field they never had, whose work or which slice, is kept as `not said`, never worked out.
9. **`checked` counts, `tried` doesn't.** devalbo, 2026-12-23, of a hand-off's checks that fail till the halves are joined: "i don't think these checks should really count to any metrics that matter since they're all dev type work". So a run made while the work is under way, a half's own among them, is `tried`, and says in words what came of it. `checked` is for a head others rely on: the halves joined, a parent, a candidate, `main`, a daily. It's `passed` or `failed`, nothing between. One kind of row, a field saying which; every count of passes, failures, times and flakes reads `checked` alone. **dalbo asks both ways** (cl-rp1/274#3): a `checked` on a half's own branch, and a `tried` on a head handed off as joined, a slice's own branch, a candidate or `main`, since a failure called `tried` there would be gone from the counts.
10. **A sign-off that waits counts only when it can't be wrong** (cl-rp1/274#4): signed off at `H`, `once` a finding, it counts when that's `fixed at` a commit with `H` in its history, said by who it's for or by its finder. It's then shown with both hashes, "signed off at `H`, once fixed at `F`", never as a sign-off of `F` alone, since dalbo can't say what else changed between. **`once` is refused on a blob,** which has no history to have a fix after it: sign the next version instead (cl-rp1/278#2). **Any other answer goes back to the signer,** in their `poll`, till they sign again.
11. **A check's own rows, once dalbo runs the checks** (`runStarted`, `runEnded`), **are the record of it** (cl-rp1/274#8). The entry then names the run and says nothing twice; till then its `run` is left out. What both have goes by one name and meaning, the cache's two fields first (cl-rp1/276). **Why it ran is one word from a short list,** `other` with a few words after it, so a count has somewhere to put them. A check run again with nothing changed needs no word: it's two `checked` with the same command, head and `with`, and the retro's read counts those (cl-rp1/278#3).
12. **New kinds of row, so a migration,** and a data page each.

## The fields

**For devalbo, one by one.** Every row also has its message, its place there, who and when, which dalbo fills in.

| Row      | Field                            | Holds                                                                                                                                                                         | Left out                            |
| -------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| hand-off | what                             | a slice, a half, a plan, a contract, a document                                                                                                                               | never                               |
|          | at                               | a full commit hash; or `blob` and its hash, for a file not committed yet                                                                                                      | never                               |
|          | branch                           | where it is                                                                                                                                                                   | dalbo says it found none            |
| check    | is                               | `checked`, which counts; or `tried`, work under way, which nothing counts                                                                                                     | never                               |
|          | command                          | as it was run                                                                                                                                                                 | never                               |
|          | came back                        | `passed` or `failed`, where `checked`; a few words, where `tried`                                                                                                             | never                               |
|          | at, with                         | the head, and the parent or `main` it had merged                                                                                                                              | `with` where there's none           |
|          | load                             | the machine's, as it began                                                                                                                                                    | `not kept`, never made up           |
|          | why it ran                       | one of `hand-off`, `joined`, `candidate`, `fix`, `target moved`, `daily`; or `other`, with a few words after it                                                               | never, where `checked`              |
|          | `cacheIgnored`, `savedByCacheMs` | whether the cache was ignored, and the time it saved, as `runStarted` and `runEnded` have them                                                                                | the time, `not kept`, never made up |
|          | run                              | dalbo's own row of the run                                                                                                                                                    | till dalbo runs the checks          |
| finding  | number                           | `#1`, for good, one name however many it's sent to                                                                                                                            | never                               |
|          | came as                          | `sent back`, `found myself` or `noticed`                                                                                                                                      | never                               |
|          | slice                            | the slice it's on: the entry's, or its own where that differs                                                                                                                 | where it's on none                  |
|          | maker                            | whose work: the hand-off's sender, or given                                                                                                                                   | never; `not said`, in those read in |
|          | on                               | what, at which hash, handed off in which message                                                                                                                              | the message, unless `sent back`     |
|          | reason                           | one word of the eight                                                                                                                                                         | never                               |
|          | holds                            | `blocks` or `rides`                                                                                                                                                           | never                               |
|          | for                              | who is to fix it                                                                                                                                                              | whoever made what it's on           |
|          | words                            | the finding, in a line                                                                                                                                                        | never                               |
| answer   | to                               | the finding                                                                                                                                                                   | never                               |
|          | state                            | `agreed`, not done yet; `fixed at <hash>`; `fixed, not committed`; `not done: <why>`; `is <reason>: <why>`; `placed: <slice or item>`; `withdrawn: <why>`, its finder's alone | never                               |
| same     | later, is                        | two findings that are one fault                                                                                                                                               | never                               |
| sign-off | what, at                         | as a hand-off's                                                                                                                                                               | never                               |
|          | once                             | the findings it waits on (Design 10)                                                                                                                                          | it counts at once                   |

**One check entry, a line a command,** where several ran on the same head: cl-vk7 wrote six lines with the same hash, parent and load in each.

As they'd be written:

```text
- handed off: slice-033b's build at bb64b6fa…, on slice-033b.implementation
- tried at bb64b6fa…, with slice-033a at a32c2b1c…, load 6.2
  - `pnpm check`: 21 scenarios wait on the checks' half, the rest passed
- checked at 2b168d3b…, for the candidate, load 5.1, cache ignored
  - `pnpm check --force`: passed
- found myself: slice-033b's build at bb64b6fa…
  - #1 code, blocks, for cl-ops1: the root through a link crashes the checkpoint
- noticed: slice-031b's contract at 994ae552…, by cl-albo1
  - #2 contract, rides: 44 imports, not 24
- answered: #1 agreed
- withdrawn: cl-rv1/359#3: it was my own old copy
- signed off: slice-033b at 2b168d3b…, once cl-rv1/359#2
```

(Hashes are shortened here; dalbo refuses a short one.)

**Refused, and nothing sent:** a short hash; `once` on a blob; one git hasn't got, or a blob given as a commit; a reason not in the list; a number used twice; a finding that isn't there; `fixed at` the commit it was found on; an entry that names nothing; `same` going round in a circle.

**Let by, with a line asking:** a `checked` on a half's own branch; a `tried` on a head others rely on; a finding given before in the same words. **Let by:** a load `not kept`; a blob not committed; an answer from someone it wasn't sent to; a slice or file dalbo doesn't know, with a line saying so; a reason that seems odd for the thing.

## The interview

**Answered, 2026-12-22 and 23:**

- **Entries written by hand before this is built** (ask 50): "Yes, read them in once (Recommended)". Each marked as read from a message's text; what doesn't parse is listed and left out.
- **A blocking finding not answered, as its slice is set landed** (ask 51): "List them, go on (Recommended)". `slice set` names each, and records the landing.
- **How an entry's given** (ask 48): "that makes sense", to both ways: the lines under `## Entries` in the message's file, as now, and `--entry "<the same line>"` for a short message, given again for each. One definition reads both.
- **The three wordings, 2026-12-23:** a sign-off that waits, `once <finding>`: "ok". A finding taken and not yet mended, `agreed`: "ok". A check that `failed as expected`: "i don't think these checks should really count to any metrics that matter since they're all dev type work", so it's gone, and Design 9 is in its place.
- **Those written by hand as `checked` on a half's own branch** are read in as `tried`.
- **A message with none** (ask 49): the same answer. dalbo never guesses from the words. `sliks tx` always prints what it recorded, and "no entries" when there are none.

## Waits on

**Nothing now** (2026-12-23): its rows are the one record of a hand-off and a sign-off, and slices 002c and 003b write the same rows by command (devalbo: "One record, two ways (Recommended)"). This slice goes first, and makes the rows for all three, so there's one migration. **What they add to it:**

- **A step** on `hand-off` and `sign-off`: a part and an act (slice-002c, Design 2), which slice-034's net reads as its transitions.
- **Ten kinds go,** made in slice-003a2a and never written: `planPartWritten`, `planApproved`, `workDone`, `workAccepted`, `mergeRequested`, `mergeReviewAsked`, `mergeReviewed`; `rowSettled`, whose work an answer does; `sliceWorkflowSet`, which was `workflows.json`'s; and `branchMergedIntoSlice`, since what was merged is read from git. `poll` reads the last two for a slice's changes, and stops (cl-rp1/285#5).
- **An answer can be `placed: <slice or backlog item>`,** with the finding's reason where it had none. It was `rowSettled`'s `moved-to-a-slice`.
- **A sign-off keeps two hashes,** the whole file's and its agreed sections' (slice-002c, Design 3).
- **A finding with no slice and no reason yet,** "not placed" (slice-003b, Design 6).
- **A landing's rows are slice-003c's,** not 003b's.

**A subslice needs none of that:** [our history sorted by the same form, and drawn](../slice-035a/plan-draft.md).

## The story so far

- **2026-12-22:** Asked for by devalbo; drafted by cl-albo1. The entries are written by hand from the same day, so the design can start from real ones.
- **2026-12-22:** the interview begun. Counted that evening: 116 messages with entries by hand, some 375 of them, 2 written wrong.
- **2026-12-23:** cl-rv1's and cl-vk7's feedback in, and the fields written out.
- **2026-12-23:** devalbo's answers on the three wordings; `tried` is new.
- **2026-12-23:** cl-rp1's review (msg 274), five that block and three that ride, all taken; with them the two fields cl-ops1 asked for (msg 273), in the runs' own names (cl-rp1/276).
- **2026-12-23:** cl-rp1 signs the design off (msg 278), three small riders taken.
- **2026-12-23:** slices 002c and 003b designed on these rows (devalbo's asks 53 to 60).
- **2026-12-23:** cl-rp1's review of the three together (msg 285): an answer can place a finding, and three more unused kinds go.
- **Next:** cl-rp1's second read; then one contract for the rows; then devalbo approves it with the design.
