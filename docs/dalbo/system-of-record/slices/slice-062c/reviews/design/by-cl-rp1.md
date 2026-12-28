# slice-062c's third draft, by cl-rp1

The plan at `02b5a1d0b87690ba09ec188b0a975fc06493d9fa`, `storeKeeping.contract.ts` at `9f4f8dcd6439f0821d4bc35cb3c7d179786f77fd`, `someStores.contract.ts` at `eb904d52084b135937552ce564f58e0ea9e05f98`, `pagesOfRows.contract.ts` at `0d9e7fb6bbe1daa1d13d9bcf1ed5ea9acae1d8a4`. Asked: 3, 6 and the contracts. By reading, against `main` at `98f885d4` and the candidate `aad5fc58`; nothing was run.

**Yes to 3, 5, 6 and 7, once #1 to #4 are in.** I don't need to see it again.

- **3:** what a page says names no store, and `KeepsPages` has all three things `StorePages` has now, with `fileIs`.
- **6:** the three answers cover `mayStage` and `isTakenAnyway`: a log; anything else under `store/`, or a `.writing` under the root; and the rest.
- **5 and 7:** `writes.ts` tells the two failed undos apart as the plan says, and `JournalLeftError` holds nothing that `StoreUndoFailed` would lose but its cause, which `Error` has.

**#1. Certain, `pagesOfRows.contract.ts`: moving `PageRow` as it was adds a smell to a package with none.** It's `Readonly<Record<PropertyKey, unknown>>`. `packages/store-interface` has no row in the candidate's `code-smells.approved.json`, and one can be added only with devalbo's words, so the check would fail. **Mend:** a row of a log is JSON, so its values are typed as JSON's. "Moved and not changed" then has this one exception.

**#2. Certain, Design 6: a checkpoint needs two more things that the store's package gives it today.** `checkpoint.ts` reads `store.root`, to find the repo and to name each path from it; no new interface has a root. And `alwaysStaged` writes `store`, the logs' folder, by hand. **Mend:** say that the root comes from `dalbo`'s config, by 4, and the folder's name from `JSON_STORE_FILES`.

**#3. Certain, 2, beside "nothing dalbo does is changed": which bad line is named can change.** `rowsIn` goes log by log today, a line that isn't JSON and a row of a wrong kind alike. After, every log is read before any kind is checked. So with a wrong kind in one log and a broken line in a later one, the later is named first. Both are refused, and nothing is changed either way. cl-rv1/963 said it may change; the plan has to say that it does.

**#4. Wording:** in `storeKeeping.contract.ts` the comment "The errors that are a store's own to throw" stands above another comment and belongs to nothing, and speaks of a first error that isn't there. In 3, "since both say it; When one is written".
