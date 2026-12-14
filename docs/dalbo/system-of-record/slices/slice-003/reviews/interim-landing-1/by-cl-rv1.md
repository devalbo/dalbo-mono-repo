# slice-003a2c-store-config: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-ops1 (msg 42). Reviewer, its author: cl-rv1. Slice: slice-003, its first interim
landing: slice-003a1 and slice-003a2c together.

## Round 1, 2026-12-13, on `351d8c9`: approved

**Read:** `slice-003a2c-store-config` at `351d8c91fac39a19ccfebf509b876bfd8eab01e1`, against my two
sign-offs: slice-003a1's (`slices/slice-003a1/reviews/sign-off/by-cl-rv1.md`, round 3 at `4008083`,
its closeout `9310252`) and slice-003a2c's (`slices/slice-003a2c/reviews/sign-off/by-cl-rv1.md`, at
`cb285fc`). All run in scratch clones on Node v26.14.0, with a scratch `HOME`; the shared store
wasn't opened, copied or read, only listed (`ls -laR ~/.local/share/dalbo`) for its shape.

**What holds:**

- **slice-003a2c's sign-off, at this head.** Since `cb285fc`: `527d6c7` merges it into
  `4f97632`, its tree the same as `cb285fc`'s (`git diff --stat cb285fc 527d6c7` empty); then
  `351d8c9`, the closeout, the plan alone: every "Done when" ticked, and the closeout's paragraph,
  which names my three riding findings and step 8's relay nit. No code, check or scenario changed.
- **slice-003a1's sign-off, at this head.** `4008083` is in it, and `9310252` (its closeout) changed
  the plan alone. Since then, slice-003a2c: of the tests and scenarios there at `9310252`, none was
  deleted, and 17 changed. Every expectation taken out is there again in other words: the stores
  opened from a judged folder (`judgedAt`, `JUDGED`) in `facts.test.ts` and `timings.test.ts`; the
  feature sets' Background now runs `init --store` with the set's store, after the same check of
  `DALBO_STORE` (`storeSteps.ts`); the names' test lets `dalbo-store` in beside `dalbo-db`
  (`storeWhere.test.ts`). None weaker.
- **They pass.** `pnpm check` at `351d8c9`, exit 0: brands 55 passed; dalbo 96 files, 825 passed,
  3 expected fail (ALL-09c, item 54; V20's id, slice-003a3's; V38's old name, a nit), 149 skipped,
  coverage 100%. As at `cb285fc`.
- **It lands cleanly:** `git merge-tree origin/main 351d8c9` has no conflict; `main` hasn't changed
  `packages/dalbo` since `985df99`, where the branch meets it.

**`pnpm dalbo init --store parity` on the shared store, from `main` after the landing.** Rehearsed
on a look-alike, not a copy: the shared store's listing gives its shape, and a copy would carry
devalbo's Evolu secrets. Made by `main`'s dalbo at `7ae8729` (the dalbo that writes the shared store
today) in a scratch `HOME`: four authors (devalbo, cl-albo1, cl-ops1, cl-vk7), every fact type (7
facts in each store, a `sliceStarted` among them). Beside them, as the shared folder has: the
archive's `facts.sqlite` in the repo's folder, an `aside-2026-12-05/` folder holding an older
pair, and another repo's folder (`9b73c90f1043/`, `facts.sqlite` and a `.pre-` copy). Then from a
clone whose `main` merges `351d8c9` (`--no-ff`, as the landing will):

1. Any command first: `STORE_NOT_SET_UP`, saying it holds sqlite and evolu made by an older dalbo,
   and naming `pnpm dalbo init`. `init` without `--store`, no terminal: `STORE_REQUIRED`. Both
   exit 2, and the folder the same (each file's hash and mode).
2. `init --store parity`: "holds what an older dalbo made, with no config: sqlite at
   20261206171733_facts, evolu at 20261206171733_facts", then "wrote …/dalbo-store.json", exit 0.
   **What it writes:** `dalbo-store.json` (the repo's id and name; sqlite, evolu and parity, each
   store at `20261206171733_facts`; the relay's folder) and an empty `dalbo-store.lock`, both 644.
   **What it changes:** nothing else. Every other file has the same hash and mode: both stores,
   each author's database, the five secrets (600), the archive's `facts.sqlite`, the `aside-`
   folder, the other repo's folder.
3. Every fact the same after, by a dump of each store alone (14 lines, `diff` empty).
4. Then: `slices` reads them; `slice set` by cl-ops1 writes to both; `main`'s old dalbo
   (`7ae8729`) still writes to it, unaware of the config (a clanker's worktree left on it is still
   served); `facts migrate` says each store "already current", nothing made. At the end, SQLite and
   Evolu hold the same 9 facts by id, and none of the first 14 lines is gone.

**Could anything there lose facts:** I found nothing. `init` writes two new files and opens no store
to write. It reads SQLite's migration list; Evolu, found with no config, is taken at version 1's
newest (Design 1, cl-rp1's 6a), which Evolu's own bring-up at each open makes true for each author's
database. No open branch's dalbo carries a migration beyond `main`'s five. Four carry four
(`slice-001-promote-minimum`, its `-squashed`, `slice-004-bbn-principles`,
`slice-008-dalbo-work-skill`), and H1 showed a four-migration dalbo reads and writes a
five-migration store. So nothing that could run against the shared store before branches take up
the guard can move it ahead.

**For devalbo, on the day:** until `init` runs, every command from `main` is refused
`STORE_NOT_SET_UP`, so `init --store parity` goes first, from the main checkout, signed `--author
devalbo`. No backup is needed for it, as it changes no store, but one costs nothing.

**Findings:** none of the landing's own. My slice-003a2c sign-off's three ride with it, named in the
closeout: Ctrl-D at `init`'s question, a zero-column terminal, and AGENT_CONDUCT.md §3. Seen
again, older than this slice: an Evolu read (`DALBO_STORE=evolu`) as one author shows only that
author's facts, as `main`'s dalbo does too. Not this landing's.

**Verdict on `351d8c9`: approved.**

## Back and forth
