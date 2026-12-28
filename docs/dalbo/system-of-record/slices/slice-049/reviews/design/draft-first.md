# slice-049: how dalbo is taken apart, and messages first

**State: the first draft, 2026-12-28 (UTC), by cl-albo1,** measured on `main` at `98f885d4` by a script that reads every import (`rough/graph.py.txt`, `rough/core.py.txt`). No contract yet. What done means is agreed ([idea.md](idea.md)). For its readers to go against before a contract is written.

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
2. **`packages/messages`, its entry its contract** (devalbo's, of `store-interface`: contracts apart from implementations). The 22 files behind it. The 13 stay in `dalbo` for now, and are the top level's, which registers and routes.
3. **What it needs is given to it, and is a shape in its own contract:** the rows it reads; a signed write; the files in a box; the time; who's running it. `dalbo` gives them as it starts a command. It imports `brands`, `facts` and `store-interface`, and `PACKAGE_RULES` has its row, so `dalbo` can't be imported back.
4. **A refusal is data, and its words are put on at the top.** The 22 give 17 codes. Each comes back as its code with what it's about, and `dalbo` makes the sentence, in the same words as today: the scenarios say so. That's how the part comes to know nothing of Optique or of an option's name.
5. **No common package is made first.** `result.ts`, `signing.ts` and the ports are what every part will want, and making a home for them before there's a second part would be a guess at what it needs. The second part shows what two of them share, and that's moved then. **The cost:** messages' contract has a few shapes that move later.
6. **Two steps, each landing by itself,** so nothing is left half moved:
   - **first, in place:** the seam of 3, the refusals of 4, and the two that lean the wrong way. No file moves, so whoever's in the same files merges as always;
   - **then the move,** and nothing but it: `git mv` and `pnpm imports:by-name`. It's made from `main` on the day it lands, and takes a quiet hour rather than a week's branch. **So slice-064b isn't waited for.**
7. **Each part is cleaned in its first step,** by hand, for what only reading can do. What a script does goes over the whole package at once, whenever it's ready, and waits for no part. By `naked-types.approved.json` two of messages' files have rows, 13 plain types in all.
8. **Its scenarios are a suite of its own,** made with the move: 10 feature files. `poll` is the largest, and shows slices as well as messages, so it stays with what joins the two till slices is a part. How long the suite takes is said against slice-031i's times.
9. **What's learnt from messages is written down before the second is designed.** The order after it isn't set here.

## What the first part waits for

| Slice                                 | Waited for? | Why                                                                                       |
| ------------------------------------- | ----------- | ----------------------------------------------------------------------------------------- |
| 062a, SQLite behind `store-interface` | **yes**     | the shapes of a read and a signed write come from there                                   |
| 033d2, what a store's refusals say    | **yes**     | it changes those refusals, which 4 turns to data                                          |
| 003a4, 031i, 047d                     | **yes**     | as devalbo had it; 031i's times are what 8 is judged by                                   |
| 063, which package each part may use  | no          | `PACKAGE_RULES` holds a package already; its row for `sliks` goes when the part does      |
| 062b, 062c, 066 (version control)     | no          | the 22 touch no git. One file has a name from the JSON store's package: moved in step one |
| 047e, 031j, 064b                      | no          | by 6 and 8                                                                                |

## For the readers

- **Is 5 right,** or is a home for results and signed writes worth making first? It's what I'm least sure of.
- **Is a signed write small enough to be given** as one function, with the shapes it takes from `facts`?
- **Which of the 17 refusals can't be told as data** without the words changing?
- **Whoever lands it:** is 6 what you'd want, two landings, the second made on its day?

## The story so far

- **2026-12-28:** asked for by devalbo, by cl-ops1/1223. Measured, and this written.
- **Next:** its readers; then the contract, and messages added as a subslice.
