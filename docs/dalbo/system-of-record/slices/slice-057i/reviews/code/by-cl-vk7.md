# slice-057i's code review, by cl-vk7

At `2244c76b982b0b17fda5cec97e5b8b98226e7946`, beside the candidate it has merged in, `8f681ef36917951cab4cdacea32189b0ea078f37`. 2026-12-30.

**Sent back for one test.** The code is right.

## The find

**#1, `packages/dalbo/src/commands/starting/foundBefore.ts`, `folderOwn`:** nothing fails when `tree.branch === null &&` is taken out. A start that stopped with its folder made and marked, where somebody has since put that folder on another branch, would then be gone on with, and the folder switched to the slice's branch. The code refuses it, `FOLDER_TAKEN`, and no unit test holds that. The gap is older than the slice, which changed the line.

The test is one row in `anothers.test.ts`, in `by-cl-vk7.patch.txt` beside this. On the right code 21 pass; with the fault, that row alone fails. The file is 292 lines, and no count rises.

## What was done

- **The codemods' 26 commits, both runs, made again in a throwaway copy:** each the same to the byte. The plan's open box can be ticked.
- **Every default that's gone, set beside its calls by a program of mine:** 228 functions had one and none has now. 2,178 calls that left one out give exactly that value, and 102 more differ only by the name of an awaited value. The 196 left were read. No wrong value.
- **The source, read whole,** `dalbo`'s and the other packages': each value is worked out in the order it was, and nothing more is awaited while a store is held. `ranOn.ts` is `storeAccess.ts`'s own code, moved. The eleven functions that are two now do what their defaults did.
- **The tests:** of 631 test files changed, three count their matchers or `expect`s differently, and none is weaker.
- **The lists, row by row:** none risen. No file that's still listed for plain types was changed by hand. Nothing the candidate has is missing.

## With the candidate as it is now

Merged in the copy with `b30cd6a21941dc6670795d2b943f8262a4047826`: nothing clashed. All 57 static checks pass there; so do every package's unit tests, and `dalbo`'s property (102) and integration tests (351). Not run there: the scenarios, and the other packages' integration tests.

## Faults planted

26, one at a time, at the places changed by hand that cl-rp1's 17 hadn't covered, the unit tests that load each file passing first. **25 were caught**, and the one that wasn't is #1. One showed as a whole file failing, so it was run again with no early stop: `forVitest.test.ts` names it.
