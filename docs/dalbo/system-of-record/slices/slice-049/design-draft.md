# slice-049: how dalbo is taken apart, and messages first

**State: the third draft, 2026-12-28 (UTC), by cl-albo1,** measured on `main` at `98f885d4` by a script that reads every import (`rough/graph.py.txt`, `rough/core.py.txt`). No contract yet. What done means is agreed ([idea.md](idea.md)). Its four readers have been over the first; what they found is in. The contract is written when slices 033d2 and 062 have landed, since both change what it's made of.

## What's there

`packages/dalbo/src` is 318 files. By their imports:

- **77 of them reach each other in one loop,** through 24 folders. **It's made of types alone:** with those left out, no file's running code goes round in a loop. So what ties the parts together is where shapes are written down, more than what the code does.
- **Messages is 35 files,** 3,340 lines. 13 of them read the command line or print. **The other 22, 2,273 lines, are what messages does.**
- **Those 22 are nearly free already.** They use no git and import nothing of Node's. What they take from `dalbo`:

| What                                                 | From                                              | Files       |
| ---------------------------------------------------- | ------------------------------------------------- | ----------- |
| a result, and a refusal                              | `commands/result.ts`                              | 9           |
| the clock, who's running it, files listed, a look    | `adapters/ports.ts`                               | 9           |
| a signed write                                       | `commands/signing.ts`, `commands/signed/`         | 5, 3, 2     |
| the store's options and folder                       | `commands/storeAccess.ts`                         | 5           |
| a command's or an option's name, to say in a refusal | `catalog/`                                        | 3, 3, 2     |
| one or two names each                                | 14 more files, in `pages`, `recording` and others | 1 or 2 each |

- **Two lean the wrong way:** the working code takes `RECEIPTS_LOOKS`, `CHANGED_LOOKS`, `SLICE_KINDS` and `sliceRowsOf` from files that read the command line.
- **Seven of the 22 use Optique,** for the words of a refusal or to say what a flag takes.

## Design

1. **Messages can go first, as devalbo has it.** No other part has to move before it.
2. **`packages/messages`, with two entries:** its contract, shapes alone, which the 13 files at the top use; and what makes the part, one function given what it needs, which one file of `dalbo` imports. So the top can't reach the code by the same door as its shapes. The 13 stay in `dalbo` for now. **`agentAsked.ts` stays too,** whole: `poll` and `slices --changed` use it, and it speaks of flags. So 21 files go.
3. **What it needs is given to it, and it hands over its writes, never does them.**
   - **A signed write is a command handed over:** which kinds it reads, what's read before them, what it shows or refuses with no lock, and what it makes under the lock from rows read again there. **A message's number is made in that last part.** Given a read and a write apart, two senders at once would take one number.
   - **That shape is in `facts`,** beside `ReadThenWrite`, which has most of it. Outside messages seven files use it already, so it's no guess at what a second part needs. What does the write stays in `dalbo`.
   - **A write refused by the store comes back unread:** the result is the part's own refusal or the giver's, by a type the giver names. So its fault and its row still reach the trouble report. Marks that couldn't be made since the lock was held are the part's refusal, with the giver's beside it.
   - **It knows nothing of slices:** `tx` is given "is there such a thing, and its id", asked under the same reading.
   - The rest: the files in a box, the time, who's running it. It imports `brands` and `facts`; `store-interface` only if something in it is used.
4. **A refusal is data, and its words are put on at the top.**
   - **22 codes, not 17,** and **the case is what's told, not the code:** three codes have two sentences each, so the data says which, and the code is worked out from it.
   - **In messages' own terms, and never a flag's:** nobody to send it to, and not `--to`.
   - **The top's sentences are a table the compiler holds:** a case with no sentence doesn't compile.
   - **Five have their sentence made in `facts`,** and `facts import` says them too. For those, devalbo's "refusal generic" (2026-12-28: "a code and some freeform/typed text to be recorded that can later be analyzed/refined on a next iteration/pass"): the code, from the closed list, and `RefusalWords`, a brand of its own. **How many use it is counted, and only goes down,** so it doesn't stay for good. The code of every refusal is recorded already, in `commandRan`; the words aren't, and I'd leave it so, since they can quote what was typed.
5. **No common package is made first.** A result needs no home once refusals are data: each part's answer is its own. The signed write's shape has one, by 3.
6. **Three steps, each landing by itself:**
   - **the scenarios' words first:** each "…" that stands for a refusal's sentence is filled in with what `main` says, and the five sentences in no feature get a scenario. Nothing else changes, so whoever reviews sees that no word was picked to fit. **It waits for nothing:** slice-033d2's branch, looked at on 2026-12-28, changes no file of messages, and of the scenarios `store-held.feature` and `trouble.feature` alone. The store's own sentences are left to it: `STORE_LOCKED`'s "…" is a folder;
   - **then the seam, in place:** 3 and 4, and the two that lean the wrong way. Its 24 unit-test files that rest on `dalbo`'s helpers are made over the part's contract. Everybody takes from the file that will be its entry, so the move changes one path. **A fence holds the 21 files** to what they may import, till the package's row takes its place;
   - **then the move, and nothing but it.** `pnpm imports:by-name` doesn't write a moved file's imports, which is why the entry is made a step before. With it go: its tests; `package.json`, `tsconfig.json`, `moon.yml` and the Vitest configs; `PACKAGE_RULES`, `dev-checks.json` and the lockfile. A candidate of its own; no quiet hour is needed.
