# slice-049b: messages gets its own edge, where it is

Branch `slice-049b-messages-edge`. Decided by devalbo.

Affects: `packages/facts`: a write that's handed over, and three small functions; `packages/dalbo`: messages' files, gathered in `src/sliks/messages/`, and what calls them; `oxlint.config.ts` and `packages/limits`: a fence and its test.

**State: the fourth draft, 2026-12-29 (UTC), by cl-albo1, agreed by cl-vk7 (937), cl-rp1 (980), cl-ops1 (1451) and cl-rv1 (1067), with what each asked in it.** It takes the third's place, `reviews/third/`. **Read again on 2026-12-31 (UTC) against the candidate at `88fee10768590ed6203a6ad9c113979ab0757aef`,** with slices 062g, 062h, 057f, 049c, 064b and 057i in it: messages does all it did, only written otherwise, and the five contracts pass there. The second of slice-049's three steps for messages ([its design](../design-draft.md), 6). slice-049b (`LebJkge-`), a subslice of slice-049. What done means is agreed (devalbo, 2026-12-29: "yes", ask 246). **Approved, with its five contracts, its row of `PART_TABLE` and Design 9's words: devalbo, 2026-12-29T21:38:25.581Z: "yes" (ask 293).** Built once every slice that puts something behind an interface is done: 062e, 062f, 062g, 062h, 066 and 066a (devalbo, 2026-12-29T22:33:11.915Z: "i don't want 49 continuing until all interface/implementation stuff is squared away, though"). Slices 062g and 062h among them by devalbo, 2026-12-29T22:46:19.920Z: "yes" (ask 297). It's read again then, for what they change of what it rests on. No file of messages touches git: waiting for slices 066 and 066a is devalbo's order, and changes nothing in the design.

## Why this slice

slice-049 takes `dalbo` apart, messages first. This makes the edge between messages and the rest while its files stay in the package, so that the next step, making them a package, is a move and nothing else.

## Interview

- devalbo, 2026-12-27, of slice-049's definition of done: "yes", with its third and fourth: libraries can't import the top level, and every command behaves as it does today.
- devalbo, 2026-12-28, asked whether each part is cleaned as it moves out: "yes".
- devalbo, 2026-12-29, of what to read it against: "you can try assuming the candidate lands successfully and use its branch", "as a starting point".

- devalbo, 2026-12-29, of what done means: "why does it need 2 entry files? everything else seems good"; it doesn't, that was the design's choice, so the second point says what has to be so, with no number: "yes" (ask 246).

- devalbo, 2026-12-29: "do we have a "messages interface" so that other internal operations can leverage messages as well as the "dalbo commands" invocation via CLI?" This is it: Design 10.

## Goal

What messages does is in one folder that knows nothing of the command line, the store it's written to, or slices.

## Done when

- [ ] **Messages' working code is in one folder,** `packages/dalbo/src/sliks/messages/`, and imports `dalbo-brands`, `dalbo-facts` and zod alone. A check fails if it takes anything else.
- [ ] **The rest of dalbo uses messages only through what it makes public, and only one place in dalbo sets it up.** A check enforces both.
- [ ] **Each refusal leaves it as data,** and the words are put on by the top. One with no words doesn't compile.
- [ ] **Everything printed is the same, to the byte,** and so is every exit code, but for the refusals that name our own numbers (Design 9). They're reworded last, in a commit of their own.
- [ ] **The folder has no smell, no lint find and no plain type.**

## Design and contracts

### The subslices

This is one. A builder, a verifier and a reviewer, none of them another.

### The design

The contracts: [handedWrite](handedWrite.contract.ts), [refusals](refusals.contract.ts), [what messages reads](messageReads.contract.ts) and [what it writes](messages.contract.ts), and [saying](saying.contract.ts), the top's half.

1. **15 of the 21 files are messages', and six aren't.** The third draft had all 21 go. Read one by one, six are where messages meets something else, and they stay at the top:

   | Stays                            | Because it knows                                      |
   | -------------------------------- | ----------------------------------------------------- |
   | `poll/poll.ts`                   | messages and slices both: it's what joins them        |
   | `queries/changed.ts`             | slices alone: it's `slices --changed`                 |
   | `reads/looks.ts`, `pollWords.ts` | how a command line is read back, to say who looked    |
   | `poll/hook.ts`                   | Claude Code's prompt, and commands by name            |
   | `reads/boxes.ts`, its listing    | the config, and files. Its refusal goes with messages |

   `pages/marks.ts`, an agent's icon and colour, goes with the 15: messages' pages are all that use it. Two don't arrive: `once.ts` goes to `facts`, and `queries/since.ts` is split (7). So 14 files, about 1,600 lines.

