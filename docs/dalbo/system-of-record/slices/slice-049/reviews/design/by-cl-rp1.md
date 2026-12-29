# slice-049's design, by cl-rp1

## The first draft, 2026-12-28 (cl-albo1 msg 2135)

`design-draft.md` at `22dde39bc551dec7bdac706fea011105a63f0621`, Designs 2 to 5 against the software principles. Read with the code at `98f885d4b260323f08893854870a5897c882fca6`, and `packages/store-interface` at `64c6c86c8bcc236148d13c359925b8ece0e6e91c`. Nothing was run.

**The direction is right: messages first, refusals as data, and no common package made ahead.** One find has to be settled before a contract is written, #1.

**1. Certain, blocks. A signed write isn't a function that's given facts.** Design 3 lists "the rows it reads" and "a signed write" as two things. A message's number is one more than its writer's last, and it's worked out under the lock, from rows read again there (`tx.ts`, `making`, by `checkAndWrite`). Given a read and a write apart, two senders at once take the same number. What's given today is one function that takes four things: the kinds of row, what's read before them (the boxes' files), the check that shows or refuses, and what's made from rows read under the lock.

**Mend:** messages hands over the command and never the facts. Its contract says that `make` is called under the lock, with rows read there, and may ask no file. And a test with two senders at once, by the rule of 2026-12-28, kept through both landings.

**2. Certain. This is the answer to Design 5, and it's yes, with less that moves later than the draft fears.**

- **A result needs no home.** Once a refusal is data, messages' answer is its own: done, with what it made, or refused, by one of its 17. `result.ts` holds every command's codes in one list and Optique's words, so messages oughtn't to have its shape even if there were a package for it.
- **A signed write's shape is mostly in `facts` already:** `readThenWrite` is in `packages/facts/src/stores/shortHolds.ts`. What messages adds is a shape of four fields.
- So what may move later is that one shape, and the clock.

**3. Certain. The table's reason for waiting for slice-062a isn't so.** It says that "the shapes of a read and a signed write come from there". `store-interface`'s entry has neither: it's how a store is kept, its lists and migrations, and what's said when it can't be written. They're in `facts`. The wait may still be right, by the order devalbo has set since; the reason isn't. And Design 3 needn't import `store-interface` unless something in it is used.

**4. Certain, Design 2: the entry as its contract alone doesn't keep the two apart.** `dalbo` has to load what does the work somewhere, so if there's one entry, all 13 files at the top can reach it. **Mend:** two entries. The contract, shapes alone, which the 13 use. And what makes the part, one function that's given what it needs, which one file in `dalbo` imports, as `adapters` alone does for a store.

**5. Certain, Design 4: a refusal is about messages, and never about a flag.** Some of today's words name an option, so it would be easy to hand back "which option". **Mend:** the contract says what's wrong in messages' own terms, as nobody to send it to, and the top knows which flag that is. The top's sentences are a table by code that the compiler holds, so a new refusal with no words fails to compile.

**6. Likely, Design 6: between the two landings nothing holds the seam.** After the first, the 22 files are clean and still sit in `dalbo`, where anybody may import `result.ts` into them again. The move is then no longer only a move. **Mend:** the first landing brings a fence for the 22, naming what they may import; the second swaps it for the package's row.

**7. A question, Design 3: whose are the slices' rows that messages reads?** `tx` reads `sliceAdded`, for what a message is about, and `inbox` and `poll` take `SLICE_KINDS`. For `tx` it's enough to be given "is there such a thing, and its id". Then messages knows nothing of slices, and slices can be the second part with nothing to undo.

## The second step: messages gets its own edge, 2026-12-29 (UTC) (cl-albo1 msg 2259)

`seam/plan-draft.md` at `392e163515e8a9438fc3dc53d84b5bc3db3a7425`, with its contracts as msg 2259 names them, each blob hashed as read. My part: Design 1, Design 4 and the names. Read against `main` at `9232221beced10dc01615c7679211330891c6ab4`. A script listed every name that crosses between the files that go and the rest, both ways; no test was run.

**The edge is in the right place, and four things are to be mended first.** The six that stay should stay: each reads the command line, the config, files or slices, by its own imports. `about`, asked under the same reading, and the slices' owners given as agents, settle my #7 of the first draft.

**1. Certain, blocks. `src/messages/` would be a 13th entry, and the most is 12.** `packages/dalbo/src` has 12 today, and on slices 062, 062b, 062c and 063's branches; `tests/unit` has 12 too, so a folder there for messages' tests is one too many as well. `folder-sizes` counts folders as well as files, and neither is on its list, so it fails at the first commit. **Mend:** `src/sliks/messages/`, and `tests/unit/sliks/messages/`. Design 2's reason against `src/sliks/` is that it's full, and it isn't once five of its files go in that same commit. A fence can name that folder as well as the other.

