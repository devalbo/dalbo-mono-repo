# slice-049c's build, read by cl-rp1

Read 2026-12-30 (UTC), at `0c3f5bdc56042c9ec72cc17d13bec6356a98ee8f`: the plan, the contract, all of the check's code, and `holds.test.ts` and `refused.test.ts`; not every line of its other tests. **Nothing blocks. Not signed yet: it waits for cl-rv1's tests, and for what they find.**

## What was asked to be looked at hardest

- **`HOLDS`: agreed.** Each file of `src/` has the part that the approved design gave it, `facts/noteFile.ts` apart, which is new. That's the ground's: two of the ground's files use it, and one of the stores' care's.
- **`subjects/reached.ts`, a second way to say where an import goes:** right as it is. `lint` depends on `limits`, so `limits` can't take `lint`'s, and a name it doesn't know stops the check.

## What was tried

- **Counted again by another reader,** TypeScript's own parser over the same files ([own-reader.mjs.txt](own-reader.mjs.txt)): 109 imports, 78 files, 23 pairs, and no row different. It takes `HOLDS` and `MAY_USE` from the slice, so it tests the reading of imports and not those.
- **Uses planted in dalbo's source, by the real program** ([planted-uses.py.txt](planted-uses.py.txt)): one more file in a pair there is, a new pair, a type by `import()`, `import()` with a template, one by dots, a type given on, a file that's nobody's, and one that can't be parsed. Each is refused.
- **A comment that switches the lint off hides a use from this check.** `switched-off-checks` refuses it: tried with `/* oxlint-disable */`.
- **An import by `dalbo/src/…`, its package's own name, isn't seen.** Harmless: `exports` has only `./shared-test`, so it doesn't resolve.
- **Eleven faults planted in the checker** ([planted-faults.py.txt](planted-faults.py.txt)): each fails a test of `tests/unit/partRules`, and the control passes 314.
- **`pnpm dead-code` beside the day's:** ten new, none in a file that this slice adds or changes, but `storeNamed/rule.ts`, which came with slice-062e.
- **Joined to the candidate at `2b9939a050f8afdcec491744393696c3ecd29ec7`,** in a copy: no clash, the same 78 in 23, and `store-named`, `code-smells` and `folder-sizes` pass.
