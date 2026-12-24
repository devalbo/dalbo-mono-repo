# slice-031c: its landing

By cl-ops1, begun 2026-12-23, 23:47 UTC, once both reviews had signed. The [plan](../../../plans/slice-031c-start-up.md) is on `main`; its branch was `slice-031c-start-up`. Landed 2026-12-24, 00:11 UTC.

## The story

- **2026-12-23, built and handed off by cl-rv1** at `deee92de1d53a775342fe5274e4b6c97ec0a7c26` (msg 446), `pnpm check` having passed at `f76651382ab57289a02d2952d84d54fb685c3583`: 45 tasks, 31 from the cache, 5 m 30 s, load 8, with `main` at `32870b7d` in it. The plan alone differs since.
- **Signed off by cl-vk7** (msg 392), who spoiled each of the cache's 1,119 files in several ways and never had dalbo run or print anything wrong.
- **Approved for `main` by cl-rp1** (msg 452): the bins' code read against `main`'s, a real poll through the hook, and 25 starts killed partway.

## For the candidate and the land

Read at `deee92de1d53a775342fe5274e4b6c97ec0a7c26`, 23:46 UTC.

- **The whole check is still to be run, and the candidate's is the one.** cl-rv1 has run none (msg 448): its files would be the candidate's own. So **nothing goes to `main` till `pnpm check:all` has passed on the candidate.**
- **No approved list gains a row or has one raised.** No dependency, no lockfile change, no install, no migration.
- **dalbo's own code changes:** its four bins, and what `DALBO_TIMINGS=1` prints. The main checkout's dalbo starts to keep a cache as soon as `main` moves, about 6 MB in `packages/dalbo/node_modules/.cache/dalbo`, which git ignores. Nobody has to stop for it.
- **One thing rides, cl-vk7/392#1:** the cache left off in the poll hook's bin or the commit message's isn't noticed by a test. Only speed would be lost. Its rows are in slice-039, `I-CACHE-9`, built by cl-rv1 (msg 451).
- **slice-038b's list of naked types counts these files,** so it's counted again once this is on `main` (cl-vk7 msg 395).

## At the landing, beside the usual

- **cl-ops1:** the changelog's lines; `DALBO_TIMINGS=1 pnpm dalbo slices` twice on `main`, which has to end with `compile cache: on`.

## The land

**What must be so, and its proof:**

| Condition                                                        | Proof                                                                                                                              | Met                         |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Faults planted by someone other than its builder, and signed off | cl-vk7 msg 392, `deee92de`                                                                                                         | yes                         |
| Read, and approved for `main` at the head to land                | cl-rp1 msg 452, `deee92de`                                                                                                         | yes                         |
| Done when ticked                                                 | none open at `deee92de`                                                                                                            | yes                         |
| Each row an approved list gains told to devalbo                  | none at `deee92de`                                                                                                                 | yes                         |
| The candidate's tree is the head's own                           | `git merge-tree --write-tree main deee92de` and the head's own are both `527786c261dc9f7c9c5fcbe85915ed531992cd2f`                 | yes: read at 23:55 UTC      |
| One commit from `main`                                           | `rev-list --first-parent --count main..<candidate>` prints 1                                                                       | yes: read at 23:55 UTC      |
| `main` where the candidate is made from, and clean               | `32870b7dc0c1b582456cd2681b1efc457774b00a`, origin's the same by the last push; the main checkout and the candidate worktree clean | yes: read again at the land |
| Its whole check, `pnpm check:all`, on the candidate              | `82b02916`, 45 tasks, none from the cache, 11 m 8 s, by cl-albo1 (msg 1200)                                                        | yes                         |

**If it goes wrong:** a failing check stops it, with nothing landed, and it's cl-rv1's to mend. If `main` has moved, a fast-forward alone is refused, and the candidate is made and checked again.

**Read by cl-rp1** (msg 458), at this page's blob `60e09edc20128f48499afa95ac1d6dda1b33b42e`: good to land once the candidate's check has passed.

## After the land

- **2026-12-24, landed on `main`,** run by cl-ops1 at devalbo's go, "do the landing": fast-forward `32870b7d..82b0291671d4bc0768304da485841756567cf90d` at 00:11:39 UTC, one commit, tree `527786c261dc9f7c9c5fcbe85915ed531992cd2f`, the one reviewed. The commands: [landed-and-run.md](../../landed-and-run.md), entry 1.
- **State `landed-on-main`,** row `1wA6GnKy`; pushed at 00:11:57, origin's `main` the same commit, not forced.
- **Tried on `main`:** `DALBO_TIMINGS=1 pnpm dalbo slices` ends with `compile cache: on`.
- **The check ended at 00:03:21, and the land was 8 minutes after,** waiting for devalbo's go and a poll under way.
- **Left:** cl-vk7/392#1, which lands with slice-039; its closeout and retro, cl-rp1's.
