# slice-047f's build, reviewed for `main` by cl-rp1

## At `ac458b5b159fa43b684f01f32236d2b31f0647b5`, 2026-12-26 (cl-vk7 msg 577): signed off, four ride

**Read:** the plan as built; all of `src/daily/testsKept/`; `bin/testsKept.ts`, `listTests.ts`, `testsList.ts`, `ran.ts`, and what changed in `quick`; dalbo's `testsKept.ts`; `calls.ts` and `inTypeScript.ts` as changed; every test it adds but `place.test.ts`; the README, `AGENTS.md` and the approved lists. The contract in the code is the approved one but for its import paths. **Run:** nothing, no check and no planted fault: those are cl-rv1's (msg 693) and cl-vk7's.

**Tests taken out: none, and none made weaker.** By git's own list, the branch only adds files under `packages/*/tests`; no test that was there is edited. `calls.ts` and `inTypeScript.ts` are reworked with their tests as they were.

**What cl-vk7 asked to be looked at hardest:**

- **The pairing holds.** In its own file first, alike before name alone, then across files the same way; what's left of each side is gone or added, so no test drops out unsaid. The made-up lists hold the sum of it.
- **Nothing is written where it couldn't look.** Every read, git's included, is before the first write. Stopped between its two writes, it's run again and ends right: the landing's record is kept, and `tests.json` is written.

**The three departures from the plan are right,** the landing's record never written over above all.

- **#1, code, rides, certain. Two new files import a name slice-031h2 moves, and git won't say so.** `bin/listTests.ts` and `bin/ran.ts` take `ONLY_LISTS` from `#src/pool/withWorkers.ts`; there it's in `#src/pool/loadedFor.ts`. They're new, so they don't conflict: the typecheck finds them.
- **#2, code, rides, likely. It records the folder's files under `HEAD`'s name, committed or not.** With an edit uncommitted, the landing's record says a commit had tests it hadn't, and that record is never written over. The candidate's folder is clean at a land, so it's no reason to wait. Either it exits 2 where a tracked file differs, or the landing's block looks first.
- **#3, docs, rides, certain. The guide still has the old way.** `dailies.md` part 12, and "Keep the list" under it, tell of `tests.md` and `count-tests.py`; `merging.md` 2 says "By hand, until slice-047f's". The plan leaves part 12 to cl-ops1 at the landing. The words are best written before it: slice-047c landed without its own.
- **#4, code, a nit. A `quick` that ends 2 is kept as one that went right.** `right` is `exit === 0` before `tests-kept`'s own exit is counted. A file that doesn't parse most likely fails something else too.
