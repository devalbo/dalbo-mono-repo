# slice-055d: dalbo's facts tests cleaned of every smell but their imports

Branch `slice-055d-facts-clean`. Decided by devalbo.

Affects: 32 test files in `packages/dalbo/tests/unit/`: `facts/`; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 145); the second version, by cl-albo1, read against `main` at `625ac3849fd0e0baa99693931e085d245bc9817d`. slice-055d, `rSwMWAvi`.

## Why this slice

A piece of slice-055, done as slices 055a and 055b were, by the same script and the same way of working. dalbo's own tests are the most of what's left.

## Interview

- devalbo, 2026-12-27: "any more code smell chunks for rp1?"; then, shown this and what else is free, "let's make a list of 3".
- devalbo, the same day, of each clearing: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, the same day: "are the sections being ratcheted down for everything, or just plain types?"; "i'm wondering if it's better to clean up a whole section entirely, or do a single type of cleaning across the repo type by type?"; then "yes", to both: what a script can do goes by type, and what has to be read goes by section, these three first.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, its imports and four lint rules, a script does.

## Done when

- [x] **None of these is left in these files,** but one named in the plan with why it stays:

  | What                                                                                                      | Here now        |
  | --------------------------------------------------------------------------------------------------------- | --------------- |
  | tests whose three parts aren't named (`no-aaa`)                                                           | 228             |
  | the other code smells: `as-const`, `let`, `unknown`, `loose-shape` and the rest, but what Design 3 leaves | 74              |
  | plain types                                                                                               | 61, in 17 files |
  | what the lint's design rules flag, but what Design 3 leaves                                               | 148             |

  **Shown:** each file's finds listed again at `ad402e81`. Left, all by Design 2: eight files that import from more than ten places (`layout/backup`, `bringUp`, `make`, `migrateHeld`, `migrating/readOld`, `rebuild/onTheTree`, `sets/rowsCompared` and `v1`), since fewer would need a helper designed to gather what they open; and five methods in `rebuild/vfs.d.ts`, which `StoppingProvider` overrides, so they can't be said as properties.

