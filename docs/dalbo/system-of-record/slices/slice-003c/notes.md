# slice-003c: notes for its design

## Each candidate run estimated before it starts

devalbo, 2026-12-13, through cl-ops1 (its msg 50): "i have bfg's scribe clanker make estimates how long a candidate run will take and record them... let's keep doing that, and make it a candidate
dalbo command expectation/requirement as well"; then, of how: "no requirement on how you come up with it, only that you give one and know that it'll be evaluated/reviewed".

- **`dalbo candidate build` gives an estimate before it starts,** for the run and each stage, and keeps it beside the time it took: an `estimated` measure, about the run. How it's worked out is
  the builder's to choose, and may change; that it's given is the requirement, and "no estimate yet" when there's nothing to go on.
- **It's evaluated:** how far off each estimate was is read later, by stage and over time, as any measure is; a stage whose estimates drift is a finding. Whoever gives an estimate knows it will be.
- **`candidate show` and `--watch`** give each stage's time so far against its estimate.
- **By hand until then:** cl-ops1 writes each candidate block's estimate in the slice's `landing.md`, and the time it took beside it. bfg-mono-repo's `docs/plans/slice-319-status-reports.md` has it.
- **A land onto `main` refused while a child's Done when is unticked** (cl-rp1's riding 6 on slice-003's interim landing 3, msg 54, 2026-12-14): slice-003a2a reached its release with its 13 lines unticked and no closeout; `land` reads each child's plan and names the lines left.

## git-assembler and git-machete, looked at

devalbo, 2026-12-29T21:06:33.827Z: "would tools like git-assembler or git-machete help with automating merge work rather than have clankers have to figure stuff out, based on processes/patterns we've adopted?" By cl-albo1, 2026-12-29, from each one's own docs; neither was installed or tried. **cl-albo1's advice: take neither, and build this slice with git-assembler's best idea in it.** Not decided.

|               | git-assembler 1.5, 2023-06-12                                                                         | git-machete                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| What it does  | merges or rebases branches by a file of rules, in the file's order; `--dry-run` says what it would do | keeps a tree of branches each in step with its parent, asking at each                      |
| Fits          | `merge`, `--no-ff`, worktrees, and `stage`, a branch made again from its base                         | its picture of which branch is behind which; `--merge` in place of a rebase                |
| Doesn't       | `stage` deletes the branch and makes it again; a candidate's attempts are kept here                   | rebases and pushes unless told not to; here nobody rebases, and each push is devalbo's yes |
| On a conflict | stops: "There's no magic introduced by `git-assembler` involving conflicts"                           | stops, to be run again once it's settled                                                   |

- **Neither knows of a sign-off.** Each merges a branch as it stands now; a candidate here takes the head that was signed off.
- **The conflicts were never the cost:** minutes, where merges with nothing to show took the time (cl-ops1/721, item 309).
- **To take:** the candidate as a list, a line for each slice with its signed-off head, in order; a dry run that prints the merges; and run again after a stop, it goes on from there.
- **git's own, to try first:** `rerere`, which settles a conflict it has seen settled before the same way again; and a merge driver for the approved lists, which `pnpm lists:today` writes anyway.
