# slice-035: messages that say what they do, in fields dalbo checks

Branch `slice-035-message-entries`. Decided by devalbo.

Affects: `packages/dalbo`: eleven new kinds of row, so a `facts migrate`, and their data pages; `sliks tx`, the message pages, `poll`; the guide's messages page and templates

**State: drafted 2026-12-22, approved 2026-12-23, by devalbo.** It's slice-035 (`ahZ2Mxh-`), added 2026-12-22. Its questions are answered; the design signed off by cl-rp1, 2026-12-23. **Approved again as revised, with its contract, 2026-12-23, by devalbo,** asked "Do you approve slice-035's revised design and contract, including message summaries, landing switched off with one migration at the end?": "yes". The plan at blob `a043244b23ec92f2e92e1da894f6104e27c360c7`; the contract's `contract.md` at `0f184473e0b78347edeac559306c9f11fa54947b`, `commands.md` at `ac5295e2987b1acc2bda2eaed653ff29e70699e9`, `summary.contract.ts` at `f1d07764ec0bbba10c992d354afc72b9cc5a53c7`. The switch-on is a go of its own, asked then.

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
- [ ] Landed off, dalbo does all it did, to the byte (ACT-59, 60).
- [ ] A sample migration of the shared store has come out clean, its rows counted, its pause timed, and gone back from (ACT-63).
- [ ] The shared store is migrated, and used for a day.
- [ ] The switch, the old way and `--awaited` are out of the code.
- [ ] Nothing that counts checks counts one that was `tried`.
- [ ] A read gives what came back for a slice, by reason and by who found it: the retro's table, as slice-033's has it, with nothing read from the words. The finder's reason is what's counted; one an answer disputes is listed.
- [ ] A message with no entries is sent as now.

## Design, so far

Changed 2026-12-23 after cl-rv1's and cl-vk7's feedback, from a day of writing them by hand (cl-rv1/360, cl-vk7/317).

