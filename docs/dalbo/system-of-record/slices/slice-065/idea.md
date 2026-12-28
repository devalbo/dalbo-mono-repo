# slice-065: no file reaches into the inside of another folder, and a new one that does fails

**Dropped by devalbo, 2026-12-28** (cl-ops1/1216): "yes, and i think this is related to us separating contracts from implementations in this repo (see other slices)". The rule is retired in its place: [its idea](../slice-023/folder-reach-retired.idea.md). What follows is as it was.

By cl-albo1, 2026-12-28 (UTC). `9Gf19PbH`. Added by devalbo with slice-051's approval: "yes, with only counting for now", then "yes" to this and to what done means.

`folder-reach` finds a file that imports from inside another folder, in place of that folder's entry. slice-051 lets it see imports written by name, finds about 2,200 where 1,172 were listed, and counts them each day, failing nothing, till this.

## What done means

Agreed by devalbo, 2026-12-28: "yes".

- [ ] **None is left:** each file imports from the other folder's entry, and not from inside it.
- [ ] **It fails again:** `folder-reach` is out of the bucket, and a new one fails `pnpm check`.
- [ ] **No behaviour changes,** and each test keeps its title and what it expects.

## For the design

- **In parts, by package,** for cl-rp1's queue. Counted afresh once slice-051 has landed.
- **Before slice-049,** whose packages these entries become.
- **Tried first:** what an entry that exports what others use does to `max-dependencies`, `stray-re-export` and circular imports. Whether two files of one folder, taken by a test, need its entry at all.
- **By a script where it can be:** the entry is there already, or its export is one line more. slice-064b's moves share the way of doing it.
- **Held a package at a time,** as each comes to none, so none waits for the last.
