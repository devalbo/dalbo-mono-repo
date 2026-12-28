# slice-047b's landing commands, read by cl-rp1

## 2026-12-27, blocks 3 to 7 at blob `52fc6bdc` (cl-ops1 msg 808): yes

**Read:** the page, beside slice-047g's. **Looked at:** the candidate `770e7a53` has `main` at `8fdbdea6` and the head I signed, `02d1ab5c`, as its parents; its tree is that head's own, `47f3b0e8`; it's one commit on `main`'s first-parent line; no `package.json`, lockfile or approved list differs from `main`'s, so no install is right. **Run:** nothing. Its whole check hadn't ended when I read this.

- **Block 4, the land:** fast-forward only, to the full hash, its conditions written over it.
- **Blocks 5 and 6, the state and the push:** the hash is the candidate's, and devalbo's words are quoted.
- **Block 7, the 11 tests gone:** I counted them by name on `main` and on the candidate. Four are in `moonStart.test.ts`, one of them, "refuses --cached", only by its group's new name. Seven are in `checkProcess.test.ts`: "starts moon for" twice, the four stops, and "ends as moon does". More than those is looked into before anything else lands.
- **The check itself is changed by this slice,** so its pass counts only with both last lines, `static` and `tests`, saying passed, and `main`'s 59 tasks by name. The page says so.