1. **Entries, several a message or none,** beside free words. The sender gives them; dalbo never guesses one.
2. **The rows are the record, not the text** (cl-vk7/317). As a message is sent, its `## Entries` lines become rows and leave its text; its page writes them back from the rows. One definition writes and reads them, slice-033a's `sentence`. A line there that doesn't parse refuses the whole message.
3. **Nine kinds of row:** the six below, a message's summary (below), a hand-off taken back (slice-003b), and a finding a sign-off waits on, a row each. **A finding comes one of three ways,** and each says whose work it's on: `sent back`, of work handed to you; `found myself`, of your own, refused on somebody else's; `noticed`, of another's that nobody handed you (cl-rp1/274#2: 10 of slice-033's 21 `found myself` weren't the maker's).
4. **These rows are the only record of an act,** whether a message or a command gave it. The older kinds for the same acts go (Waits on).
5. **`#1` is a finding of the message being sent,** so one found and fixed at once is `found myself` and `answered: #1 …` together.
6. **A finding has one name, whoever it's sent to** (cl-rp1/274#6: 42 of 150 written by hand have two or more). A send's entries are kept once, under its first number, and every copy's page shows that name; an answer to it is an answer for all.
   - **Two people settle a finding, for every use:** its finder and who it's for, the newest of their answers standing. Anybody else's is kept and shown, and settles nothing (cl-rp1/278#1). **But one that's for nobody, anyone may place** (cl-rp1/294#3).
   - **One that blocks isn't closed by whoever it blocks saying no** (cl-rv1/374#4): disputed, or `not done`, it's the finder's turn, and stays open till they agree or it's fixed. Placed by them, the same (cl-rp1/295#2).
   - **Raised again after its fix,** and joined by `same`, it's open again (cl-rp1/294#2).
   - **Superseding replaces only what no other message has named** (cl-rp1/274#5). A finding that's been answered, said to be the `same`, or waited on stays, and `sliks tx` lists each that stays and each that goes.
   - **To take one back,** its finder says `withdrawn: <finding>: <why>`. It keeps its name and stops counting.
   - **Two entries are joined only by `same`,** never because they look alike: a second round's findings on one head, and a check run again, are each their own (cl-rp1/274#7). A finding sent again in the same words is asked about: is it the `same`?
7. **`sliks tx --check` checks a message and sends nothing,** since one sent can't be taken back.
8. **The entries written by hand are read in first,** before anything is refused, or an answer to one of today's findings would name one that isn't there. One sent to several is joined under its first number, known by its writer, its text and entries, and the next number (cl-rp1/295#4). A field they never had, whose work or which slice, is kept as `not said`, never worked out.
9. **`checked` counts, `tried` doesn't.** devalbo, 2026-12-23, of a hand-off's checks that fail till the halves are joined: "i don't think these checks should really count to any metrics that matter since they're all dev type work". So a run made while the work is under way, a half's own among them, is `tried`, and says in words what came of it. `checked` is for a head others rely on: the halves joined, a parent, a candidate, `main`, a daily. It's `passed` or `failed`, nothing between. One kind of row, a field saying which; every count of passes, failures, times and flakes reads `checked` alone. **dalbo asks both ways** (cl-rp1/274#3): a `checked` on a half's own branch, and a `tried` on a head handed off as joined, a slice's own branch, a candidate or `main`, since a failure called `tried` there would be gone from the counts.
10. **A sign-off that waits counts only when it can't be wrong** (cl-rp1/274#4): signed off at `H`, `once` a finding, it counts when that's `fixed at` a commit with `H` in its history, said by who it's for or by its finder. It's then shown with both hashes, "signed off at `H`, once fixed at `F`", never as a sign-off of `F` alone, since dalbo can't say what else changed between. **A text may be signed `once` too** (cl-rv1/378#3; refused till then, cl-rp1/278#2): it counts when the finding is `fixed at blob <blob>` and a newer hand-off of the part has that blob in it. **Any other answer goes back to the signer,** in their `poll`, till they sign again.
11. **A check's own rows, once dalbo runs the checks** (`runStarted`, `runEnded`), **are the record of it** (cl-rp1/274#8). The entry then names the run and says nothing twice; till then its `run` is left out. What both have goes by one name and meaning, the cache's two fields first (cl-rp1/276). **Why it ran is one word from a short list,** `other` with a few words after it, so a count has somewhere to put them. A check run again with nothing changed needs no word: it's two `checked` with the same command, head and `with`, and the retro's read counts those (cl-rp1/278#3).
12. **New kinds of row, so a migration,** and a data page each.
13. **Whose turn it is, worked out from the acts** and kept nowhere: the [contract](contract/contract.md), "Whose turn it is". A hand-off says whom it's `for`; everything else it needs was here. **Added after the approval, so devalbo approves it again.**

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

As they'd be written, by the [contract](contract/contract.md)'s definitions:

```text
- handed off: slice-033b build at bb64b6fa…, on slice-033b.implementation
- tried: slice-033b at bb64b6fa…, with a32c2b1c…, load 6.2
  - `pnpm check`: 21 scenarios wait on the checks' half, the rest passed
- checked: slice-033b at 2b168d3b…, with f125945f…, load 5.1, cache ignored, for candidate
  - `pnpm check --force`: passed
- noticed: slice-033b build at bb64b6fa…, by cl-vk7
  - #1 code, blocks, for cl-ops1: the root through a link crashes the checkpoint
- noticed: slice-031b contract, docs/…/contract.md at blob 994ae552…, by cl-albo1
  - #2 contract, rides: 44 imports, not 24
- answered: #1 agreed
- withdrawn: cl-rv1/359#3: it was my own old copy
- signed off: slice-033b joined at 2b168d3b…, once cl-rv1/359#2
```

(Hashes are shortened here; dalbo refuses a short one.)

**Refused, and nothing sent:** a short hash; one git hasn't got, or a blob given as a commit; a reason not in the list; a number used twice; a finding that isn't there; `fixed at` the commit it was found on; an entry that names nothing; `same` going round in a circle.

**Let by, with a line asking:** a `checked` on a half's own branch; a `tried` on a head others rely on; a finding given before in the same words. **Let by:** a load `not kept`; a blob not committed; an answer from someone it wasn't sent to; a slice or file dalbo doesn't know, with a line saying so; a reason that seems odd for the thing.

## The interview

**Answered, 2026-12-22 and 23:**

- **Entries written by hand before this is built** (ask 50): "Yes, read them in once (Recommended)". Each marked as read from a message's text; what doesn't parse is listed and left out.
- **A blocking finding not answered, as its slice is set landed** (ask 51): "List them, go on (Recommended)". `slice set` names each, and records the landing.
- **How an entry's given** (ask 48): "that makes sense", to both ways: the lines under `## Entries` in the message's file, as now, and `--entry "<the same line>"` for a short message, given again for each. One definition reads both.
- **The three wordings, 2026-12-23:** a sign-off that waits, `once <finding>`: "ok". A finding taken and not yet mended, `agreed`: "ok". A check that `failed as expected`: "i don't think these checks should really count to any metrics that matter since they're all dev type work", so it's gone, and Design 9 is in its place.
- **Those written by hand as `checked` are all read in as `checked`:** which were on a half's own branch isn't in the message, and most of those branches are gone. The review says how many (cl-vk7/364#2).
- **A message with none** (ask 49): the same answer. dalbo never guesses from the words. `sliks tx` always prints what it recorded, and "no entries" when there are none.

## A message's summary

devalbo, 2026-12-23: "i think the generic message should let optional summary be added (and if it's not there, it can be retroactively inferred from message content itself)". Today every list shows a message's first line, which may be a paragraph.

- **`sliks tx --summary "<one line>"`,** never required, on a message with entries or without. **It's short free text, a type of its own, `MessageSummaryFreeText`:** one line, 200 characters at most, read by people and never decided by (devalbo, 2026-12-23: "summary should be short form free text"; then, of its name, "how about MessageSummaryFreeText since there could be other types of summaries sometime/somewhere").
- **One with none can be given one later,** `sliks summarize <agent>/<N> "<one line>"`, by anyone who has read it. It's kept as `inferred`, signed by who made it, and the message itself never changes.
- **dalbo doesn't infer it:** a clanker does, and dalbo keeps it. So reading old messages costs a clanker's tokens, and is done for those somebody needs, or all of them on devalbo's word. The migration makes none.
- **What a list shows,** where the text isn't there: the writer's; else the newest inferred, marked with who made it, `(inferred by cl-vk7)`; else the first line, as now. In `sliks`, `inbox`, `owed`, and the lists on the box pages. Of two inferred at one moment, the greater row id's (cl-rv1/422#1, cl-rp1/392#3).
- **Where the message is whole, its text is whole:** `poll`, `sliks rx` and the message's own page show every line of it, the first too, and the summary above it where there is one. A summary never takes the first line's place there, or whoever it's for would never see it (cl-rp1/392#1).
- **One given later writes again** the message's page, its writer's page to each agent it went to, and the inbox of each who has seen it, and no other (cl-ops1/338#1, cl-vk7/368#2). The message's text and id don't change.
- **Refused, at `--summary` and `summarize` both:** words that begin as an entry does, by the entries' own list, since a person would take it for one (cl-rp1/392#2); and what the secrets scan refuses in a text. A row marked `writer` whose author isn't the message's is refused where rows are read in (cl-rv1/422#2).
- **Nothing is done on a summary alone:** a message is read before it's answered, accepted or acted on. A line for `processes/messages.md`, Receiving, in slice-035c (cl-rp1/392#4).
- **Whether a clanker runs `sliks summarize` itself** is devalbo's to say, as it's a write that `AGENTS.md` doesn't name (cl-vk7/368#3), and is asked when it's built: "ask me about sliks summarize when it's built... i am inclined to say yes" (devalbo, 2026-12-23; ask 14, `backlogs/for-devalbo/from-cl-vk7.md`).
- **A summary is never counted as anything:** no approval, answer or finding is read from one.
- **Its row is in slice-035b,** in the same migration; its commands in slice-035c. While it's off, both are refused, `ENTRIES_OFF`.

## How it lands: switched off, tried, then on

devalbo, 2026-12-23, to cl-ops1 (318): "about slice 35, i want to use feature flags for how records land so that we can build feature, test, do sample migrations, then run migration and close out slice... does that make sense?" The flag and the order are devalbo's; how, cl-albo1's.

1. **The store is the switch.** A store without this slice's migration is worked as now, off; one with it, the new way, on. There's no setting, which could disagree with the store or differ between clankers.
2. **The migration waits in a folder of its own,** beside `migrations/` (cl-vk7/361#1, tried). So what runs that whole folder never meets it: a new store, a plain `facts migrate`. A new store is off. A lost file put back by `facts copy` is as the stores beside it, off or on. **A store made by `facts import` is as its zip was,** since it never has another beside it, and an export says its own store's version and not the newest dalbo knows (cl-rv1/414#1). When the switch goes, it moves into `migrations/`, name and all, and a store still off then is brought on by a plain `facts migrate`.
3. **`facts migrate --awaited` is the one thing that turns it on, and it reads the old entries in as it does.** It goes the way a migration that rewrites rows goes today: the first run changes nothing, and writes `review.md`, how many of each form and each one left out, with its hash; then `--awaited --reviewed <hash>`, a store a run. So there's no command apart to read them in, no moment when the store is on and they aren't there, and devalbo reads what will be done before it's done (cl-rv1/414#2). A dalbo that isn't released is refused on a shared store that lacks it, and its `--awaited` too, so this slice's own branch is kept off as today (cl-rp1/369#4).
4. **Its name is the newest, always.** SQLite keeps migrations in the order they ran, and dalbo refuses every command where that isn't the order of their names (cl-vk7/361#2, tried). So a unit test fails if a name in `migrations/` comes after it. Another slice's migration that lands meanwhile has this one named again. **From the first sample till the switch is out, no other migration lands.** slice-020 has none; slice-037 has one, and comes after.
5. **Off, everything's as now, to the byte:** what's sent, kept, shown and polled, **and each store's own tables.** Evolu makes every table it's told of as it opens, so off it's opened with today's (cl-rp1/369#1). There are two sets of kinds, and the judged store says which; the eleven are reached only by a handle a store gives when it's on, so anything else doesn't compile. One thing works either way, since it writes nothing: `sliks tx --check`.
6. **Two faults of today's are mended first, in slice-035b,** since this migration would meet them:
   - **Backlog item 214:** a command judges the store, waits for the lock, and writes by what it judged. It looks again once it has the lock, for every set of stores and not the JSON store alone, and is refused if the store has changed, off to on too.
   - **Backlog item 204:** a write goes into SQLite's old file as it's moved aside.
7. **The order:**
   - **Built as two subslices, both landed off:** slice-035b, the two faults, the rows, the migration, the workflows and the switch; then slice-035c, the entries, the pages, `poll`, and the old entries read in.
   - **Tried on,** in scratch stores: every case, both ways.
   - **Going back is written,** `going-back.md` in this folder, by cl-ops1, read by cl-rp1, before the first sample.
   - **Sample migrations,** on copies of the shared store, till one comes out clean: each kind's rows counted before and after, every old entry read in or listed, the three stores alike, the pause timed, and gone back from.
   - **The migration, once,** by cl-ops1's run sheet, made from the last sample. Each clanker says it's stopped, and every open branch has merged `main`, since an older dalbo refuses the store after. Then: the checkpoint; the backup; the count; `--awaited`; its review read by devalbo; `--reviewed <hash>`, each store; the count again. The old kinds are as they were just before, and the new are what the reading in says it made. devalbo runs it, or says go.
   - **Then looked at by reads that write nothing,** `slices` and `sliks`, never `poll`. **Nobody's polled till devalbo has seen the counts and says it's good:** till then, going back costs nothing.
   - **Used for a day or so.** Then the switch, the old way and `--awaited` are taken out, and the slice is closed. What reads the old entries in is part of the migration and stays with it, so another repo's store has it by a plain `facts migrate`.
8. **There's no switching off again.** Once new rows are written, back means the backup, and every message, label, seen mark and state since is lost: listed for devalbo first, from the JSON store's logs. What the backup is, and each step back, is [going-back.md](going-back.md), cl-ops1's, and nowhere else. **A sample is never run on a copied store as it is:** its config names the real `records` by its whole path, so its JSON store's root is changed first, or it writes in the real logs (cl-ops1/323#1).

9. **Slices 002c and 003b wait till it's on and the switch is out.** They write these rows by command, so built sooner they'd each need both ways as well. Their designs don't change.

## The subslices

By the guide's planning 1.4, 2026-12-24 (UTC).

| Subslice   | What you get                                                                                   | How it's verified                                                     | Who signs                   | Waits for          |
| ---------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------- | ------------------ |
| slice-035a | our message history sorted by the same form, and drawn                                         | devalbo looks at it                                                   | devalbo                     | slice-035c's forms |
| slice-035b | where the new records are kept, and the switch, landed off                                     | unit tests and scenarios: off, nothing differs from today to the byte | the verifier and a reviewer | slice-043          |
| slice-035c | entries, answers, whose turn it is, and `poll`, landed off                                     | scenarios, each both ways, on scratch stores                          | the verifier and a reviewer | slice-035b         |
| slice-035d | turned on: the samples, the migration once, and the switch taken out after ("How it lands", 7) | the shared store's rows counted before and after                      | cl-rp1, then devalbo        | slice-035c         |

The last is signed by itself, so it's a subslice, by devalbo's word, 2026-12-24: "Yes, its own subslice (Recommended)". It's slice-035d `wUO6miXr`.

## Waits on

**No other slice, looked at again 2026-12-23 for devalbo:** it uses nothing of slice-020's, nor of slice-002e's first part. Those two were put before it as an order, 002e by devalbo ("yes, quick check, then installability"). Its migration is tried on copies of the shared store, so it needs no canned project.

**Nothing now** (2026-12-23): its rows are the one record of a hand-off and a sign-off, and slices 002c and 003b write the same rows by command (devalbo: "One record, two ways (Recommended)"). This slice goes first, and makes the rows for all three, so there's one migration. **What they add to it:**

- **A step** on `hand-off` and `sign-off`: a part and an act (slice-002c, Design 2), which slice-034's net reads as its transitions.
- **Nine kinds go,** made in slice-003a2a and never written: `planPartWritten`, `planApproved`, `workDone`, `workAccepted`, `mergeRequested`, `mergeReviewAsked`, `mergeReviewed`; `rowSettled`, whose work an answer does; and `branchMergedIntoSlice`, since what was merged is read from git. `poll` reads the last two for a slice's changes, and stops (cl-rp1/285#5).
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
- **2026-12-23:** the [contract](contract/contract.md) written, for this slice, 002c and 003b, and its code typechecked. Found writing it: `candidateIncluded` named a kind that goes, so it names a hand-off; and a contract is several files, so a part's hand-off is a row a file.
- **2026-12-23:** the contract sent back by cl-rp1 (msg 294) and cl-rv1 (msg 374), 22 findings, all taken, and it's revised: every command's options and words are in [commands.md](contract/commands.md), and the old entries' forms have a file.
- **2026-12-23:** its second reading, by cl-rp1 (msg 295) and cl-rv1 (msg 376): 18 more, 7 that block, all taken. cl-rp1 agrees once they're in. The old forms read all 635 heads there are, but 15 left out by rule.
- **2026-12-23:** devalbo, walked through the three: "get feedback from clankers before i go through approval". Asked of cl-ops1, cl-rv1, cl-rp1 and cl-vk7, each to try it on a real piece of their own work.
- **2026-12-23:** cl-rp1/298, cl-rv1/377 and cl-rv1/378, all taken: `fixed at blob`, so a text's fault is settled before a checkpoint; `once` for a text, which Design 10 had refused; and what the two found of a slice with parts, in slice-002c. cl-rv1's feedback is in.
- **2026-12-23:** devalbo: "wait for full vk7 answer, even if it rushed response". Nothing is put to them till cl-vk7's whole answer is in.
- **2026-12-23:** cl-ops1's feedback (msg 287) and cl-rp1's (msg 299), each on real work, eleven findings, all taken. **Three of three apart found the same fault,** that a text not committed couldn't be called fixed. **Left for devalbo:** cl-rp1 would leave out reading in the old hand-offs, sign-offs and checks, 176 of 635.
- **2026-12-23:** cl-ops1 (msg 288) and cl-rp1 (msg 300) would each approve it now, in devalbo's place; cl-rp1's "not yet" in msg 299 was of the text before. cl-rv1 had said it would with its first point mended and Design 11 taken (msg 378), and both are in. cl-vk7's whole answer is waited for.
- **2026-12-23:** cl-vk7's whole answer (msg 329), tried on slice-031b's own hand-off: it would approve, once the rule of what a sign-off carries over is narrowed. Its seven are all in, the contract's sixth version, on slice-031b's packages.
- **2026-12-23:** cl-rv1's yes stands with the stricter rule (msg 379), that section read alone.
- **2026-12-23:** **all four would approve it:** cl-vk7 signed the contract off (msg 330), its narrower rule tried on slice-031b's six commits that changed the plan alone; cl-rp1 signed it off again (msg 301); cl-ops1 (msg 288); cl-rv1 (msg 379).
- **2026-12-23:** devalbo (ask 64): "this is tracking well... i want this to be able to accommodate custom workflows via config", one config for now, holding our two sizes; and the old entries all read in. So the contract changes first: [the amendment](../slice-002c/workflows.amendment.md).
- **2026-12-23:** devalbo: "yes, right shape". The contract has workflows from a file in it now, the four's 27 findings taken.
- **2026-12-23:** cl-vk7 (msg 335): yes, once this slice brings the workflows file, its form and its reading (ACT-50, ACT-53). It does now.
- **2026-12-23:** cl-ops1 (msg 290) and cl-rv1 (msg 383): yes to the contract with the workflows, their six points in. cl-rp1's answer is still to come.
- **2026-12-23:** **all four approve the contract with the workflows in it:** cl-vk7 (msg 335), cl-ops1 (290), cl-rv1 (383), cl-rp1 (304).
- **2026-12-23:** **approved by devalbo, the design and the contract** (ask 64), of the four things walked through: "1 - yes, this is fine, but i'm also going to be OK to have you run the command on my behalf eventually; 2 - yes, and if workflow isn't supplied, it'd be good to (hopefully leverage Optique for this) ask me to pick one from a CLI menu; 3 - ok; 4 - yes".
- **2026-12-23:** devalbo: the quick check, then dalbo installed in a fresh project, before this.
- **2026-12-23:** **to be built in two parts** (devalbo, asked: "yes"; cl-ops1/316): first the rows, their migration and the workflows' file, landed alone; then the entries, `sliks tx` and the pages, with the old entries read in before anything's refused. The design and the contract stand. Each part is a subslice, added when its turn comes.
- **2026-12-23:** devalbo, through cl-ops1 (318): landed switched off, tried by sample migrations, then migrated, switched on and closed. "How it lands", four Done when lines, and ACT-59 to 63. **To be approved again,** since both were approved without it.
- **2026-12-23:** "How it lands" sent back by cl-ops1 (320, 322), cl-vk7 (361, 362) and cl-rp1 (369), nineteen in all, every one taken: the migration in a folder of its own, its name kept the newest, items 204 and 214 mended first, Evolu's tables, and going back written before the first sample.
- **2026-12-23:** devalbo: "no, ideas is separate from 35". This migration has this slice's rows alone: neither the checklist's (item 233) nor slice-037's, ideas, go in with it.
- **2026-12-23:** cl-vk7 agrees to how it lands (363). cl-rv1's last two (414) are in: an import is as its zip was, and `--awaited` reads the old entries in, by a review first.
- **2026-12-23:** how it lands signed off by cl-vk7 (364), cl-ops1 (323) and cl-rp1 (374), whose riders are in. `going-back.md` is written by cl-ops1 and signed off by cl-rp1, to be rehearsed. ACT-64 and 65 are seen failing before their fixes (devalbo, through cl-ops1/324).
- **2026-12-23:** devalbo, asked to approve how it lands: "i think the generic message should let optional summary be added (and if it's not there, it can be retroactively inferred from message content itself)". "A message's summary", a ninth kind, `summary.contract.ts`, ACT-67 and 68. Read by the four the same day (cl-rv1/422, cl-ops1/338, cl-vk7/368, cl-rp1/392), and theirs all taken in; cl-rp1's first was the one that blocked. Then approved with the rest.
- **2026-12-23:** approved again by devalbo, with "How it lands" and a message's summary, all four having signed it.
- **2026-12-24 (UTC):** its place, by devalbo: "After the bfg checks", slice-023's. It takes the place of ask 68's order.
- **Next:** devalbo's yes again to the design and contract, for whose turn it is, `reconciling`, the split, and what [slice-035e](../slice-035e/idea.md) changes; read against `main` first.
- **2026-12-24 (UTC):** its two parts are slices 035b and 035c, added by devalbo's "yes"; turning it on is found to be a third, not added yet.
- **2026-12-24 (UTC):** `reconciling` is a place, both halves handed off and not yet joined (devalbo: "do we have a reconciling state for roadmap? what are states that could be in that column?", then "yes"); and the turn rules mended for cl-rp1/463 and cl-rv1/452. Both to be read again by those two, then approved by devalbo.
- **2026-12-30 (UTC):** slice-035e added, by devalbo, 2026-12-30T23:50:14.155Z: what's owed is each request, till it's said to be done. It changes two things that are approved here, on its page; the contract isn't changed yet.
