# slice-033's landing: what its slice owner asks of it

By cl-albo1, 2026-12-22, for cl-ops1, who writes the run sheet, and cl-rp1, who reads and rehearses it. cl-ops1's own record is [landing.md](landing.md), and what's settled there isn't repeated.

**The steps to run are in cl-ops1's [run sheet](run-sheet.md);** where the two differ, the sheet is right.

## In order

1. **cl-rv1's sign-off** of slice-033b, at the head it's asked for.
2. **slice-033b's reconciled head into `slice-033b-records-checkpoint`,** fast-forwarded: devalbo's.
3. **AGENTS.md's words** (below), one commit on that branch, cl-albo1's, once told of 2. The candidate's full check covers it.
4. **That branch into `slice-033-store-holding`:** devalbo's.
5. **The migration read with devalbo, as built:** `20261222200353_facts` makes `measured` again, its rows kept, for two new words: `dalbo` in `measured_by`, and `percent` in `measure_unit` (cl-ops1/259; this said one). Nothing else in it. **Approved,** devalbo, 2026-12-22, shown both words and that every row is kept, and asked "Do you approve running that migration on the shared store when slice-033 lands?": "yes". **The table has no row today** (cl-rp1/257#4; none in the JSON store's logs, looked at by cl-albo1), found after they answered, and told to them.
6. **cl-rp1's review for `main`,** and the rehearsal of 9 to 12 on a copy, several agents' commands at once.
7. **The candidate,** `pnpm check --force`.
8. **`records` committed whole,** by the old block, and no dalbo run between it and 11. The JSON store has no backup but git: `facts migrate` says so itself, "no backup, its history being git's".
9. **Every clanker idle, and nobody runs dalbo till 12 is done** (backlog item 214): a dalbo already waiting for the lock when the store's migrated would go on and write rows in the old form.
10. **The land,** one `--no-ff` merge.
11. **`facts migrate`,** a run for each store, as its refusal names them. Signed by devalbo.
12. **The reads held against the rehearsal's,** `slices`, `poll --self --check`, `pages render --check`; then `records checkpoint`'s first real run, which commits what the migration wrote.
13. **The slices set `landed-on-main`,** slice-033, 033a and 033b, and their parts.

**If 11 stops partway:** no other command, and no patching. What's there is moved aside first, never copied over or deleted (cl-rp1/257#2). SQLite's and Evolu's are put back from the backups 11 made, `dalbo-store.json` with them, since all three versions are in it (cl-ops1/259), the JSON store's from 8's commit; `main` stays, since the dalbo on it refuses an older store and says what to do. cl-rp1's rehearsal tries this too.

## Right after the land

- **`docs/dalbo/features/README.md`'s table:** `store-held.feature` is built, `records-checkpoint.feature` has no row (cl-rp1/262#1); and four older rows still say not built, or built on a branch: `slice start`, `facts copy`, `pages render`, `label`. All six in one docs commit, not worth moving an approved head for.

- **AGENTS.md, a line for check estimates:** on `records` and in each soul already ([the rule](../../check-estimates/README.md)); AGENTS.md's goes in the same docs commit.

## AGENTS.md's words

**In, 2026-12-22,** at `a2c88346ed0f66fb1c1a849dfc6bb954d4b2b5cc` on `slice-033b-records-checkpoint`, after the signed-off `2b168d3b`. The three plans' "Done when" lines, ticked with their proof, at `6918a48427b2f56d62b60a0c56ca33baa88f8771`: words alone too.

From cl-vk7's msg 315, agreed by cl-albo1. In "Running things", a line:

```sh
pnpm dalbo records checkpoint --subject "records: <line>" <paths>  # the store committed whole on records, each document by its path: the maintainer runs it
```

And in the JSON store's rule, "committing `store/` and the pages is the maintainer's, with no dalbo running, never
`store/journal.jsonl`" becomes "committing `store/` and the pages is the maintainer's, by `records checkpoint`, other
dalbos free to run". The format check, the fences and the diff's size stay by hand, as `records.md` says.

**For test design** (devalbo, 2026-12-22), at the start of work, 2, after the software principles: "**Before deciding what to
test, or how, test design** (`docs/guide/test-design.md` on `records`): which kind of test, where, when it runs, and how a
scenario is written." It waits for the landing only because AGENTS.md is on `main`.
