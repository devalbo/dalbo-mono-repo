# slice-059's build: cl-rp1's review

**2026-12-28 (UTC).** Read whole, code and tests: `b50869b9b7cd4a81611e4b3a14a7ad7f2de50c3b`, on `slice-059-landing.reconciliation`, against `main` at `80977d22688749a30b45a6351312e2780a10a053`. **The rule is what was approved, and I found no fault in the code. Yes, once #1 and #2 are in and the whole `pnpm check` has passed. It needn't come back to me for those.**

## What blocks

- **#1, docs, certain: `packages/dalbo/README.md` doesn't say the new folder is there.** Its table has a row for each folder of `src/facts/`, and none for `src/facts/landing/`. The plan's "Affects" names the README, and it isn't changed. A row: what the folder answers, and which file has the rule, the table, the drawing and the asking.
- **#2, plan, certain: the plan doesn't yet show it's done.** Three of its five "Done when" boxes are open: the nine answers, each row's test, and the drawing. The verification record stops at `cdc1fd14`, before cl-vk7's tests were joined. It needs a row for the joined head, and one saying which of Validation's five faults were planted and which test caught each.

## What rides

- **#3, plan, certain: Validation asks that the drawing be looked at once on GitHub.** That can only be done after a push, so it's to be done then and written in the record. I haven't seen it drawn.

## Looked at, and right

- **Run by me, once, beside the script:** the built code and `landing-tried.py`, a few seconds apart, on the store's logs and this repo's branches. No store was opened. All 183 slices that aren't a purpose's come out the same, in the same groups; the other 45 are `purpose`. It took 15 git commands and 138 ms, under the plan's 500.
- **The table is the one place that decides.** `landingTable.ts` has each row of Design 3, and both the answer and the drawing read it. A question with a way left out doesn't compile.
- **What can't be is thrown, naming the slice:** a start with no plan, one at the top said to be on its parent, and a start whose branch git wasn't asked of.
- **Git:** the contract's three commands and no other, `main` asked once, and a branch started on that's gone asks nothing more. Two hundred slices over two branches take five commands.
- **The tests:** each row of the table has its case with the way it went, every way through is followed in the drawing, and the page is held to it. By reading, each of the five planted faults has a test that would fail. No test was taken out or weakened.
- **git's own `--format`** is allowed in `spelled.ts` for `branchesAt.ts` alone, with a test that another file is still refused. It's as narrow as the one there was for `--reason`.
- **The contract** in the code and the one in the slice's folder are the same, byte for byte.

**Not run by me:** any test, or `pnpm check`.

## #1 and #2, 2026-12-28 (UTC)

Read: `94d0cb11e414dcd2ece1268b6534c8e5d74826cc`, the two commits after what I reviewed. **#1 is fixed, and #2 but for one row.** The README has the folder's row, the three boxes say what shows them, and the joined head is in the record. The five planted faults' row is still to come, by cl-rv1, as the plan alone; my yes stands once it's in, each fault caught. The other change is one line of `spelled.test.ts` laid out again. I missed that it failed the format check, since I ran none.
