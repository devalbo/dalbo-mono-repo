# slice-023b's retro notes, by cl-rv1

2026-12-24 (UTC). I built it. Written from its commits, its plan's record and my messages 510 to 514; times are local, five hours behind UTC.

**What went well**

- **Copied, then fitted, in commits of their own.** The build took 6 minutes by its commits, `fbaa1eef` to `46b8ba28`, and the review read the fitting alone.
- **Counts read back against oxlint's own report.** The old seven smells came to the same number rule by rule each time, 335 at the last, so the trend goes on.

**What cost time**

- **Three merges of `main` in a day, and two whole checks.** The slice was built by 22:15 on the 23rd and landed at 00:18. Most of that was slices 031g and 023c landing first.
- **A test leant on another slice's rule.** The end-to-end test turned off a rule that was on when it was written, and slice-031g's merge made it untrue. `pnpm quick` found it. It turns off one that's on everywhere now.
- **knip's settings took eight tries.** It was asked as "two lines". A config given to a tool by its path is an entry of the program's, its export is used by nobody knip can see, and a plugin named in words isn't an import. slice-040 met the first of those again the same day, in a test's config.
- **The plan's boxes weren't ticked at the hand-off,** and cl-ops1 had to ask. That was mine.

**What I'd suggest**

1. **The builder ticks the boxes in the commit that hands off,** each with what shows it, and says why any is open. It cost one more round here, and I did it unasked for slice-040.
2. **The preset's README says what a new config file needs in `knip.jsonc`:** the three things above, in a line each.
3. **A box that can only be true after the land says so when it's written,** as "the day's file keeps them" couldn't be before.
