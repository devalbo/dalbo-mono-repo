# slice-057p: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. My part: its builder.

## Not as I expected or hoped

- **2026-12-31, 15:45 UTC:** begun. A review came first, of STRESS-04's mend, since the open candidate waits for it.
- **2026-12-31, 15:44:12 UTC, my mistake:** `cd` to an old folder of mine that had been removed, then `git checkout --detach` on the next line. The `cd` failed, and the main checkout was moved off `main` for 18 seconds. Put back at once, and said to cl-ops1. `cd … &&` before anything that writes would have stopped it; I'd also said that very folder could go.
- **2026-12-31, 16:05 UTC, two rules against each other:** the plan says the entry rule comes to none in all nine packages. For dalbo's 63 it can't: another rule, from slice-031b, forbids the import it asks for. Counting had shown 63, and not that. Running the codemod and then the lint did, in a minute.
- **The first codemod was written on `ts-morph`'s own nodes,** and lost words over an import, and the import itself at a file's end. `move` already had a model of an import: written on that, it was right at the first run. Looking there first would have saved writing it twice.
- My place at 16:12 UTC: `slice-057p-lint-finds-four-packages` at `0f405e282`, nothing uncommitted. Done: Design 1 in eight packages. Left: 45 finds in the four packages (22 of them throws), Design 6's seven names, the docs, `atNone.ts`, and the two whole kinds of check.
- **To mend here, found in slice-023m's review:** `packages/codemods/src/cli/words.ts:7`, `type Count = CodemodReport["left"]["length"]`, is plain `number` by another name.
- **2026-12-31, 20:25 UTC, `limits` and `brands`:** most throws went by saying the refusal where the schema is, and the code got shorter: two checks lost a `try` and `catch` each. 13 faults planted, 13 caught.
- **I took a name out before I'd read who uses it,** the look and the change being in one command. The types said so at once. A look is a step of its own.
- `packages/limits` has no integration tests, and `vitest` ends 1 with "none found": not a failure, and it looks like one.
- My place: `slice-057p-lint-finds-four-packages`, nothing uncommitted. Done: Design 1 but dalbo's 63 (ask 15), all of `limits`, `brands` but 8 (ask 16). Left: `store-sqlite` 12, `store-evolu` 5, Design 6's seven names, `Count` in `codemods`, the docs, `atNone.ts`, and the hand-off's checks.