- [x] **No test says anything else than it did:** no expected value, title or number of tests is changed by the cleaning, and `same-tests.mjs`, slice-055a's, finds each test the same across the laying out. **Shown:** from `e55c3d9f` to `ad402e81`, 36 files and 228 tests, 0 not the same; with one expected value changed in `export/zip.test.ts`, it names that test and fails. The section's tests are 256 before and after, by the same titles, 35 of them under another heading (below), and 329 pass as they did, cases counted.
- [x] No count of any list has risen, and none is loosened. **Shown:** at `ad402e81`, each row that changed since `f97b6809` is lower, and with slice-033c in, none is above `main`'s or slice-033c's; 18 files' rows are off `naked-types.approved.json`, and `unicorn/error-message` has come to none, so it's an error now, named in `atNone.ts`.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Two commits, or two runs of them, never mixed.** First the cleaning that changes code: plain types, the other smells, the lint's. It's read as code, every line. Then the laying out, which adds comments and blank lines alone and is read as slice-055a's was, its Design 1 to 5. A test that acts, checks and acts again has its parts named again, in order.
2. **One that can't go without the test being made otherwise, or a helper being designed, is left and named,** with why: a `@ts-expect-error` that is itself what's tested, for one. A file or a function near its cap is split, without asking.
3. **Left, as each is done over the whole repo at once:**
   - **the imports:** `parent-import`, `deep-import`, `folder-reach` and `entry-exported-in-tests`, slice-051's, and `folder-reach` after it;
   - **four lint rules that are one rewrite each, 572 finds here:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves` and `no-await-expression-member`, by a script, in slice-057. A line changed for another reason has them put right where it's changed.
   - **what only layout is,** blank lines and the like, which has no row.
4. **Left out, as slice-033c or slice-045d changes them:** `facts/parity/looks.test.ts` and `facts/parity/trio.test.ts`, 23 tests. They come with a later piece, once those have landed. **If they've landed when this is started, they're in,** and the counts here go by them.
5. **It's stacked on slice-055c's branch,** at `84b6667a`, which passes `pnpm check`, before that's signed off (devalbo, 2026-12-27: "yes"). They have no file of tests in common. What slice-055c's review changes is merged in here, and this lands after it.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** tests and their own helpers, never `src/`: one that needs `src/` changed is left and named. **Takes out:** 18 files' rows of plain types; rows of the other two lists are lowered.
- **Crosses:** slice-023c1, whose builder comes to dalbo's tests later and takes `main` with this in it; slice-051, which changes import lines alone.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The cleaning that changes code, a folder at a time.
2. The laying out, a folder at a time; `node packages/lint/bin/codeSmells.ts --today` with each step.

## Validation

- **`same-tests.mjs`** over the 32 files, from step 1's commit to the head. It's shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off, since `tests:kept` calls them gone and added (item 334).
- `pnpm check`.

## Timings

Asked for: how long it took, the cleaning and the laying out apart, for the sizing of what's left. By the clock, 2026-12-27 (UTC):

- **The cleaning:** about 17 minutes, 21:27 to 21:44, with a review of another slice in it.
- **The laying out:** about 3 minutes, 21:44 to 21:47. Sixteen groups were too long once laid out, and were split as code first.

## Verification record

| Step                                | Commit     | Verified by         | Came back                                                                                                                                                                                                                                                                                          |
| ----------------------------------- | ---------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1                                   | `e55c3d9f` | cl-rp1, its builder | the 329 tests of `facts/` passed; a group split off without its time limit failed first, and a title my rename had changed was found by comparing titles                                                                                                                                           |
| 2                                   | `ad402e81` | cl-rp1, its builder | `pnpm check` failed on two timeouts, `rebuild/timings.test.ts` and the clean-up after `limits`' `fences.test.ts`; everything else passed. cl-vk7's programs were writing to the disk on purpose at the time (cl-vk7/679), and the first failed in cl-ops1's candidate too, which hasn't this slice |
| slice-033c merged in                | `02ac884f` | cl-rp1, its builder | `limits`' 436 and `dalbo`'s 2,429 unit tests passed, those two among them                                                                                                                                                                                                                          |
| slice-033c's last commit in         | `5506766c` | cl-rp1, its builder | `pnpm check` passed                                                                                                                                                                                                                                                                                |
| `main` merged in, and cl-vk7's find | `0480249f` | cl-rp1, its builder | `pnpm check` passed                                                                                                                                                                                                                                                                                |

## What went differently from the plan, and why

- **slice-033c is merged in before its landing,** by devalbo, 2026-12-27: "i think you'll need to merge in 33c since that will likely be on main when these smell fix branches land". It conflicted in the three approved lists alone, and in no code; each is at today's counts, none above `main`'s.
- **`looks.test.ts` and `trio.test.ts` are out,** as Design 4 has it: neither slice-033c nor slice-045d had landed when this was built.
- **Step 1 is three commits,** `c6d0663e`, `604b13a5` and `e55c3d9f`: the first laying out showed which groups were too long, so it was undone, the room made as code, and done again.
- **Files split, each at a cap:** `layout/migrations` is a folder, `read` and `retried`; `layout/version` is a folder, `lists` and `folders`, with what they share in `seen.ts`; the write held open is out of `parity/devParityStore`, in `devParityHeld`, with what they share in `opened.ts`; the notes' test is out of `migrating/classify`, in `notes.test.ts`.
- **One helper is new,** `tests/helpers/older/oldStore.ts`, from the two rewrites' tests, which each had their own.
- **35 tests are under another heading,** nearly all from splitting a group, so `tests:kept` will call them gone and added.
- **Checks made stricter where the line was rewritten:** `migrating/oldKinds` asks for exactly one label that's a nit; `layout/bringUp`, for the whole list of migrations, not its last; `export/manifest`, that what's refused names `"version"`; a refused row's reason in `migrating/jsonRewrite`, that the files are untouched where a line isn't JSON too. `toEqual` is `toStrictEqual` on most lines changed.
- **Checks joined where a test had more than five:** each value that was checked still is.
- **One helper that was edited still had two plain types,** `tests/helpers/invented.ts`, found by cl-vk7 (685#1). They're none now: how many migrations an older dalbo had is 4, 5 or 6, so `bringUp.test.ts` says 5 where it said its list's length.
- **One file outside the section,** `packages/lint/src/lintCounts/atNone.ts`, one word, as `lint-counts` asks when a rule comes to none.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, added, drafted.
- **2026-12-27 (UTC), the second version:** the whole section cleaned, by devalbo, in place of its layout and plain types alone. Counted on `main` at `625ac384`.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **2026-12-27 (UTC):** to start before slice-055c is signed off, by devalbo, "yes".
- **2026-12-27 (UTC):** started, and built by cl-rp1.
- **2026-12-28 (UTC):** `main` merged in, with slice-033c on it; cl-vk7's find put right.
- **Next:** cl-vk7's six planted faults left to run, then the candidate.
