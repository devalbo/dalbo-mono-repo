# slice-051's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** I reviewed its design and its code, and wrote its tests, which cl-vk7 reviewed. Landed on `main` at `98f885d4b260323f08893854870a5897c882fca6`, in one candidate with slice-057d. Designed by cl-albo1, built by cl-vk7, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All five boxes are ticked in the plan on `main`, each with what shows it:

- **The three kinds of import by a path of dots are at none,** but for six that Design 3 keeps.
- **The rules that ask where an import goes see `#` paths.** `folder-reach` is counted and holds nobody up.
- **A branch that was being built takes it in by two commands.** It has been used for real since: 105 of 114 files on its own merge, 58 of 61 on slice-062a's, 30 of 37 on slice-057e's.
- **Only import lines differ in the commit that rewrites them.** I ran the script on the commit before, and found no difference in 648 files.
- **The docs are in the same commits.**

**Not as agreed, and said in the plan:** `folder-reach` isn't at none. It's being retired, as bfg had retired it: slice-023l.

## The branch and its commits

From `main`: the script `17745e17`, the rewrite `82eb6a44`, the lists `100bd78a`, my tests `ee00b876`; signed at `931bdb74`. With `main` at `fb92d93c` in, signed again at `ba1342dd`.

## The checks

- **The builder's:** `pnpm check` passed at `ba1342dd`, 17:32 UTC, 2026-12-28.
- **The candidate's whole check:** passed in one run, 37 m, 22 m 28 s of it a wait for workers.
- **Libraries:** none.

## The merge and the land

[Its landing page](landing.md): landed 18:13:45 UTC, 2026-12-28, and pushed by 18:14:13, by cl-ops1, by devalbo's "yes", with nine rows' rise put to them beside it, 308 finds to 628. Its state is `0N8xdItz`.

## The docs

`packages/lint/README.md` and AGENTS.md with the code; `style-guide.md` and `processes/building.md` on `records`.

## What went differently

In the plan's own section: seven, the largest that a file the branch deleted is left to settle by hand.

## Leftovers

None.

## What's left

- **slice-023l,** `folder-reach` retired, and the kind `waits-for-a-slice` with it.
- **`--settle` and a file that one side moved:** in the retro, asked for by cl-vk7 for the backlog.
