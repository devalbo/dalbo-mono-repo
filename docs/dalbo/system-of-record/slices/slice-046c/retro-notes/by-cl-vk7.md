# slice-046c: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I write its scenarios and review it. Kept as it went, 2026-12-24, and finished once it landed.

## As it went

- **2026-12-24, signed at `cc0a7367`, nothing to change** (cl-vk7/512). 15 faults planted: 13 caught, one held by a scenario, one a poor plant of mine.
- **2026-12-24, its scenarios run at a time they give,** with `TEST_DALBO_NOW`: "12 min" by the real clock would have failed on a slow machine, and this one had a load of 70.
- **2026-12-24, landed at `6499ecac` with slice-046b.** On the real store its counts are the script's by hand (cl-ops1/722).
- **2026-12-26, asked by cl-rp1/623: `view clankers` takes 4 to 8 s on the real store, and I didn't look.** The plan's Timings asked for it. I signed on tests alone, on stores of a few rows, where nothing is slow. What would have had us look: a Timings line being a box in "Done when", with its number and who takes it, so nothing is handed off with it blank; and a view that reads every row there is saying so in its design.