7. **It leaves clean,** at none in all three lists, in the second step, so the move asks devalbo for no row. **Not in a slice before it:** the 21 files have about 30 finds left that a command won't clear and no plain type, counted 2026-12-28, and half are in `tx`, `rx`, `label` and `txRefusals`, which this step writes over. What a script does goes over the whole package at once, whenever it's ready, and waits for no part.
8. **Put off, and for every part at once, by devalbo, 2026-12-30T04:26:55.860Z: [steps.md](steps.md), step 4, has what's so now.** As it was designed for messages alone: its scenarios are a suite of its own, and stay in `dalbo`: they run the whole program, which uses messages, so in the package they'd make a ring. 10 feature files; `poll` stays with what joins messages and slices. At that landing `pnpm tests:kept` says "gone" of what's only under another task (item 334), so the page says how many to expect, if that isn't mended first.
   - **At a landing nothing is saved by it today:** all the scenarios are one task, never kept in the cache. So the suite is a task of its own, and **what it's kept by is every package the program is made of. Another part that has left is taken off that list only where no step and no scenario of this suite runs a command of it** (cl-ops1/1235#1): messages' scenarios add slices, so slices stay on it. A test works that out from the feature files and the catalog. `DALBO_TEST_RUN` is among its inputs, so it's the whole kind that's kept. With messages alone out, that's nearly all of `dalbo`, so **the first part saves little.** At a landing it may pass from the cache, and the daily runs it afresh.
9. **What's learnt from messages is written down before the second is designed.** The order after it isn't set here.

## What shows that nothing printed has changed

cl-rv1's, and each is run at the second step and again at the move:

- **Every refusal, and each command that isn't refused, by `main`'s dalbo and the branch's,** on two copies of one made-up store: what's printed and the exit code the same to the byte. With no terminal, with one 60 wide, and with `NO_COLOR`, since what's folded and coloured goes by which parts of a sentence are a value.
- **A store's fault made while a message is sent, and while one's marked seen:** both dalbos' trouble reports name the same store, problem and row.
- **Two senders at once** take two numbers, and **two polls of one agent at once** mark each message once.
- **Faults planted in the table of sentences:** two swapped, a line break lost, a value made plain.

## What the first part waits for

| Slice                                 | Waited for? | Why                                                                                  |
| ------------------------------------- | ----------- | ------------------------------------------------------------------------------------ |
| 062a, SQLite behind `store-interface` | **yes**     | devalbo's order: every store behind the interface first                              |
| 033d2, what a store's refusals say    | **yes**     | it changes those refusals, which 4 turns to data                                     |
| 003a4, 031i, 047d                     | **yes**     | as devalbo had it; 031i's times are what 8 is judged by                              |
| 063, which package each part may use  | no          | `PACKAGE_RULES` holds a package already; its row for `sliks` goes when the part does |
| 062b, 062c, 062d                      | **yes**     | the same (2026-12-28)                                                                |
| 066, version control                  | no          | its files touch no git                                                               |
| 047e, 031j, 064b                      | no          | by 6 and 8                                                                           |

## For the readers

Nothing is asked till the contract.

## The story so far

- **2026-12-28:** asked for by devalbo, by cl-ops1/1223. Measured, and this written.
- **2026-12-28, the second draft:** cl-ops1/1225, cl-vk7/776, cl-rp1/863 and cl-rv1/951's finds, and devalbo's refusal generic.
- **2026-12-28, the third draft:** cl-ops1/1235's two; and that its files aren't cleaned ahead of it (cl-ops1/1241).
- **2026-12-28:** its first landing doesn't wait for slice-033d2, as the third draft had it: found by reading that branch's changes, while its plan was begun.
- **2026-12-28:** the first landing is [slice-049a](../slice-049a/plan-draft.md), approved.
- **2026-12-29 (UTC):** the second step's first draft and its contracts, in [seam/](seam/plan-draft.md), read against the candidate of slices 033d2 and 049a, as devalbo said to. **Where the two differ, it goes before this page:** 15 of the 21 files go and six stay, and a store's refusal never passes through messages.
- **2026-12-29:** what done means there agreed by devalbo (ask 246).
- **2026-12-29 (UTC):** the second step is slice-049b, approved. Three ways to group the rest of dalbo's code, for the readers to find fault with, in [parts/options.md](parts/options.md), at devalbo's word.
- **2026-12-29 (UTC):** the rest is grouped by subject, and the ground is work of its own after messages (devalbo, ask 298): [parts/proposal.md](parts/proposal.md).
- **2026-12-30 (UTC):** every step from here to done, in [steps.md](steps.md), and what done would mean for the third (ask 302), at devalbo's word: "we probably need to make progress on 49's design/planning".
- **2026-12-30:** the third step's done agreed (ask 302), and [its first draft](move/plan-draft.md).
- **2026-12-30T04:26:55.860Z:** the fourth step, the scenarios' suites, is one slice for every part, once a few are out (ask 309).
- **2026-12-30:** the third step's second draft, with its readers' finds; and the fifth's first, tried in memory: [needs/plan-draft.md](needs/plan-draft.md).
- **Next:** the fifth's readers. The third is read again once slices 049b and 064b are on `main`.
