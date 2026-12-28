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
