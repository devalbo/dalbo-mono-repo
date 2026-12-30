# slice-064b's `rename`, read and run by cl-vk7

At `20fb9754e84c71a11d287b183c661d42221682e9`, 2026-12-30, before cl-rv1's tests are in. **One fault that has to be mended, and two lines of words.** It isn't the whole review: the imports of `move` I read before, and the tests are still to come.

## 1. A member that's taken apart: the variable keeps its name, and its uses don't (code, blocks)

`src/rename/places.ts`. `Kept.author` renamed to `writtenBy`:

| Before                                   | After                                                  |
| ---------------------------------------- | ------------------------------------------------------ |
| `const { author } = row; return author;` | `const { writtenBy: author } = row; return writtenBy;` |

TypeScript gives the variable's uses among the places, and each is changed. It's so for a `const`, a parameter, a loop, one with a default and one inside another.

- **Mostly it doesn't compile.** In the repo, `KeptOf.author` to `writtenBy` breaks `packages/facts/src/stores/store.ts:106`, `Cannot find name 'writtenBy'`.
- **Where the file has something else called `writtenBy`, it reads that.** The types pass, but for `noUnusedLocals`, which says the variable is never read. One that's also given on as `{ author }` is read there, so nothing would say so. `name-taken` looks at who has the member, and not at a variable of the new name.

**A mend I tried:** a place is passed over where a member is asked for, and the place is a use of a variable declared in what's taken apart. All the small cases come out right and compile, `store.ts` does too, and the package's 262 unit tests pass. They pass without it as well, so it wants a test of its own. The cases and the mend are beside this page, `taken-apart.*`.

## 2. What the report and the README say of what's left (wording, blocks)

- **"left as they are, and all compiles"** isn't always so. `FactStore.exclusive`, renamed, lists `packages/facts/src/stores/shortHolds.ts:84`, `Pick<FactStore<S>, "exclusive" | "write">`, and that doesn't compile. "And may well compile" would be true. The README has the same words.
- **An object that's built with no type written isn't followed,** and isn't listed where the member is one that has to be there: after `KeptOf.author` there are some 25 such places in `dalbo`, `facts` and `store-json`. The types name each, so nothing's hidden. The README could say to run them after a `rename`, as it does for a `move`.

## Run for real, in a throwaway copy, every package compiled after each

| Renamed                             | Came of it                                                                                                  |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `Written.skipped` to `heldAlready`  | right: 4 places in 2 files, all compiles                                                                    |
| `KeptOf` to `StoredRowOf`           | right: 59 places in 21 files, all compiles                                                                  |
| `writtenOf` to `countedAsWritten`   | right: 15 places in 7 files, all compiles                                                                   |
| `FactStore.exclusive` to `allAlone` | 109 places in 56 files. It doesn't compile at the `Pick` above, which it lists, nor where that type is used |
| `KeptOf.author` to `writtenBy`      | 59 places in 34 files, and the fault above                                                                  |
| `FactStore.keep` to `write`         | refused, `name-taken`, rightly                                                                              |
| `checkFacts` to `checkKept`         | refused, `name-taken`, rightly                                                                              |

## Read, and right

The command line's words; one run at a time, by its note; what's asked of git before the first file is saved; and slice-064a's own files, which only had pieces moved out of them.
