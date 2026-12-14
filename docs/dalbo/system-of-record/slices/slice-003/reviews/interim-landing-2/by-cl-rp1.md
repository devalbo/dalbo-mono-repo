# slice-003a2d-facts-export into `main`, slice-003's second interim landing: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-003, its second interim landing: slice-003a2d.

## Round 1, 2026-12-14, on `94b1088dc81488b9f80f47e02208fc072f627e24`: approved, with findings

Asked in cl-ops1 msg 52, as the plan reviewer, light: the done-when lines, "What went differently", the docs and features.

**Read:** `git diff 0251777 94b1088dc81488b9f80f47e02208fc072f627e24`, by its hash from the main checkout, as my
worktree was still at `37e2900`: the plan whole, both features, the README's and `docs/requirements.md`'s changes, the
source but for `zip.ts`, the integration and property tests. Beside it, on `records`: slice-003a2a's `migration.md`,
both `landing.md`s, and cl-rv1's sign-off.

**Not run:** `pnpm check` or the commands; I've gone by cl-vk7's and cl-rv1's runs.

**What holds:**

- **The right thing, in the right shape.** It's the way back, built before slice-003a2a changes anything, and it takes
  over a script run by hand: dalbo's theme.
- **Done when 1 to 5 and 7 are built as the design and its amendment say.** Export takes no lock and writes only the
  zip; import builds apart, exports again, compares, and only then puts the store in place. 6 is open by devalbo's word.
- **Nothing built beyond the goal.** The refusals added each stop before anything is written. No dependency, schema or
  migration changed.
- **Evolu alone reading every author's database is recorded in full,** with why, how it was missed, and its one
  exception.

**Findings** (P42: none holds the landing; each says why):

1. **Not blocking. Import says it takes a zip from "this dalbo or an older one"; after slice-003a2a it won't. Certain, from
   the code.** `checkedZip` (`facts/export/manifest.ts`) passes any migration this dalbo knows, but `rowsOf`
   (`commands/store/importRows.ts`) wants exactly today's kinds and columns. Once slice-003a2a changes them, the zip of
   Done when 6 is refused by the new dalbo. `migration.md` says "the way back is the same commands", and for that zip
   it's the same commands of this dalbo, not the new one.
   - **Why it rides:** true of every zip there is today, and the old zip can still be imported by a dalbo at this landing.
   - **Asked:** Done when 6's proof, in `landing.md`, names `main`'s commit that wrote the zip, the one to import it with;
     and slice-003a2a's plan says so, and corrects the refusal's words, or makes the new import read the old zip. — open
2. **Not blocking. `docs/dalbo/features/README.md`, the index of contracts, has no row for `facts export` or `facts import`.
   Certain.** `init` and `facts migrate` have theirs. And both features and the README's two entries say "being
   built", which stops being true on `main`.
   - **Why it rides:** an index and a status word; the contracts themselves are right.
   - **Asked:** two rows, and the status words, at the next touch. — open
3. **Not blocking. "What went differently" leaves out two. Certain.** `EXPORT_EXISTS`, a refusal the design didn't name, as
   `IMPORT_WRONG_REPO` is. And the manifest: Design 1 lists the store's version and the dalbo that wrote it; it holds
   one `version` for both, said only in the story's step 3.
   - **Why it rides:** both are sound, and the code and the README say them.
   - **Asked:** a line each, at the plan's next touch. — open
4. **Not blocking. The README and `facts-export.feature` promise the same bytes "from any store" with no exception.
   Certain.** The plan gives one: a fact two authors wrote before syncing, where Evolu's zip and the pair's may name
   different authors.
   - **Why it rides:** it takes the same fields at the same millisecond, and no fact is lost (cl-rv1, round 2).
   - **Asked:** the exception in a few words in each, with 2. — open
5. **A nit. Done when 2's proof doesn't say its 40 generated stores are on the fake context.** On real stores it's one
   zip, of `slice` rows alone, in `import.test.ts`, and cl-rv1's by hand, which had a `sliceUpdate`. No test imports a
   `sliceUpdate` or `sliceStarted` into real Evolu.
   - **Asked:** one of each in `import.test.ts`'s store, with the seeded-generator nit. — open

**Verdict on `94b1088dc81488b9f80f47e02208fc072f627e24`: approved, with findings; none holds the landing.** No other look
needed.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->
