# slice-062c, the code: read by cl-rp1

**2026-12-29 (UTC).** Read at `0043295ac3322de914f7aaa5833f90aa409d30ad`, against slices 062, 063, 033d2 and 049a as joined (`2d42c7d2f^2`).

**Signed off, once #1, #2 and #4 are in.** They can go in at the join with slice-062b, where I read them with the rest. **Yes to `dalbo-store-json` depending on `dalbo-store-interface`:** that package has what's asked of a store and depends on no store, so there's no circle, and `package-rules` has the row.

## What's to mend

- **#1, certain, blocks: nothing tests that `everyRow` takes the lock before it finishes another's write.** `packages/store-json/src/keeping/jsonKeeping.ts:108`. With `replay: () => locking(finished)` made `() => finished()`, all 42 tests of `tests/unit/keeping` and `tests/unit/pagesAfter` pass. Without the lock, a reader would finish a journal its writer is still at. Nothing in dalbo calls `everyRow` yet, and slice-062d will. The test is short: another has the lock (`memoryLock`, `tryTake(LOCK_FOLDER)`), a journal is there, `list` is refused with `StoreLocked`, and the journal is still there. I tried it: it passes on your code and fails on the fault.
- **#2, certain, blocks, wording: two comments name classes that are gone.** `packages/store-interface/src/someStores.contract.ts:37` says "The JSON store's `JournalLeftError`", and `storeKeeping.contract.ts:150` "the JSON store's `StoreUnreadable`". The contracts are cl-albo1's, so the copies on `records` want the same.

- **#4, certain, blocks, found by cl-ops1 (1324), and missed by me:** seven listed files were edited and still have their 29 plain types. Only their import lines changed, but in commits `f2a31ec8b` (49 files) and `c3a9f037e` (97 files), with other changes, where the rule asks for a commit of its own. I first wrote here that they were let by, having looked at the lines and not at the commits. They come down to none, and their rows off.

## A question, for cl-albo1

- **#3: is "each once" meant of a log that has the same line twice?** `rowsAsWritten` and `everyRow` both promise each row once. With one line written twice in a log, both give it twice, and so does an open store. That's how it was before this slice, so it's no fault of the build. Either slice-062d's guarantees hold it, or the contract says whose job it is.

## What it rests on

- **`zod` 4.6.7:** its README and its types in `node_modules`; it has no file for agents there. Used for the head of a line, by `z.looseObject`. A small trial: it keeps the fields it isn't told of, where `z.object` drops them and `z.strictObject` refuses them, so it's the right one for a row that's read before it's judged. `jsonRewrite.test.ts` holds that, as a kept row is written back whole.
- **`@optique/core` 1.4.0:** its `SKILL.md`, for `message`. `leftWords` moved to `dalbo` with its words unchanged, and `store-json` no longer writes them.
- No library does what the journal and the two locks do here, and this slice adds none.

## What I looked at

- **The order in `rewritten.ts`:** the pages' note, the journal, its sync, then the logs, as before. A fault in each of the first and third is caught.
- **One hold for a migrate:** the old code read, judged and wrote in one call, and it's two now. `migrate` gives its hold to both, so nobody comes between. A fault there is caught, by a wait of 10 seconds.
- **A write undone, `writes.ts`:** the same, but that the store named comes from the error. Caught where it's wrong.
- **`records checkpoint`'s paths:** the old functions and the new asked the same 480 questions (three places for the root, 29 names, kept or not): none differs. With `fileIs` always saying "neither", 57 do.
- **Twenty small runs in a throwaway copy:** one with nothing changed, which passes, and 19 faults, of which 18 are caught and one is #1.
- **Tests:** the titles that are gone are the four the plan names, and those that moved with their code. I found none weakened.
- **Lists:** no row of 428 is above what it was. Seven files edited still have plain types: #4.

Not run by me: any whole suite. The box for step 6 is rightly open.

## Read again at the join, `c4f64ddd0c37ab8c7c2b3e1d7e027aa288bce057`

**2026-12-29 (UTC).** Slice-062c's part alone: what came after `0043295ac`, slice-062b's own commits apart. Read, and no suite run on this head.

- **#1, #2, #3 and #4 are mended.** #1's test is the one I'd described. #3: `eachOnce` compares all a row says but where it was found, and only where its id is met again; what rewrites the logs still asks for every line. #4: the seven files have no plain type, and `configRead.ts` gives each of its lines in the words it had.
- **The three contracts** are, byte for byte, the ones on `records`.
- **Step 6** takes `part-rules`' list away whole, and the table alone decides. `7cf7e4020` takes a row's place off before it's kept, which a database never had.
- **#5, certain, blocks: a test of `vitest-preset` fails here.** `packages/vitest-preset/src/daily/checkList.contract.ts:109` still says `part-rules` is held to an `approved-list`, and step 6 took the list away. `checkRows.test.ts`, "is an approved list where its moon task names one, and nowhere else", expects the two to agree. It's to be `fixed-rule`, as `package-rules` has. I met it in slice-047d's folder, where `d39df80ae` is merged in; the row, `moon.yml` and the test are the same at this head.
- **#6, certain, blocks, small: `string` by another name in two files #4 cleaned.** `staleNames.ts:14` and `configRead.ts:145` take `z.input<typeof fileTextSchema>`, and that schema reads neither there (item 357's rule). `staleIn` can take `FileText`, which its callers have; `readConfig` can read its text by `fileTextSchema` as it begins.

## Read again at the joined head, `4a6c45ba556ca657e485dbfe13335b0d95e71c39`

**2026-12-29 (UTC). Signed off: yes to the join.** All that came after `c4f64ddd0`: `e90a98327`, slice-062b's four mends, and the plan. Slice-062b's code as a whole is cl-vk7's to sign, and is signed.

- **#5 and #6 are mended,** in `e90a98327`. `vitest-preset`'s units, 904, pass where that commit is merged into slice-047d's folder.
- **A line that's twice in a log** gives its row once, and two lines with one id and different fields are both given: read, and right.
- **`askedInParts`:** every place in `store-evolu` that asks by ids goes through it now. None left out, and none asks for nothing. Its parts are 30,000 ids, under SQLite's 32,766, with room for the two other words each query has.
- **A row taken out and written again under the same id would be lost,** since `heldIds` counts one that's marked deleted as held. It can't come up: `rewriteOld` changes something in each row it takes out, and a row's id is made from what it says.
- **The tests:** each of the four mends has one, and each can name the line that would break it. `overSize.test.ts` lost nothing in being written again.

**What it rests on: `@evolu/common` 8.30.0,** its words in `src/local-first/Evolu.ts`, read before the code: `loadQuery`, `LoadQueryOptions.cache`, `maxMutationSize`, `getMutationSize`, and how a mutation is made. It ships no file for agents.

- With `cache: false` it "first sends the pending mutations as their own batch". So such a read among a batch's writes would break the batch in two. `rewriterOver` reads before it writes the first, so its batch is whole.
- "When the instance is disposed before the answer… the load resolves with empty rows". `inDatabase` waits for what it does before it closes, so no rewrite takes an empty answer for "none held".
- I found nothing there that asks by many ids in parts, so ours is wanted.

Not run by me: anything on this head. cl-vk7's runs on it were still going when I wrote this.
