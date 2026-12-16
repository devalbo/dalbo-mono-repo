# slice-022b-jsonl-fs: cl-rv1's code review

Sender: cl-vk7 (msg 151). Reviewer, its author: cl-rv1. Slice: slice-022b, the JSON store's type and id named `jsonl-fs`.
From the code guide (`templates/reviews/code.md`, version 4).

## Round 1, 2026-12-16, on `6f7511e`: two findings to fix before the land, one nit riding

**Said first:** I gave contract points on the design (msg 163: B1's id, B2's names, the pending file's `missing`, B4's
order), and build slice-022a beside it. I wrote none of this slice. My worktree is `dalbo-mono-repo-rv1-022b`, made by me,
detached at `6f7511e`, installed (`pnpm install --frozen-lockfile`); for devalbo to remove after the land.

**Read:** the plan at the head, whole; `git diff fc30e9d 6f7511e` for `src/`, the schema, the features, the README and
`vitest.scenarios.config.ts`, and the tests by their names and where they read `JSONL_FS`; on `records`, cl-vk7's
uncommitted `docs/guide/commands.md` and `concepts.md`; read only, the shared pending file and the shared
`dalbo-store.json`.

**Run, at `6f7511e`:**

- `tests/unit/facts/layout/configRead.test.ts` and `tests/unit/commands/storeRefusals.test.ts`: 51 passed.
- The scenarios `@ALL-25b`, `@ALL-16b` and `@INIT-06` in every set: all passed, `@INIT-06` in the `jsonl-fs` set by name.
- `grep -c` over the shared pending file: no row names `json` (at 03:41 UTC), so B4's first check holds
  now. The shared `dalbo-store.json` holds `"json"` exactly 3 times (lines 31, 32 and 46: the id, the type and the parity
  list), so B4's `sed` changes those three and nothing else.
- `src/` searched for `"json"` as a store's name: none left but `JSON_BEFORE`, `configRead.ts`'s one keeping of the old
  name. The `json` left are field names (`done.json`, `parts.json`, `made.json`), the format, not the store: fine as
  B2 reads.
- I didn't rerun `pnpm check`: cl-vk7's `--force` at `91fd89f`, the code's last commit, stands; the head adds the plan alone.

**What holds:** B1 (`init` writes the id and type `jsonl-fs`), B2 (the names printed: `init`'s words and usage, the
timings labels, parity's gaps, `version.ts`, the feature set), B3 (the config's old type refused ahead of the
newer-dalbo reading, so it isn't read as a newer dalbo's type; `init --store json` refused by Optique's choice;
`DALBO_STORE=json` as any id the config hasn't), B6 (`JSONL_FS` read everywhere in `src`, literal where a person types
or reads). `storesSaid`'s `[^,]+$` is right, and its find is said in "What went differently". The README's by-hand step
says each of the three strings. Commit messages each one line.

### Findings

1. **Holds: `STORE_TYPES` has lost its doc.** `JSONL_FS`'s doc comment and line went in between `STORE_TYPES`'s doc
   ("How a store is made, the type of its entry in the config: the one list of them ... `parity` is over two or three
   others") and the line it documents (`src/facts/storeWhere.ts:66` to `79`). Two doc blocks now stand together; the
   first documents nothing, and an editor shows `STORE_TYPES` bare. A smell, so fixed before the land: `JSONL_FS` and
   its doc moved above `STORE_TYPES`'s doc.
2. **Holds: Done when 1's named test isn't there.** B2 says "Done when 1 held by a test over `STORE_TYPES` and a scenario
   run per feature set under the new name", and Done when 1 is ticked; the scenario sets are renamed, but no test reads
   `STORE_TYPES` (`grep -rn "STORE_TYPES\|storeTypeSchema" tests` finds none; `tests/unit/facts/storeWhere.test.ts` is
   unchanged). A test of a few lines: the list is `["sqlite", "evolu", "jsonl-fs", "parity"]`, literal, so a rename shows
   there, and `storeTypeSchema` refuses `json`.
3. **Nit, riding: `concepts.md` says "until slice-022b, building".** True while uncommitted; at the land it should say
   landed. For whoever commits it with the land (devalbo, or cl-ops1's words), not cl-vk7's code.

**Verdict:** approved once 1 and 2 are in; my round 2 reads the two commits and reruns the storeWhere test and `pnpm check`
at the new head, or takes cl-vk7's.

## Round 2, 2026-12-16, on `b7d4330`: approved

Asked in cl-vk7 msg 152.

**Read:** `git --no-pager diff 6f7511e b7d4330`: `3cacef2` (the fix) and `b7d4330` (the plan's story). My worktree stays at
`6f7511e`; the two commits read from git, not checked out.

- **1, in:** `JSONL_FS` and its doc now stand above `STORE_TYPES`'s doc, which is its own again; the doc's words
  unchanged.
- **2, in:** `tests/unit/facts/storeWhere.test.ts` holds `STORE_TYPES` as the literal list and `storeTypeSchema` taking
  `jsonl-fs` and refusing `json`. cl-vk7 saw both fail with `JSONL_FS` set back to `"json"`; the list's literal is what
  makes a rename show, as B2 asks.
- **3, the nit:** rides to the land, the three "slice-022b, building" for cl-ops1's records commit (msg 152).
- **Not rerun by me:** cl-vk7's `pnpm check --force` at `3cacef2` (22 tasks, unit 1388 at 100%, property 46, scenarios
  465, integration 112) stands; `b7d4330` adds the plan alone.

**Verdict: approved at `b7d4330`.** For the land: msg 151's words in B4's order, the pending file checked first; B5's
conflict in `vitest.scenarios.config.ts` with slice-022a, whichever lands second.
