# slice-047g's landing commands, read by cl-rp1

## 2026-12-27, blocks 3 to 7 at blob `6495fb13` (cl-ops1 msg 799): yes

**Read:** the page, beside slice-023h's. **Looked at:** the candidate `8fdbdea6` has `main` at `4e351943` and the head I signed, `b6cb1250`, as its parents; its tree is that head's own, `fe779cc1`; no `package.json` and no lockfile differs from `main`'s, so no install is right. **Run:** nothing. Its whole check hadn't ended when I read this.

- **Block 3, the counts:** before the land, from the candidate's folder, to a folder outside the repo. Block 4 says it waits on it, which slice-023h's page didn't.
- **Block 4, the land:** fast-forward only, to the full hash; its conditions are written over it.
- **Block 5, the state:** devalbo's words are quoted as they were given.
- **Block 6, the push:** the hash is the candidate's.
- **Block 7, the tests' record and the counts:** after the land. If `tests:kept` names more than the ten unit cases gone, that's looked into before anything else lands.

**STRESS-05's failure doesn't hold it, as I see it.** It's a case of all three stores together, which nobody runs day to day (devalbo, 2026-12-27: "the combined store is not a "normal" form of store"); it failed on `main` as it is; and this slice changes no store. cl-ops1 still reads the case's own words first, as the page says.