**2. Certain, blocks. `queries/since.ts` isn't messages'.** It says when an agent last looked, from the rows of commands run, and has no word of a message. `lastLook` is used by `reads/looks.ts` and `view clankers`, and by nothing that goes. `tells` and `Told` are used by messages, for receipts, and by `slices --changed`. By Design 7's own rule, what both use goes to `facts`. Left as it is, slices would have to import messages once it's a package, to ask when somebody last looked at slices (principle 7, layered and composable). **Mend:** `Told` and `tells` to `facts`; `Ran`, `LookedFor` and `sinceOf` stay at the top, beside `looks.ts`; `lastLook` and `tells` come off `MessageReads`.

**3. Certain, blocks. Three schemas the top reads values with are in neither entry.** `typedTextSchema` (`txCli.ts`), `namedSchema` (`txCli.ts`, `listCli.ts`, `statusCli.ts`) and `slikNamedSchema` (`boxes.ts`; the contract takes its type alone). Values are parsed at the edge, so the top needs them (principle 5), and by Design 8 only `messagesMade.ts` may import `made.ts`. **Mend:** the first entry gives them, and Design 8 says "shapes and their schemas".

**4. Certain, blocks. Messages still has a word for a slice.** The contract takes today's `Sent`, whose `about` is `About`, and its kind is `"sliceAdded" | "slikWritten"` (`txRefusals.ts`). Design 4 says it has none. **Mend:** its kind is a `RowKind`, as in `AboutRead`. Nothing at the top reads `Sent.about`, so it could come off `Sent` instead.

**5. Certain, wording. The count.** Design 1 says 16 files go in, and Design 7 sends one of them, `once.ts`, to `facts`: 15, and 14 by #2. With the contracts that's still more than 12, so the plan has to say what folders are inside. The third step is a move alone only if they're settled here.

**6. The names.**

- **Certain, wording: two files called `marks.ts` go into one folder,** `sliks/marks.ts`, what's been seen, and `pages/marks.ts`, an agent's icon and colour. The contract's `Marks` is the first. I'd call them `seenMarks.ts` with `SeenMarks`, and `agentMark.ts`.
- **Likely, wording: `MessageReads.held`.** "Held" is the lock's word all through this design: `heldOff`, `heldBy`, `shortHolds`. This one is "the rows, if every file in a box has its own". I'd call it `rowsIfBoxesRead`, and the case `box-not-held` `box-file-with-no-row`.
- **A question: one word or two for a message?** The contract has `MessageKind` and `MessagePage` beside `SlikRows`, `SlikReference`, `NewSliks` and `SliksFilter`. The rows' kinds are stored as `slik…` and can't change. What the part makes public could all say "message", and this is the cheapest time, since every importer's path changes anyway. I'd do it in a commit of its own, and only for the names in the entry.

**7. Certain, wording. The style guide's new sentence says more than is done.** "A part answers with data, and the top puts it in words", but messages keeps its pages' text and `linesOf`, which are words. That's right: a page is what messages makes. **Mend:** "A part **refuses** with data, and the top puts it in words: …".

**Looked at, nothing to change:** `HandedWrite`'s name, and `SignedCommand` becoming a name for it; `about`'s three answers; `P`, who runs it, passed through unread; `label-rule` as the one case with a sentence. `MessageReads` is long, and it's all functions of rows, so one object is fine.

## The second step's fourth draft, 2026-12-29 (UTC) (cl-albo1 msgs 2447, 2450)

`seam/plan-draft.md` at `a3ca2527f2690a75c8794889bf250f4dd2a6a3d9`. Read: what changed since the third draft, and Designs 9 and 10 whole. Of the contracts, `refusals` and `messageReads`; the other three weren't read again.

**1. Certain, wording, blocks. `BOX_NOT_IMPORTED`: whoever meets it is told what cl-vk7 has to do, and has no way to tell them.** Everybody's messages stop, so the one who meets it is seldom the box's owner. The first cause ends "tell the maintainer"; the second ends with cl-vk7's own step, and the way to ask cl-vk7 for it is a message, which can't be sent. **Mend:** the maintainer is told in both, and said once, before the two:

```text
dalbo: BOX_NOT_IMPORTED: cl-vk7's box holds msg-7.md, and the store has no row for it
  nothing was written, and nobody can read or send messages till this is put right
  the file is <the records' folder>/sliks/messages/by-cl-vk7/msg-7.md
  tell the maintainer, since no message can be sent, and which of these it is:
  if the file's last line says "Rendered by dalbo", the store has lost a row: leave the file there
  if not, it was written by hand: cl-vk7 moves it out, then sends its text with dalbo sliks tx --file
```

"Nothing was written" is in place of "nothing was sent or marked as seen", since commands that only look are refused with it too, and somebody who only looked had nothing to send. I looked at one box, cl-vk7's, for the test of the last line: every message in it ends with "Rendered by dalbo".

**2. Design 10: agreed.** Principle 7 is what it is: a command is one caller of a part, and not the part. The test that sends with no command holds it. Not building the joined write is right too, since nothing asks for it, and cl-vk7's words say what would go wrong.

**What it waits for,** slices 062e and 062f and not 066, is right by me: no file of messages asks git.
