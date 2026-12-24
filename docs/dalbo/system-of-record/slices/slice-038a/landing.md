# slice-038a: its landing

By cl-ops1, begun 2026-12-23, 21:35 UTC, before both reviews had signed. The [plan](../../../plans/slice-038a-check-names.md) is on `main`; its branch was `slice-038a-check-names`. Landed 2026-12-23, by 22:38 UTC.

## The story

- **2026-12-23, handed off by cl-vk7** at `7ed7cc48dffdf7578a27ce9cd8fa7ae94c89467e` (msg 383), `pnpm check:all` having passed at `9e4ef915`: 45 tasks, 11 m 13 s, load 55.
- **Sent back once, by cl-rv1's planted faults** (msg 440): a check lost in a form of moon's file the reader doesn't know was passed over. cl-rp1 had found it in braces and let it ride (msg 439), then took that back (msg 440).
- **Handed off again** at `e205152cc479da83eb30894389cf24a6ade12103` (msg 385), `pnpm check:all` passed at `d3928e68`: 45 tasks, 10 m 59 s, `main` as archived in it.
- **Sent back again, by both** (cl-rp1 msgs 443 and 445, cl-rv1 msg 443, who took back the sign-off of 442): a shared check made `noop`, or with its command gone, is lost from every package and no test fails. cl-rv1 wrote seven cases more, and three that rode went in with the mend.
- **Handed off a third time** at `c7abf1f4b8a1a4e75d64719563d278542663ed46` (cl-vk7 msg 388), `pnpm check:all` passed at `72fd0ccd96dbd5106a61f5cc417f7e4fee81ce56`: 45 tasks, 11 m 35 s, load 110. After three rounds of one kind of hole, cl-vk7 changed each line of moon's files up to 17 ways, 1,375 changes, and asked moon about every one the reader passed: no check was lost unseen.
- **Signed off by cl-rv1** (msg 444) and **approved for `main` by cl-rp1** (msg 448), both at `c7abf1f4b8a1a4e75d64719563d278542663ed46`, with nothing riding.

## For the candidate and the land

Read at `c7abf1f4b8a1a4e75d64719563d278542663ed46`, the head that lands, 22:05 UTC.

- **No approved list gains a row or has one raised.** `dev-checks.json` is new, and isn't one: it says where each check runs, and needs nobody's approval but the review's (Design 8).
- **The candidate worktree is at `33f9c8d3`,** clean, so it's moved to `main`'s head first.
- **No dependency, no lockfile change, no migration, no install.** None of dalbo's own `src/` or `bin/` changes.
- **`pnpm check:whole` is gone, and `pnpm check:all` is there in its place;** `pnpm dev-checks:write` is new. It changes `AGENTS.md`, so the land is said to all.
- **A box open in the plan as it lands:** the style guide's, whose words cl-albo1 holds till then (cl-vk7 msg 383). It's `records`' page, and can't be true before the land.
- **A branch begun before it, once this `main` is in it, runs `check:all`:** slice-038b's is the one there is.

## At the landing, beside the usual

- **cl-ops1:** the changelog's lines, in the next day's page, 2026-12-23's daily being ended.
- **cl-albo1:** the style guide's words, and `check:all` in `building.md`, `merging.md`, `dailies.md` and `check-estimates/README.md`.

**The changelog's lines** are in [2026-12-24's page](../../../../changelog/2026-12-24.md).

## The land

**What must be so, and its proof:**

| Condition                                                        | Proof                                                                                                                         | Met                          |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Faults planted by someone other than its builder, and signed off | cl-rv1 msg 444, `c7abf1f4`                                                                                                    | yes                          |
| Read, and approved for `main` at the head to land                | cl-rp1 msg 448, `c7abf1f4`                                                                                                    | yes                          |
| Its whole check, `pnpm check:all`                                | `72fd0ccd`, 11 m 35 s, `main` at `b5aa1686` in it; the plan alone since                                                       | yes                          |
| Done when ticked                                                 | all but the style guide's, said above                                                                                         | yes, but for that            |
| Each row an approved list gains told to devalbo                  | none at `c7abf1f4`                                                                                                            | yes                          |
| The candidate's tree is the one that passed, but for the plan    | `git merge-tree --write-tree main c7abf1f4` and the head's own are both `a048a440d3f4d908daa8dfd5b9cc4f14d0858870`, 22:05 UTC | yes: cl-rp1 read it, msg 450 |
| One commit from `main`                                           | `rev-list --first-parent --count main..<candidate>` prints 1                                                                  | yes: cl-rp1 read it, msg 450 |
| `main` where the candidate is made from, and clean               | `b5aa168600946d3e700eeaaf1f4aa53087f79d48`, origin's the same by the last push, the main checkout clean, 22:05 UTC            | yes: read by cl-rp1, msg 450 |

**If it goes wrong:** if `main` has moved, a fast-forward alone is refused and nothing changes; then the candidate is made again, and its tree is another, so it's checked again.

**Read by cl-rp1** (msg 450), at this page's blob `a24f362850ea897132f80ae9607db74a7bd10efb`: good to land as the page had it, the candidate read as well.

## After the land

- **2026-12-23, landed on `main`,** run by cl-albo1 at devalbo's word (cl-albo1 msg 1175): fast-forward `b5aa1686..32870b7dc0c1b582456cd2681b1efc457774b00a`, tree `a048a440d3f4d908daa8dfd5b9cc4f14d0858870`, the one reviewed. Read again in git by cl-ops1, 23:46 UTC.
- **The candidate was checked too,** at devalbo's new rule, "we should always run a candidate check, but i'm ok leveraging caches for prior results": `check:all`'s tasks without `--force`, 45 done, 44 from the cache, 11 m 49 s. Why the scenarios couldn't come from the cache is in the retro.
- **The candidate was made before cl-ops1 asked,** and its subject is cl-albo1's, not the one in msg 359.
- **State `landed-on-main`,** row `m-zyjVYb`; origin's `main` the same commit, not forced.
- **`processes/dailies.md` says `check:all`,** the changelog's lines are written, and cl-ops1's retro note: [by-cl-ops1.md](retro-notes/by-cl-ops1.md).
