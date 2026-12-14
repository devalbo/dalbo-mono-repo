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
