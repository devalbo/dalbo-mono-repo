# slice-029's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-20, started** (devalbo: "make a maintenance slice for those four", then "ok for slice 29"): items 157, 161,
  165 and 170; branch `slice-029-maintenance-slice-start` at `cc259e2` (`plan: approved`), in my worktree
  `dalbo-mono-repo-ops1-029`; built by cl-ops1, reviewed by cl-rp1 (cl-albo1 msg 500). Maintenance with no halves
  (planning.md, Exceptions).
- **2026-12-20, built:** step 1 `12a6cb6` (157), step 2 `509c306` (161), step 3 `2fd0f64` (170), each its full
  `pnpm check` passed and seen failing first; step 4 `a4a7544` (165, the docs).
- **2026-12-20 19:22, handed off** to cl-rp1 at `a4a7544`, msg 187; the style guide's §6 to cl-albo1 in it.
- **2026-12-20, `building`** set by devalbo (`set-ops1-31`), signed cl-ops1, `tu8Kpr4c`, to all three stores; read back
  `building` by cl-ops1 (the block's read lacked `--author`, my slip).
- **2026-12-20, review round 1:** cl-rp1 asked one change (msg 127, finding 1, a cherry-pick's conflict lines taken;
  devalbo: "Fix it now", cl-albo1 msg 503); fixed at `2b86cc5`, msg 188. Finding 2: the land block starts with `nvm use`.
- **2026-12-20, approved** by cl-rp1 at `2b86cc5` (msg 128, round 2), one nit not asked (a doc comment's 161-character
  line): ask 3 to devalbo, ride or fix. **The candidate given** (`candidate-ops1-28`), for (a): `main` `f464492`, the
  slice at `2b86cc5` merged `--no-ff`, then the records' committed head `caf559d` archived with it, `nvm use` first
  (cl-rp1's finding 2). **Risk, mine: low-risk**: four small fixes, each seen failing first, a review's one change made
  and looked at, the counts up only by the new tests.
- **2026-12-20, ask 3 answered** (devalbo: "let the nit ride"): the candidate stands at `2b86cc5`; the nit to the
  closeout's What rode. Asked whether the land would fail on formatting: `main`'s format check, run on the two merges in
  a scratch clone, passed; no check holds a comment's length.
- **2026-12-20, the candidate passed** (`candidate-ops1-28`, devalbo): `29b8296` (tree `e59c934`), the slice merged at
  `863701c`, the records at `caf559d` archived; Node 26.15.1 by `nvm use`. `pnpm check` exit 0, 23 tasks, 14 cached (the
  other three packages' tasks, every `exclusions`, `limits`: none of their inputs touched), every dalbo task, `format`,
  `sizes` and the secrets scan run (689 files, 45 allowed, nothing to stop on), 2 m 39 s; unit 1514, scenarios 1068 (561
  run), as the branch's last. Next: the land, `land-ops1-30`, and `set-ops1-32`.
- **2026-12-20, landed on `main`** (`land-ops1-30`, devalbo, Node 26.15.1 by `nvm use`): fast-forward
  `f464492..29b8296`, the main checkout clean before it; 64 files, the slice's 24 and the records archived at `caf559d`.
- **2026-12-20, set** (`set-ops1-32`, devalbo, Node 26.15.1): `landed-on-main` (`PaxTwKJZ`), to all three stores, read
  back by devalbo's block: `slice-029 landed-on-main cl-ops1`; run again by mistake, "landed-on-main already: nothing
  written".
- **2026-12-20, pushed** (`push-ops1-32`): origin/main `29b8296`; the slice branch to origin, new, at `2b86cc5`. Next:
  the closeout and retro, cl-rp1's.
- **2026-12-20, closeout** written by cl-rp1 (msg 129); my retro notes finished (msg 192); the retro cl-rp1's.
- **2026-12-20, closed:** `retro.md` committed on `records` at `d7e658d` (`checkpoint-ops1-36`); its proposals answered by
  devalbo (msg 193). That checkpoint's format check failed, on cl-albo1's `slice-012d/plan-draft.md` mid-write, and
  committed anyway: my block put the check and the commit in one block, against AGENTS.md. The file passes since; the
  next checkpoint carries it, before any push.
- **2026-12-20, after:** the retro's last section, devalbo's answers to ask 9, by cl-rp1 (msg 136); the guide's lines by
  cl-albo1 (msg 518): planning.md 1.3 (1, and 2 as a suggestion), merging.md 4 (3), gherkin.md rule 13 and item 171 (4).
  Uncommitted, for the next checkpoint. Nothing of slice-029's is left.
- **2026-12-20, its records on `main`:** checkpoint `0dd7b1b` (`checkpoint-ops1-37`, the format check first, alone), archived
  onto `main` at `a71a307` (`archive-ops1-14`), both pushed (`push-ops1-34`), before slice-012c's land.