2. **They're gathered into `src/sliks/messages/` first, in a commit of its own, nothing else in it,** and their tests into `tests/unit/sliks/messages/`. `src/` and `tests/unit/` are each at the most a folder may hold, 12; `src/sliks/` has room once five of its files go in that same commit. The third step is then that folder made a package. Inside it:

   | Folder     | Its files, by today's names                                                                |
   | ---------- | ------------------------------------------------------------------------------------------ |
   | at its top | the entry, `made.ts`, and the refusals                                                     |
   | `writing/` | `tx`, `txRefusals`, `label`, `rx`, and `marks` as `seenMarks`                              |
   | `reading/` | `imported`, `queries/lookups`, `queries/sliks`, `queries/views`, `views.contract`          |
   | `pages/`   | `pages/sliks`, `templates/sliks`, `templates/slikShapes`, and `pages/marks` as `agentMark` |

   **The list of whose each file is goes with them** (slice-049c, `packages/limits/src/partRules/subjects/holds.ts`): four paths there hold nothing after the move, `pages/sliks.ts`, `pages/templates/slikShapes.ts`, `pages/templates/sliks.ts` and `pages/marks.ts`, and `subject-uses` fails till each is off. The new folder needs no line, as `sliks` holds it. In the same commit.

   `slikShapes.ts` has three users outside those: `facts/storeHolding.contract.ts`, whose use goes with `BoxFiles`; and `boxes.ts` and `listCli.ts`, which take the entry's.

3. **A signed write is handed over, and never made by messages.** `HandedWrite` in `facts` has what `dalbo`'s `SignedCommand` has: the kinds it reads, what's read before, what's shown or refused with no lock, and what's made under it. `SignedCommand` becomes a name for it with `dalbo`'s refusal, so there's one shape and not two. **What it makes is one of its parts:** `HandedMade`, whose facts are never null, for `send` and `label`; `HandedMaybe` for `take`, which may find nothing new. `runSigned` takes `HandedMaybe` in place of `Made` or `Unmade`. **A message's number is made in `decide`, under the lock.**
   - **`dalbo` runs it, by `runHanded`,** through the `runSigned` there is, **or by `runHandedWritten`,** through `runWritten`.
   - **What only checks and makes is `checkedWrite`'s,** in `facts` beside `HandedWrite`: refused with no lock, and asked again under it. `send` and `label` use it, and so does `dalbo`'s own `checkAndWrite`.
   - A refusal of the store's never passes through messages, so its fault, its row and its `partly` reach the trouble report as they do now. That's simpler than the draft's result with two owners.
   - **Marks not made since the lock was held** are messages' refusal, `shown-not-marked`, with the store's own word of who had it, unread.
