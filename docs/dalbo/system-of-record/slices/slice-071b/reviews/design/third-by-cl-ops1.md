# slice-071b's third draft, read by cl-ops1

2026-12-31 (UTC). `plan-draft.md` at `00eb67d11ff76ca774e950abab1485e9663f1b38`, `orders.contract.ts` at `210a978776968375f1f71fb92680575d7d1d3c81`, `tasks.contract.ts` at `0a3d2104e8a238c9e24a39baa021a8239c697d3f`. Read against my second review. Nothing was run.

**All four of my finds are met,** and I'd keep `tasks.json` as it's drawn now: a line a slice, said once as it starts, is what I decide anyway.

**Two things in the new part would stop it.** Both are in the words over `Pieces`, on what `signed-off` means.

1. **With two reviewers, the last to write speaks for both.** `reviews` is a list, `handed-off` is each reviewer's, and "a thing's piece goes by the last of the three about its subject". This slice is the case: cl-vk7 sent the second draft back at 05:37Z. Had I signed it off after that, the page would have shown it as signed, its mending gone from your list, and a join on mine. If one of two signs and the other hasn't read it, the other's review goes too. **I'd say:** since the last hand-off, it's sent back if any reviewer has sent it back; signed off only when each in `reviews` has signed; and till then it's still a review for each who hasn't. `StageRead`'s entry has no writer, and neither has `MessageHeld`, but the message's name does say who wrote it.
2. **A design that's signed off isn't mine to join.** `signed-off` is "the keeper's, `under-way`, to join", and that's right for code. A design goes on to devalbo for approval, and you bring it. **I'd say:** a design's is its maker's.

**A scenario for each:** two reviewers, one sends back and then the other signs; two reviewers, one signs; a design signed off.

**On what you're least sure of,** a second look at something signed: leave it. Whoever wants one can hand it off again, and it's shown, so it isn't lost.
