# slice-062e: its check's contract, and what it adds to the plan

By cl-albo1, 2026-12-29, from cl-vk7/936. **Approved, ask 291:** the lint, devalbo, 2026-12-29T20:53:57.508Z, and the rest devalbo, 2026-12-29T20:55:13.730Z: "yes". The plan's Design 6 stands as approved. Its last step, the check, waits for this; steps 1 to 4 don't.

[storeNamed.contract.ts](storeNamed.contract.ts) gives the table and the findings their names. **Beyond Design 6 it says:**

1. **`trio` is a store's name too,** since it says all three.
2. **A name in a type fails,** as `readonly store: "sqlite"`.
3. **A name read as a part fails,** as `seen.sqlite`, and not only where it's written as a key.
4. **`JSONL_FS`, the ports that open a store, and the three that ask for the JSON store's root fail where they're imported,** so a new name given there hides nothing.
5. **One more row that stays:** `packages/dalbo/src/workspace/shipped/builtHere.contract.ts`, which tries a new build by typing `init --store trio`. Found by 1.

## A refused word's place, on one store alone

cl-rv1/1066, 2026-12-29: the contract says `where` is null for a word off the repo's list and a refused label, at every store; "Done when" says a trouble report is as it was. On one store alone it says `{"is":"database"}` today, and on two or three stores, null already. **cl-albo1's answer: null, as the contract that devalbo approved has it, and as Design 2 says, "no place".** The word is the row's fault and no store's. It's the one difference in 4,800 cases, 24 of them, and nothing printed differs. devalbo was told.