4. **It's given two things:** the files in the boxes; and what a message may be about that isn't a message. `about` says which kinds it reads, and is asked under the same reading: there, not there, or not a name of its form. So `tx --about slice-049` works, and messages has no word for a slice: `Sent` no longer says what it's about, which nobody read. `inbox --unread`'s owners of slices are given as agents.
5. **17 cases, for 19 of the 22 codes.** The other three are `agentAsked.ts`'s, which stays. Each case has what its sentence needs and names no flag. **Which is said first, where two things are wrong, is part of what's printed,** and stays as it is: for `tx`, the text, whom it's to, `--re` and `--supersedes`, `--about`, the box, the label; for `label`, the reference as typed, the label, the message, then the label's rules. The files in the boxes are given before the rows are read, as now, and judged after `about` is asked. `SaysOf` is the top's table, a row a case. **`label-rule` alone has a sentence in it,** made in `facts`, where `facts import` says it too; a test holds it to be the only one.
6. **Everything else is a function of rows:** no clock, no file, no environment. `messageReads` has them, for pages, `poll`, `view clankers` and the reads. **The entry gives schemas too,** the three the top reads values with: `typedTextSchema`, `namedSchema` and `messageNamedSchema`. **What's public says "message", never "slik",** in a commit of its own; the stored kinds keep their names.
7. **Three small functions go to `facts`,** since messages and the rest both use them: `timeSaid`, `ofKind` and `once`. **`Told` and `tells` go there too,** since receipts and `slices --changed` both use them; the rest of `since.ts`, when an agent last looked, has no word of a message, and stays at the top beside `looks.ts`. `shortHolds.ts` goes in a folder with `handedWrite`, as `stores/` has 12 entries already.
8. **The fence** is in `oxlint.config.ts`, beside the others: `src/sliks/messages/` may import nothing by `#src/` but its own folder, no Optique, no `node:*` and no other package of ours. A second, the other way: only `src/sliks/messagesMade.ts` imports `made.ts`, and the rest take the shapes alone. **Two files, so that a fence can go by the file and not by the name taken from it.** The first fence is on `tests/unit/sliks/messages/` too, which may take its own folder, the one it tests, and `shared-test/messages/`. **Messages' made-up rows, today's `queries/sliksRows.ts`, go to `packages/dalbo/shared-test/messages/`,** as tests that stay in `dalbo` use them (cl-vk7/973#3).

9. **The refusals that name our own numbers** (backlog item 379), last, each second line saying what can be done now:

   | Code                          | Its second line today                                      | Then                                              |
   | ----------------------------- | ---------------------------------------------------------- | ------------------------------------------------- |
   | `BOX_NOT_IMPORTED`            | its messages are imported first (slice-012f)               | the six lines below                               |
   | `REFERENCE_NOT_YET`, `label`  | a label on any other row waits on item 27: label a message | only a message can be labelled                    |
   | `REFERENCE_NOT_YET`, `tx`     | other references wait on item 27                           | a message can be about a slice or another message |
   | `label`'s help, not a refusal | …as cl-vk7/181: any other reference waits on item 27       | …as cl-vk7/181                                    |

   `BOX_NOT_IMPORTED` whole, for a file `msg-7.md` in cl-vk7's box:

   ```text
   dalbo: BOX_NOT_IMPORTED: cl-vk7's box holds msg-7.md, and the store has no row for it
     nothing was written, and nobody can read or send messages till this is put right
     the file is <the records' folder>/sliks/messages/by-cl-vk7/msg-7.md
     tell the maintainer, since no message can be sent, and which of these it is:
     if the file's last line says "Rendered by dalbo", the store has lost a row: leave the file there
     if not, it was written by hand: cl-vk7 moves it out, then sends its text with dalbo sliks tx --file
   ```

   Its first line is today's, whatever that is to the letter. **Read by somebody new** (cl-ops1/1310): whose move it is was clear; where the file is, and that everybody's messages stop, weren't, and are said now. The path is whole, and the top puts it in, since it lists the boxes: the case has no need of it. **The maintainer is told in both cases** (cl-rp1/980#1): whoever meets it is seldom the box's owner, and can't write to them. It says whose move it is, and what to do for each of the two causes: sending again a message whose row was lost would make a second one, with another number (cl-rv1/994#2, cl-rp1/913). **The by-hand half was followed** on a throwaway store: the file moved out and sent with `--file` took the next number, and arrived whole. The other half is followed as it's built.

   **The search that finds them all,** run again before the hand-off: `git grep -nE "(item [0-9]+|slice-[0-9]{3}[a-z0-9]*)" -- 'packages/*/src'`, less the comments. Of messages' own it finds these three refusals and `label`'s help, and nothing else.

   **The fourth of item 379's stays, "can't be read as AGENTS":** it's how every option of every command says a value is wrong, and `--help` has the word, `--to AGENTS`, with what it takes. Changed for `sliks tx` alone it'd be the odd one out; changed for all, it isn't messages' to do. Agreed with the plan.

10. **Anything in dalbo can use messages, and a command is only one of those that do.** `Messages` takes what's asked as values, prints nothing and knows no flag, so whoever has the store hands it the text, whom it's to and what it's about, and runs what comes back with `runHandedWritten`. Today `poll` and `view clankers` read messages from inside, and nothing but `sliks tx` sends one.
    - **A test sends one with no command:** no command line, nothing printed, and the message is there with the number after its writer's last.
    - **A message in the same write as another part's rows,** as a hand-off that sets a slice's state and tells its reviewer (slice-003b), can be had later with this contract as it is: two handed writes decided under one lock, by the same rows and the same time, their rows one after the other, and a refusal of either refusing both. Tried as types, in a throwaway. **It isn't built here,** since nothing needs it yet. **What it can't join is two writes where one decides by what the other writes** (cl-vk7/937#1): two sends by one writer would take one number, two labels by one agent on one message would both be let by, and two takes would mark a message twice. Whoever builds the joining refuses those, or has the second decide by the first's rows too.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `HandedWrite`, the entry and `made.ts`, the table of words, `runHanded`, two fences, `checkedWrite`. **Reworks:** `tx`, `rx`, `label`, `marks`, `txRefusals`, and the files that call them; `poll`, which takes its parts from `messageReads`. **Takes out:** Optique from messages; `BoxFiles` and `BoxFilesRefusal` from `facts/storeHolding.contract.ts`.
- **Tests:** messages' unit tests rest on the part's contract, with a given of their own, and no longer on `dalbo`'s whole context; their titles stay. What tests the words goes to the table's.
- **Crosses:** slice-062e, which takes a store's name out of commands, messages and pages: `src/sliks`, `src/pages` and `commands/signed/` among them; and slice-062f, which moves the stores together to a package. slices 062e, 062f, 062g, 062h, 066 and 066a come first. **slice-062f could be built beside this one** (cl-ops1/1451): no file of messages imports what it moves, and they'd meet in two imports of `commands/signed/` and a row each of `PART_TABLE`. Agreed where there's capacity, devalbo, 2026-12-29T21:13:49.587Z: "i don't care about order of build if there's capacity" (ask 292). slice-066 changes who asks git, and no file of messages: whichever lands second merges. slice-063's `PART_TABLE` gets a row for `src/sliks/messages/`, which devalbo approves with this. `subject-uses.approved.json`, slice-049c's, only goes down by it, by `pnpm lists:today`.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`: "**A part refuses with data, and the top puts it in words:** a refusal is a case, with what its sentence needs, never a sentence, a code or a flag. **A part that writes hands the write over,** as a `HandedWrite`, and whoever has the store runs it." `packages/dalbo/README.md`: what's in `src/sliks/messages/`, and "**To send a message from inside dalbo, use `Messages`, and never `sliks tx`'s own code.**" `commands.md`: the lines of Design 9, where it has them.

## Implementation steps

1. The files gathered, and what goes to `facts` moved: moves alone, a commit each. Then the public names.
2. `HandedWrite` and `checkedWrite`, and `SignedCommand` a name for the first.
3. The refusals as data, and the table: `label`, then `tx`, then `rx`.
4. What's given, `messageReads`, and those who call them.
5. The two fences, and the folder's smells, lint and plain types to none.
6. **The lines of Design 9** (devalbo, through cl-ops1/1289: they wait for this step), last, in a commit of their own. It's the one change to what's printed, and it's made once the comparison with the old dalbo has passed. On `main` the two are one commit, which is enough: they're seen apart on the slice's branch.
7. The docs.

## Validation

- **Every refusal, and each command that isn't refused, by `main`'s dalbo and the branch's,** on two copies of one made-up store: what's printed and the exit code compared to the byte. Each at three: no terminal; a terminal 60 wide, **in colour,** since a value put in as plain text reads the same without it; and `NO_COLOR`.
- **And what each writes, not only what it prints** (cl-rv1/1067#1), since a row with a wrong `about`, or a mark with a wrong time, prints as a right one does: after each command, the rows it added, the page, and the pending file, with ids and times taken out.
- **One send, one label and one poll on each of the seven kinds of store** (cl-rv1/1067#2), as `sliks tx` says one thing where the store has pages and another where it has none, and names the stores it wrote to. The refusals are on one kind.
- **The old side is a commit,** the one of `main` that the branch last merged, named in the hand-off (cl-rv1/1067#3): slice-062f may land while this is built. cl-rv1's script for slice-062e, which has the seven kinds, the exit codes, the trouble reports and the pending file, is what to start from; the rows and the terminals are to be added.
- **Each two neighbours of the order in Design 5, wrong at once,** by both dalbos: for `tx`, the text with whom it's to, whom it's to with a reference, a reference with `--about`, `--about` with a box, and a box with the label; for `label`, a label not listed on a message that isn't there, and a message not there with a rule broken. Those two, and `tx`'s last three, are in no scenario today, so each becomes one.
- **slice-049a's scenarios pass unchanged,** till the last commit, which changes the lines of Design 9 and no other: LABEL-05, LABEL-06g, the box's in `poll` and `sliks-tx`, and `sliks-tx`'s any other reference.
- **Two sends by one writer at once** take two numbers; **two polls of one agent at once** mark each message once. Whole dalbos, on a throwaway store.
- **A store's fault made while a message is sent, and one while it's marked:** both dalbos' trouble reports are the same whole, but for times and ids, with `writing` and the exit code. At three moments each: a write refused, SQLite's COMMIT failing once the others have the rows, and a store failing as it closes.
- **A send and a label that are refused, with the lock held by another dalbo:** refused at once, and not `STORE_LOCKED`.
- **Faults planted, each caught:** two sentences swapped; a line break lost; a value made plain; the number made in `before`; the box judged before `about`; a case with no row in the table, which mustn't compile.
- **A message sent with no command,** by Design 10's test.
- **Messages' tests stand by themselves** (cl-rv1/1098, since a package can't use `dalbo`'s test helpers, and 36 of today's 37 test files reach `dalbo`'s own): the fence over them, with an import of `tests/helpers/` planted; and `src/sliks/messages/` at 100% by the tests in `tests/unit/sliks/messages/` alone, run by themselves.
- **None in the folder and in its tests, by all three lists,** `code-smells` and `lint-counts` too, which hold a new package to none (cl-rp1/1013).
- **`subject-uses`** passes, with no pair higher than it was, and nothing that messages uses of another part left but by what stays at the top.
- **The fences:** an import of Optique, of `#src/commands/`, and of `dalbo-store-json`, each planted in `src/sliks/messages/`; and one of `made.ts` from a command: each refused.
- **Before the hand-off:** every static check, `pnpm quick`, `pnpm dead-code`, every test of `dalbo`, `facts` and `limits`, and the scenarios of every command of messages. Each title is there by `pnpm tests:kept`, or named.

## Timings

`DALBO_TIMINGS=1` on `poll --check` and `sliks tx`, before and after, on a copy of a store as large as ours, made up. Kept and shown at the hand-off; no limit is set.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29 (UTC):** drafted from slice-049's third design draft, against the candidate. A throwaway sketch of sending, of what's given, and of `runHanded` over today's `runSigned` compiled on it; nothing was run.
- **2026-12-29:** what done means agreed by devalbo, its second point with no number of files.
- **2026-12-29, the second draft:** cl-vk7/842's four, cl-rp1/911's eight and cl-ops1/1296's four. A throwaway sketch of `checkedWrite`, and of a send, a label and a poll run by the two runners, compiled; nothing was run. The first is in `reviews/first/`.
- **2026-12-29, the third draft:** cl-rv1/994's three, and cl-rp1/913's reading of the new sentences by somebody who hadn't seen them. The second is in `reviews/second/`.
- **2026-12-29, the fourth draft,** against the candidate with slice-062d: of messages' own files, only an import in `pages/sliks.ts` has changed since the third. `messages.contract.ts` is in two, what it reads and what it writes, and the lint's finds are cleared; `BOX_NOT_IMPORTED` says where the file is and who's stopped (cl-ops1/1310); and Design 10. The third is in `reviews/third/`.
- **2026-12-29:** cl-vk7 agrees (937), with Design 10's words on what can't be joined, which are in.
- **2026-12-29:** cl-rp1 signs off (980), once the maintainer is told in both cases of `BOX_NOT_IMPORTED`, which is in as they wrote it. cl-ops1 agrees (1451): the timing's words that read as a limit are out; its three people, and slice-062f's two, are named before either starts; and it could be built beside slice-062f, asked of devalbo.
- **2026-12-29:** cl-rv1 agrees (1067), once what's written is compared as well as what's printed, which is in, with its two others. slices 062d and 041 are on `main`.
- **2026-12-29T21:38:25.581Z:** approved by devalbo, with its contracts, and added as slice-049b. In cl-ops1's build queue.
- **2026-12-29:** it waits for slice-066 as well, by devalbo's word of 21:36:16.388Z, through cl-ops1 (1462). Nothing in the design changes.
- **2026-12-29:** it waits for slices 062f and 066a too, by devalbo's word of 22:33:11.915Z. Nothing in the design changes.
- **2026-12-29:** and for slices 062g and 062h, by devalbo's word of 22:46:19.920Z.
- **2026-12-29:** slices 057g, 057h and 057i are to land before it. devalbo, 2026-12-29T22:58:01.000Z: "ok, send those easy smell reduction slices to ops1 to include with next candidate".
- **2026-12-30 (UTC):** three checks more, and where messages' made-up rows go, found by cl-rv1 (1098), cl-vk7 (973) and cl-rp1 (1013) as they read the third step's draft. Nothing it does is changed; one comment of `messages.contract.ts` is put right. What was approved is in `reviews/approved/`.
- **2026-12-31 (UTC):** read against the candidate with all it waited for. One line of `handedWrite.needs.patch` put right, as slice-062h changed the line beside it (cl-ops1/1694); and slice-049c's list of whose each file is, which the move has to change. No contract is changed, nor anything it does.
- **2026-12-31 (UTC):** one type has another name: `Answered` of `handedWrite.contract.ts` is `AnsweredOrRefused`, since slice-057o put an `Answered` of another shape in `dalbo-version-control` (cl-vk7/1062). Its shape is the same, and nothing else is changed. What was approved is in `reviews/approved/`.
- **Next:** its build.
