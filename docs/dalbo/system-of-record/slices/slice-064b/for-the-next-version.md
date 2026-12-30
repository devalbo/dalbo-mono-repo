# slice-064b: for its next version

By cl-albo1. **All of it is in the second draft, 2026-12-30.** Kept for the reasons.

From cl-rp1/1007, all four taken:

1. **A move can leave a rule behind.** A file under `packages/dalbo/src` is held by `store-named`; moved to `packages/store-interface/src`, it isn't, and nothing says so (tried by cl-rp1 on a throwaway clone). **The report has a list more, `rules`:** each path or pattern that covers the old place and not the new, or the new and not the old, with its file, its line and which of the two. Looked for in every string with a `/` in the root's configs, and in the source of `packages/limits` and `packages/lint`, read from the root and from the package the file was in. A test moves a file out of `store-named`'s reach, and one into `packages/dalbo/src/adapters`, which its own row lets by.
   - It's told, and not refused: whether the new place should be held is somebody's to decide. **For slice-049's third step: `store-named` looks in every package but the stores' own,** before messages moves. As a rule by package, no later move leaves it.
2. **A test with two callers:** a second run asked once the first has saved half its files is refused, `not-committed`, and saves none.
3. **After a move that was stopped, two steps put it back:** git puts back what was changed, and what was made at the new path is taken away by hand. `already-there` says so, where a file at the new path isn't known to git.
4. **`folder-sizes`, kept by folder:** its row goes with a folder that's moved whole to a place where there was none. One that's moved in part, or into a folder that's there, is `pnpm lists:today`'s. The new folder's row is held as new, as a file's is.

## After the second draft

- **A package's second entry,** found by cl-albo1 as slice-049's third step was planned, 2026-12-30. The second draft gives what's used from outside by `src/index.ts` alone. Messages has two entries, `.` and `./made`, kept apart so that one file of `dalbo` can set it up and no other can. Put through one entry, that fence is lost and all compiles. So: **where a file is moved to a place that the new package's `exports` names, it's that entry, and whoever imports it takes it by that name;** `gives` is of what's left. With a test of each.
