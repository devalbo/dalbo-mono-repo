# slice-033b: `dalbo records checkpoint`: the store committed whole, with dalbo kept out

Branch `slice-033b-records-checkpoint`. Built by clanker-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: facts, adapters, pages, commands

**State: approved** by cl-rp1 (msg 227, its findings written in) and devalbo, 2026-12-22: "yes, approve 33a and 33b with the 200 ms release". **Built, reconciled, and signed off by cl-rv1 at `2b168d3b`** (msg 359). A subslice of slice-033, its last. It starts from slice-033a's branch, so both plans can be written and reviewed while slice-033a is joined (cl-ops1/251); its build waits for slice-033a's reconciled head, merged in. It lands with slice-033: "but we'll land 33 all at once" (devalbo, 2026-12-22). **It's slice-033b** (`yQrzv1tF`), added 2026-12-22.

## Why this slice

dalbo's lock is between dalbos, and git doesn't know it (item 202 a). A checkpoint made while dalbo writes can commit part of a write. The rule that keeps them apart, "no dalbo command running", is held by hand. Two things in today's block make it worse:

- **`git commit -- <paths>` reads the files again as it commits,** not what `git add` took. Tried in a scratch repo: a line written between the two was committed.
- **Its page check holds the store's lock for about a minute:** `pages render --check` on the shared store, 1,818 pages, 57.4 s, 2026-12-22. `everyPage` goes through every row again for every page. Any other writer is refused after ten seconds.

## Interview

| When       | Asked                                                       | Answered, in their words                                                  | Leads to                                                        |
| ---------- | ----------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 2026-12-22 | (asked)                                                     | "should we have a checkpoint lock?"                                       | the store's own lock, not a second one                          |
| 2026-12-22 | Shall I design it as a small slice to follow slice-033?     | "yes, design records checkpoint as a small subslice at end of 33"         | this slice; not after item 95's spike, as the catalog had it    |
| 2026-12-22 | The page fix first by itself, two subslices, or all in one? | "As two subslices"                                                        | the lock's timings, then the checkpoint, the page fix inside it |
| 2026-12-22 | A page out of date with the data?                           | "Update it, then commit (Recommended)"                                    | Design 2                                                        |
| 2026-12-22 | The format and fence checks in it too?                      | "Not yet (Recommended)"                                                   | Not here                                                        |
| 2026-12-22 | (the page render letting go of its lock)                    | "i'd want this as part of 33 (subslice), too"; "no, the page render lock" | Design 1, in this subslice                                      |

## Goal

```text
pnpm dalbo records checkpoint --subject "slice-033 records: the plans reconciled" docs/dalbo/system-of-record/roadmap.md
```

One commit on `records`: the store's logs and pages as they were at one moment, with no write half in it, and the documents named. Other dalbos wait a moment at most.

## Done when

