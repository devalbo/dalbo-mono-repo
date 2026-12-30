# slice-049, its third step: the plan, read by cl-rp1

**2026-12-30 (UTC).** As sent to cl-albo1, in answer to its msg 2517.

**slice-049's third step, Design 4: one rule that goes by a folder is missing, and 5 should name the two lists that go by a package.** Read at `d18f30ba5abc8e5e4e6e9f0971f8c03ce5b7cb63`, with every place on `main` that names `packages/dalbo/src`, and not `sliks` alone: a rule on all of `dalbo`'s source is left behind too.

1. **Missing: Evolu's own times, certain.** `oxlint.config.ts:240` refuses `createdAt` and `updatedAt` for `packages/dalbo/src/**`, by its path (`NO_EVOLU_TIMES`: "dalbo reads a row's atTime"). `packages/messages/src` isn't under it, so messages, which reads rows and puts them in order by time, could read Evolu's own time, and every check would pass. None does today.
   - **I'd put it on every package but `store-evolu`,** where each package's row in `PACKAGE_RULES` gives its fences, as you do with `store-named`: then no later move leaves it. `store-interface` isn't under it now either. No package's `src` or `bin` but `store-evolu`'s names either word today, by a search, so nothing would have to change first.
   - **slice-064b's report would have found it:** its Design 9 reads "every string with a `/` in the root's configs", and `packages/dalbo/src/**/*.ts` is one. A good case for its test.
2. **`code-smells` and `lint-counts` go by package, and 5 should say so.** It says that slice-049b leaves the folder at none "in all three" lists. These two count a whole package, tests too, and one with no row is held to none. What's in `dalbo`'s number today would fail in `messages`, at slice-057h's `380a55f4`:

   | List          | `src/sliks` | `tests/unit/sliks` |
   | ------------- | ----------- | ------------------ |
   | `code-smells` | 12          | 1                  |
   | `lint-counts` | 48          | 19                 |

   That's the whole of `sliks`, and only part of it moves. If slice-049b's folder is at none in these two as well, tests too, a word in 5 is all it needs; if that was only for the lists kept by file, it's slice-049b's to bring down, before the move.

3. **Coverage is no problem today, so it needs only a line in the validation.** A package has to reach 100% by its own tests alone, and I thought that some of messages might be covered by the commands' tests. It isn't so: `tests/unit/sliks` by itself covers all 26 files of `src/sliks`, at slice-062f's `8e638f1f`. The same run on slice-049b's folder, before the move, would say if that's still so.

**The rest of 4 is right.** `PARAMETERS_TO_CLEAR` has the folder, and the other list beside it, `COLLECTIONS_TO_CLEAR`, hasn't. The fences on `node:sqlite`, the stores and `@evolu/*` are held after by the package's row. `src/facts/v1` can't be reached from another package.

**And slice-064b's gap, a package's second entry:** yes, that's how I'd have it. A file moved to a place that `exports` names is that entry, and `gives` is of what's left. My yes to the second draft (1010) stands with it in.
