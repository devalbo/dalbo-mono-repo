# slice-047d's design: cl-rp1's review

**2026-12-28 (UTC).** Read by reading alone: `plan-draft.md` at `56ab2df65ec4a20cb9825145527d75f04480b566`, `listsHeld.contract.ts` at `42bbc3e50587e9a552dd08736c575325bf30186a`, against `main` at `45c323c3`. **The way of comparing is right. Two ways round it block.**

## Can a merge hide a raised row?

**Not from the candidate, which has `main` in it whole.** Before that:

- **A branch that hasn't taken `main`:** a count `main` has lowered since, put back up to what it was where the branch left, passes. It's caught once `main` is merged in.
- **A merge not committed yet:** `HEAD` is still the old one, so the lists merged by hand are compared with the old base. Caught at the commit. **#3, design, rides:** where there's a `MERGE_HEAD`, take the base with it, since that's the moment somebody runs `lists:today`.
- **Two branches joined for one candidate:** the base is `main`'s, so both branches' raised rows are shown.

## Ways round it

- **#1, contract, certain, blocks: a second row of one name.** Today's reader adds up the rows of a name (`disagreements`, `counts/approved.ts`), so a row of 3 beside a row of 3 lets by 6. `HeldTo` takes "one row a name", and nothing says who refuses two. Refuse them, or compare the sum; with a case.
- **#2, design, certain, blocks: what's beside the rows lets things by too.** A rule added to `forLater` takes its finds out of what's held, however many, and `measured` says what's counted at all. Neither is a row, so `lists-held` would say nothing. Each `forLater` has an `approvedBy` of its own already, so it can be held as a row is. `measured` can't: say that it's `lint-counts`' to hold.
- **#4, contract, certain, rides: a row that had a count and now has none.** 3 to `null` lets by any number, and isn't "higher". Count it as raised.

## The second version, 2026-12-28

`plan-draft.md` at `61bc25f85eecc2c94807407316d64db369910b00`, `listsHeld.contract.ts` at `eb3cf697c814aeafc2d654631870290d0fde1646`: what's new alone, by reading. **Yes. Nothing blocks.** #1 to #4 are in.

- **#5, design, certain, rides: `git log -S` looks for the file's own text, and the words nearly always quote devalbo.** In the file each `"` is written `\"`, so words looked for as they read would never be found, and old ones would pass as new. `lint-counts` and `switched-off-checks` have such words today. Look for them as JSON writes them, and have the case "its own old words, refused" use words with a quotation in them.
- **#6, design, likely, rides: a shallow clone has a short history,** so words said before it look new. Refuse to say there, as with no `main`.
