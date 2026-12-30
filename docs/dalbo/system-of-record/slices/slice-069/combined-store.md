# What StrykerJS left in the combined store

Slices 062f and 062g's code, `packages/store-combined/src/` whole, at the candidate's `b21b774dbc740208505505b8d52ecd76510954eb`, 2026-12-30, by cl-vk7. By the package's unit tests alone.

**846 faults in about four minutes: 779 caught, 67 left.**

## The gaps, each with a test now

On `slice-062g.held`, from that commit. The code was right in each: every new test passed on it as it is.

| Where                                                 | What no unit test held                                                                                                                  | What it would have let by                                            |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `stopped/explained.ts:37-39`                          | a stopped write's note explains its own rows, by id, kind and store, and each of them                                                   | a read gives rows the stores differ over, for having some note there |
| `stopped/explained.ts:55`                             | each note that's met is told of, and no other                                                                                           | a stopped write told of that has nothing to do with the read         |
| `stopped/explained.ts:60`                             | a note that can be read isn't named as one that can't                                                                                   | the wrong file named in a refusal                                    |
| `stopped/finishing.ts:138`                            | a stopped write of two kinds is finished                                                                                                | its note taken away as if no store had it, and the stores left apart |
| `stopped/finishing.ts:100`                            | one with a kind that this dalbo doesn't know, beside one it does, is let be                                                             | a later dalbo's write half finished by an older one                  |
| `stopped/finishing.ts:180`                            | a row with no author is given to nobody                                                                                                 | an old row written as no one's                                       |
| `stopped/noted.ts:112`                                | a write after a body has ended has what was stopped finished first                                                                      | a stopped write left till the next command                           |
| `writes.ts:236`                                       | a body that wrote nothing is held by no store, whatever the one before wrote                                                            | "it's kept, don't run it again", of a write that isn't               |
| `shortReads.ts:188-191`                               | what's been added is none of what was read already; and where one store has it whole and another only what's added, both are read whole | a gap named that isn't one                                           |
| `shortReads.ts:163`                                   | the first store is read the once                                                                                                        | the rows compared aren't the rows given                              |
| `gaps.ts:27`, `:67`                                   | a fact the first store has under two authors agrees with either                                                                         | a gap between stores that agree                                      |
| `devParityStore.ts:121`, `:124`                       | each store is closed, though another's close fails                                                                                      | a store left open                                                    |
| `devParityStore.ts:51`                                | which store is held open is said, for what to do after a failure                                                                        | "perhaps kept", where it's kept                                      |
| `devParityStore.ts:113`, `gaps.ts:72`, `blamed.ts:59` | three small ones: a word each for what can be completed and who may copy, and what caused a refusal                                     |                                                                      |

## What's left to be, and why

- **Can't happen, by its types:** a word put in a list of ids, names or stores; and a `?.` or an `=== undefined` where there's always one.
- **Changes nothing anybody could see:** a shortcut taken out, as "with no gap, look no further", where the long way gives the same; a store asked for no rows, or given none to keep; and a kind's ids asked of another kind too.

## Again, with the new tests in

At `c45010e93a7a2cfa2405d9ec5a03e70cc62a3867`'s tests, over the same code and the same 846 faults: **816 caught, 30 left.** 37 of the 67 are gone, nothing new is left, and none of the 30 is a gap, by cl-vk7's reading. One is on a line that's named above, `shortReads.ts:191`, `since.is === "added"` made always true: a store that gave its rows whole is asked for them once more, and gives the same.

### Each of the 30, by its line

Asked for by cl-rp1 (1053). Lines as at `c45010e93a7a2cfa2405d9ec5a03e70cc62a3867`; in `packages/store-combined/src/`.

| Where                                                                 | The fault                                                 | Why it's let be                                                     |
| --------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------- |
| `devParityStore.ts:71`                                                | gives nothing, for a promise of nothing                   | it's only waited for                                                |
| `looks.ts:54`, `:55`                                                  | a turn ends as `undefined`, for `null`                    | nobody reads what a turn ended as                                   |
| `looks.ts:75`                                                         | with no gap, it goes on to look for notes                 | with no gap there's none to explain, and the same rows are given    |
| `others.ts:22`, `:52`                                                 | a word in an empty list of stores, or of ids              | can't happen, by its types                                          |
| `others.ts:50`, three                                                 | one half of "no store that takes back, or no write of it" | the two are so together: there's a write just where there's a store |
| `parts.ts:39`                                                         | a store's first name asked for with no `?.`               | each store says one name                                            |
| `says.ts:52`                                                          | a store asked of any error                                | another error has none, which finds no store, as `null` does        |
| `says.ts:61`                                                          | every name of a store's, for some name of it              | each of them has one name                                           |
| `shortReads.ts:52`, `explained.ts:65`, `:74`, `writes.ts:137`, `:155` | a word in an empty list                                   | can't happen, by its types                                          |
| `shortReads.ts:116`                                                   | with no gap, it looks again all the same                  | it asks for no ids, and is given none                               |
| `shortReads.ts:138`, two                                              | the ids of a note's other kinds too                       | no row of this kind has them                                        |
| `shortReads.ts:139`                                                   | with nothing noted, it goes on                            | it asks for no ids, and gives the same rows                         |
| `shortReads.ts:190`                                                   | `?.` taken out                                            | each store is in the list it's looked for in                        |
| `shortReads.ts:191`, `since === undefined`                            | never so                                                  | the same                                                            |
| `shortReads.ts:191`, `since.is === "added"`                           | always so                                                 | a store that gave its rows whole is asked again, and gives the same |
| `finishing.ts:135`, two                                               | every kind looked at, and not the note's alone            | a kind the note has no row of is asked for no ids, and lacks none   |
| `finishing.ts:168`, two                                               | a store given an empty list to keep                       | it keeps nothing                                                    |
| `neverTaken.ts:18`                                                    | goes on where there's no store                            | what it would never take is `null` there too                        |
| `noted.ts:107`                                                        | a word in the empty list of a body's notes                | can't happen, by its types                                          |
