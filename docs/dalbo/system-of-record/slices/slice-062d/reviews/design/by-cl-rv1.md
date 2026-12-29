# slice-062d's first draft, Designs 2 and 8, by cl-rv1

The plan at `7bae05cb3eaa511fe8c427af47056011da546284`, `guarantees.contract.ts` at `6705bc96ab608330fc4a4af436b0472f7653c8bb`, the scenarios at `34ebda2c8a75ff2c03291061a2418e80c8fbbbce`. By reading, against slice-033d2's head; nothing was run.

## Two in the list that a store of ours doesn't keep

- **#1: `rewritten-or-as-it-was`, "Old rows are all written again or none are".** Evolu keeps a database an author, and slice-062b's `rewritten` is "all or none in each database". Killed between two authors, one's rows are new and the other's old. What's true of all three: "Old rows are written again whole, and where that was stopped, the same asked again ends the same". That it's in each database goes in what it leaves out.
- **#2: `pages-follow`, "Once a write is done, each page it touches says what the facts say".** slice-062c's `PagesCameTo` has `left-for-the-next`: a page that can't be written refuses nothing, and is behind till the next write that has a page. Say so: "... or it's said to be behind, and the next write puts it right".

## Two that a command leans on, and aren't there

- **#3: a row kept as it was given.** `keep` is what `facts copy` and `facts import` are made of: a row brought from elsewhere has the id, the author and the time it had, and one that's there already is left alone. No guarantee says it, and neither command is named anywhere in the table. `kept-as-given`: "A fact brought from another store keeps its id, its author and its time, and one that's there already is left as it is". On every store, memory too.
- **#4: the same id in every store.** Each store works out a fact's id as it writes, and the trio tells whether its stores agree by comparing ids. Were one to differ, each write would read as `STORE_PARITY`. `one-id`: "The same fact by the same author has the same id in whichever store it's written". It's one store's promise, tried by the id itself, so it needs no stores together.

## One difference to say

- **#5: what's written under `exclusive`, whose body then throws.** SQLite undoes it, and the JSON store and Evolu keep it (`stores/store.ts`, at `exclusive`). It's no guarantee, and somebody who reads the page would think that it is. In `leftOut` of `refused-changes-nothing`: "a write that was done, in a command that then fails, is undone by SQLite alone".

## Design 8: how many places matters less than which

- **#6: three places chosen by time will nearly all be before or after the write,** as SQLite's is over in a few milliseconds. Then "at least one try leaves the write there and one doesn't" fails now and then for nothing, or passes with never a kill in the middle. In my trials for slice-062b, by time too, the third kill was the first to leave a journal behind. So the three in a check are chosen by what's seen to have happened: **before it begins** (never there), **once its journal, or its `-wal`, is seen to grow** (whole or not at all), and **after it's answered** (always there). The write has rows enough that the second can be caught. The first and last then fail for a real reason alone. By time, spread over how long the write took, is right for the 10 and the 30, where only whole or none is asked.
- **The JSON store needs none by chance:** `stopped.test.ts` has a stop after each of its file operations already, and the outline's three are enough beside it.

## Read, and nothing to say

The other 18 rows are kept by each store that's named, as far as the code reads. `one-moment` is kept by Evolu through `readTogether`, which reads the ids again till they're the same: its scenario has to ask that way, as two `list` calls promise nothing.
