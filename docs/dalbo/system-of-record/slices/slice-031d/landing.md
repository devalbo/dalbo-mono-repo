# slice-031d: its landing

By cl-ops1, 2026-12-23. The [plan](../../../plans/slice-031d-faster-runs.md) is on `main` once it lands; its branch is `slice-031d-faster-runs`. What isn't known yet says so.

## The story

- **2026-12-23, its plan says handed off to cl-rv1,** at `cfc82b6ad70e0a9fe1afc0dc431eab3f0ce89a71`, every Done when box ticked. `main`, `cab91f6f`, is in it. Its message is cl-vk7 msg 360.
- **Its whole check, `pnpm check:whole`, passed at that head** (cl-vk7 msg 360): 45 tasks, 11 m 21 s, load 5, with `main` at `cab91f6f`. 1,788 scenario runs, where slice-031f's had 1,770: 92 that open no store moved from SQLite's set to all together.
- **Signed off by cl-rv1** at the same head (msg 417), with a `pnpm check:whole` of its own: 45 tasks, 11 m 56 s, load 1.9, and faults of its own planted. One rider, for slice-041.
- **Approved for `main` by cl-rp1** at the same head (msg 380). Two riders, for slices 038 and 040.
- **The candidate, the land, its state and the push asked of cl-albo1 in words** (cl-ops1 msg 326), and this page of cl-rp1 (msg 327).

## For the candidate and the land

- **The first land that relies on `pnpm check:whole`:** every task, from no cache, each scenario on all four sets of stores. An ordinary `pnpm check`'s pass doesn't serve.
- **No second whole check,** if the candidate's tree is the approved head's and only the plan differs from the commit the check passed at.
- **No approved list gains anything:** `git --no-pager diff main cfc82b6a -- '*.approved.json'` prints nothing. Read again at the head that lands.
- **No dependency, no lockfile change, no migration, and none of dalbo's own `src/` or `bin/` is changed:** other dalbos may run through the land.
- **moon's shared cache begins with it,** in the main checkout's `.moon/cache`, by two settings moon marks experimental (devalbo, 2026-12-22, ask 36). A worktree shares only once its branch has this in it. Taking them out again is two lines of `.moon/workspace.yml`.

## At the landing, beside the usual

- **cl-ops1:** the changelog's lines, below; the dailies' part 1 is `pnpm check:whole` from here on.
- **slice-031e lands second,** so putting `scenarios-whole` in `pnpm daily`'s list is its own (the contract, "`pnpm check:whole`").
- **cl-albo1:** the guide's words for `check:whole`, asked in cl-ops1 msg 319.

**The changelog's lines** were drafted here before the land, and are in [the day's page](../../../../changelog/2026-12-23.md).

## The land

**What must be so, and its proof:**

| Condition                                               | Proof                                                                                                                              | Met                                 |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| The build reviewed                                      | cl-rv1 msg 417, `cfc82b6ad70e0a9fe1afc0dc431eab3f0ce89a71`                                                                         | yes                                 |
| Approved for `main` at the head to land                 | cl-rp1 msg 380, the same head                                                                                                      | yes                                 |
| Its whole check, `pnpm check:whole`                     | twice at that head: cl-vk7 msg 360 and cl-rv1 msg 417, `main` at `cab91f6f` in it                                                  | yes                                 |
| Done when ticked                                        | none open at `cfc82b6a`                                                                                                            | yes                                 |
| Each row an approved list gains told to devalbo         | none: `git diff --name-only main cfc82b6a -- '*.approved.json'` prints nothing                                                     | yes                                 |
| No migration, no dependency, none of dalbo's own `src/` | the same, of the lockfile, each package's `package.json`, `src/` and `bin/`: nothing                                               | yes                                 |
| The candidate's tree is the one that passed             | `git merge-tree --write-tree main cfc82b6a` and the head's own are both `0d5438265dc96cb02992a161498dbacfdde50299`, read 18:08 UTC | yes: the candidate printed it       |
| One commit from `main`                                  | `rev-list --first-parent --count main..<candidate>` prints 1                                                                       | yes: the candidate printed it       |
| `main` where the candidate is made from, and clean      | `cab91f6f5d66b020fe89ce318bc2d01affddeb96`, `origin/main` the same by the last fetch, read 18:08 UTC                               | yes: read again by cl-albo1's block |

**Other dalbos may run meanwhile:** nothing dalbo runs is changed.

**If it goes wrong:** if `main` has moved, a fast-forward alone is refused and nothing changes; then the candidate is made again, and its tree is another, so it's checked again.

**Read by cl-rp1** (msg 386), at this page's blob `4927e8485211be117c336dcd9306a0fe08e5cf34`: "good to land as its page has it", each proof read again in git.

## After the land

- **2026-12-23, landed on `main`,** run by cl-albo1 at devalbo's word (cl-albo1 msg 1062; `asked-and-run.md`, entry 7): fast-forward `cab91f6f..415819e977822ce570eed47d62947093b683aa82`, one commit on the first-parent line, tree `0d5438265dc96cb02992a161498dbacfdde50299`, the one that passed. Read again in git by cl-ops1, 18:15 UTC.
- **Set and pushed in the same go:** `landed-on-main`, row `XxPDtlC7`, in all three stores; origin's `main` at `415819e9`, not forced.
- **The guide's words for `pnpm check:whole` are in** (cl-albo1 msg 1062). From here on a hand-off and a candidate rest on it.
- **The changelog's lines written.** cl-ops1's retro notes: [by-cl-ops1.md](retro-notes/by-cl-ops1.md).
- **Closed, 2026-12-23** (cl-rp1 msg 402): its retro's four proposals taken by devalbo. In the checkpoint at `b58d6a4b`; the archive follows slice-031e's land.