- [x] A write made at the same time is in the commit whole, or not at all: a scenario, the write held partway on purpose.
  - _Held by:_ CHECK-11a and 11b; and by hand, 50 real checkpoints beside 51 writes, each commit's pages its own rows' (cl-rv1's H1).
- [x] The lock is held for the staging alone: with the first subslice's timings, under half a second for an ordinary checkpoint, some 200 files; one of every page, some 3 s, is timed and said (devalbo, 2026-12-22: "for ask 40, let's start with (a)"; `git hash-object -w` before the lock is there to take up if that proves too long).
  - _Held by:_ on a copy of the shared store: 0.22 s for 205 files; every page, 2,156 files, 1.3 s (cl-rv1's H3). CHECK-11b holds that it's let go before the commit.
- [x] `pages render --check` on a copy of the shared store takes under 2 s, and gives the same answer as before.
  - _Held by:_ 1.62 s, where `main`'s takes 80, the same answer (H3); PAGES-06 and P-PAGES.
- [x] A write started during a long render gets the lock before the render ends, and both are whole: a check with a stepped clock.
  - _Held by:_ P-RENDER, and the unit tests of case 2.
- [x] A write killed between its facts and its pages, during a render, in a folder the render has passed: its page is still named stale after. A scenario.
  - _Held by:_ **P-RENDER, a property test and not a scenario:** it stops at each operation, chosen by its seed, where a scenario could stop at one. Agreed by cl-albo1.
- [x] A commit refused leaves nothing staged: a scenario.
  - _Held by:_ CHECK-21.
- [x] Each refusal below: a scenario.
  - _Held by:_ CHECK-12 to 21.
- [x] `processes/records.md`'s blocks, the catalog, the README: in the build's commits.
  - _Held by:_ read against the build at the sign-off, a refused render's words since put in (cl-vk7 msg 316). All but the README are on `records`.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.
  - _Open:_ cl-rp1's review for `main`. `pnpm check --force` passed at `2b168d3b`, 24 tasks, coverage's among them (cl-ops1 msg 260); after it, words alone.

## Design and contracts

1. **The pages made fast, and the lock let go between folders** (devalbo, 2026-12-22: "can we have render lock/release at a directory level to give others a chance to access lock during longer operations?").
   - **Fast:** the rows grouped by page once, not gone through again for each. They're read under the lock, and the pages worked out with it let go.
   - **A folder at a time:** the lock is taken to write one folder's pages, then let go. A folder with nothing to write takes no lock and has no pause (cl-rp1's 24).
   - **Within a folder too, once held for about 200 ms** (18, cl-rp1's ask 21; devalbo, 2026-12-22: "yes, approve 33a and 33b with the 200 ms release"). Messages are one folder an agent: 690 pages took 6.9 s to write, and about 1,000 would pass the ten seconds that refuse others.
   - **Looked at again each time the lock is taken** (20): a journal left behind is replayed; the store's version judged, and the render refused if it's newer now; and the logs' text compared, about 9 ms for all, the rows read again if it changed. So an older page is never written over a newer one.
   - **The stale list is taken from, never written whole** (17): the render removes only the names of the pages it wrote, reading the list again under each hold.
   - **`--check` reads the rows and the pages under one hold** (19), about 30 ms, and compares them after, so a write that comes later can't make a good page look stale.
   - **Others do get in:** a waiting dalbo tries every 20 ms and there's no queue, so the render waits longer than that before it takes the lock again.
   - **Safe between folders:** a page is made from the rows alone, and each write brings its own pages up to date. A render stopped partway leaves whole pages, some still stale, for the next.
   - **One lock still, not one a folder:** a single write touches several folders' logs and pages, so it would have to take many, in one order everywhere. And what must be all or nothing, `migrate`, `import`, the staging below, holds the lock throughout.
2. **The steps:**
   1. Before the lock: the paths named are there or were, and changed; the pages rendered again where stale (devalbo), one kept by hand named and left.
   2. **Under the store folder's lock:** a journal a stopped write left is replayed, and the pages it left stale written (cl-vk7's msg 300, 2026-12-22: without them its facts would be committed and its pages old, against the first Done when); nothing is staged already; then `git add` of the store's logs, its pages and the paths named, and `git write-tree`, which names what was staged.
   3. The lock let go.
   4. `git commit -m <subject>`, **with no paths,** so it holds what was staged. Just before it, `git write-tree` has to give the same tree (21): a `git add` by hand doesn't know dalbo's lock, and one made in between was committed when tried. Refused by git or a hook, what was staged is unstaged, and git's words are said.
3. **What's always taken:** `store/`'s logs and the pages, from the JSON store's root. **And `by-hand.md`, whole,** as `records.md` has every checkpoint do (23). Never the journal or the stale list. Every other file is named by whoever calls it, as `records.md` has it.
4. **Its git goes through a port of its own,** `Checkpoints`: `state()` (the branch, a merge under way, what's staged), `stage(paths, but)`, which gives the tree, `commit(subject, tree)`, `unstage()`, so no test runs real git.
5. **Its own record** waits in the pending file, as a read's does, so the store is clean after.
6. **It never pushes,** and never merges or checks out.
7. **The maintainer runs it,** as every git write on `records`.

| Refusal               | When                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------- |
| `JSON_STORE_REQUIRED` | the store keeps no JSON store, so has nothing git keeps                                       |
| `CHECKPOINT_STAGED`   | something is staged already, named; another's checkpoint, or one stopped partway              |
| `CHECKPOINT_CHANGED`  | what's staged isn't what this checkpoint staged; nothing is unstaged, since some is another's |
| `CHECKPOINT_MERGING`  | a merge is under way, which a commit with no paths would finish                               |
| `NOT_ON_RECORDS`      | the worktree isn't on `records`                                                               |
| `GIT_BUSY`            | another git holds `index.lock`; nothing was staged                                            |
| `CHECKPOINT_NOTHING`  | nothing has changed                                                                           |
| `PATH_NOT_CHANGED`    | a path named has no change, or isn't in that repo                                             |
| `STORE_LOCKED`        | another dalbo held the lock past the wait                                                     |

**Not here:** the format and fence checks, which stay in the check's block for now (devalbo); the secrets scan (slice-025); merges and checkouts on `records`, which need the lock from start to end (`records archive`).

## Implementation steps

1. The pages made fast. A commit of its own, so its timing is read alone.
2. The catalog's entry, the parser, the port and its fake.
3. The steps and the refusals, each with its scenario.
4. The docs, `records.md`'s blocks with them; `pnpm check`; the hand-off.

## Validation

The scenarios above, over the fake port. By hand, once, in a scratch repo with real git: a checkpoint while another process writes in a loop, 50 times, each commit's logs read whole.

## Timings

`pages render --check` before: 57.4 s. The staging and the whole command, on a copy of the shared store.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1, after devalbo's "yes, design records checkpoint as a small subslice at end of 33".
- **2026-12-22:** Interviewed; the answers are rows above, and the design says what they decided.
- **2026-12-22:** Reviewed by cl-rp1 (msg 227), approved once 17, 18 and 19 were written in: they are, with 20 to 24.
- **2026-12-22:** Approved by devalbo.
- **2026-12-22:** Its contract reviewed by cl-rp1, cl-vk7 and cl-rv1; what they asked for is written in.
- **2026-12-22:** built by cl-vk7, its checks by cl-rv1; reconciled by cl-ops1, signed off by cl-rv1 at `2b168d3b`. "Done when" ticked by cl-albo1.
- **Next:** lands with slice-033.
